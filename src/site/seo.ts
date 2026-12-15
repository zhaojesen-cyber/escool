import { cabinetWidth, isEs48 } from "./es48";
import {
  getPagePath,
  getLocalizedPagePath,
  locales,
  products,
  type Locale,
  type SitePageContext,
} from "./routes";
const names: Record<string, Record<Locale, string>> = {
  home: {
    zh: "家用与商用制冰设备",
    en: "Home & commercial ice makers",
    id: "Mesin es batu untuk rumah dan usaha",
  },
  products: { zh: "产品中心", en: "Ice makers", id: "Produk mesin es" },
  "ice-maker-guide": {
    zh: "制冰机选型指南：日产冰量、储冰量与安装条件",
    en: "Ice maker buying guide: daily output, ice storage and installation",
    id: "Panduan memilih mesin es batu: produksi, penyimpanan, dan pemasangan",
  },
  solutions: {
    zh: "选型与用冰方案",
    en: "Ice supply & model selection",
    id: "Pemilihan mesin es batu untuk kafe, restoran, dan rumah",
  },
  partners: {
    zh: "采购与品牌合作",
    en: "Purchasing & OEM partnerships",
    id: "Pembelian & kemitraan OEM",
  },
  about: { zh: "关于 SOOCOOL", en: "About SOOCOOL", id: "Tentang SOOCOOL" },
  support: {
    zh: "安装与售后支持",
    en: "Installation & product support",
    id: "Pemasangan & purnajual",
  },
  resources: {
    zh: "制冰机采购问答、型号对比与产品目录",
    en: "Ice maker buying questions, comparisons and catalogue",
    id: "Panduan membeli mesin es batu, perbandingan model dan katalog",
  },
  contact: {
    zh: "联系印尼团队",
    en: "Contact our Indonesia team",
    id: "Hubungi tim Indonesia",
  },
  "404": {
    zh: "页面未找到",
    en: "Page not found",
    id: "Halaman tidak ditemukan",
  },
};
const selectionDescriptions = {
  resources: {
    zh: "比较桶装水制冰机、咖啡店用冰量、储冰量、自制与外购成本，以及多店批采的安装和报价要求。",
    en: "Compare bottled-water ice makers, café demand, bin capacity, the cost of making or buying ice, and installation and quote requirements for multiple stores.",
    id: "Bandingkan mesin es untuk air galon, kebutuhan kafe, kapasitas bak, biaya membuat atau membeli es, serta pemasangan dan penawaran untuk banyak gerai.",
  },
  solutions: {
    zh: "咖啡店每天卖 200 杯饮品，需要多少冰？用杯量和每杯加冰量估算需求，再按高峰用量、储冰量和安装条件比较机型。",
    en: "How much ice does a café serving 200 drinks a day need? Estimate your daily and peak-hour demand, then compare ice makers by capacity and installation requirements.",
    id: "Berapa kebutuhan es untuk kafe yang menjual 200 gelas sehari? Hitung kebutuhan harian dan jam sibuk, lalu bandingkan kapasitas dan pemasangan mesin es batu.",
  },
  "ice-maker-guide": {
    zh: "了解如何估算日产冰需求、核对高峰储冰量，并在购买制冰机前确认进排水、电源和安装空间。",
    en: "Learn how to estimate daily ice demand, check storage for peak hours and confirm water, drainage, power and space before choosing an ice maker.",
    id: "Pelajari cara menghitung kebutuhan es harian, memeriksa kapasitas penyimpanan saat jam sibuk, serta menyiapkan air, drainase, listrik, dan ruang pemasangan.",
  },
};
export function resolveSiteUrl(
  value = process.env.SITE_URL || "https://escool.id",
): string {
  const url = new URL(value);
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  )
    throw new Error("SITE_URL must be an HTTPS origin");
  return url.origin;
}
export function getPageSeo(page: SitePageContext, siteUrl: string) {
  const product = products.find((item) => item.id === page.id);
  const label =
    page.page === "product" && product
      ? `${product.code} · ${{ zh: "制冰机", en: "Ice maker", id: "Mesin es" }[page.locale]}`
      : names[page.page][page.locale];
  const generic = {
    zh: "SOOCOOL 家用、台式、商用与分体式制冰设备。查看型号、日产量、储冰量和安装要求，联系印尼团队咨询选型、采购与报价。",
    en: "SOOCOOL countertop, commercial and modular ice makers. Explore models, daily production, storage and installation. Contact our Indonesia team for product selection and quotations.",
    id: "Mesin es meja, komersial, dan modular SOOCOOL. Lihat model, produksi harian, penyimpanan, dan pemasangan. Hubungi tim Indonesia untuk pemilihan mesin serta penawaran.",
  };
  const pageSummary = page.page === "solutions" || page.page === "ice-maker-guide" || page.page === "resources"
    ? selectionDescriptions[page.page][page.locale]
    : `${label}. ${generic[page.locale]}`;
  const description = product
    ? `${product.code}: ${product.production} kg / 24h · ${product.storage} kg. ${generic[page.locale]}`
    : pageSummary;
  return {
    title: `${label} | SOOCOOL (Escool)`,
    description,
    ...(page.page === "product" && product && isEs48(product.id) ? es48SearchCopy(product, page.locale) : {}),
    url: siteUrl + getPagePath(page),
    image: siteUrl + (product?.image || "/assets/product-row-8.webp"),
    alternates: locales.map((locale) => ({
      locale,
      href: siteUrl + getLocalizedPagePath(page, locale),
    })),
  };
}
function es48SearchCopy(product: (typeof products)[number], locale: Locale) {
  const output = product.production.replace("-", "–");
  const width = cabinetWidth(product.dimensions);
  const brand = `SOOCOOL ${product.code}`;
  return {
    title: {
      id: `Mesin Es Batu Komersial ${output} kg per Hari | ${brand}`,
      en: `Commercial Ice Maker, ${output} kg/day | ${brand}`,
      zh: `商用制冰机，每日产冰 ${output} 公斤 | ${brand}`,
    }[locale],
    description: {
      id: `${brand} memproduksi ${output} kg es per hari, dengan penyimpanan ${product.storage} kg dan lebar ${width} mm. Bandingkan kapasitas dan ukuran sebelum meminta penawaran.`,
      en: `${brand} produces ${output} kg of ice per day, stores ${product.storage} kg and measures ${width} mm wide. Compare capacity and counter space before requesting a quote.`,
      zh: `${brand} 每日产冰 ${output} 公斤，储冰 ${product.storage} 公斤，机身宽 ${width} 毫米。可按吧台空间和高峰用冰量比较机型，联系印尼团队获取报价。`,
    }[locale],
  };
}
export function getStructuredData(
  page: SitePageContext,
  siteUrl: string,
): unknown[] {
  const seo = getPageSeo(page, siteUrl);
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "SOOCOOL",
    legalName: "PT ESCOOL ELECTRONIC INDONESIA",
    url: siteUrl,
    telephone: "+62-852-8100-8881",
    email: "nianze1010@gmail.com",
    sameAs: [
      "https://shopee.co.id/soocool.mall",
      "https://www.tiktok.com/@soocool.indonesia",
      "https://www.instagram.com/soocool.indonesia",
      "https://www.youtube.com/@SOOCOOL.INDONESIA",
      "https://www.facebook.com/profile.php?id=61581101786961",
    ],
  };
  const product = products.find((item) => item.id === page.id);
  if (page.page !== "product" || !product)
    return [
      organization,
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: seo.title,
        url: seo.url,
        inLanguage: page.locale,
      },
    ];
  return [
    organization,
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: `SOOCOOL ${product.code}`,
      model: product.code,
      image: seo.image,
      description: seo.description,
      url: seo.url,
      brand: { "@type": "Brand", name: "SOOCOOL" },
      additionalProperty: [
        {
          "@type": "PropertyValue",
          name: "Daily production",
          value: `${product.production} kg / 24h`,
        },
        {
          "@type": "PropertyValue",
          name: "Ice storage",
          value: `${product.storage} kg`,
        },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: names.products[page.locale],
          item:
            siteUrl +
            getLocalizedPagePath(
              { ...page, page: "products", id: "" },
              page.locale,
            ),
        },
        { "@type": "ListItem", position: 2, name: product.code, item: seo.url },
      ],
    },
  ];
}
