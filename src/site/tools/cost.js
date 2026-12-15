import { field, action } from "./selector.js";
import { cost, limit } from "./rules.js";
import { priceText } from "./prices.js";
export const blankCost = () => ({ model: "", meter: false });
export const money = (n) => "Rp " + Math.round(n).toLocaleString("id-ID");
export function calculator(c) {
  const { state, T, PRODUCTS, find } = c,
    v = state.roi,
    p = find(v.model);
  const num = (k, title, min = 0, max = 1e12, step = "any") =>
    field(k, title, v, min, max, step);
  const ref = priceText(state.prices[v.model], T);
  return `<section id="cost" class="calc-box"><div class="tool-bar"><h2>${T("自制冰还是外购冰？", "Make or buy ice?", "Buat es sendiri atau beli?")}</h2>${action("clear-cost", T("清空试算", "Clear estimate", "Hapus simulasi"), "text")}</div>
 <p class="lead mt16">${T("比较每月现金支出和静态回本期。仅在当前页面计算，请使用当地实际到店价和费用。", "Compare monthly costs and simple payback. Enter actual delivered prices and expenses. All calculations stay on this page.", "Bandingkan biaya bulanan dan waktu balik modal sederhana. Gunakan harga es sampai lokasi dan biaya aktual. Perhitungan hanya di halaman ini.")}</p>
 <div class="cost-layout"><div>
 <label class="field">${T("设备", "Machine", "Mesin")}<select data-field="model"><option value="">${T("手动试算", "Manual estimate", "Simulasi manual")}</option>${PRODUCTS.map((x) => `<option value="${x.id}" ${v.model === x.id ? "selected" : ""}>${x.code} · ${x.production} kg / 24 h</option>`).join("")}</select></label>
 ${p ? `<p class="note mt16"><span data-price="${v.model}">${ref}</span>${T("请填实际报价", "Enter your quote", "Masukkan harga penawaran")} · ${T("更换型号后请重填替代量和设备费用。", "Re-enter replacement and costs when changing models.", "Isi ulang jumlah pengganti dan biaya saat mengganti model.")}</p>` : ""}
 <div class="cost-grid">
 ${num("use", T("日用冰量（kg）", "Daily ice (kg)", "Es harian (kg)"), 0.001, 100000)}
 ${num("replace", T("每天可替代外购量（kg）", "Purchases replaced (kg/day)", "Es yang diganti (kg/hari)"), 0, 100000)}
 ${num("unit", T("外购到店价（Rp/kg）", "Delivered ice (Rp/kg)", "Harga sampai lokasi (Rp/kg)"), 1)}
 ${num("days", T("月营业天数", "Days open per month", "Hari buka per bulan"), 1, 31, 1)}
 ${num("investment", T("含运装初始投入（Rp）", "Installed cost incl. freight (Rp)", "Investasi termasuk kirim dan pasang (Rp)"), 1)}
 ${num("upkeep", T("月耗材、维护等（Rp）", "Other monthly costs (Rp)", "Biaya lain per bulan (Rp)"))}
 </div><div class="tool-bar mt16"><h3>${T("新增水电费", "Added utilities", "Tambahan air dan listrik")}</h3>${action("meter", v.meter ? T("按月费填", "Use total", "Isi total") : T("按用量算", "Use consumption", "Dari pemakaian"), "text")}</div>
 <div class="cost-grid">${
   v.meter
     ? [
         num("kwh", T("月用电（kWh）", "Monthly kWh", "kWh per bulan")),
         num("tariff", T("电价", "Electricity", "Listrik") + " (Rp/kWh)"),
         num("m3", T("月用水（m³）", "Monthly m³", "m³ per bulan")),
         num("waterRate", T("水价", "Water", "Air") + " (Rp/m³)"),
       ].join("")
     : num(
         "utilities",
         T("月水电总额（Rp）", "Monthly total (Rp)", "Total bulanan (Rp)"),
       )
 }</div>
 </div><div id="cost-result" aria-live="polite">${costResult(c)}</div></div>
 <p class="note mt24">${T("月节省 = 每月外购总额 −（剩余外购额 + 水电费 + 其他新增费用）。静态回本期 = 初始投入 ÷ 月节省。假设用量和价格不变，未计融资、折现与残值。实际产量和收益需实测。", "Monthly savings = all purchased ice − (remaining purchases + utilities + other added costs). Simple payback = investment ÷ monthly savings. Assumes fixed use and prices, ignoring financing, discounting and resale. Verify actual output and savings.", "Penghematan bulanan = biaya beli seluruh es − (sisa pembelian + air dan listrik + biaya tambahan). Waktu balik modal = investasi ÷ penghematan bulanan. Pemakaian dan harga dianggap tetap, tanpa pembiayaan, diskonto atau nilai jual kembali. Verifikasi hasil di lokasi.")}</p></section>`;
}
export function costResult({ T, state, find }) {
  const v = state.roi,
    p = find(v.model),
    r = cost(v, p);
  if (r.error)
    return `<div class="cost-hint"><h3>${T("三年支出对比", "Three-year comparison", "Perbandingan biaya tiga tahun")}</h3><p class="mt16">${r.error === "capacity" ? T("可替代量超过设备标称上限。", "Replacement exceeds rated output.", "Jumlah pengganti melebihi kapasitas mesin.") + " " + limit(p) + " kg / 24 h" : T("请填全费用，无额外费用填 0。营业天数为 1–31 天，日用量、单价和投入须为正，替代量不能超过日用量。", "Fill in every cost, using 0 when none. Use 1–31 whole days, positive demand, price and investment. Replacement cannot exceed use.", "Isi semua biaya, gunakan 0 bila tidak ada. Masukkan 1–31 hari, kebutuhan, harga dan investasi positif. Jumlah pengganti tidak boleh melebihi pemakaian.")}</p></div>`;
  const buy = T("全部外购", "Buy all", "Beli semua"),
    own = T("设备方案", "With machine", "Dengan mesin");
  const max = Math.max(r.buy * 36, r.own * 36 + v.investment);
  const y = (x) => 150 - (135 * x) / max;
  const months = T("个月", "months", "bulan");
  return `<div class="tool-bar cost-sum"><div>${T("每月净节省", "Monthly savings", "Hemat per bulan")}<strong>${money(r.saving)}</strong></div><div>${T("静态回本期", "Simple payback", "Balik modal")}<strong>${r.months ? (r.months < 0.1 ? "&lt; 0.1" : r.months.toFixed(1)) + " " + months : T("无回本期", "No payback", "Tidak balik modal")}</strong></div></div>
 <dl>${[
   [buy + " / " + T("月", "month", "bulan"), r.buy],
   [own + " / " + T("月", "month", "bulan"), r.own],
   [
     T("其中仍需外购", "Of which still purchased", "Termasuk sisa pembelian"),
     r.remaining,
   ],
   [
     T(
       "三年累计净节省",
       "Net savings in 3 years",
       "Penghematan bersih 3 tahun",
     ),
     r.net,
   ],
 ]
   .map(
     ([l, n]) =>
       `<div class="tool-bar"><dt>${l}</dt><dd>${money(n)}</dd></div>`,
   )
   .join("")}</dl>
 <h3 class="mt24">${T("累计支出（Rp）", "Cumulative cost (Rp)", "Biaya kumulatif (Rp)")}</h3>
 <svg class="spending" viewBox="0 0 360 180" role="img" aria-label="${buy} ${money(36 * r.buy)}, ${own} ${money(36 * r.own + v.investment)}">
 ${[0, 12, 24, 36].map((n) => `<path d="M${18 + 9 * n} 10V150" stroke="#ccdfef"/><text x="${18 + 9 * n}" y="170" text-anchor="middle">${n}</text>`).join("")}
 <path d="M18 150L342 ${y(36 * r.buy)}" stroke="#517694" stroke-dasharray="6 4" stroke-width="3"/>
 <path d="M18 ${y(v.investment)}L342 ${y(v.investment + 36 * r.own)}" stroke="#0474bc" stroke-width="3"/></svg>
 <p class="note">0–36 ${months} · ${T("含初始投入", "Includes initial investment", "Termasuk investasi awal")}</p>
 <p>┄ ${buy} · ${money(r.buy * 36)}</p><p style="color:#0563a1">━ ${own} · ${money(v.investment + r.own * 36)}</p>`;
}
