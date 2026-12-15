import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import {
  initIdentity,
  manage,
  issueGoogle,
  memberInfo,
} from "../worker/identity.js";
const db = new DatabaseSync(":memory:");
const sql = {
  exec(query, ...params) {
    const rows = db.prepare(query).all(...params);
    return {
      toArray() {
        return rows;
      },
    };
  },
};
sql.exec("CREATE TABLE sessions (hash TEXT PRIMARY KEY,expires INTEGER)");
const expires = Date.now() + 300000;
sql.exec("INSERT INTO sessions VALUES('key',?)", expires);
initIdentity(sql);
initIdentity(sql);
const email = "owner@gmail.com",
  client = "12345678-webclient.apps.googleusercontent.com";
const write = (action, email, hash = "key") =>
  manage(sql, hash, { action, email, client });
assert.equal(write("owner", email).members[0].role, "owner");
assert.equal(write("owner", "user@gmail.com"), null);
assert.equal(write("configure").client, client);
const owner = {
  email,
  subject: "1",
  hash: "o",
  nonce: "challenge1",
  expires,
  client,
};
assert.ok(issueGoogle(sql, owner));
assert.equal(memberInfo(sql, "o").role, "owner");
const newEmail = "member@gmail.com";
const member = {
  ...owner,
  email: newEmail,
  subject: "2",
  hash: "m",
  nonce: "challenge2",
};
assert.equal(issueGoogle(sql, member), false);
assert.equal(write("add", newEmail, "o").members.length, 2);
assert.equal(write("add", newEmail, "o").members.length, 2);
assert.equal(write("remove", email, "o"), null);
assert.ok(issueGoogle(sql, member));
assert.equal(issueGoogle(sql, { ...member, hash: "again" }), false);
assert.equal(
  issueGoogle(sql, {
    ...member,
    hash: "wrong",
    subject: "3",
    nonce: "different",
  }),
  false,
);
assert.equal(memberInfo(sql, "m").role, "admin");
assert.equal(write("add", "other@gmail.com", "m"), null);
assert.ok(
  issueGoogle(sql, { ...member, hash: "second", nonce: "second-device" }),
);
assert.equal(write("remove", newEmail, "o").members.length, 1);
assert.equal(memberInfo(sql, "m"), undefined);
assert.equal(memberInfo(sql, "second"), undefined);
assert.equal(issueGoogle(sql, { ...member, nonce: "after" }), false);
assert.equal(manage(sql, "o", { action: "configure", client }), null);
manage(sql, "key", {
  action: "configure",
  client: client.replace("webclient", "updatedclient"),
});
assert.equal(memberInfo(sql, "o"), undefined);
console.log(
  "SQLite member lifecycle, replays, role boundaries, two-device revocation and client rotation PASS",
);
