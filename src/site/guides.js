"use strict";
export const GUIDES = {
  sizing: {
    title: [
      "制冰机选型指南",
      "Choosing an ice maker",
      "Panduan memilih mesin es",
    ],
    intro: [
      "先算每天用多少冰，再看高峰时段能否够用。机器日产量与储冰量需要一起考虑。",
      "Start with daily consumption, then check the busiest hours. Production and storage capacity work together.",
      "Hitung pemakaian harian, lalu periksa kebutuhan pada jam sibuk. Kapasitas produksi dan penyimpanan perlu dinilai bersama.",
    ],
    sections: [
      {
        id: "daily-demand",
        h: [
          "计算每日用冰量",
          "Calculate daily demand",
          "Hitung kebutuhan harian",
        ],
        p: [
          "饮品门店可用“每日杯数 × 每杯加冰克数 ÷ 1000”估算公斤数。厨房、食材处理和员工用冰需要另加。记录营业日与周末的差异，预留清洁停机与需求增长的余量。",
          "For beverages, estimate kilograms as drinks per day × grams of ice per drink ÷ 1,000. Add kitchen, food preparation and staff use separately. Account for weekends, cleaning downtime and growth.",
          "Untuk minuman, hitung kilogram dengan jumlah minuman per hari × gram es per minuman ÷ 1.000. Tambahkan kebutuhan dapur, pengolahan bahan, dan staf. Perhitungkan akhir pekan, waktu pembersihan, dan pertumbuhan usaha.",
        ],
      },
      {
        id: "peak-storage",
        h: [
          "核对高峰储冰量",
          "Check storage for peak demand",
          "Periksa penyimpanan saat jam sibuk",
        ],
        p: [
          "日产量并不等于每小时都能取到同样多的冰。查看最忙的一小时需要多少冰、营业前能储备多少冰，以及补冰速度。储冰桶用于暂存冰块，不应按冷冻柜使用。",
          "Daily capacity does not guarantee immediate availability at every hour. Check the busiest hour, ice held before service and replenishment speed. An ice bin holds ice temporarily; it should not be treated as a freezer.",
          "Kapasitas harian tidak menjamin es langsung tersedia setiap saat. Periksa jam tersibuk, stok sebelum buka, dan kecepatan pengisian kembali. Bak es menampung es sementara dan tidak boleh dianggap sebagai freezer.",
        ],
      },
      {
        id: "installation",
        h: [
          "按现场条件比较型号",
          "Compare models for your site",
          "Bandingkan model sesuai lokasi",
        ],
        p: [
          "把机器尺寸、开门与取冰空间、进水方式、排水和散热通道一起核对。炎热环境、进水温度和连续营业会影响实际产能。购买前向团队说明所在城市与设备放置位置。",
          "Check dimensions, access for opening and dispensing, inlet type, drainage and ventilation together. Hot surroundings, water temperature and operating patterns affect actual output. Share your city and placement details before ordering.",
          "Periksa dimensi, ruang membuka dan mengambil es, cara pengisian air, drainase, dan ventilasi. Lingkungan panas, suhu air, dan pola operasi memengaruhi produksi nyata. Sampaikan kota serta lokasi penempatan sebelum memesan.",
        ],
      },
      {
        id: "purchasing",
        h: [
          "确认采购与安装安排",
          "Confirm purchasing and installation",
          "Pastikan pembelian dan pemasangan",
        ],
        p: [
          "报价时提供型号、台数、收货城市和期望到货日期；安装前提供供水、排水、电源与现场照片。货款、税费、运输、安装和保修范围以书面报价及订单约定为准。",
          "For a quotation, provide model, quantity, delivery city and target arrival date. Before installation, share water, drainage, electrical and site photographs. Payment, tax, freight, installation and warranty follow the written quotation and order.",
          "Untuk penawaran, berikan model, jumlah unit, kota tujuan, dan tanggal kedatangan. Sebelum pemasangan, kirim informasi air, drainase, listrik, dan foto lokasi. Pembayaran, pajak, ongkir, pemasangan, dan garansi mengikuti penawaran serta pesanan tertulis.",
        ],
      },
    ],
  },
  installation: {
    title: [
      "安装准备指南",
      "Preparing for installation",
      "Persiapan pemasangan",
    ],
    intro: [
      "设备到货前，先准备好摆放位置、水源、排水与电源。不同型号的安装要求应按铭牌和随箱说明书执行。",
      "Prepare placement, water supply, drainage and power before delivery. Follow the nameplate and supplied instructions for the exact model.",
      "Siapkan lokasi, suplai air, drainase, dan listrik sebelum mesin tiba. Ikuti pelat nama serta petunjuk yang disertakan untuk model tersebut.",
    ],
    sections: [
      {
        h: [
          "场地与搬运",
          "Placement and handling",
          "Penempatan dan pemindahan",
        ],
        p: [
          "测量通道、门宽、电梯与安装位置。为取冰、开门和维护留出空间，设备保持水平，通风口不得遮挡。分体机需同时核对主机与储冰桶尺寸。运输后首次启动的静置时间按随箱说明书执行。",
          "Measure access routes, doorways, lifts and placement. Leave room for dispensing, opening and servicing, keep the unit level and ventilation clear. Modular units require checks for both head and bin. Follow the supplied instructions for settling time after transport.",
          "Ukur jalur masuk, pintu, lift, dan lokasi pemasangan. Sediakan ruang pengambilan es, membuka pintu, serta perawatan; posisikan mesin rata dan jangan menutup ventilasi. Mesin modular perlu pemeriksaan unit utama serta bak es. Ikuti petunjuk untuk waktu tunggu setelah pengangkutan.",
        ],
      },
      {
        h: ["进水与水质", "Water supply and quality", "Suplai dan mutu air"],
        p: [
          "使用适合制冰用途的清洁水源。手动加水、桶装水、自吸水泵和自来水直连机型的接法不同，按对应型号连接。水压、接头、过滤与水处理要求请结合现场水质向安装团队确认。",
          "Use clean water suitable for ice making. Manual filling, bottled-water supply, self-priming pumps and mains connections require different setups. Confirm pressure, fittings, filtration and treatment with the installer for your water quality.",
          "Gunakan air bersih yang sesuai untuk membuat es. Pengisian manual, air galon, pompa self-priming, dan sambungan air keran memerlukan pemasangan berbeda. Konfirmasikan tekanan, konektor, filtrasi, serta pengolahan dengan tim pemasangan sesuai mutu air lokasi.",
        ],
      },
      {
        h: [
          "排水与配电",
          "Drainage and electrical supply",
          "Drainase dan listrik",
        ],
        p: [
          "排水管保持通畅，避免倒流及污水污染储冰区域。由合格人员按铭牌确认电压、接地和保护装置，不以标称功率判断可否承受低电压。ES-1000K 的产品资料标注 380 V，现场供电须提前核对。",
          "Keep drainage clear and prevent backflow or wastewater reaching the ice area. A qualified installer must check voltage, grounding and protection against the nameplate; wattage does not establish low-voltage tolerance. ES-1000K product information specifies 380 V, so check the site supply in advance.",
          "Jaga saluran pembuangan lancar dan cegah aliran balik serta kontaminasi area es. Teknisi yang kompeten harus memeriksa tegangan, grounding, dan proteksi sesuai pelat nama; daya tidak menentukan toleransi tegangan rendah. Informasi ES-1000K mencantumkan 380 V; periksa suplai lokasi terlebih dahulu.",
        ],
      },
      {
        h: [
          "首次试机与交接",
          "First operation and handover",
          "Pengoperasian awal dan serah terima",
        ],
        p: [
          "检查外观、附件、水路连接与排水情况。按随箱说明清洁并完成首次试机，记录型号、序列号、购买日期及销售渠道。保存说明书与购买凭证，向安装人员了解取冰和日常清洁方法。",
          "Inspect the exterior, accessories, water connections and drainage. Clean and perform the first run according to the supplied instructions. Record model, serial number, purchase date and seller. Keep the manual and proof of purchase, and ask the installer about dispensing and routine cleaning.",
          "Periksa tampilan, aksesori, sambungan air, dan drainase. Bersihkan serta lakukan uji awal sesuai petunjuk. Catat model, nomor seri, tanggal pembelian, serta penjual. Simpan manual dan bukti pembelian; tanyakan cara mengambil es dan membersihkan mesin kepada teknisi.",
        ],
      },
    ],
  },
  care: {
    title: [
      "日常清洁与维护",
      "Cleaning and routine care",
      "Pembersihan dan perawatan rutin",
    ],
    intro: [
      "干净的水路、储冰区域和散热通道，有助于设备稳定运行。清洁方法与频率以对应型号的说明书为准。",
      "Clean water circuits, ice storage and ventilation help keep the machine running consistently. Follow the exact model instructions for cleaning methods and frequency.",
      "Jalur air, penyimpanan es, dan ventilasi yang bersih membantu mesin bekerja stabil. Ikuti petunjuk model untuk cara serta frekuensi pembersihan.",
    ],
    sections: [
      {
        h: ["取冰区域", "Ice handling area", "Area pengambilan es"],
        p: [
          "使用干净的冰铲，避免用手直接取冰。定期清理储冰桶、盖板和接触冰块的可清洁表面，不把食材或饮料放入储冰桶。发现异味、污物或不明沉积时暂停使用并联系服务团队。",
          "Use a clean scoop and avoid handling ice directly. Clean the bin, lid and washable ice-contact surfaces regularly. Keep food and drinks out of the bin. Stop use and contact support if unusual odors, dirt or deposits appear.",
          "Gunakan sekop es yang bersih dan hindari mengambil es dengan tangan. Bersihkan bak, penutup, serta permukaan yang bersentuhan dengan es. Jangan menyimpan makanan atau minuman di bak es. Hentikan penggunaan dan hubungi layanan jika muncul bau, kotoran, atau endapan yang tidak biasa.",
        ],
      },
      {
        h: ["水路与过滤", "Water circuits and filters", "Jalur air dan filter"],
        p: [
          "按说明书进行清洁、除垢和消毒，使用适用的清洁用品，不混合不同化学清洁剂。过滤器按水质和使用量检查与更换；除垢或消毒后按说明充分冲洗。",
          "Follow the manual for cleaning, descaling and sanitizing with compatible products. Do not mix chemical cleaners. Inspect and replace filters according to water quality and usage; rinse thoroughly after treatment as instructed.",
          "Ikuti manual untuk membersihkan, menghilangkan kerak, dan melakukan sanitasi dengan produk yang sesuai. Jangan mencampur bahan kimia pembersih. Periksa dan ganti filter sesuai mutu air serta penggunaan; bilas menyeluruh setelah perawatan sesuai petunjuk.",
        ],
      },
      {
        h: [
          "散热与停机",
          "Ventilation and shutdown",
          "Ventilasi dan penghentian",
        ],
        p: [
          "保持外部进风与排风区域清洁、无遮挡。需要拆卸防护板或处理电气、制冷部件时交由合格人员操作。长时间停用时按说明关机、断开电源和水源，排空可排出的水并清洁晾干。",
          "Keep external air inlets and outlets clean and unobstructed. Leave guard removal, electrical work and refrigeration work to qualified personnel. For extended shutdown, follow instructions to stop the unit, isolate power and water, drain accessible water and clean and dry the machine.",
          "Jaga area masuk dan keluar udara bersih serta tidak terhalang. Pelepasan pelindung, pekerjaan listrik, dan refrigerasi harus dilakukan tenaga kompeten. Untuk penghentian lama, ikuti petunjuk mematikan mesin, memutus listrik serta air, menguras air yang dapat dikuras, lalu membersihkan dan mengeringkan.",
        ],
      },
      {
        h: [
          "记录异常",
          "Record unusual operation",
          "Catat kondisi tidak normal",
        ],
        p: [
          "产冰量下降、异常噪声、漏水或错误提示出现时，记录发生时间、环境与进水条件、故障代码及照片。出现漏电、焦味或冒烟时立即安全断电，停止使用并联系专业人员。不要自行拆卸制冷系统。",
          "If output drops, unusual noise, leaks or error messages appear, record the time, ambient and inlet conditions, fault code and photographs. If there is electrical leakage, a burning smell or smoke, isolate power safely, stop use and contact a professional. Do not dismantle the refrigeration system.",
          "Jika produksi menurun, terdengar suara tidak biasa, terjadi kebocoran, atau muncul pesan kesalahan, catat waktu, kondisi udara serta air, kode kesalahan, dan foto. Jika ada kebocoran listrik, bau terbakar, atau asap, putuskan listrik dengan aman, hentikan penggunaan, dan hubungi tenaga profesional. Jangan membongkar sistem refrigerasi.",
        ],
      },
    ],
  },
  procurement: {
    title: [
      "批量采购与 OEM 合作",
      "Bulk purchasing and OEM",
      "Pembelian grosir dan OEM",
    ],
    intro: [
      "告诉我们你要采购哪些型号、发往哪里，以及是否需要品牌或包装定制。清晰的需求有助于更快获得适用的报价。",
      "Tell us which models you need, where they will go, and whether branding or packaging customization is required. A clear brief helps us prepare a relevant quotation.",
      "Sampaikan model yang dibutuhkan, tujuan pengiriman, serta kebutuhan penyesuaian merek atau kemasan. Kebutuhan yang jelas membantu kami menyiapkan penawaran yang sesuai.",
    ],
    sections: [
      {
        h: ["采购需求", "Purchasing requirements", "Kebutuhan pembelian"],
        p: [
          "提供型号、各型号台数、收货城市、预计采购日期与使用场景。连锁门店请同时说明店型、批次与开店计划。价格、税费和物流费用按订单报价。",
          "Provide model quantities, delivery city, target purchasing date and application. Chains should also share store formats, batches and opening schedules. Price, taxes and logistics charges are quoted for each order.",
          "Berikan jumlah per model, kota tujuan, tanggal pembelian, dan penggunaan. Jaringan toko sebaiknya menyampaikan format, tahapan, serta jadwal pembukaan. Harga, pajak, dan logistik ditawarkan per pesanan.",
        ],
      },
      {
        h: ["品牌与包装", "Branding and packaging", "Merek dan kemasan"],
        p: [
          "OEM 项目请提供目标市场、品牌文件、包装语言与产品配置要求。品牌标识、包装、文件版本和合规资料按具体项目评估；打样与批量生产以确认的规格和合同为准。",
          "For OEM projects, provide target market, brand assets, packaging languages and configuration requirements. Branding, packaging, document versions and compliance records are assessed for each project. Samples and production follow the agreed specifications and contract.",
          "Untuk proyek OEM, berikan pasar sasaran, aset merek, bahasa kemasan, serta konfigurasi. Identitas merek, kemasan, versi dokumen, dan dokumen kepatuhan dinilai per proyek. Sampel serta produksi mengikuti spesifikasi dan kontrak yang disepakati.",
        ],
      },
      {
        h: [
          "交付与验收",
          "Delivery and acceptance",
          "Pengiriman dan penerimaan",
        ],
        p: [
          "在下单前确认交货地址、装卸安排、安装分工和验收要求。分体机核对主机与储冰桶是否按套交付；到货后检查外包装、附件和铭牌，并保留物流记录。",
          "Before ordering, agree the address, unloading arrangements, installation responsibilities and acceptance requirements. For modular models, confirm the head and bin are supplied as a set. Check packaging, accessories and nameplates at delivery and retain shipping records.",
          "Sebelum memesan, sepakati alamat, pembongkaran, tanggung jawab pemasangan, serta penerimaan. Untuk model modular, pastikan unit utama dan bak dikirim sebagai satu set. Periksa kemasan, aksesori, serta pelat nama saat tiba dan simpan catatan pengiriman.",
        ],
      },
    ],
  },
  service: {
    title: [
      "售后联系指南",
      "Contacting after-sales support",
      "Menghubungi layanan purnajual",
    ],
    intro: [
      "准备设备和购买信息，便于团队判断问题并安排后续处理。",
      "Prepare machine and purchase details so the team can assess the issue and arrange the next steps.",
      "Siapkan informasi mesin serta pembelian agar tim dapat menilai masalah dan mengatur penanganan.",
    ],
    sections: [
      {
        h: [
          "提供哪些信息",
          "Information to share",
          "Informasi yang diperlukan",
        ],
        p: [
          "请提供型号、序列号、所在城市、购买渠道和购买日期；说明问题现象、出现时间、故障代码以及近期是否搬动或清洁过设备。照片或视频可在 WhatsApp 中发送。",
          "Share model, serial number, city, seller and purchase date. Describe symptoms, timing, error codes and any recent movement or cleaning. Photographs or videos can be sent through WhatsApp.",
          "Berikan model, nomor seri, kota, penjual, dan tanggal pembelian. Jelaskan gejala, waktu, kode kesalahan, serta apakah mesin baru dipindahkan atau dibersihkan. Foto atau video dapat dikirim melalui WhatsApp.",
        ],
      },
      {
        h: [
          "保修与处理安排",
          "Warranty and service arrangements",
          "Garansi dan penanganan",
        ],
        p: [
          "保修资格与范围按购买凭证、对应型号及订单条款核对。上门服务、寄修、零件和运输费用由团队结合所在城市与故障情况说明。维修前保留购买凭证和设备铭牌照片。",
          "Warranty eligibility and scope are checked against proof of purchase, the model and order terms. The team will explain on-site service, return repair, parts and shipping costs based on city and issue. Keep proof of purchase and a nameplate photograph.",
          "Kelayakan serta lingkup garansi diperiksa berdasarkan bukti pembelian, model, dan ketentuan pesanan. Tim akan menjelaskan kunjungan, pengiriman untuk perbaikan, suku cadang, serta biaya angkut sesuai kota dan masalah. Simpan bukti pembelian dan foto pelat nama.",
        ],
      },
      {
        h: ["联系团队", "Contact the team", "Hubungi tim"],
        p: [
          "采购热线：WhatsApp 0852-8100-8881。售后专员：WhatsApp 0852-1003-2851。批量采购、经销与 OEM：Louis / 吴飞，WhatsApp +62 812-806-661，邮箱 nianze1010@gmail.com。来访前请预约。",
          "Purchasing hotline: WhatsApp 0852-8100-8881. After-sales specialist: WhatsApp 0852-1003-2851. Bulk purchasing, distribution and OEM: Louis / Wu Fei, WhatsApp +62 812-806-661, email nianze1010@gmail.com. Please arrange an appointment before visiting.",
          "Hotline pembelian: WhatsApp 0852-8100-8881. Spesialis purnajual: WhatsApp 0852-1003-2851. Grosir, distribusi, dan OEM: Louis / Wu Fei, WhatsApp +62 812-806-661, email nianze1010@gmail.com. Buat janji sebelum berkunjung.",
        ],
      },
    ],
  },
};
