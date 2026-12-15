// Never send a URL, query string, visitor identifier, form value or message.
export function channel(referrer, current) {
  if (!referrer) return "direct";
  const { hostname, origin } = new URL(referrer);
  if (origin === current) return "internal";
  if (
    /^(www\.|m\.)?google\.(com|co\.id|com\.sg|com\.hk|co\.uk|cn|id)$/.test(
      hostname,
    )
  )
    return "google";
  const domains = [
    ["chatgpt", "chatgpt.com"],
    ["chatgpt", "chat.openai.com"],
    ["gemini", "gemini.google.com"],
    ["perplexity", "perplexity.ai"],
    ["search", "bing.com"],
    ["search", "duckduckgo.com"],
    ["search", "baidu.com"],
    ["social", "instagram.com"],
    ["social", "facebook.com"],
    ["social", "tiktok.com"],
  ];
  return (
    domains.find(
      ([, domain]) => hostname === domain || hostname.endsWith("." + domain),
    )?.[0] || "other"
  );
}

export function outlet(anchor, contacts) {
  if (!anchor || anchor.protocol !== "https:") return;
  if (anchor.hostname === "wa.me") {
    return Object.keys(contacts).find(
      (key) =>
        ["sales", "service", "director"].includes(key) &&
        anchor.pathname === "/" + contacts[key],
    );
  }
  if (anchor.hostname === "shopee.co.id") return "shopee";
  if (anchor.hostname === "vt.tiktok.com") return "tiktok";
}

let counted = false;
export function monitor(context, listen, contacts) {
  if (context.page === "404") return;
  const page = context.page === "product" ? context.id : context.page;
  function send(kind, source = "none") {
    fetch(
      "/api/events/site/" + [page, context.locale, kind, source].join("/"),
      {
        method: "POST",
        credentials: "omit",
        referrerPolicy: "origin",
        keepalive: true,
      },
    ).catch(() => {});
  }
  function countView() {
    if (counted || document.visibilityState !== "visible") return;
    counted = true;
    let source = "other";
    try {
      source = channel(document.referrer, location.origin);
    } catch {
      /* Opaque referrer. */
    }
    send("view", source);
  }
  countView();
  listen(document, "visibilitychange", countView);
  function track(event) {
    if (
      !event.isTrusted ||
      event.defaultPrevented ||
      (event.type === "auxclick" && event.button !== 1)
    )
      return;
    const kind = outlet(event.target.closest?.("a[href]"), contacts);
    if (kind) send(kind);
  }
  listen(document, "click", track);
  listen(document, "auxclick", track);
}
