import {topics} from "../knowledge/topics.js";
import { cabinetWidth, isEs48 } from "../es48";

function es48Comparison(product, find, T, link) {
  if (!isEs48(product.id)) return "";
  const a = find("es48a");
  const b = find("es48b");
  const other = product.id === a.id ? b : a;
  const widthA = cabinetWidth(a.dimensions);
  const widthB = cabinetWidth(b.dimensions);
  const storageDifference = b.storage - a.storage;
  return `<section class="guide-block model-comparison">
    <h3>${T("ES-48A 和 ES-48B 怎么选？", "How do the ES-48A and ES-48B compare?", "Pilih ES-48A atau ES-48B?")}</h3>
    <p>${T(
      `吧台空间：ES-48A 宽 ${widthA} 毫米，比宽 ${widthB} 毫米的 ES-48B 窄 ${widthB - widthA} 毫米。安装时还要预留散热和维护空间。`,
      `Counter space: the ES-48A is ${widthA} mm wide, ${widthB - widthA} mm narrower than the ${widthB} mm ES-48B. Allow extra clearance for ventilation and servicing.`,
      `Ruang meja: lebar ES-48A ${widthA} mm, lebih ramping ${widthB - widthA} mm dibanding ES-48B yang lebarnya ${widthB} mm. Sisakan ruang untuk ventilasi dan perawatan.`,
    )}</p>
    <p class="mt16">${T(
      `高峰用冰：ES-48A 可储冰 ${a.storage} 公斤，ES-48B 可储冰 ${b.storage} 公斤，多 ${storageDifference} 公斤。先核对最忙一小时要取多少冰，再比较两款的日产量。`,
      `Peak demand: the ES-48A stores ${a.storage} kg of ice and the ES-48B stores ${b.storage} kg, an extra ${storageDifference} kg. Check how much ice you serve in your busiest hour, then compare daily output.`,
      `Saat jam sibuk: ES-48A menampung ${a.storage} kg es, sedangkan ES-48B menampung ${b.storage} kg, atau ${storageDifference} kg lebih banyak. Hitung kebutuhan pada jam tersibuk, lalu bandingkan produksi hariannya.`,
    )}</p>
    ${link("product", T(`查看 ${other.code} 规格`, `View ${other.code} specifications`, `Lihat spesifikasi ${other.code}`), "text", other.id)}
    <h3 class="mt24">${T("咖啡店采购示例：每天 200 杯需要多少冰？", "Café buying example: how much ice for 200 drinks a day?", "Contoh untuk kafe: berapa banyak es untuk 200 gelas sehari?")}</h3>
    <p>${T("假设每杯使用 150 克冰，200 杯饮品合计需要 30 公斤冰。这个估算只包含饮品用冰。选机时还要计入融冰损耗，并核对最忙一小时的取冰需求、储冰量和补冰速度。", "Assuming 150 g of ice per drink, 200 drinks use 30 kg of ice. This estimate covers drinks only. Allow for melting, then check storage and replenishment against demand during your busiest hour.", "Jika setiap gelas memakai 150 g es, 200 gelas membutuhkan 30 kg es untuk minuman saja. Tambahkan cadangan untuk es yang mencair, lalu bandingkan kapasitas penyimpanan dan kecepatan produksi dengan kebutuhan pada jam tersibuk.")}</p>
    <div class="flex mt16">${link("solutions", T("估算我的用冰量", "Estimate my ice demand", "Hitung kebutuhan es saya"), "text")}
      <a class="btn text" href="https://www.youtube.com/watch?v=KwL_g0VClwU" target="_blank" rel="noopener noreferrer">${T("观看 SOOCOOL ES-48B 官方演示", "Watch the official ES-48B demonstration", "Tonton demo resmi ES-48B")}</a>
    </div>
  </section>`;
}

