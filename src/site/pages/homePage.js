export function homePage({
  T,
  t,
  I,
  find,
  SCENARIOS,
  heroCarousel,
  iceSceneMarkup,
  buyerFeedback,
  sectionHead,
  link,
  stores,
  card,
  cta,
}) {
  return `<div class="wrap home-page"><section class="hero home-band"><div class="hero-copy"><div class="eyebrow">${T("家用与商用制冰机", "Home & commercial ice makers", "Mesin Pembuat Es untuk Rumah Tangga dan Usaha")}</div><h1>${T('随时有冰用，<br><span class="em">忙时更省心。</span>', 'Ice when you need it.<br><span class="em">Less worry when it’s busy.</span>', 'Es selalu tersedia.<br><span class="em">Lebih praktis saat sedang ramai.</span>')}</h1><p class="lead">${T("为家庭、咖啡店或餐厅选制冰机，先比较日产冰量和储冰量。需要特殊型号或配置，也可以联系我们定制。", "Choose an ice maker for your home, café or restaurant. Compare daily ice production and storage capacity, or contact us for a custom model.", "Tersedia mesin pembuat es untuk rumah tangga, usaha, dan tipe terpisah. Pilih mesin sesuai kebutuhan es Anda. Untuk model atau spesifikasi lain, silakan hubungi kami untuk menyesuaikannya dengan kebutuhan Anda.")}</p><div class="hero-actions">${link("products", T("查看产品", "Explore products", "Lihat Produk"), "primary")}${link("solutions", T("制冰机选型指南", "Ice maker buying guide", "Pilih Mesin Sesuai Kebutuhan"), "secondary")}</div><div class="hero-stores"><span>${T("官方店铺", "Shop online", "Toko Resmi")}</span>${stores()}</div><div class="hero-micro"><span>${I("factory")}${T("研发与制造", "R&D & manufacturing", "Riset dan Produksi")}</span><span>${I("pin")}${T("印尼团队", "Indonesia team", "Tim Indonesia")}</span><span>${I("tool")}${T("使用与售后支持", "Product support", "Dukungan Penggunaan dan Purnajual")}</span></div></div>${iceSceneMarkup("hero-ice")}</section><div class="trust-strip home-band">${[
    [
      "snow",
      T("多种机型", "A machine for your needs", "Beragam Pilihan Mesin"),
      T(
        "家用 · 商用 · 项目",
        "Home · business · projects",
        "Penggunaan Rumah Tangga, Usaha, dan Proyek",
      ),
    ],
    [
      "layers",
      T("按需定制", "Customisation", "Bisa Disesuaikan dengan Kebutuhan Anda"),
      T(
        "不限目录机型，按需求沟通",
        "Custom models and configurations",
        "Pilihan model tidak terbatas pada katalog. Sampaikan kebutuhan Anda kepada kami.",
      ),
    ],
    [
      "pin",
      T("立足印尼", "Based in Indonesia", "Berbasis di Indonesia"),
      T(
        "销售咨询与使用支持",
        "Sales advice & product support",
        "Konsultasi pembelian dan dukungan penggunaan.",
      ),
    ],
    [
      "people",
      T("采购与合作", "Purchasing & partnerships", "Pembelian dan Kerja Sama"),
      T(
        "经销 · 项目 · OEM",
        "Distribution · projects · OEM",
        "Distribusi, proyek, dan OEM.",
      ),
    ],
  ]
    .map(
      ([ic, h, p]) =>
        `<div class="trust-item">${I(ic)}<div><strong>${h}</strong><small>${p}</small></div></div>`,
    )
    .join(
      "",
    )}</div><section class="section home-range">${sectionHead(T("产品系列", "Our ice makers", "Pilihan mesin es"), T("家用、商用、分体机，都能找到合适的。", "The right ice maker, for home or business.", "Temukan Mesin Pembuat Es yang Sesuai untuk Rumah atau Usaha, Termasuk Tipe Terpisah."), T("先看使用场景，再比较产能、储冰量和进水方式。", "Start with where you’ll use it. Then compare output, storage and water supply.", "Tentukan dulu tempat dan kebutuhan penggunaannya. Setelah itu, bandingkan kapasitas produksi es, kapasitas penampung es, dan cara pengisian air."), link("products", T("全部产品", "All products", "Semua produk")))}<div class="range-showcase">${[
    [
      "es48b",
      "commercial",
      T("商用制冰机", "Commercial ice makers", "Mesin Pembuat Es untuk Usaha"),
      T(
        "门店忙起来，也有冰可用。",
        "Ready for a busy day at your shop.",
        "Es tetap tersedia saat toko sedang ramai.",
      ),
    ],
    [
      "es12b",
      "home",
      T("家用制冰机", "Countertop ice makers", "Mesin Pembuat Es untuk Rumah Tangga"),
      T(
        "在家喝点冰的，随时做。",
        "Fresh ice for a drink at home.",
        "Buat es untuk minuman di rumah kapan saja.",
      ),
    ],
    [
      "es200f",
      "modular",
      T("分体式制冰机", "Modular ice makers", "Mesin Pembuat Es Tipe Terpisah"),
      T(
        "用冰量大，就选大容量。",
        "More capacity for a larger ice supply.",
        "Pilih kapasitas besar jika kebutuhan es Anda banyak.",
      ),
    ],
  ]
    .map(
      ([id, type, category, title]) =>
        `<div class="range-slot range-${type}"><div class="range-heading"><span>${category}</span><h3>${title}</h3></div>${card(find(id))}</div>`,
    )
    .join(
      "",
    )}</div></section><section class="split-feature home-selector home-band"><div class="feature-copy"><h2>${T("用多少冰，<br>就选多大的机器。", "How much ice do you use?<br>Let’s find the right size.", "Pilih Kapasitas Mesin<br>Sesuai Kebutuhan Es Anda.")}</h2><p class="lead">${T("店里每天卖多少杯、最忙的时候用多少冰、机器放在哪里？把这些告诉我们，再一起看看产能、储冰量和进水方式。", "How many drinks do you sell, how much ice do you need at peak time, and where will the machine go? Share these details and we’ll help check output, storage and water supply.", "Berapa banyak minuman yang terjual setiap hari? Berapa banyak es yang dibutuhkan saat paling ramai? Di mana mesin akan ditempatkan? Beri tahu kami agar kami dapat membantu menentukan kapasitas produksi, kapasitas penampung es, dan cara pengisian air yang sesuai.")}</p><div class="quick-industries">${SCENARIOS.map((s) => `<button data-action="scenario-go" data-value="${s.id}">${t(s.name)}</button>`).join("")}</div><div class="mt24">${link("solutions", T("使用选型工具", "Open selection tools", "Gunakan Alat Pemilihan Mesin"), "white")}</div></div>${heroCarousel()}</section><section class="section home-manufacturing home-band"><div><h2>${T("在中国生产，<br>在印尼为您服务。", "Manufactured in China.<br>Supported in Indonesia.", "Diproduksi di Tiongkok,<br>Melayani Anda di Indonesia.")}</h2><p class="lead">${T("中国团队负责研发与制造，印尼团队提供选购与使用支持。型号、安装条件或售后问题，都可以直接联系我们。", "Our China teams develop and manufacture the equipment. Our Indonesia team helps with purchasing, installation requirements and product support.", "Tim di Tiongkok menangani pengembangan dan produksi mesin, sedangkan tim di Indonesia membantu pemilihan produk, kebutuhan pemasangan, dan penggunaan. Hubungi kami jika Anda memiliki pertanyaan tentang model, persyaratan pemasangan, atau layanan purnajual.")}</p>${link("about", T("了解 SOOCOOL", "About SOOCOOL", "Tentang SOOCOOL"))}</div><div class="manufacturing-photos"><figure><img src="/assets/factory-jiumai.webp" width="354" height="199" loading="lazy" alt="${T("宁波久迈电器生产现场", "Ningbo Jiumai production facility", "Fasilitas produksi Ningbo Jiumai")}"><figcaption>${T("宁波久迈电器 · 整机制造", "Ningbo Jiumai · machine manufacturing", "Ningbo Jiumai · manufaktur mesin")}</figcaption></figure><figure><img src="/assets/factory-haoyuan.webp" width="297" height="193" loading="lazy" alt="${T("宁波皓源智能科技生产现场", "Ningbo Haoyuan production facility", "Fasilitas produksi Ningbo Haoyuan")}"><figcaption>${T("宁波皓源智能科技 · 控制研发", "Ningbo Haoyuan · control development", "Ningbo Haoyuan · pengembangan kontrol")}</figcaption></figure></div></section><section class="section home-services">${sectionHead(T("选购与服务", "Purchasing & support", "Pembelian & dukungan"), T("选购、安装、维护，都可以找我们。", "Help with purchasing, installation and care.", "Kami Siap Membantu Pembelian, Pemasangan, dan Perawatan."))}<div class="cards three">${[
    [
      "partners",
      "people",
      T("批量采购与 OEM", "Bulk purchasing & OEM", "Pembelian Grosir dan OEM"),
      T(
        "按型号、台数和收货城市报价，沟通品牌与包装需求。",
        "Request a quote by model, quantity and city. Discuss branding and packaging.",
        "Minta penawaran berdasarkan model, jumlah unit, dan kota tujuan. Kami juga dapat mendiskusikan kebutuhan merek dan kemasan.",
      ),
    ],
    [
      "support",
      "tool",
      T("安装与售后", "Installation & service", "Pemasangan dan Purnajual"),
      T(
        "核对供排水、配电和设备空间，提交设备问题与购买信息。",
        "Check water, power and space. Share machine issues and purchase information.",
        "Pastikan sambungan air, saluran pembuangan, listrik, dan ruang untuk mesin sesuai. Jika ada masalah, sampaikan informasi mesin dan pembelian kepada kami.",
      ),
    ],
    [
      "resources",
      "book",
      T("产品目录与指南", "Catalogue & guides", "Katalog dan Panduan"),
      T(
        "下载完整型号目录，阅读选型、安装和日常维护指南。",
        "Download the model catalogue and read selection, installation and care guides.",
        "Unduh katalog lengkap model produk serta panduan pemilihan, pemasangan, dan perawatan harian.",
      ),
    ],
  ]
    .map(
      ([pg, ic, h, p]) =>
        `<article class="simple-card"><div class="icon-box">${I(ic)}</div><h3>${h}</h3><p>${p}</p>${link(pg, T("查看内容", "Explore", "Lihat informasi"))}</article>`,
    )
    .join(
      "",
    )}</div></section><div class="home-reviews home-band">${buyerFeedback()}</div><div class="home-contact">${cta()}</div></div>`;
}
