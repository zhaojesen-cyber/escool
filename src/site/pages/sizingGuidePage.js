export function sizingGuidePage({ GUIDES, T, t, I, path, link, find }) {
  const guide = GUIDES.sizing;
  const model = find("es48b");
  const contents = T("本页目录", "On this page", "Isi panduan");
  const back = `<a class="guide-return" data-guide-return href="${path("resources")}">
    ${I("arrow")}<span>${T("返回资料中心", "Back to resources", "Kembali ke pusat informasi")}</span>
  </a>`;
  const chapters = guide.sections.map(({ id, h, p }) => `
    <section class="guide-block" id="${id}" aria-labelledby="${id}-heading">
      <h2 id="${id}-heading" tabindex="-1">${t(h)}</h2>
      <p>${t(p)}</p>
      ${id==="installation" ? `<div class="guide-example"><p>${T("仅有桶装水时，比较以下两款支持桶装水的机型，核实排水和检修空间。","For bottled water only, compare these two compatible models. Confirm drainage and service access.","Jika hanya ada air galon, bandingkan kedua model berikut. Pastikan pembuangan dan ruang servis.")}</p>
        ${["es48a","es48b"].map(k=>link("product",find(k).code+" · "+find(k).production+" kg/24h · "+T("储冰","Storage","Bak")+" "+find(k).storage+" kg","text",k)).join(" ")}</div>`:""}
      ${id === "daily-demand" ? `<div class="guide-example">
        <p>${T("以咖啡店每天售出 200 杯为例", "Example for a café serving 200 drinks a day", "Contoh untuk kafe yang menjual 200 gelas per hari")}</p>
        <strong>${T("200 杯 × 150 克 = 30 公斤", "200 drinks × 150 g = 30 kg", "200 gelas × 150 g = 30 kg")}</strong>
        <p>${T("仅计饮品用冰，尚未计入损耗和预留量。", "For drinks only, before losses and any extra allowance.", "Hanya untuk minuman, sebelum memperhitungkan es yang mencair dan cadangan.")}</p>
      </div>` : ""}
    </section>`).join("");
  return `<article class="wrap sizing-guide">
    ${back}
    <header class="guide-intro">
      <div><h1>${t(guide.title)}</h1><p class="lead">${t(guide.intro)}</p></div>
      <a class="guide-machine" href="${path("product", model.id)}" aria-label="SOOCOOL ${model.code}">
        <img src="${model.image}" alt="" width="132" height="150"><span>SOOCOOL ${model.code} ${I("arrow")}</span>
      </a>
    </header>
    <div class="guide-layout">
      <nav class="guide-contents" aria-label="${contents}">
        <h2>${contents}</h2>
        <ul>${guide.sections.map(({ id, h }) => `<li><a href="#${id}">${t(h)}</a></li>`).join("")}</ul>
      </nav>
      <div class="guide-reading">
        ${chapters}
        <div class="guide-actions">${link("solutions", T("按场景选型", "Choose by application", "Pilih sesuai kebutuhan"), "primary")}${link("products", T("比较机型", "Explore ice makers", "Lihat produk"), "secondary")}</div>
        ${back}
      </div>
    </div>
  </article>`;
}

function plainClick(event) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

export function enableSizingGuide(root, previousLabel) {
  const referrer = document.referrer ? new URL(document.referrer) : null;
  const internalSource = referrer?.origin === location.origin && referrer.pathname !== location.pathname;
  const canGoBack = window.navigation?.canGoBack || (history.length > 1 && !!referrer);
  for (const link of root.querySelectorAll("[data-guide-return]")) {
    if (internalSource) link.href = referrer.href;
    if (internalSource || canGoBack) link.querySelector("span").textContent = previousLabel;
    if (canGoBack) link.addEventListener("click", (event) => {
      if (!plainClick(event)) return;
      event.preventDefault();
      history.back();
    });
  }

  // Chapter jumps belong to this visit. Back should leave the guide in one click.
  for (const link of root.querySelectorAll(".guide-contents a")) {
    link.addEventListener("click", (event) => {
      if (!plainClick(event)) return;
      const chapter = root.querySelector(link.hash);
      if (!chapter) return;
      event.preventDefault();
      history.replaceState(history.state, "", link.hash);
      chapter.querySelector("h2").focus({ preventScroll: true });
      chapter.scrollIntoView({ block: "start" });
    });
  }
}