export function productPage({
  priceSlot,
  dimensions,
  T,
  esc,
  path,
  link,
  find,
  state,
  route,
  heading,
  btn,
  cta,
  art,
  specs,
  productDesc,
  productTitle,
  productionNote,
  categoryName,
  inlet,
  guideBody,
  notFound,
}) {
  const p = find(route.id);
  if (!p) return notFound();
  const topic = topics.find(([slug,ids])=>slug.startsWith("compare-") && ids.split(" ").includes(p.id)) || topics.find(([,ids])=>ids.split(" ").includes(p.id));
  return `<div class="wrap"><div class="page-heading"><div class="crumb"><a href="${path("products")}">${T("产品中心", "Products", "Produk")}</a><span>/</span>${p.code}</div></div><section class="product-detail-top"><div class="detail-art">${art(p, true)}${p.sharedPhoto ? `<span class="art-label">${T("同系列外观", "Series appearance", "Tampilan seri")}</span>` : ""}</div><div class="detail-info"><span class="kicker">${categoryName(p)}</span><h1>${p.code}</h1><h2>${productTitle(p)}</h2><p class="lead">${productDesc(p)}</p>${priceSlot(p)}<div class="spec-mini"><div><small>${T("制冰量", "Daily production", "Kapasitas Produksi Es")}</small><strong>${p.production}<small> kg / 24h</small></strong></div><div><small>${T("储冰量", "Ice storage", "Kapasitas Penampung Es")}</small><strong>${p.storage}<small> kg</small></strong></div>${p.power ? `<div><small>${T("整机功率", "Machine power", "Daya mesin")}</small><strong>${p.power}<small> W</small></strong></div>` : ""}</div><div class="tech-points"><span>${inlet(p)}</span>${p.voltage ? `<span>${p.voltage}</span>` : ""}${p.iceSize ? `<span>${dimensions(p.iceSize)}</span>` : ""}</div><div class="flex mt24">${btn(T("咨询报价", "Request a quotation", "Minta penawaran"), "product-inquiry", p.id)}${btn(T("加入对比", "Add to comparison", "Tambahkan perbandingan"), "compare", p.id, "secondary", "compare")}</div>${p.id === "es12b" ? `<p class="mt16"><a class="btn text" href="https://id.my-best.com/32318" target="_blank" rel="noopener noreferrer">${T("在 mybest 印尼制冰机选购指南中查看 ES-12B", "See the ES-12B in mybest Indonesia’s ice maker guide", "Lihat ES-12B dalam panduan mesin pembuat es batu dari mybest Indonesia")}</a></p>` : ""}<p class="note mt24">${productionNote()}</p></div></section><div class="tabs" role="tablist">${[
    ["specs", T("产品参数", "Specifications", "Spesifikasi")],
    ["installation", T("安装准备", "Installation", "Pemasangan")],
    ["downloads", T("产品资料", "Documents", "Dokumen")],
  ]
    .map(
      ([id, n]) =>
        `<button role="tab" aria-selected="${state.tab === id}" data-action="detail-tab" data-value="${id}" class="${state.tab === id ? "active" : ""}">${n}</button>`,
    )
    .join("")}</div><div class="detail-body">${
    state.tab === "specs"
      ? `<table class="spec-table">${specs(p)
          .map(
            ([k, v]) => `<tr><th scope="row">${k}</th><td>${esc(v)}</td></tr>`,
          )
          .join(
            "",
          )}</table>${p.iceImage ? `<div class="tech-points mt24"><img src="${esc(p.iceImage)}" alt="${T("冰块尺寸", "Ice dimensions", "Dimensi es")} ${dimensions(p.iceSize)}" style="width:180px;height:180px;object-fit:contain;border-radius:12px" loading="lazy"></div>` : ""}<p class="note mt16">${T("采购前可联系团队核对电气、安装与配套要求。设备铭牌和随箱说明书适用于具体设备。", "Contact our team before purchasing to check electrical, installation and accessory requirements. The nameplate and supplied manual apply to the exact machine.", "Hubungi tim sebelum membeli untuk memeriksa listrik, pemasangan, serta aksesori. Papan nama mesin dan buku petunjuk yang disertakan dalam kemasan berlaku untuk mesin yang bersangkutan.")}</p>${es48Comparison(p, find, T, link)}`
      : state.tab === "installation"
        ? guideBody("installation")
        : `<h3>${T("产品规格与使用资料", "Specifications and guides", "Spesifikasi dan panduan")}</h3><p class="lead mt16">${T("下载此型号的规格摘要，或查看安装与日常维护指南。", "Download this model’s specification sheet or view installation and care guides.", "Unduh lembar spesifikasi model ini atau baca panduan pemasangan serta perawatan.")}</p><div class="flex mt24">${btn(T("下载规格摘要", "Download specifications", "Unduh spesifikasi"), "download-product", p.id, "secondary", "download")}${btn(T("安装准备指南", "Installation guide", "Panduan pemasangan"), "guide", "installation", "text", "book")}${btn(T("日常维护指南", "Care guide", "Panduan perawatan"), "guide", "care", "text", "book")}</div>`
  }</div><div class="flex mt24">
  ${topic ? `<a class="btn text" href="${path("resources")}#${topic[0]}">${T(topic[2],topic[4],topic[6])} →</a>` : ""}
  <a class="btn text" href="${path("solutions")}?model=${p.id}#cost">${T("试算制冰成本","Estimate ice costs","Hitung biaya es")} →</a></div><section class="section tight">${cta(true)}</section></div>`;
}
