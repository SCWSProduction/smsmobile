window.SMS_NETWORK = {
  stations: [
    {
      id: "airport",
      code: "AIR",
      zh: "機場",
      en: "Airport",
      status: "open",
      openHours: "05:30 – 01:15",
      x: 75,
      y: 100,
      lx: 0,
      ly: 28,
      anchor: "middle",
      shape: "auto",
      wallStyle: "solid",
      wallColor: "#4c1d95",
      nameFont: "serif",
      shops: ["convenience", "food", "retail", "services"],
      shopList: [
        { cat: "convenience", zh: "9ELEVEn", en: "9ELEVEn", unit: "AIR 101" },
        { cat: "food", zh: "星巴巴咖啡", en: "Starbaba Coffee", unit: "AIR 105" },
        { cat: "food", zh: "Perfume Pizza", en: "Perfume Pizza", unit: "AIR 106" },
        { cat: "retail", zh: "屈人錢", en: "Watsons-Money", unit: "AIR 108" },
        { cat: "retail", zh: "SCTV Mall", en: "SCTV Mall", unit: "AIR 110" },
        { cat: "services", zh: "順豐唔順櫃", en: "SF Locker", unit: "AIR 112" }
      ],
      landmarkIcon: "airport",
      exits: {
        zh: ["A1 一號客運大樓離境大堂", "A2 一號客運大樓登機櫃位", "B1 二號客運大樓及接機大堂", "B2 機場翔天廊", "C 機場地面運輸中心"],
        en: ["A1 Terminal 1 Departures", "A2 Terminal 1 Check-in Hall", "B1 Terminal 2 & Arrivals", "B2 SkyPlaza", "C Ground Transportation Centre"]
      },
      facilities: {
        zh: ["行李寄存", "升降機", "洗手間", "客務中心", "機場快綫預辦登機"],
        en: ["Left Luggage", "Lifts", "Toilets", "Customer Service", "In-town Check-in"]
      }
    },
    {
      id: "deer_lake_east",
      code: "DLE",
      zh: "鹿湖東",
      en: "Deer Lake East",
      status: "open",
      openHours: "05:45 – 00:55",
      x: 445,
      y: 175,
      lx: 0,
      ly: -18,
      anchor: "middle",
      shape: "auto",
      wallStyle: "solid",
      wallColor: "#b91c1c",
      nameFont: "calligraphy",
      shops: ["convenience", "food", "services"],
      shopList: [
        { cat: "convenience", zh: "PK便利店", en: "PK Mart", unit: "DLE 02" },
        { cat: "food", zh: "山畸麪飽", en: "San Kei Bakery", unit: "DLE 03" },
        { cat: "services", zh: "自動櫃員機", en: "ATM Corner", unit: "DLE 04" }
      ],
      landmarkIcon: null,
      exits: {
        zh: ["A 北涌圍路及鹿湖醫院", "B1 鹿湖東住宅區", "B2 鹿湖東體育館"],
        en: ["A Pak Chung Wai Road & Deer Lake Hospital", "B1 Deer Lake East Residences", "B2 Deer Lake East Sports Centre"]
      },
      facilities: {
        zh: ["升降機", "客務中心"],
        en: ["Lifts", "Customer Service"]
      }
    },
    {
      id: "deer_lake",
      code: "DEL",
      zh: "鹿湖",
      en: "Deer Lake",
      status: "open",
      openHours: "05:35 – 01:05",
      x: 325,
      y: 185,
      lx: 0,
      ly: -24,
      anchor: "middle",
      shape: "auto",
      wallStyle: "solid",
      wallColor: "#991b1b",
      nameFont: "calligraphy",
      shops: ["convenience", "food", "retail", "services"],
      shopList: [
        { cat: "convenience", zh: "9ELEVEn", en: "9ELEVEn", unit: "DEL 01" },
        { cat: "food", zh: "黑心西餅", en: "Blackheart Bakery", unit: "DEL 03" },
        { cat: "food", zh: "太刻簿", en: "Tai Hak Bok", unit: "DEL 05" },
        { cat: "retail", zh: "萬寧唔寧", en: "Mannings-Not", unit: "DEL 07" },
        { cat: "services", zh: "自動櫃員機", en: "ATM Corner", unit: "DEL 09" },
        { cat: "services", zh: "美崗物業", en: "Mei Kong Property", unit: "DEL 11" }
      ],
      landmarkIcon: null,
      exits: {
        zh: ["A1 鹿湖交易廣場", "A2 鹿湖金融中心", "B 鹿湖邨及中央廣場", "C1 鹿湖巴士總站", "C2 鹿湖海濱花園"],
        en: ["A1 Deer Lake Exchange Square", "A2 Deer Lake Financial Centre", "B Luk Wu Estate & Central Square", "C1 Deer Lake Bus Terminus", "C2 Deer Lake Waterfront Garden"]
      },
      facilities: {
        zh: ["升降機", "洗手間", "客務中心", "哺乳室", "機場快綫預辦登機"],
        en: ["Lifts", "Toilets", "Customer Service", "Babycare Room", "In-town Check-in"]
      }
    },
    {
      id: "exhibition_centre",
      code: "EXC",
      zh: "會展",
      en: "Exhibition Centre",
      status: "open",
      openHours: "05:50 – 00:50",
      x: 210,
      y: 214,
      lx: 18,
      ly: 2,
      anchor: "start",
      shape: "auto",
      wallStyle: "mosaic",
      wallColor: "#1d4ed8",
      nameFont: "calligraphy",
      shops: ["convenience", "food", "services"],
      shopList: [
        { cat: "convenience", zh: "9ELEVEn", en: "9ELEVEn", unit: "EXC 02" },
        { cat: "food", zh: "星巴巴咖啡", en: "Starbaba Coffee", unit: "EXC 05" },
        { cat: "food", zh: "樫野家", en: "Kashinoya", unit: "EXC 06" },
        { cat: "services", zh: "順豐唔順櫃", en: "SF Locker", unit: "EXC 08" },
        { cat: "services", zh: "中元地產", en: "Chung Yuen Property", unit: "EXC 10" }
      ],
      landmarkIcon: null,
      exits: {
        zh: ["A1 上門會議展覽中心", "A2 會展新翼廣場", "B 海濱長廊及金紫荊雕塑"],
        en: ["A1 Sheung Mun Convention & Exhibition Centre", "A2 Expo New Wing Plaza", "B Waterfront Promenade"]
      },
      facilities: {
        zh: ["升降機", "洗手間", "客務中心"],
        en: ["Lifts", "Toilets", "Customer Service"]
      }
    },
    {
      id: "pak_tin",
      code: "PAT",
      zh: "柏田",
      en: "Pak Tin",
      status: "open",
      openHours: "05:45 – 00:55",
      x: 390,
      y: 273,
      lx: -18,
      ly: 2,
      anchor: "end",
      shape: "auto",
      wallStyle: "mosaic",
      wallColor: "#b45309",
      nameFont: "calligraphy",
      shops: ["convenience", "services"],
      shopList: [
        { cat: "convenience", zh: "PK便利店", en: "PK Mart", unit: "PAT 01" },
        { cat: "services", zh: "自動櫃員機", en: "ATM Corner", unit: "PAT 03" }
      ],
      landmarkIcon: null,
      exits: {
        zh: [
          "A 柏田邨 · 柏田廣場 · 青林苑 · 榮安村",
          "B1 公共運輸交匯處 · 虹景海岸 · 彩虹匯",
          "B2 公共運輸交匯處 · 虹景海岸 · 彩虹匯"
        ],
        en: [
          "A Pak Tin Estate · Pak Tin Plaza · Ching Lam Court · Wing On Village",
          "B1 Public Transport Interchange · Rainbow View · Rainbow Mall",
          "B2 Public Transport Interchange · Rainbow View · Rainbow Mall"
        ]
      },
      exitNote: {
        zh: "B1、B2 直達閘機且相鄰：建議入站用 B2，出站用 B1",
        en: "B1 & B2 lead directly to fare gates side-by-side: B2 recommended for entry, B1 for exit"
      },
      exitDetails: [
        { code: "A", lift: true, escalator: true, mall: false, placesZh: ["柏田邨", "柏田廣場", "青林苑", "榮安村"], placesEn: ["Pak Tin Estate", "Pak Tin Plaza", "Ching Lam Court", "Wing On Village"] },
        { code: "B1", lift: false, escalator: false, mall: false, placesZh: ["公共運輸交匯處", "虹景海岸", "彩虹匯"], placesEn: ["Public Transport Interchange", "Rainbow View", "Rainbow Mall"] },
        { code: "B2", lift: false, escalator: false, mall: false, placesZh: ["公共運輸交匯處", "虹景海岸", "彩虹匯"], placesEn: ["Public Transport Interchange", "Rainbow View", "Rainbow Mall"] }
      ],
      facilities: {
        zh: ["升降機", "客務中心"],
        en: ["Lifts", "Customer Service"]
      }
    },
    {
      id: "fu_king",
      code: "FUK",
      zh: "富景",
      en: "Fu King",
      status: "open",
      openHours: "05:50 – 00:50",
      x: 319,
      y: 310,
      lx: 0,
      ly: 24,
      anchor: "middle",
      shape: "auto",
      wallStyle: "mosaic",
      wallColor: "#0f766e",
      nameFont: "calligraphy",
      shops: ["convenience", "food", "services"],
      shopList: [
        { cat: "convenience", zh: "9ELEVEn", en: "9ELEVEn", unit: "FUK 01" },
        { cat: "food", zh: "你好西樹", en: "Hello West Tree", unit: "FUK 02" },
        { cat: "services", zh: "順豐唔順櫃", en: "SF Locker", unit: "FUK 04" }
      ],
      landmarkIcon: null,
      exits: {
        zh: [
          "A 富景廣場/巴士總站 · 富平樓/富安樓 · 伍梓洋紀念小學 · 八水醫院歷屆總理子揚紀念中學",
          "B 眺日居 · 眺日居停車場 · 華麗街",
          "C 富明樓/富康樓 · 富麗苑 · 富華邨",
          "D 富欣樓/富強樓 · 富景邨社區會堂 · 富景街市 · 富盈邨"
        ],
        en: [
          "A Fu King Plaza / Bus Terminus · Fu Ping / Fu On House · Ng Tsz Yeung Memorial Primary School",
          "B The Sunshine Block · The Sunshine Block Car Park · Wah Lai Street",
          "C Fu Ming / Fu Hong House · Fu Lai Court · Fu Wah Estate",
          "D Fu Yan / Fu Keung House · Fu King Community Hall · Fu King Market · Fu Ying Estate"
        ]
      },
      exitDetails: [
        { code: "A", lift: true, escalator: true, mall: false, placesZh: ["富景廣場/巴士總站", "富平樓/富安樓", "伍梓洋紀念小學", "八水醫院歷屆總理子揚紀念中學"], placesEn: ["Fu King Plaza / Bus Terminus", "Fu Ping / Fu On House", "Ng Tsz Yeung Memorial Primary", "Pak Shui Hospital Tsz Yeung College"] },
        { code: "B", lift: true, escalator: false, mall: false, placesZh: ["眺日居", "眺日居停車場", "華麗街"], placesEn: ["The Sunshine Block", "The Sunshine Block Car Park", "Wah Lai Street"] },
        { code: "C", lift: true, escalator: true, mall: false, placesZh: ["富明樓/富康樓", "富麗苑", "富華邨"], placesEn: ["Fu Ming / Fu Hong House", "Fu Lai Court", "Fu Wah Estate"] },
        { code: "D", lift: true, escalator: false, mall: false, placesZh: ["富欣樓/富強樓", "富景邨社區會堂", "富景街市", "富盈邨"], placesEn: ["Fu Yan / Fu Keung House", "Fu King Community Hall", "Fu King Market", "Fu Ying Estate"] }
      ],
      facilities: {
        zh: ["升降機", "客務中心"],
        en: ["Lifts", "Customer Service"]
      }
    },
    {
      id: "chung_muk",
      code: "CHM",
      zh: "中木",
      en: "Chung Muk",
      status: "open",
      openHours: "05:35 – 01:05",
      x: 396,
      y: 345,
      lx: 20,
      ly: 2,
      anchor: "start",
      shape: "auto",
      wallStyle: "mosaic",
      wallColor: "#1e3a8a",
      nameFont: "serif",
      shops: ["convenience", "food", "retail", "services"],
      shopList: [
        { cat: "convenience", zh: "9ELEVEn", en: "9ELEVEn", unit: "CHM 01" },
        { cat: "food", zh: "一餿麪", en: "Suffer Suffer", unit: "CHM 04" },
        { cat: "food", zh: "山畸麪飽", en: "San Kei Bakery", unit: "CHM 06" },
        { cat: "retail", zh: "屈人錢", en: "Watsons-Money", unit: "CHM 09" },
        { cat: "services", zh: "自動櫃員機", en: "ATM Corner", unit: "CHM 12" },
        { cat: "services", zh: "中元地產", en: "Chung Yuen Property", unit: "CHM 14" }
      ],
      landmarkIcon: "ferry",
      exits: {
        zh: [
          "A1 豐堤海灣一期商場",
          "A2 豐堤海灣二期商場 · 中木公園",
          "B 中木碼頭 · 富德中心 · 中木消防局 · 新中木花園 · 中木坊 · 貨運轉運中心 · 金都會大廈",
          "C 巴士總站 · 中木路南",
          "D1 富華路",
          "D2 國貿中心大廈 · 中木廣場 · 中木商貿大廈 · MW Tower",
          "E 中木廣場 · 國貿中心大廈 · MW Tower",
          "F1 豐堤海灣二期商場 · 港灣匯 · 中木公園",
          "F2 豐堤海灣一期商場",
          "F3 豐堤海灣一期商場",
          "H1 中木商貿區",
          "H2 中木商貿區 · 達豐中心 · 中木工業邨",
          "H3 松木中心 · 創富商業廣場 · MW Tower"
        ],
        en: [
          "A1 Midwood Heights Mall 1",
          "A2 Midwood Heights Mall 2 · Chung Muk Park",
          "B Chung Muk Ferry · Fu Tak Centre · Fire Station · Sun Chung Muk Gardens · Chung Muk Galleria · Transformation Centre · Metropolis Mansion",
          "C Bus Terminus · Chung Muk Road South",
          "D1 Fu Wah Road",
          "D2 NFC Tower · Chung Muk Plaza · Chung Muk Commercial Mansion · MW Tower",
          "E Chung Muk Plaza · NFC Tower · MW Tower",
          "F1 Midwood Heights Mall 2 · Harbour Chung Muk · Chung Muk Park",
          "F2 Midwood Heights Mall 1",
          "F3 Midwood Heights Mall 1",
          "H1 Chung Muk Business Area",
          "H2 Chung Muk Business Area · Prosperity Plaza · Chung Muk Industrial Estate",
          "H3 Pine Centre · Wealth Commerce Plaza · MW Tower"
        ]
      },
      exitNote: {
        zh: "A–D 出口近八水綫；E–H 出口近海濱綫（G 出口暫未開放）",
        en: "Exits A–D near Pak Shui Line; Exits E–H near Waterfront Line (Exit G not yet open)"
      },
      exitDetails: [
        { code: "A1", lift: false, escalator: true, mall: true, placesZh: ["豐堤海灣一期商場"], placesEn: ["Midwood Heights Mall 1"] },
        { code: "A2", lift: false, escalator: false, mall: true, placesZh: ["豐堤海灣二期商場", "中木公園"], placesEn: ["Midwood Heights Mall 2", "Chung Muk Park"] },
        { code: "B", lift: true, escalator: true, mall: false, placesZh: ["中木碼頭", "富德中心", "中木消防局", "新中木花園", "中木坊", "貨運轉運中心", "金都會大廈"], placesEn: ["Chung Muk Ferry", "Fu Tak Centre", "Chung Muk Fire Station", "Sun Chung Muk Gardens", "Chung Muk Galleria", "Transformation Centre", "Metropolis Mansion"] },
        { code: "C", lift: true, escalator: false, mall: false, placesZh: ["巴士總站", "中木路南"], placesEn: ["Bus Terminus", "Chung Muk Road South"] },
        { code: "D1", lift: true, escalator: true, mall: true, placesZh: ["富華路"], placesEn: ["Fu Wah Road"] },
        { code: "D2", lift: false, escalator: true, mall: true, placesZh: ["國貿中心大廈", "中木廣場", "中木商貿大廈", "MW Tower"], placesEn: ["NFC Tower", "Chung Muk Plaza", "Chung Muk Commercial Mansion", "MW Tower"] },
        { code: "E", lift: true, escalator: true, mall: true, placesZh: ["中木廣場", "國貿中心大廈", "MW Tower"], placesEn: ["Chung Muk Plaza", "NFC Tower", "MW Tower"] },
        { code: "F1", lift: false, escalator: true, mall: true, placesZh: ["豐堤海灣二期商場", "港灣匯", "中木公園"], placesEn: ["Midwood Heights Mall 2", "Harbour Chung Muk", "Chung Muk Park"] },
        { code: "F2", lift: false, escalator: false, mall: true, placesZh: ["豐堤海灣一期商場"], placesEn: ["Midwood Heights Mall 1"] },
        { code: "F3", lift: false, escalator: false, mall: true, placesZh: ["豐堤海灣一期商場"], placesEn: ["Midwood Heights Mall 1"] },
        { code: "H1", lift: false, escalator: false, mall: false, placesZh: ["中木商貿區"], placesEn: ["Chung Muk Business Area"] },
        { code: "H2", lift: true, escalator: false, mall: false, placesZh: ["中木商貿區", "達豐中心", "中木工業邨"], placesEn: ["Chung Muk Business Area", "Prosperity Plaza", "Chung Muk Industrial Estate"] },
        { code: "H3", lift: false, escalator: true, mall: false, placesZh: ["松木中心", "創富商業廣場", "MW Tower"], placesEn: ["Pine Centre", "Wealth Commerce Plaza", "MW Tower"] }
      ],
      facilities: {
        zh: ["升降機", "洗手間", "客務中心", "渡輪接駁通道", "機場快綫預辦登機"],
        en: ["Lifts", "Toilets", "Customer Service", "Ferry Pier Link", "In-town Check-in"]
      }
    },
    {
      id: "pak_shui",
      code: "PAS",
      zh: "八水",
      en: "Pak Shui",
      status: "open",
      openHours: "05:40 – 01:00",
      x: 396,
      y: 416,
      lx: 20,
      ly: 2,
      anchor: "start",
      shape: "auto",
      wallStyle: "mosaic",
      wallColor: "#a16207",
      nameFont: "serif",
      shops: ["convenience", "food", "retail", "services"],
      shopList: [
        { cat: "convenience", zh: "PK便利店", en: "PK Mart", unit: "PAS 02" },
        { cat: "food", zh: "黑心西餅", en: "Blackheart Bakery", unit: "PAS 05" },
        { cat: "food", zh: "樫野家", en: "Kashinoya", unit: "PAS 06" },
        { cat: "retail", zh: "僕佳", en: "POKKAI SHOP", unit: "PAS 08" },
        { cat: "retail", zh: "自惠", en: "Wellcom", unit: "PAS 09" },
        { cat: "services", zh: "自動櫃員機", en: "ATM Corner", unit: "PAS 10" }
      ],
      landmarkIcon: null,
      exits: {
        zh: [
          "A1 八水路",
          "A2 公共運輸交匯處",
          "A3 八水新城迎海 · 八水中央公園",
          "B 八水市政大廈 · 樂和邨 · 明福花園 · 八水匯 · 東映灣",
          "C 樂和邨",
          "D 翠田邨 · 翠田廣場 · 翠田巴士總站",
          "E1 樂和商塲 · 中木灣花園",
          "E2 激安殿堂 Don Don Donki",
          "F 翠田社區會堂 · 翠田邨 · 八水中心"
        ],
        en: [
          "A1 Pak Shui Road",
          "A2 Public Transport Interchange",
          "A3 Pak Shui New Town · Pak Shui Central Park",
          "B Pak Shui Municipal Building · Lok Wo Estate · Ming Fook Garden · Pak Shui Mall · PARK 8",
          "C Lok Wo Estate",
          "D Tsui Tin Estate · Tsui Tin Plaza · Tsui Tin Bus Terminus",
          "E1 Lok Woo Commercial Centre · Woody Garden",
          "E2 Don Don Donki",
          "F Tsui Tin Community Hall · Tsui Tin Estate · Pak Shui Centre"
        ]
      },
      exitDetails: [
        { code: "A1", lift: true, escalator: true, mall: false, placesZh: ["八水路"], placesEn: ["Pak Shui Road"] },
        { code: "A2", lift: true, escalator: true, mall: false, placesZh: ["公共運輸交匯處"], placesEn: ["Public Transport Interchange"] },
        { code: "A3", lift: false, escalator: true, mall: true, placesZh: ["八水新城迎海", "八水中央公園"], placesEn: ["Pak Shui New Town", "Pak Shui Central Park"] },
        { code: "B", lift: true, escalator: true, mall: false, placesZh: ["八水市政大廈", "樂和邨", "明福花園", "八水匯", "東映灣 PARK 8"], placesEn: ["Pak Shui Municipal Building", "Lok Wo Estate", "Ming Fook Garden", "Pak Shui Mall", "PARK 8"] },
        { code: "C", lift: true, escalator: true, mall: false, placesZh: ["樂和邨"], placesEn: ["Lok Wo Estate"] },
        { code: "D", lift: true, escalator: true, mall: false, placesZh: ["翠田邨", "翠田廣場", "翠田巴士總站"], placesEn: ["Tsui Tin Estate", "Tsui Tin Plaza", "Tsui Tin Bus Terminus"] },
        { code: "E1", lift: false, escalator: true, mall: false, placesZh: ["樂和商塲", "中木灣花園"], placesEn: ["Lok Woo Commercial Centre", "Woody Garden"] },
        { code: "E2", lift: false, escalator: false, mall: false, placesZh: ["激安殿堂 Don Don Donki"], placesEn: ["Don Don Donki"] },
        { code: "F", lift: true, escalator: false, mall: false, placesZh: ["翠田社區會堂", "翠田邨", "八水中心"], placesEn: ["Tsui Tin Community Hall", "Tsui Tin Estate", "Pak Shui Centre"] }
      ],
      facilities: {
        zh: ["升降機", "洗手間", "客務中心", "機場快綫預辦登機"],
        en: ["Lifts", "Toilets", "Customer Service", "In-town Check-in"]
      }
    },
    {
      id: "pak_shui_west",
      code: "PSW",
      zh: "八水西",
      en: "Pak Shui West",
      status: "open",
      openHours: "05:35 – 01:10",
      x: 330,
      y: 480,
      lx: 18,
      ly: 16,
      anchor: "start",
      shape: "auto",
      wallStyle: "mosaic",
      wallColor: "#0369a1",
      nameFont: "calligraphy",
      shops: ["convenience", "food", "retail", "services"],
      shopList: [
        { cat: "convenience", zh: "9ELEVEn", en: "9ELEVEn", unit: "PSW 01" },
        { cat: "food", zh: "大膠鑊", en: "Cafe de Cruel", unit: "PSW 06" },
        { cat: "food", zh: "Perfume Pizza", en: "Perfume Pizza", unit: "PSW 08" },
        { cat: "retail", zh: "莎莎唔沙", en: "Sasa-No", unit: "PSW 11" },
        { cat: "retail", zh: "SCTV Mall", en: "SCTV Mall", unit: "PSW 13" },
        { cat: "services", zh: "順豐唔順櫃", en: "SF Locker", unit: "PSW 15" }
      ],
      landmarkIcon: null,
      exits: {
        zh: [
          "A 八水貿易廣場一期 · 八水大會堂 · 八水公共圖書館 · 八水文娛公園",
          "B1 運輸署大樓 · 聖愛堂聖愛德華書院（八水西） · 吝嗇園主辦可靠中學 · 八水官立小學 · 上門鐵十字會雅杜福小學 · 八水中央公園",
          "B2 稅務局大樓 · 八水郵政局 · 明德花園",
          "C 八水醫院 · 八水碼頭巴士總站 · 東田苑",
          "D 八水貿易廣場二期 · 八水花園",
          "E 灝和路",
          "F 八水政府合署 · 八水法院",
          "G1 灝廉路 · 八水博覽館 AcquaVista-Expo",
          "G2 綠竹花園 · 八水運動場 · 八水警署"
        ],
        en: [
          "A Pak Shui Trade Square Phase 1 · Pak Shui Town Hall · Public Library · Cultural Park",
          "B1 Transport Dept Tower · St. Edward's College (PSW) · Ho Kau Secondary · Pak Shui Gov. Primary · Central Park",
          "B2 Inland Revenue Tower · Pak Shui Post Office · Ming Tak Garden",
          "C Pak Shui Hospital · Pak Shui Pier Bus Terminus · Tung Tin Court",
          "D Pak Shui Trade Square Phase 2 · Pak Shui Garden",
          "E Ho Wo Road",
          "F Pak Shui Government Offices · Pak Shui Law Courts",
          "G1 Ho Lim Road · AcquaVista-Expo",
          "G2 Luk Chuk Fa Yuen · Pak Shui Sports Ground · Police Station"
        ]
      },
      exitDetails: [
        { code: "A", lift: true, escalator: true, mall: false, placesZh: ["八水貿易廣場一期", "八水大會堂", "八水公共圖書館", "八水文娛公園"], placesEn: ["Pak Shui Trade Square Phase 1", "Pak Shui Town Hall", "Pak Shui Public Library", "Pak Shui Cultural Park"] },
        { code: "B1", lift: true, escalator: false, mall: false, placesZh: ["運輸署大樓", "聖愛堂聖愛德華書院（八水西）", "吝嗇園主辦可靠中學", "八水官立小學", "上門鐵十字會雅杜福小學", "八水中央公園"], placesEn: ["Transport Dept Tower", "St. Edward's College (PSW)", "Ho Kau Secondary School", "Pak Shui Gov. Primary", "Iron Cross Primary School", "Pak Shui Central Park"] },
        { code: "B2", lift: true, escalator: false, mall: false, placesZh: ["稅務局大樓", "八水郵政局", "明德花園"], placesEn: ["Inland Revenue Tower", "Pak Shui Post Office", "Ming Tak Garden"] },
        { code: "C", lift: false, escalator: true, mall: false, placesZh: ["八水醫院", "八水碼頭巴士總站", "東田苑"], placesEn: ["Pak Shui Hospital", "Pak Shui Pier Bus Terminus", "Tung Tin Court"] },
        { code: "D", lift: false, escalator: false, mall: true, placesZh: ["八水貿易廣場二期", "八水花園"], placesEn: ["Pak Shui Trade Square Phase 2", "Pak Shui Garden"] },
        { code: "E", lift: false, escalator: true, mall: false, placesZh: ["灝和路"], placesEn: ["Ho Wo Road"] },
        { code: "F", lift: true, escalator: true, mall: false, placesZh: ["八水政府合署", "八水法院"], placesEn: ["Pak Shui Government Offices", "Pak Shui Law Courts"] },
        { code: "G1", lift: false, escalator: false, mall: false, placesZh: ["灝廉路", "八水博覽館 AcquaVista-Expo"], placesEn: ["Ho Lim Road", "AcquaVista-Expo"] },
        { code: "G2", lift: false, escalator: true, mall: false, placesZh: ["綠竹花園", "八水運動場", "八水警署"], placesEn: ["Luk Chuk Fa Yuen", "Pak Shui Sports Ground", "Pak Shui Police Station"] }
      ],
      facilities: {
        zh: ["升降機", "洗手間", "客務中心", "行李寄存"],
        en: ["Lifts", "Toilets", "Customer Service", "Left Luggage"]
      }
    },
    {
      id: "pak_shui_south",
      code: "PSS",
      zh: "八水南",
      en: "Pak Shui South",
      status: "unopened",
      openHours: "暫未開放",
      x: 324,
      y: 583,
      lx: 18,
      ly: 2,
      anchor: "start",
      shape: "auto",
      wallStyle: "mosaic",
      wallColor: "#475569",
      nameFont: "calligraphy",
      shops: [],
      shopList: [],
      landmarkIcon: null,
      exits: {
        zh: [],
        en: []
      },
      facilities: {
        zh: [],
        en: []
      }
    },
    {
      id: "yat_lok_leng",
      code: "YLL",
      zh: "日落嶺",
      en: "Yat Lok Leng",
      status: "unopened",
      openHours: "暫未開放",
      x: 367,
      y: 688,
      lx: -16,
      ly: 16,
      anchor: "end",
      shape: "auto",
      wallStyle: "mosaic",
      wallColor: "#64748b",
      nameFont: "calligraphy",
      shops: [],
      shopList: [],
      landmarkIcon: null,
      exits: {
        zh: [],
        en: []
      },
      facilities: {
        zh: [],
        en: []
      }
    },
    {
      id: "shan_yip",
      code: "SHY",
      zh: "山葉",
      en: "Shan Yip",
      status: "open",
      openHours: "05:40 – 01:05",
      x: 585,
      y: 705,
      lx: 0,
      ly: -22,
      anchor: "middle",
      shape: "auto",
      wallStyle: "mosaic",
      wallColor: "#15803d",
      nameFont: "calligraphy",
      shops: ["convenience", "food", "retail", "services"],
      shopList: [
        { cat: "convenience", zh: "PK便利店", en: "PK Mart", unit: "SHY 03" },
        { cat: "food", zh: "生氣壽司", en: "Angry Sushi", unit: "SHY 07" },
        { cat: "food", zh: "你好西樹", en: "Hello West Tree", unit: "SHY 08" },
        { cat: "retail", zh: "屈人錢", en: "Watsons-Money", unit: "SHY 10" },
        { cat: "services", zh: "自動櫃員機", en: "ATM Corner", unit: "SHY 12" },
        { cat: "services", zh: "拗豬駕駛學院", en: "RG Driving College", unit: "SHY 14" }
      ],
      landmarkIcon: null,
      exits: {
        zh: ["A 山葉郊野公園入口", "B1 山葉新市鎮廣場", "B2 山葉圖書館"],
        en: ["A Shan Yip Country Park Entrance", "B1 Shan Yip New Town Plaza", "B2 Shan Yip Library"]
      },
      facilities: {
        zh: ["升降機", "洗手間", "客務中心", "機場快綫預辦登機"],
        en: ["Lifts", "Toilets", "Customer Service", "In-town Check-in"]
      }
    },
    {
      id: "shue_wan",
      code: "SHW",
      zh: "樹灣",
      en: "Shue Wan",
      status: "open",
      openHours: "05:45 – 00:55",
      x: 825,
      y: 835,
      lx: 0,
      ly: -22,
      anchor: "middle",
      shape: "auto",
      distantZone: true,
      wallStyle: "mosaic",
      wallColor: "#0d9488",
      nameFont: "calligraphy",
      shops: ["convenience", "food", "services"],
      shopList: [
        { cat: "convenience", zh: "9ELEVEn", en: "9ELEVEn", unit: "SHW 01" },
        { cat: "food", zh: "黑心西餅", en: "Blackheart Bakery", unit: "SHW 04" },
        { cat: "food", zh: "西海堂", en: "Sai Hoi Tong", unit: "SHW 05" },
        { cat: "services", zh: "順豐唔順櫃", en: "SF Locker", unit: "SHW 06" }
      ],
      landmarkIcon: null,
      exits: {
        zh: ["A 樹灣海濱公園", "B 樹灣公共運輸交匯處及泳池"],
        en: ["A Shue Wan Waterfront Park", "B Shue Wan PTI & Swimming Pool"]
      },
      facilities: {
        zh: ["升降機", "洗手間", "客務中心", "機場快綫預辦登機"],
        en: ["Lifts", "Toilets", "Customer Service", "In-town Check-in"]
      }
    },
    {
      id: "sports_park",
      code: "SPP",
      zh: "體育城",
      en: "Sports Park",
      status: "open",
      openHours: "05:45 – 01:10",
      x: 900,
      y: 835,
      lx: 0,
      ly: -22,
      anchor: "middle",
      shape: "auto",
      distantZone: true,
      wallStyle: "solid",
      wallColor: "#be123c",
      nameFont: "serif",
      shops: ["convenience", "food", "retail", "services"],
      shopList: [
        { cat: "convenience", zh: "9ELEVEn", en: "9ELEVEn", unit: "SPP 02" },
        { cat: "food", zh: "星巴巴咖啡", en: "Starbaba Coffee", unit: "SPP 05" },
        { cat: "retail", zh: "運動城唔郁", en: "SportsCity Idle", unit: "SPP 09" },
        { cat: "services", zh: "自動櫃員機", en: "ATM Corner", unit: "SPP 12" }
      ],
      landmarkIcon: "stadium",
      exits: {
        zh: ["A1 主場館及運動廣場", "A2 南看台散場通道", "B 室內體育館及美食海灣", "C 體育城酒店"],
        en: ["A1 Main Stadium & Sports Plaza", "A2 South Stand Exit", "B Indoor Arena & Dining Cove", "C Sports Park Hotel"]
      },
      facilities: {
        zh: ["升降機", "洗手間", "客務中心"],
        en: ["Lifts", "Toilets", "Customer Service"]
      }
    },
    {
      id: "sau_pei_wan",
      code: "SPW",
      zh: "筲箄灣",
      en: "Sau Pei Wan",
      status: "open",
      openHours: "05:45 – 00:50",
      x: 605,
      y: 235,
      lx: 16,
      ly: 2,
      anchor: "start",
      shape: "auto",
      wallStyle: "mosaic",
      wallColor: "#881337",
      nameFont: "serif",
      shops: ["convenience", "food", "services"],
      shopList: [
        { cat: "convenience", zh: "PK便利店", en: "PK Mart", unit: "SPW 01" },
        { cat: "food", zh: "太刻簿", en: "Tai Hak Bok", unit: "SPW 02" },
        { cat: "services", zh: "自動櫃員機", en: "ATM Corner", unit: "SPW 03" }
      ],
      landmarkIcon: null,
      exits: {
        zh: ["A 筲箄灣避風塘", "B1 筲箄灣大街", "B2 筲箄灣市政街市"],
        en: ["A Sau Pei Wan Typhoon Shelter", "B1 Sau Pei Wan Main Street", "B2 Sau Pei Wan Market"]
      },
      facilities: {
        zh: ["升降機", "洗手間", "客務中心"],
        en: ["Lifts", "Toilets", "Customer Service"]
      }
    },
    {
      id: "south_point",
      code: "SOP",
      zh: "南角",
      en: "South Point",
      status: "open",
      openHours: "05:45 – 00:55",
      x: 605,
      y: 298,
      lx: 16,
      ly: 2,
      anchor: "start",
      shape: "auto",
      wallStyle: "mosaic",
      wallColor: "#9f1239",
      nameFont: "calligraphy",
      shops: ["convenience", "food", "services"],
      shopList: [
        { cat: "convenience", zh: "9ELEVEn", en: "9ELEVEn", unit: "SOP 02" },
        { cat: "food", zh: "黑心西餅", en: "Blackheart Bakery", unit: "SOP 05" },
        { cat: "services", zh: "順豐唔順櫃", en: "SF Locker", unit: "SOP 07" }
      ],
      landmarkIcon: null,
      exits: {
        zh: ["A 南角廣場", "B 南角巴士總站及海角公園"],
        en: ["A South Point Plaza", "B South Point Terminus & Cape Park"]
      },
      facilities: {
        zh: ["升降機", "客務中心"],
        en: ["Lifts", "Customer Service"]
      }
    },
    {
      id: "lok_yiu",
      code: "LOY",
      zh: "洛瑤",
      en: "Lok Yiu",
      status: "unopened",
      openHours: "暫未開放",
      x: 235,
      y: 375,
      lx: 0,
      ly: -16,
      anchor: "middle",
      shape: "auto",
      wallStyle: "mosaic",
      wallColor: "#475569",
      nameFont: "serif",
      shops: [],
      shopList: [],
      landmarkIcon: null,
      exits: {
        zh: [],
        en: []
      },
      facilities: {
        zh: [],
        en: []
      }
    },
    {
      id: "mei_foo_wong",
      code: "MFW",
      zh: "美乎王",
      en: "Mei Foo Wong",
      status: "open",
      openHours: "05:35 – 01:05",
      x: 155,
      y: 410,
      lx: 18,
      ly: 2,
      anchor: "start",
      shape: "auto",
      wallStyle: "mosaic",
      wallColor: "#1e40af",
      nameFont: "calligraphy",
      shops: ["convenience", "food", "retail", "services"],
      shopList: [
        { cat: "convenience", zh: "9ELEVEn", en: "9ELEVEn", unit: "MFW 01" },
        { cat: "food", zh: "一餿麪", en: "Suffer Suffer", unit: "MFW 04" },
        { cat: "food", zh: "西海堂", en: "Sai Hoi Tong", unit: "MFW 06" },
        { cat: "retail", zh: "瘋澤", en: "Crazy Fortress", unit: "MFW 08" },
        { cat: "services", zh: "自動櫃員機", en: "ATM Corner", unit: "MFW 10" },
        { cat: "services", zh: "美崗物業", en: "Mei Kong Property", unit: "MFW 12" }
      ],
      landmarkIcon: null,
      exits: {
        zh: ["A 美乎王廣場", "B 荔枝灣公園", "C1 美乎王巴士轉乘站", "C2 美乎新邨一期"],
        en: ["A Mei Foo Wong Plaza", "B Lai Chi Bay Park", "C1 Mei Foo Wong Bus Interchange", "C2 Mei Foo Sun Chuen Phase 1"]
      },
      facilities: {
        zh: ["升降機", "洗手間", "客務中心"],
        en: ["Lifts", "Toilets", "Customer Service"]
      }
    },
    {
      id: "racecourse",
      code: "RAC",
      zh: "馬場*",
      en: "Racecourse*",
      status: "event",
      openHours: "賽馬日限定",
      x: 155,
      y: 340,
      lx: -18,
      ly: 2,
      anchor: "end",
      shape: "auto",
      wallStyle: "mosaic",
      wallColor: "#166534",
      nameFont: "calligraphy",
      shops: ["convenience", "services"],
      shopList: [
        { cat: "convenience", zh: "PK便利店", en: "PK Mart", unit: "RAC 01" },
        { cat: "services", zh: "自動櫃員機", en: "ATM Corner", unit: "RAC 02" }
      ],
      landmarkIcon: "racecourse",
      exits: {
        zh: ["A 公眾席及看台入口", "B 會員席及馬會大樓"],
        en: ["A Public Stand Entrance", "B Members Enclosure"]
      },
      facilities: {
        zh: ["升降機", "洗手間", "客務中心"],
        en: ["Lifts", "Toilets", "Customer Service"]
      }
    },
    {
      id: "city_two",
      code: "CIT",
      zh: "第二城",
      en: "City Two",
      status: "open",
      openHours: "05:45 – 00:55",
      x: 70,
      y: 385,
      lx: 0,
      ly: 24,
      anchor: "middle",
      shape: "auto",
      wallStyle: "mosaic",
      wallColor: "#0284c7",
      nameFont: "calligraphy",
      shops: ["convenience", "food", "retail", "services"],
      shopList: [
        { cat: "convenience", zh: "9ELEVEn", en: "9ELEVEn", unit: "CIT 01" },
        { cat: "food", zh: "黑心西餅", en: "Blackheart Bakery", unit: "CIT 04" },
        { cat: "retail", zh: "自惠", en: "Wellcom", unit: "CIT 05" },
        { cat: "services", zh: "順豐唔順櫃", en: "SF Locker", unit: "CIT 06" }
      ],
      landmarkIcon: null,
      exits: {
        zh: ["A 第二城中心商場", "B 銀城道住宅區", "C 威爾斯親王醫院接駁橋"],
        en: ["A City Two Central Mall", "B Ngan Shing Road Residences", "C Hospital Footbridge"]
      },
      facilities: {
        zh: ["升降機", "洗手間", "客務中心"],
        en: ["Lifts", "Toilets", "Customer Service"]
      }
    },
    {
      id: "nam_ching",
      code: "NAC",
      zh: "南晶",
      en: "Nam Ching",
      status: "open",
      openHours: "05:45 – 00:55",
      x: 192,
      y: 451,
      lx: 16,
      ly: 2,
      anchor: "start",
      shape: "auto",
      wallStyle: "mosaic",
      wallColor: "#2563eb",
      nameFont: "calligraphy",
      shops: ["convenience", "food", "services"],
      shopList: [
        { cat: "convenience", zh: "PK便利店", en: "PK Mart", unit: "NAC 01" },
        { cat: "food", zh: "大膠鑊", en: "Cafe de Cruel", unit: "NAC 02" },
        { cat: "services", zh: "自動櫃員機", en: "ATM Corner", unit: "NAC 03" }
      ],
      landmarkIcon: null,
      exits: {
        zh: ["A 南晶花園及泳池", "B 南晶體育館及社區會堂"],
        en: ["A Nam Ching Gardens", "B Nam Ching Sports Centre"]
      },
      facilities: {
        zh: ["升降機", "客務中心"],
        en: ["Lifts", "Customer Service"]
      }
    },
    {
      id: "nam_wai",
      code: "NAW",
      zh: "南圍",
      en: "Nam Wai",
      status: "open",
      openHours: "05:35 – 01:05",
      x: 210,
      y: 522,
      lx: 18,
      ly: 2,
      anchor: "start",
      shape: "auto",
      wallStyle: "mosaic",
      wallColor: "#0369a1",
      nameFont: "calligraphy",
      shops: ["convenience", "food", "retail", "services"],
      shopList: [
        { cat: "convenience", zh: "9ELEVEn", en: "9ELEVEn", unit: "NAW 01" },
        { cat: "food", zh: "大膠鑊", en: "Cafe de Cruel", unit: "NAW 05" },
        { cat: "retail", zh: "屈人錢", en: "Watsons-Money", unit: "NAW 09" },
        { cat: "services", zh: "順豐唔順櫃", en: "SF Locker", unit: "NAW 11" }
      ],
      landmarkIcon: null,
      exits: {
        zh: ["A1 南圍新市鎮廣場", "A2 南圍中央圖書館", "B 南圍街市及市政大廈", "C 南圍公共運輸交匯處"],
        en: ["A1 Nam Wai Town Plaza", "A2 Nam Wai Central Library", "B Nam Wai Market & Municipal Building", "C Nam Wai PTI"]
      },
      facilities: {
        zh: ["升降機", "洗手間", "客務中心", "哺乳室"],
        en: ["Lifts", "Toilets", "Customer Service", "Babycare Room"]
      }
    },
    {
      id: "suica_bay",
      code: "SUB",
      zh: "西瓜灣",
      en: "Suica Bay",
      status: "open",
      openHours: "05:45 – 00:55",
      x: 210,
      y: 670,
      lx: -16,
      ly: 2,
      anchor: "end",
      shape: "auto",
      wallStyle: "mosaic",
      wallColor: "#0e7490",
      nameFont: "calligraphy",
      shops: ["convenience", "food", "retail", "services"],
      shopList: [
        { cat: "convenience", zh: "9ELEVEn", en: "9ELEVEn", unit: "SUB 01" },
        { cat: "food", zh: "星巴巴咖啡", en: "Starbaba Coffee", unit: "SUB 03" },
        { cat: "retail", zh: "僕佳", en: "POKKAI SHOP", unit: "SUB 04" },
        { cat: "services", zh: "自動櫃員機", en: "ATM Corner", unit: "SUB 05" },
        { cat: "services", zh: "拗豬駕駛學院", en: "RG Driving College", unit: "SUB 07" }
      ],
      landmarkIcon: null,
      exits: {
        zh: ["A 西瓜灣海濱公園", "B 西瓜灣商場及遊樂場"],
        en: ["A Suica Bay Waterfront Park", "B Suica Bay Mall"]
      },
      facilities: {
        zh: ["升降機", "洗手間", "客務中心"],
        en: ["Lifts", "Toilets", "Customer Service"]
      }
    },
    {
      id: "or_man_tin",
      code: "OMT",
      zh: "柯文田",
      en: "Or Man Tin",
      status: "open",
      openHours: "05:45 – 00:55",
      x: 152,
      y: 570,
      lx: 0,
      ly: 24,
      anchor: "middle",
      shape: "auto",
      wallStyle: "mosaic",
      wallColor: "#7f1d1d",
      nameFont: "calligraphy",
      shops: ["convenience", "services"],
      shopList: [
        { cat: "convenience", zh: "PK便利店", en: "PK Mart", unit: "OMT 01" },
        { cat: "services", zh: "自動櫃員機", en: "ATM Corner", unit: "OMT 02" }
      ],
      landmarkIcon: null,
      exits: {
        zh: ["A 柯文田邨及商場", "B 山谷公園及配水庫草地"],
        en: ["A Or Man Tin Estate", "B Valley Park"]
      },
      facilities: {
        zh: ["升降機", "客務中心"],
        en: ["Lifts", "Customer Service"]
      }
    },
    {
      id: "wong_hom",
      code: "WOH",
      zh: "黃磡",
      en: "Wong Hom",
      status: "open",
      openHours: "05:35 – 01:05",
      x: 65,
      y: 570,
      lx: 0,
      ly: 24,
      anchor: "middle",
      shape: "auto",
      wallStyle: "mosaic",
      wallColor: "#991b1b",
      nameFont: "serif",
      shops: ["convenience", "food", "retail", "services"],
      shopList: [
        { cat: "convenience", zh: "9ELEVEn", en: "9ELEVEn", unit: "WOH 01" },
        { cat: "food", zh: "生氣壽司", en: "Angry Sushi", unit: "WOH 05" },
        { cat: "food", zh: "Perfume Pizza", en: "Perfume Pizza", unit: "WOH 06" },
        { cat: "retail", zh: "屈人錢", en: "Watsons-Money", unit: "WOH 08" },
        { cat: "retail", zh: "SCTV Mall", en: "SCTV Mall", unit: "WOH 09" },
        { cat: "services", zh: "順豐唔順櫃", en: "SF Locker", unit: "WOH 10" }
      ],
      landmarkIcon: null,
      exits: {
        zh: ["A1 黃磡海濱廣場", "A2 黃磡碼頭步行徑", "B 黃磡紅磡灣道", "C 黃磡巴士總站"],
        en: ["A1 Wong Hom Waterfront Plaza", "A2 Wong Hom Pier Walkway", "B Hung Hom Bay Road", "C Wong Hom Bus Terminus"]
      },
      facilities: {
        zh: ["升降機", "洗手間", "客務中心"],
        en: ["Lifts", "Toilets", "Customer Service"]
      }
    }
  ],
  lines: [
    {
      id: "1",
      code: "1",
      zh: "南圍綫",
      en: "Nam Wai Line",
      color: "#0075C2",
      textColor: "#ffffff",
      cars: 8,
      isExpress: false,
      quadTrackWith: null,
      firstTrain: "05:50",
      lastTrain: "00:45",
      headways: { peak: 3, offpeak: 5, late: 8 },
      path: [
        [210, 670],
        [210, 470],
        [130, 385],
        [70, 385]
      ],
      stops: [
        { stationId: "suica_bay", dtToNext: 3 },
        { stationId: "nam_wai", dtToNext: 2 },
        { stationId: "nam_ching", dtToNext: 2 },
        { stationId: "mei_foo_wong", dtToNext: 2 },
        { stationId: "city_two", dtToNext: 0 }
      ],
      branch: {
        from: "mei_foo_wong",
        stops: [
          { stationId: "racecourse", dtFromBranch: 4 }
        ]
      },
      futureExtensions: [
        {
          name: "1號綫南延（未開通）",
          from: "suica_bay",
          points: [[210, 670], [210, 780], [175, 835], [85, 835]]
        }
      ]
    },
    {
      id: "2",
      code: "2",
      zh: "八水綫",
      en: "Pak Shui Line",
      color: "#F5C700",
      textColor: "#141921",
      cars: 8,
      isExpress: false,
      quadTrackWith: "A",
      firstTrain: "05:45",
      lastTrain: "00:50",
      headways: { peak: 3, offpeak: 5, late: 7 },
      path: [
        [325, 195],
        [390, 225],
        [390, 345],
        [390, 440],
        [324, 475],
        [324, 592],
        [324, 663],
        [406, 710],
        [585, 710]
      ],
      stops: [
        { stationId: "deer_lake", dtToNext: 3 },
        { stationId: "pak_tin", dtToNext: 3 },
        { stationId: "chung_muk", dtToNext: 3 },
        { stationId: "pak_shui", dtToNext: 2 },
        { stationId: "pak_shui_west", dtToNext: 2 },
        { stationId: "pak_shui_south", dtToNext: 2 },
        { stationId: "yat_lok_leng", dtToNext: 3 },
        { stationId: "shan_yip", dtToNext: 0 }
      ]
    },
    {
      id: "3",
      code: "3",
      zh: "南角綫",
      en: "South Point Line",
      color: "#9E1B32",
      textColor: "#ffffff",
      cars: 8,
      isExpress: false,
      quadTrackWith: null,
      firstTrain: "05:55",
      lastTrain: "00:40",
      headways: { peak: 4, offpeak: 6, late: 9 },
      path: [
        [605, 235],
        [605, 295],
        [605, 375],
        [480, 480],
        [380, 480],
        [245, 480],
        [170, 570],
        [125, 570],
        [65, 570]
      ],
      stops: [
        { stationId: "sau_pei_wan", dtToNext: 3 },
        { stationId: "south_point", dtToNext: 6, crossHarbour: true },
        { stationId: "pak_shui_west", dtToNext: 3 },
        { stationId: "nam_wai", dtToNext: 2 },
        { stationId: "or_man_tin", dtToNext: 2 },
        { stationId: "wong_hom", dtToNext: 0 }
      ],
      futureExtensions: [
        {
          name: "3號綫西延（未開通）",
          from: "wong_hom",
          points: [[65, 570], [-40, 570]]
        }
      ]
    },
    {
      id: "4",
      code: "4",
      zh: "海濱綫",
      en: "Waterfront Line",
      color: "#E4002B",
      textColor: "#ffffff",
      cars: 6,
      isExpress: false,
      quadTrackWith: null,
      firstTrain: "06:00",
      lastTrain: "00:35",
      headways: { peak: 3, offpeak: 5, late: 8 },
      path: [
        [445, 175],
        [295, 175],
        [210, 175],
        [210, 310],
        [260, 310],
        [396, 310],
        [396, 345],
        [396, 375],
        [190, 375],
        [155, 410],
        [65, 500],
        [65, 570]
      ],
      stops: [
        { stationId: "deer_lake_east", dtToNext: 3 },
        { stationId: "deer_lake", dtToNext: 2 },
        { stationId: "exhibition_centre", dtToNext: 3 },
        { stationId: "fu_king", dtToNext: 2 },
        { stationId: "chung_muk", dtToNext: 4 },
        { stationId: "lok_yiu", dtToNext: 2 },
        { stationId: "mei_foo_wong", dtToNext: 4 },
        { stationId: "wong_hom", dtToNext: 0 }
      ]
    },
    {
      id: "A",
      code: "A",
      zh: "機場快綫",
      en: "Airport Express",
      color: "#702082",
      textColor: "#ffffff",
      cars: 8,
      isExpress: true,
      quadTrackWith: "2",
      firstTrain: "05:50",
      lastTrain: "00:48",
      headways: { peak: 6, offpeak: 8, late: 12 },
      path: [
        [75, 100],
        [160, 100],
        [255, 185],
        [325, 185],
        [402, 220],
        [402, 345],
        [402, 445],
        [336, 480],
        [336, 657],
        [410, 700],
        [660, 700],
        [790, 835],
        [900, 835]
      ],
      stops: [
        { stationId: "airport", dtToNext: 8 },
        { stationId: "deer_lake", dtToNext: 4 },
        { stationId: "chung_muk", dtToNext: 2 },
        { stationId: "pak_shui", dtToNext: 2 },
        { stationId: "pak_shui_west", dtToNext: 5 },
        { stationId: "shan_yip", dtToNext: 9, farGap: true },
        { stationId: "shue_wan", dtToNext: 3 },
        { stationId: "sports_park", dtToNext: 0 }
      ]
    }
  ],
  transfers: [
    { stationId: "deer_lake", from: "2", to: "A", walkMin: 1, crossPlatform: true },
    { stationId: "chung_muk", from: "2", to: "A", walkMin: 1, crossPlatform: true },
    { stationId: "pak_shui", from: "2", to: "A", walkMin: 1, crossPlatform: true },
    { stationId: "pak_shui_west", from: "2", to: "A", walkMin: 1, crossPlatform: true },
    { stationId: "shan_yip", from: "2", to: "A", walkMin: 1, crossPlatform: true },
    { stationId: "deer_lake", from: "2", to: "4", walkMin: 4, crossPlatform: false },
    { stationId: "deer_lake", from: "A", to: "4", walkMin: 4, crossPlatform: false },
    { stationId: "chung_muk", from: "2", to: "4", walkMin: 5, crossPlatform: false },
    { stationId: "chung_muk", from: "A", to: "4", walkMin: 5, crossPlatform: false },
    { stationId: "pak_shui_west", from: "2", to: "3", walkMin: 4, crossPlatform: false },
    { stationId: "pak_shui_west", from: "A", to: "3", walkMin: 4, crossPlatform: false },
    { stationId: "nam_wai", from: "1", to: "3", walkMin: 3, crossPlatform: false },
    { stationId: "mei_foo_wong", from: "1", to: "4", walkMin: 6, crossPlatform: false },
    { stationId: "wong_hom", from: "3", to: "4", walkMin: 2, crossPlatform: false }
  ],
  geo: {
    polygons: [
      {
        id: "airport_island",
        name: "赤鹿角（機場島）",
        kind: "land",
        radius: 22,
        points: [[0,120],[0,55],[20,35],[40,15],[70,15],[95,15],[120,35],[145,65],[145,95],[145,135],[130,150],[115,165],[115,230],[0,230]]
      },
      {
        id: "east_land",
        name: "南嶼島（樹灣／南角）",
        kind: "land",
        radius: 28,
        points: [[560,135],[1020,135],[1030,860],[735,860],[735,790],[840,700],[840,355],[560,355]]
      },
      {
        id: "shan_yip_island",
        name: "山葉島",
        kind: "land",
        radius: 34,
        points: [[480,500],[635,500],[635,560],[635,605],[675,605],[710,605],[710,730],[480,730]]
      },
      {
        id: "mainland",
        name: "上門市＋黃磡半島",
        kind: "land",
        radius: 22,
        points: [
          [190,135],[495,135],[495,320],[430,320],[430,355],[430,390],[470,425],[470,445],[470,465],[430,465],[430,755],[265,755],
          [265,635],[295,625],[310,605],[310,570],[305,540],[260,535],[260,435],[250,435],[250,590],[250,755],[220,805],[185,860],
          [45,860],[45,745],[70,725],[95,705],[95,665],[75,640],[45,605],[45,340],[190,255]
        ]
      },
      {
        id: "san_luen_island",
        name: "中木對出小島",
        kind: "land",
        radius: 14,
        points: [[265,545],[300,550],[300,610],[265,625]]
      },
      {
        id: "wong_hom_island",
        name: "黃磡洲",
        kind: "land",
        radius: 16,
        points: [[-105,495],[10,495],[10,655],[-105,655]]
      }
    ],
    watermarks: [
      { id: "wm_clk", zh: "赤鹿角", en: "Chek Luk Kok", x: 60, y: 195, size: 18, subSize: 10, rotate: 0 },
      { id: "wm_sm", zh: "上門市", en: "Sheung Mun", x: 305, y: 415, size: 18, subSize: 10.5, rotate: 0 },
      { id: "wm_nw", zh: "黃磡半島", en: "Wong Hom Peninsula", x: 125, y: 785, size: 18, subSize: 10, rotate: 0 },
      { id: "wm_sy", zh: "山葉島", en: "Shan Yip Island", x: 560, y: 575, size: 18, subSize: 10.5, rotate: 0 },
      { id: "wm_ny", zh: "南嶼島", en: "Nam Yue Island", x: 935, y: 525, size: 18, subSize: 11, rotate: 0 },
      { id: "wm_sp", zh: "南角", en: "South Point", x: 860, y: 245, size: 17, subSize: 10, rotate: 0 },
      { id: "wm_sw", zh: "樹灣", en: "Shue Wan", x: 925, y: 755, size: 17, subSize: 10, rotate: 0 },
      { id: "wm_whc", zh: "黃磡洲", en: "Wong Hom Chau", x: -45, y: 605, size: 18, subSize: 9.5, rotate: 0 }
    ]
  }
};

