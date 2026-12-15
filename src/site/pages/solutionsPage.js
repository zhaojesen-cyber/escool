import { examples } from "../knowledge/hub.js";
import { selector } from "../tools/selector.js";
import { calculator } from "../tools/cost.js";
export function solutionsPage(context) {
  const {
    T,
    t,
    find,
    state,
    SCENARIOS,
    sectionHead,
    heading,
    btn,
    link,
    card,
    cta,
    productionNote,
  } = context;
  const s = SCENARIOS.find((x) => x.id === state.scenario) || SCENARIOS[0];
  const relatedModels = `<section class="section tight">${sectionHead("EXPLORE MODELS", T("场景示例机型（未应用筛选条件）", "Application examples before filtering", "Contoh model sebelum penyaringan"), productionNote())}<div class="cards three">${s.products.map((id) => card(find(id))).join("")}</div></section>`;
  return `<div class="wrap">${heading("APPLICATIONS", T("您的用冰需求，适合哪款机器？", "Which machine fits your ice needs?", "Mesin mana yang paling sesuai dengan kebutuhan es Anda?"), T("先了解日用冰量、高峰取冰和现场条件，再比较设备产能和储冰配置。", "Understand daily use, peak dispensing and the site before comparing production and storage.", "Pahami pemakaian harian, pengambilan jam sibuk, dan lokasi sebelum membandingkan produksi serta penyimpanan."))}<div class="flex tool-links"><a class="btn text" href="#selector">${T("按需求选型", "Size your machine", "Pilih mesin")} ↓</a><a class="btn text" href="#cost">${T("制冰成本与回本期", "Cost and payback", "Biaya dan balik modal")} ↓</a></div><div class="tabs">${SCENARIOS.map((x) => `<button class="${x.id === s.id ? "active" : ""}" data-action="scenario" data-value="${x.id}" aria-pressed="${x.id === s.id}">${t(x.name)}</button>`).join("")}</div><div class="brand-banner mt24"><div><div class="eyebrow">${t(s.name)}</div><h2>${t(s.title)}</h2><p>${t(s.desc)}</p>${s.id === "cafe" ? `<p>${T("按每杯 150 g 并预留 25% 试算", "Example at 150 g per drink with 25% extra", "Contoh 150 g per gelas ditambah cadangan 25%")}<br>${examples(T)}</p>` : ""}<div class="mt24">${btn(T("咨询适用型号", "Discuss suitable models", "Tanyakan model yang sesuai"), "scenario-inquiry", s.id)}</div></div><div><h3>${s.id === "cafe" ? T("选机前先确认", "Before choosing a machine", "Informasi yang diperlukan untuk pemilihan") : T("选型时需要的信息", "Information for selection", "Informasi yang Dibutuhkan untuk Memilih Mesin")}</h3><ol class="number-list">${s.points.map((n, i) => `<li><span class="step-num">0${i + 1}</span><span>${t(n)}</span></li>`).join("")}</ol>${link("ice-maker-guide", T("阅读选型指南", "Read the selection guide", "Baca panduan pemilihan"), "text", "", "book")}</div></div>${selector(context)}${calculator(context)}${relatedModels}<a class="btn text" href="${context.path("resources")}#knowledge">${T("查看采购问答", "Explore buying questions", "Lihat panduan pembelian")} →</a><section class="section tight">${cta()}</section></div>`;
}
