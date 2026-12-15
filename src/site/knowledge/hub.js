import { topics, groups } from "./topics.js";
import { demand } from "../tools/rules.js";
export const sets = groups.map(([key, ...labels], i) => {
  const start = [0, 8, 15, 20, 24, 27, 30];
  return { key, labels, items: topics.slice(start[i], start[i + 1]) };
});
export function examples(T) {
  return [100, 200, 500]
    .map((cups) => {
      const kg = String(demand({ cups, grams: 150, margin: 25 }).daily);
      return `${cups} ${T("杯", "drinks", "gelas")} → ${T(kg, kg, kg.replace(".", ","))} kg`;
    })
    .join(" · ");
}
export function hub({ T, t, find, path, dimensions, inlet }) {
  function section({ key, labels, items }) {
    const target =
      key === "distribution"
        ? "partners"
        : key === "household"
          ? "products"
          : "solutions";
    const anchor =
      key === "economics"
        ? "#cost"
        : target === "solutions"
          ? "#selector"
          : target === "products"
            ? "?category=compact"
            : "";
    const next =
      target === "partners"
        ? T("批量采购与 OEM", "Project enquiries", "Pembelian proyek")
        : target === "products"
          ? T("家用机型", "Home models", "Model rumah tangga")
          : key === "economics"
            ? T("试算成本", "Compare costs", "Hitung biaya")
            : T("按需求选机", "Find a machine", "Pilih mesin");
    return `<section class="topic-group" id="${key}"><h3>${t(labels)}</h3><div>${items
      .map(([slug, models, q, a, qe, ae, qi, ai], index) => {
        const ps = models ? models.split(" ").map(find) : [];
        return `<details id="${slug}" ${!index ? "open" : ""}><summary>${T(q, qe, qi)}</summary>
 <p>${T(a, ae, ai)}</p>
 ${slug === "cafe-cups" ? `<p><strong>${examples(T)}</strong></p>` : ""}
 ${ps.length ? `<div class="topic-models">${ps.map((p) => `<a href="${path("product", p.id)}"><strong>${p.code} ↗</strong> · ${p.production} kg / 24 h · ${T("储冰", "Storage", "Bak")} ${p.storage} kg<br>${inlet(p)}<br>${dimensions(p.dimensions).replace(/ mm/g, "")} mm</a>`).join("")}</div>` : ""}
 <a class="btn text" href="${path(target) + anchor}">${next} →</a></details>`;
      })
      .join("")}</div></section>`;
  }
  return `<section class="knowledge" id="knowledge"><h2>${T("制冰机采购与使用问答", "Ice maker buying and operating guide", "Panduan membeli dan menggunakan mesin es")}</h2><p class="lead mt16">${T("规格来自 SOOCOOL 产品目录。算例采用假设用量，现场产能与费用需另行确认。", "Specifications come from the SOOCOOL catalogue. Examples use assumed demand. Check site output and costs separately.", "Spesifikasi dari katalog SOOCOOL. Contoh memakai asumsi kebutuhan. Konfirmasi produksi dan biaya di lokasi.")}</p>
 <nav class="topic-index">${sets.map(({ key, labels }) => `<a href="#${key}">${t(labels)}</a>`).join("")}</nav>
 ${sets.map(section).join("")}</section>`;
}
export function revealTopic() {
  const entry = document.getElementById(location.hash.slice(1));
  if (entry?.matches(".knowledge details")) entry.open = true;
}
