// The service account receives read-only access to one Search Console property.
const endpoint = "https://oauth2.googleapis.com/token";
const encode = (bytes) =>
  btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
const utf8 = (text) => new TextEncoder().encode(text);
const part = (data) => encode(utf8(JSON.stringify(data)));
async function tokenFor(account) {
  const now = Math.floor(Date.now() / 1000);
  const input =
    part({ alg: "RS256", typ: "JWT" }) +
    "." +
    part({
      iss: account.client_email,
      scope: "https://www.googleapis.com/auth/webmasters.readonly",
      aud: endpoint,
      iat: now,
      exp: now + 1800,
    });
  const bytes = Uint8Array.from(
    atob(account.private_key.replace(/-----[^-]+-----|\s/g, "")),
    (c) => c.charCodeAt(0),
  );
  const key = await crypto.subtle.importKey(
    "pkcs8",
    bytes,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, utf8(input));
  const body = new URLSearchParams({
    grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
    assertion: input + "." + encode(new Uint8Array(sig)),
  });
  const response = await fetch(endpoint, {
    method: "POST",
    body,
    redirect: "error",
    signal: AbortSignal.timeout(7000),
  });
  const token = (await response.json()).access_token;
  if (!response.ok || !token) throw Error("Authorization failed");
  return token;
}
export async function searchReport(env, days, weekly = false) {
  if (!env.GSC_SERVICE_ACCOUNT) return { state: "unconfigured" };
  const access = await tokenFor(JSON.parse(env.GSC_SERVICE_ACCOUNT));
  const property = env.GSC_PROPERTY || "sc-domain:escool.id";
  const url =
    "https://www.googleapis.com/webmasters/v3/sites/" +
    encodeURIComponent(property) +
    "/searchAnalytics/query";
  const now = Date.now();
  const date = (offset) =>
    new Intl.DateTimeFormat("sv-SE", {
      timeZone: "America/Los_Angeles",
    }).format(now - offset * 86400000);
  const startDate = date(days + 2),
    endDate = date(3);
  const query = async (dimensions, offset = 0) => {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: "Bearer " + access,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        startDate: date(days + 2 + offset),
        endDate: date(3 + offset),
        ...(weekly
          ? {
              dimensionFilterGroups: [
                {
                  filters: [
                    {
                      dimension: "country",
                      operator: "equals",
                      expression: "idn",
                    },
                  ],
                },
              ],
            }
          : {}),
        dimensions,
        type: "web",
        rowLimit: weekly ? 500 : 50,
      }),
      redirect: "error",
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw Error("Report unavailable");
    return (await response.json()).rows || [];
  };
  if (weekly) {
    const [current, previous] = await Promise.all([
      query(["page", "query"]),
      query(["page", "query"], days),
    ]);
    return { current, previous };
  }
  const [summary, queries] = await Promise.all([query([]), query(["query"])]);
  return {
    state: "connected",
    startDate,
    endDate,
    summary: summary[0] || null,
    queries,
  };
}