(function () {
  var CAT_ORDER = ["retail", "convenience", "food", "fashion", "health", "bank", "services", "other"];
  var RECLASSIFY = {
    "屈人錢": "health",
    "萬寧唔寧": "health",
    "莎莎唔沙": "health",
    "自動櫃員機": "bank"
  };
  var CATALOG = {
    retail: [
      { zh: "SCTV Mall", en: "SCTV Mall" },
      { zh: "僕佳", en: "POKKAI SHOP" },
      { zh: "自惠", en: "Wellcom" },
      { zh: "日本成", en: "Japan Shing" },
      { zh: "無印良心", en: "MUJI Conscience" },
      { zh: "宜家唔家", en: "IKEA-Not" },
      { zh: "名創劣品", en: "MINISO-ish" },
      { zh: "實惠唔實惠", en: "Pricerite-Not" }
    ],
    convenience: [
      { zh: "9ELEVEn", en: "9ELEVEn" },
      { zh: "PK便利店", en: "PK Mart" },
      { zh: "Vango走鬼", en: "Vango Run" },
      { zh: "阿信唔信屋", en: "759-ish" },
      { zh: "優品365日", en: "BestMart 365" },
      { zh: "零食物語唔飽", en: "Okashi-Not" }
    ],
    food: [
      { zh: "星巴巴咖啡", en: "Starbaba Coffee" },
      { zh: "Perfume Pizza", en: "Perfume Pizza" },
      { zh: "生氣壽司", en: "Angry Sushi" },
      { zh: "黑心西餅", en: "Blackheart Bakery" },
      { zh: "山畸麪飽", en: "San Kei Bakery" },
      { zh: "大膠鑊", en: "Cafe de Cruel" },
      { zh: "太刻簿", en: "Tai Hak Bok" },
      { zh: "樫野家", en: "Kashinoya" },
      { zh: "你好西樹", en: "Hello West Tree" },
      { zh: "麥當勞力士", en: "McRolex" },
      { zh: "啃德基", en: "Chew-FK" },
      { zh: "壽司郎朗", en: "Sushiro-Lang" },
      { zh: "天仁唔茗茶", en: "TenRen-Not" },
      { zh: "譚仔三哥四妹", en: "TamJai 3&4" },
      { zh: "聖安娜唔安", en: "Saint-Not" }
    ],
    fashion: [
      { zh: "UNIQLOOK 優衣睇", en: "UNIQLOOK" },
      { zh: "H&Mmm", en: "H&Mmm" },
      { zh: "ZALA 炸啦", en: "ZALA" },
      { zh: "G20000", en: "G20000" },
      { zh: "佐丹佬", en: "Giordano-Lo" },
      { zh: "堡獅龍唔醒", en: "Bossini-Sleep" },
      { zh: "周大縮珠寶", en: "Chow Tai Shrink" },
      { zh: "六福七喜", en: "LukFook 7Up" },
      { zh: "眼鏡8888", en: "Optical 8888" }
    ],
    health: [
      { zh: "屈人錢", en: "Watsons-Money" },
      { zh: "萬寧唔寧", en: "Mannings-Not" },
      { zh: "莎莎唔沙", en: "Sasa-No" },
      { zh: "位元堂唔堂", en: "Wai Yuen-Not" },
      { zh: "余仁生唔生", en: "Eu Yan-Not" },
      { zh: "卓悅唔悅", en: "Bonjour-Not" },
      { zh: "龍豐唔豐藥房", en: "Lung Fung-Not" }
    ],
    bank: [
      { zh: "自動櫃員機", en: "ATM Corner" },
      { zh: "滙豐唔豐銀行", en: "HSBC-Not" },
      { zh: "恒生唔生銀行", en: "Hang Seng-Not" },
      { zh: "中銀唔銀", en: "BOC-Not" },
      { zh: "渣打唔打", en: "SCB-Not" },
      { zh: "東亞西歐銀行", en: "BEA-Euro" },
      { zh: "大新大舊銀行", en: "Dah Sing-Old" },
      { zh: "花旗唔插旗", en: "Citi-NoFlag" }
    ],
    services: [
      { zh: "順豐唔順櫃", en: "SF Locker" },
      { zh: "美崗物業", en: "Mei Kong Property" },
      { zh: "中原唔中地產", en: "Centaline-Miss" },
      { zh: "拗豬駕駛學院", en: "RG Driving College" },
      { zh: "快圖美唔美", en: "Fotomax-Not" },
      { zh: "乾洗唔乾", en: "Dry Clean-Wet" },
      { zh: "配匙唔啱匙", en: "Wrong Key Cut" },
      { zh: "中國移動唔郁", en: "CMHK-Still" }
    ],
    other: [
      { zh: "上門書局", en: "Sheung Mun Books" },
      { zh: "夾公仔唔中機", en: "Rigged Claw" },
      { zh: "扭蛋扭到窮", en: "Gacha Broke" },
      { zh: "上門膠花店", en: "Plastic Florist" },
      { zh: "電話殼一條街", en: "Phone Case Alley" },
      { zh: "影貼紙相（懷舊）", en: "Retro Purikura" },
      { zh: "三聯唔聯書店", en: "Unjoint Books" },
      { zh: "模擬馬會站", en: "Virtual Jockey" }
    ]
  };

  function hashStr(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function makeRng(seed) {
    var x = seed || 1;
    return function () {
      x ^= x << 13;
      x ^= x >>> 17;
      x ^= x << 5;
      return (x >>> 0) / 4294967296;
    };
  }

  var HUB_IDS = {
    airport: 1, deer_lake: 1, exhibition_centre: 1, chung_muk: 1,
    pak_shui: 1, pak_shui_west: 1, shan_yip: 1, sports_park: 1,
    nam_wai: 1, mei_foo_wong: 1, wong_hom: 1
  };

  var stations = window.SMS_NETWORK.stations || [];
  for (var i = 0; i < stations.length; i++) {
    var st = stations[i];
    if (st.status === "unopened") continue;

    var list = (st.shopList || []).map(function (s) {
      return {
        cat: RECLASSIFY[s.zh] || s.cat,
        zh: s.zh,
        en: s.en,
        unit: s.unit
      };
    });

    var seenZh = {};
    var catCounts = {};
    for (var j = 0; j < list.length; j++) {
      seenZh[list[j].zh] = true;
      catCounts[list[j].cat] = (catCounts[list[j].cat] || 0) + 1;
    }

    var rng = makeRng(hashStr("shops:" + st.id));
    var isHub = !!HUB_IDS[st.id];
    var targetTotal = isHub ? 15 + Math.floor(rng() * 4) : 10 + Math.floor(rng() * 4);
    var nextUnit = list.length + 1;

    function addFromCat(cat) {
      var pool = CATALOG[cat] || [];
      var start = Math.floor(rng() * pool.length);
      for (var k = 0; k < pool.length; k++) {
        var cand = pool[(start + k) % pool.length];
        if (!seenZh[cand.zh]) {
          seenZh[cand.zh] = true;
          catCounts[cat] = (catCounts[cat] || 0) + 1;
          var uStr = String(nextUnit < 10 ? "0" + nextUnit : nextUnit);
          nextUnit++;
          list.push({ cat: cat, zh: cand.zh, en: cand.en, unit: st.code + " " + uStr });
          return true;
        }
      }
      return false;
    }

    // Ensure broad category coverage first (at least 1 per category)
    for (var cIdx = 0; cIdx < CAT_ORDER.length; cIdx++) {
      var catKey = CAT_ORDER[cIdx];
      if (list.length >= targetTotal) break;
      if (!catCounts[catKey] && (isHub || rng() > 0.18)) {
        addFromCat(catKey);
      }
    }

    // Top up to targetTotal across all 8 categories
    var guard = 0;
    while (list.length < targetTotal && guard < 40) {
      guard++;
      var pickCat = CAT_ORDER[Math.floor(rng() * CAT_ORDER.length)];
      addFromCat(pickCat);
    }

    list.sort(function (a, b) {
      return CAT_ORDER.indexOf(a.cat) - CAT_ORDER.indexOf(b.cat);
    });
    st.shopList = list;
    st.shops = CAT_ORDER.filter(function (c) { return !!catCounts[c]; });
  }
})();

window.SMS_STATIONS = window.SMS_NETWORK.stations;
window.SMS_LINES = window.SMS_NETWORK.lines;
window.SMS_TRANSFERS = window.SMS_NETWORK.transfers;
window.SMS_MAP_GEO = window.SMS_NETWORK.geo;
