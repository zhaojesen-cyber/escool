import { createRemoteJWKSet, jwtVerify } from "jose";
const googleKeys = createRemoteJWKSet(
  new URL("https://www.googleapis.com/oauth2/v3/certs"),
  { timeoutDuration: 6000 },
);
export function address(raw) {
  if (typeof raw !== "string") return "";
  const email = raw.trim().toLowerCase();
  const [local] = email.split("@");
  return email.length <= 254 &&
    local.length <= 64 &&
    !local.startsWith(".") &&
    !local.endsWith(".") &&
    !email.includes("..") &&
    /^[a-z0-9._%+-]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/.test(
      email,
    )
    ? email
    : "";
}
export const validClient = (id) =>
  typeof id === "string" &&
  /^\d{5,24}-[a-zA-Z0-9_-]{6,150}\.apps\.googleusercontent\.com$/.test(id);
export async function googleIdentity(
  token,
  audience,
  nonce,
  keys = googleKeys,
) {
  if (!validClient(audience) || typeof token !== "string" || !nonce)
    throw Error("Invalid Google login");
  const { payload } = await jwtVerify(token, keys, {
    issuer: ["accounts.google.com", "https://accounts.google.com"],
    audience,
    algorithms: ["RS256"],
    requiredClaims: ["sub", "iat", "exp", "nonce", "email", "email_verified"],
    maxTokenAge: 300,
    clockTolerance: 5,
  });
  const email = address(payload.email);
  if (
    !email ||
    payload.email_verified !== true ||
    !payload.sub ||
    typeof payload.sub !== "string" ||
    payload.sub.length > 255 ||
    payload.nonce !== nonce ||
    payload.aud !== audience ||
    (payload.azp !== undefined && payload.azp !== audience) ||
    (!email.endsWith("@gmail.com") &&
      !(typeof payload.hd === "string" && payload.hd.length > 0))
  )
    throw Error("Unverified Google identity");
  return { email, subject: payload.sub };
}
export function initIdentity(sql) {
  sql.exec(
    "CREATE TABLE IF NOT EXISTS admin_members (email TEXT PRIMARY KEY, role TEXT NOT NULL CHECK(role IN ('owner','admin')), subject TEXT UNIQUE, last_login INTEGER)",
  );
  sql.exec(
    "CREATE UNIQUE INDEX IF NOT EXISTS one_owner ON admin_members(role) WHERE role='owner'",
  );
  sql.exec(
    "CREATE TABLE IF NOT EXISTS google_config (id INTEGER PRIMARY KEY CHECK(id=1),client TEXT NOT NULL)",
  );
  sql.exec(
    "CREATE TABLE IF NOT EXISTS google_sessions (hash TEXT PRIMARY KEY, email TEXT NOT NULL, expires INTEGER NOT NULL)",
  );
  sql.exec(
    "CREATE TABLE IF NOT EXISTS used_nonces (nonce TEXT PRIMARY KEY, expires INTEGER NOT NULL)",
  );
}
export function clientId(sql) {
  return (
    sql
      .exec(
        "SELECT client FROM google_config WHERE id=1 AND EXISTS(SELECT 1 FROM admin_members WHERE role='owner')",
      )
      .toArray()[0]?.client || ""
  );
}
export function memberInfo(sql, hash) {
  const now = Date.now();
  if (
    sql
      .exec("SELECT 1 FROM sessions WHERE hash=? AND expires>?", hash, now)
      .toArray().length
  )
    return { role: "recovery" };
  return sql
    .exec(
      "SELECT role,email,expires FROM google_sessions JOIN admin_members USING(email) WHERE hash=? AND expires>?",
      hash,
      now,
    )
    .toArray()[0];
}
// Run the permission check and mutation together inside the Durable Object.
export function manage(sql, hash, input) {
  const caller = memberInfo(sql, hash);
  if (!caller || !["owner", "recovery"].includes(caller.role)) return null;
  const { action, email, client } = input || {};
  const owner = sql
    .exec("SELECT email FROM admin_members WHERE role='owner'")
    .toArray()[0]?.email;
  if (action === "configure") {
    if (caller.role !== "recovery" || !validClient(client) || !owner)
      return null;
    if (client !== clientId(sql)) {
      sql.exec("INSERT OR REPLACE INTO google_config VALUES (1,?)", client);
      sql.exec("DELETE FROM google_sessions");
    }
  } else if (action) {
    if (!email || email !== address(email)) return null;
    if (action === "owner") {
      if (caller.role !== "recovery" || owner) return null;
      sql.exec(
        "INSERT INTO admin_members(email,role) VALUES(?,'owner')",
        email,
      );
    } else if (!owner || email === owner) return null;
    else if (action === "add")
      sql.exec(
        "INSERT OR IGNORE INTO admin_members(email,role) VALUES(?,'admin')",
        email,
      );
    else if (action === "remove") {
      sql.exec("DELETE FROM google_sessions WHERE email=?", email);
      sql.exec(
        "DELETE FROM admin_members WHERE email=? AND role='admin'",
        email,
      );
    } else return null;
  } else if (input !== null) return null;
  return {
    recovery: caller.role === "recovery",
    client: clientId(sql),
    members: sql
      .exec(
        "SELECT email,role,last_login FROM admin_members ORDER BY role DESC,email",
      )
      .toArray(),
  };
}
export function issueGoogle(
  sql,
  { email, subject, nonce, client, hash, expires },
) {
  const now = Date.now();
  if (client !== clientId(sql) || !client) return false;
  const row = sql
    .exec("SELECT subject FROM admin_members WHERE email=?", email)
    .toArray()[0];
  if (!row || (row.subject && row.subject !== subject)) return false;
  if (
    sql
      .exec(
        "SELECT 1 FROM admin_members WHERE subject=? AND email<>?",
        subject,
        email,
      )
      .toArray().length
  )
    return false;
  sql.exec("DELETE FROM used_nonces WHERE expires<=?", now);
  sql.exec("DELETE FROM google_sessions WHERE expires<=?", now);
  if (
    sql.exec("SELECT 1 FROM used_nonces WHERE nonce=?", nonce).toArray().length
  )
    return false;
  sql.exec("INSERT INTO used_nonces VALUES (?,?)", nonce, now + 600000);
  sql.exec(
    "UPDATE admin_members SET subject=?,last_login=? WHERE email=?",
    subject,
    now,
    email,
  );
  sql.exec("INSERT INTO google_sessions VALUES (?,?,?)", hash, email, expires);
  return true;
}
