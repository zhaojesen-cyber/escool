import { select } from "./rules.js";
import { priceText } from "./prices.js";
export function defaults(scenario = "cafe") {
  return {
    scenario,
    mode: scenario === "cafe" ? "cups" : "kg",
    cups: 200,
    grams: 150,
    peak: 80,
    margin: 25,
    water: "",
    step: 0,
  };
}
const display = (n) => Number(n.toFixed(5)).toString();
export function field(key, label, v, min, max, step = 1) {
  return `<label class="field">${label}<input type="number" data-field="${key}" value="${Number.isFinite(v[key]) ? v[key] : ""}" min="${min}" max="${max}" step="${step}"></label>`;
}
export const action = (kind, title, style = "secondary", value = "") =>
  `<button type="button" class="btn ${style}" data-tool="${kind}" data-id="${value}">${title}</button>`;
function options(v, T) {
  return [
    ["", T("尚不确定", "Not sure yet", "Belum tahu")],
    ...(v.scenario === "home"
      ? [
          ["manual", T("手动加水", "Manual filling", "Isi manual")],
          ["pump", T("自吸泵", "Self-priming pump", "Pompa self-priming")],
        ]
      : [
          ["bottle", T("只有桶装水", "Bottled water only", "Hanya air galon")],
          ["tap", T("自来水", "Mains water", "Air keran")],
        ]),
  ];
}
export function selector(c) {
  const { T, state } = c,
    v = state.selection,
    step = v.step;
  const mode = v.mode === "cups";
  const ask = T("分步选型", "Step by step", "Panduan bertahap");
  const demand = mode
    ? [
        field(
          "cups",
          T("每天杯量", "Drinks per day", "Gelas per hari"),
          v,
          1,
          100000,
        ),
        field(
          "grams",
          T("每杯加冰（g）", "Ice per drink (g)", "Es per gelas (g)"),
          v,
          1,
          5000,
        ),
        field(
          "peak",
          T(
            "高峰每小时杯数（选填）",
            "Peak drinks/hour (optional)",
            "Gelas/jam sibuk (opsional)",
          ),
          v,
          1,
          100000,
        ),
        field(
          "margin",
          T("预留余量（%）", "Buffer (%)", "Cadangan (%)"),
          v,
          0,
          200,
        ),
      ]
    : [
        field(
          "daily",
          T(
            "每日总用冰（kg）",
            "Total daily ice (kg)",
            "Total es per hari (kg)",
          ),
          v,
          0.001,
          100000,
          0.001,
        ),
        field(
          "hour",
          T(
            "高峰一小时（kg，选填）",
            "Peak hour (kg, optional)",
            "Jam sibuk (kg, opsional)",
          ),
          v,
          0.001,
          100000,
          0.001,
        ),
      ];
  const site = `<div class="tool-row">
 <label class="field">${T("进水方式", "Water supply", "Sumber air")}<select data-field="water">${options(
   v,
   T,
 )
   .map(
     ([k, n]) =>
       `<option value="${k}" ${v.water === k ? "selected" : ""}>${n}</option>`,
   )
   .join("")}</select></label>
 ${["width", "depth", "height"].map((k, i) => field(k, T(["宽度", "深度", "高度"][i], ["Width", "Depth", "Height"][i], ["Lebar", "Kedalaman", "Tinggi"][i]) + " (mm)", v, 1, 100000)).join("")}
 ${field("budget", T("单台预算（Rp）", "Unit budget (Rp)", "Anggaran per unit (Rp)"), v, 1, 1e12)}</div>`;
  return `<section class="calc-box" id="selector"><div class="tool-bar"><h2>${T("按用冰量选机", "Size your ice maker", "Pilih mesin sesuai kebutuhan es")}</h2>
 <div class="flex">${action("wizard", step ? T("快速填写", "Quick form", "Form singkat") : ask)}${action("reset", T("重置", "Reset", "Atur ulang"), "text")}</div></div>
 ${step ? `<p class="mt16">${step} / 3 · ${[null, T("用冰量", "Demand", "Kebutuhan es"), T("安装与预算", "Site and budget", "Lokasi dan anggaran"), T("比较机型", "Compare machines", "Bandingkan mesin")][step]}</p>` : ""}
 ${
   step < 2
     ? `<div class="flex mt24">${action("cups", T("按杯数估算", "From drinks", "Dari jumlah gelas"), mode ? "primary" : "secondary")}${action("kg", T("直接填公斤数", "Enter kilograms", "Masukkan kilogram"), mode ? "secondary" : "primary")}</div>
 <p class="note mt16">${mode ? T("仅估算饮品用冰。厨房、宴会等额外用量请合并后按公斤填写。", "Drinks only. Use kilograms to include kitchens and events.", "Hanya untuk minuman. Masukkan total kilogram jika termasuk dapur atau acara.") : T("填写含损耗和余量的总需求。", "Include losses and reserve.", "Sertakan es yang mencair dan cadangan.")}</p>
 ${mode ? `<div class="flex">${T("试算示例", "Try an example", "Coba contoh")} ${[100, 200, 500].map((n) => action("example", String(n) + " " + T("杯", "drinks", "gelas"), "text", n)).join("")}</div>` : ""}
 <div class="tool-row">${demand.join("")}</div>`
     : ""
 }
 ${
   !step || step === 2
     ? `<h3 class="mt24">${T("安装条件与预算", "Installation and budget", "Pemasangan dan anggaran")}</h3>
 <p class="note">${T("可跳过未知条件。机身外还须预留通风和检修空间，分体机需确认组装后尺寸。", "Skip unknowns. Allow extra clearance for ventilation and service. Verify assembled dimensions for modular units.", "Lewati jika belum tahu. Sisakan ruang ventilasi dan servis. Pastikan dimensi akhir mesin terpisah setelah dirakit.")}</p>${site}`
     : ""
 }
 <div id="matches" aria-live="polite">${matches(c)}</div>
 ${step ? `<div class="flex mt24">${step > 1 ? action("prev", T("上一步", "Back", "Kembali")) : ""}${step < 3 ? action("next", T("下一步", "Next", "Lanjut"), "primary") : ""}</div>` : ""}</section>`;
}
export function matches(c) {
  const { T, state, PRODUCTS, path, inlet, dimensions } = c,
    v = state.selection;
  const r = select(
    PRODUCTS,
    v.step === 1
      ? { ...v, width: null, height: null, depth: null, budget: null }
      : v,
    state.prices,
  );
  if (!r)
    return `<p class="mt16" role="alert">${T("请输入正数。杯数和克数取整数，高峰不能超过全天，余量为 0–200%。未知选项可留空。", "Use positive values and whole drinks and grams. Peak cannot exceed the daily total. Buffer is 0–200%. Leave unknown options blank.", "Gunakan angka positif, gelas dan gram bulat. Jam sibuk tidak boleh melebihi total harian. Cadangan 0–200%. Kosongkan kolom opsional jika belum tahu.")}</p>`;
  const { need, possible, rejected } = r;
  const summary = `<div class="calc-output"><strong>${display(need.daily)} kg / ${T("天", "day", "hari")}</strong><p>${need.peak == null ? T("高峰待确认", "Peak demand unknown", "Kebutuhan jam sibuk belum diketahui") : T("高峰一小时", "Peak hour", "Jam sibuk") + " · " + display(need.peak) + " kg"}</p>
 ${v.mode === "cups" ? `<p>${v.cups} × ${v.grams} g × ${100 + v.margin}% ÷ 1,000</p>` : ""}</div>`;
  if (v.step === 1 || v.step === 2) return summary;
  const explanations = {
    water: T("进水方式", "Water connection", "Sumber air"),
    size: T("安装尺寸", "Installation space", "Ruang pemasangan"),
    peak: T("高峰取冰量", "Peak demand", "Kebutuhan jam sibuk"),
    storage: T(
      "高峰超过满仓储冰量，核对补冰速度",
      "Peak exceeds a full bin. Check replenishment",
      "Kebutuhan jam sibuk melebihi isi bak penuh. Periksa kecepatan pengisian",
    ),
    price: T(
      "暂无双平台参考价，预算匹配待确认",
      "No verified unit price. Confirm budget",
      "Harga belum terverifikasi. Konfirmasi anggaran",
    ),
    output: T(
      "需求达到或超过标称区间下限，请核实现场产能",
      "Demand reaches the lower rating. Verify site output",
      "Kebutuhan mencapai batas bawah kapasitas. Periksa produksi di lokasi",
    ),
    capacity: T(
      "标称日产上限不足",
      "Rated daily maximum too low",
      "Produksi maksimum harian kurang",
    ),
    budget: T("超出预算", "Above budget", "Melebihi anggaran"),
  };
  const row = ({
    p,
    flags,
  }) => `<article class="match"><a href="${path("product", p.id)}"><img src="${p.image}" alt="" loading="lazy" width="86" height="108"><b>${p.code} ↗</b></a>
 <div><h3>${p.production} kg / 24 h · ${T("储冰", "Storage", "Penyimpanan")} ${p.storage} kg</h3>
 <p>${inlet(p)} · ${p.dimensions ? dimensions(p.dimensions) + (/mm/i.test(p.dimensions) ? "" : " mm") : T("尺寸待核实", "Check dimensions", "Periksa dimensi")}</p>
 ${priceText(state.prices[p.id], T) ? `<p>${priceText(state.prices[p.id], T)}</p>` : ""}
 ${flags.length ? `<p class="check-site">${T("需核实", "Check", "Periksa")} · ${flags.map((f) => explanations[f]).join(" · ")}</p>` : ""}</div>
 <div class="tool-actions">${action("quote", T("询价", "Get a quote", "Minta penawaran"), "primary", p.id)}${action("cost", T("试算成本", "Estimate costs", "Hitung biaya"), "secondary", p.id)}</div></article>`;
  const more = T("其他候选", "Other candidates", "Kandidat lain");
  return (
    summary +
    `<p class="note mt16">${T("按标称日产上限初筛，优先列出预算有依据、储冰可覆盖高峰的型号。实际产量取决于水温、环境及安装条件。", "Screened by rated maximum, prioritising verified budgets and peak storage. Actual output varies with water, temperature and installation.", "Disaring berdasarkan produksi maksimum. Prioritas pada harga yang sesuai anggaran dan kapasitas bak saat jam sibuk. Hasil tergantung air, suhu, dan pemasangan.")}</p>
 ${possible.length ? possible.slice(0, 2).map(row).join("") : `<h3 class="mt24">${T("没有满足已知条件的单机，请核对下列限制或咨询组合方案。", "No single unit fits. Review the limits or ask about a combination.", "Tidak ada satu mesin yang sesuai. Periksa batasan atau konsultasikan kombinasi mesin.")}</h3>${action("quote", T("咨询采购", "Ask sales", "Hubungi tim penjualan"), "primary")}`}
 ${possible.length > 2 ? `<details><summary>${more} (${possible.length - 2})</summary>${possible.slice(2).map(row).join("")}</details>` : ""}
 ${rejected.length ? `<details ${!possible.length ? "open" : ""}><summary>${T("未匹配的型号及原因", "Excluded models and reasons", "Model yang tidak sesuai dan alasannya")}</summary>${rejected.map(({ p, reasons }) => `<p>${p.code} · ${reasons.map((x) => explanations[x]).join(" · ")}</p>`).join("")}</details>` : ""}`
  );
}
export function quote(c, id) {
  const { state, T, t, SCENARIOS, PRODUCTS, find } = c,
    v = state.selection,
    r = select(PRODUCTS, v, state.prices);
  if (!r || (id && !r.possible.some((x) => x.p.id === id))) return;
  const selected = SCENARIOS.find((x) => x.id === v.scenario);
  return [
    t(selected.name),
    id ? find(id).code : "SOOCOOL",
    display(r.need.daily) + " kg / " + T("天", "day", "hari"),
    r.need.peak != null
      ? display(r.need.peak) +
        " kg / " +
        T("高峰小时", "peak hour", "jam sibuk")
      : "",
    v.water ? options(v, T).find(([k]) => v.water === k)?.[1] : "",
    ...["width", "depth", "height"].map((k, i) =>
      v[k] ? ["W", "D", "H"][i] + " " + v[k] + " mm" : "",
    ),
    T(
      "请核对安装条件并报价。",
      "Please check installation and quote.",
      "Mohon cek pemasangan dan berikan penawaran.",
    ),
  ]
    .filter(Boolean)
    .join(" · ");
}
