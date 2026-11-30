/* ============================================================
   蜜芽宝盒 · Mock 数据种子 data.js
   所有演示数据的初始态。运行时可变数据由 core.js 的 store 管理，
   「重置演示数据」= 恢复为本文件种子。
   图片全部位于 assets/img/（Pexels 免版权素材，仅用于演示）。
   ============================================================ */
(function (global) {
  "use strict";

  const IMG = (n) => "assets/img/" + n + ".jpg";

  /* ---------------- 服务标签 ---------------- */
  const SERVICES = ["正品保障", "过敏包退", "拆封可退", "运费险", "溯源可查", "保税直发", "宝宝可用"];

  /* ---------------- 一级分类 ---------------- */
  const CATEGORIES = [
    { id: "c-mom",  name: "孕妈专区",    icon: "heart",     subs: ["待产待物", "孕期营养", "产后修复", "孕妈服饰"] },
    { id: "c-new",  name: "新生儿0-3月", icon: "baby",      subs: ["新生儿奶粉", "纸尿裤", "婴儿服饰", "洗护", "喂养用品"] },
    { id: "c-food", name: "宝宝辅食",    icon: "gift",      subs: ["果泥菜泥", "米粉米糊", "零食", "调味油", "营养面"] },
    { id: "c-diap", name: "纸尿裤湿巾",  icon: "coupon",    subs: ["纸尿裤", "拉拉裤", "湿巾", "隔尿垫"] },
    { id: "c-wear", name: "宝宝服饰",    icon: "goods",     subs: ["连体衣", "外出服", "内衣袜", "配饰", "礼盒"] },
    { id: "c-wash", name: "洗护护肤",    icon: "sun",       subs: ["面霜乳液", "洗护沐浴", "按摩油", "防晒驱蚊", "爽身粉"] },
    { id: "c-toy",  name: "玩具早教",    icon: "star",      subs: ["益智玩具", "过家家", "绘本", "早教卡片", "音乐玩具"] },
    { id: "c-home", name: "母婴家居",    icon: "home",      subs: ["浴盆", "床品", "餐具", "收纳", "小家电"] },
    { id: "c-go",   name: "安全出行",    icon: "location",  subs: ["婴儿推车", "安全座椅", "腰凳背带", "出行配件"] },
    { id: "c-nut",  name: "营养品",      icon: "tip",       subs: ["婴幼儿奶粉", "孕妈营养", "DHA钙铁锌", "益生菌"] },
  ];

  /* ---------------- 品牌 ---------------- */
  const BRANDS = ["蜜芽精选", "贝呵", "柔云", "小禾食研", "咔咪", "芽芽屋", "麦兜家", "派派熊"];

  /* ---------------- 商品 ----------------
     结构约定：
     - skus: [{ name, price, origin, stock, age:[min,max], img }]，prod.skuLabel 为维度名
     - allergens: 过敏原标签（与宝宝档案过敏史做拦截联动）
     - zone: 专区归属（girl/boy/mom/通用 all）
     - audit / off / stock 由后台运营修改                                  */
  const PRODUCTS = [
    {
      id: "g01", name: "贝呵 婴幼儿配方奶粉 3段 800g罐装", brand: "贝呵",
      cat1: "c-nut", cat2: "婴幼儿奶粉", price: 238, origin: 298, sales: 12856,
      age: [12, 36], zone: "all", skuLabel: "段数", freight: 0,
      imgs: [IMG("p-02"), IMG("p-01"), IMG("p-03")],
      skus: [
        { name: "1段（0-6月）", price: 268, origin: 318, stock: 86, age: [0, 6], img: IMG("p-02") },
        { name: "2段（6-12月）", price: 252, origin: 308, stock: 43, age: [6, 12], img: IMG("p-01") },
        { name: "3段（12-36月）", price: 238, origin: 298, stock: 8, age: [12, 36], img: IMG("p-03") },
      ],
      allergens: ["牛奶蛋白"], allergenNote: "含牛奶蛋白，牛奶蛋白过敏宝宝请谨慎选购",
      tags: ["正品溯源", "保税直发", "7天无理由", "宝宝可用"],
      brief: "新西兰奶源，添加益生元组合与 DHA/ARA，贴近母乳配方设计。",
      params: { 产地: "新西兰", 规格: "800g/罐", 保质期: "24个月", 储存: "阴凉干燥处", 冲调比: "标准冲调 50℃温水" },
      tips: "冲调奶粉请使用 50℃ 左右温水；转段时建议新旧奶粉混合过渡一周。",
      seckill: true, group: true,
    },
    {
      id: "g02", name: "柔云 云柔透气纸尿裤 超薄干爽", brand: "柔云",
      cat1: "c-diap", cat2: "纸尿裤", price: 89, origin: 129, sales: 30521,
      age: [0, 36], zone: "all", skuLabel: "尺码", freight: 0,
      imgs: [IMG("p-04"), IMG("p-05"), IMG("n-03")],
      skus: [
        { name: "NB码（≤5kg）62片", price: 79, origin: 109, stock: 156, age: [0, 3], img: IMG("p-04") },
        { name: "S码（4-8kg）68片", price: 84, origin: 119, stock: 210, age: [1, 8], img: IMG("p-04") },
        { name: "L码（6-11kg）64片", price: 89, origin: 129, stock: 5, age: [6, 14], img: IMG("p-05") },
        { name: "XL码（9-14kg）56片", price: 95, origin: 135, stock: 98, age: [9, 24], img: IMG("p-05") },
      ],
      allergens: [], tags: ["正品溯源", "拆封可退", "7天无理由"],
      brief: "3D 云柔面层，透气微孔底膜，12 小时锁水不反渗。",
      params: { 规格: "按尺码片数", 芯体: "全芯体", 透气: "微孔透气底膜" },
      tips: "新生儿每天约用 8-10 片，囤货建议按月龄体重选码。",
      seckill: true, trial: true,
    },
    {
      id: "g03", name: "柔云 婴儿手口湿巾 加大加厚 80抽×6包", brand: "柔云",
      cat1: "c-diap", cat2: "湿巾", price: 39.9, origin: 59, sales: 20114,
      age: [0, 36], zone: "all", skuLabel: "规格", freight: 0,
      imgs: [IMG("p-06"), IMG("n-03")],
      skus: [
        { name: "80抽×6包", price: 39.9, origin: 59, stock: 320, age: [0, 36], img: IMG("p-06") },
        { name: "80抽×12包", price: 69.9, origin: 109, stock: 188, age: [0, 36], img: IMG("p-06") },
      ],
      allergens: [], tags: ["宝宝可用", "7天无理由"],
      brief: "99.9% 纯水 EDI 净化，可入口安全，V 型抽口不连抽。",
      params: { 成分: "EDI 纯水+食品级原料", 规格: "200×150mm" },
      tips: "换纸尿裤前后各擦一次小屁屁，预防红屁屁。",
      trial: true,
    },
    {
      id: "g04", name: "小禾食研 宝宝辅食果泥组合 6口味", brand: "小禾食研",
      cat1: "c-food", cat2: "果泥菜泥", price: 49.9, origin: 69, sales: 9320,
      age: [6, 24], zone: "all", skuLabel: "口味", freight: 0,
      imgs: [IMG("p-07"), IMG("n-05")],
      skus: [
        { name: "苹果+梨（入门）", price: 45.9, origin: 66, stock: 240, age: [6, 12], img: IMG("p-07") },
        { name: "混合莓果（进阶）", price: 52.9, origin: 72, stock: 175, age: [8, 24], img: IMG("p-07") },
        { name: "6口味混合装", price: 49.9, origin: 69, stock: 312, age: [6, 24], img: IMG("p-07") },
      ],
      allergens: [], tags: ["宝宝可用", "7天无理由", "正品溯源"],
      brief: "100% 果泥无添加糖盐，辅食期第一口甜味来自水果本身。",
      params: { 净含量: "90g×6袋", 储存: "开封后冷藏 24h 内吃完" },
      tips: "6 月龄刚开始加辅食，建议单一口味连吃 3 天观察是否过敏。",
      trial: true,
    },
    {
      id: "g05", name: "小禾食研 婴儿高铁米粉 原味 225g", brand: "小禾食研",
      cat1: "c-food", cat2: "米粉米糊", price: 42, origin: 56, sales: 15402,
      age: [6, 18], zone: "all", skuLabel: "口味", freight: 0,
      imgs: [IMG("p-03"), IMG("p-07")],
      skus: [
        { name: "原味", price: 42, origin: 56, stock: 260, age: [6, 18], img: IMG("p-03") },
        { name: "南瓜味", price: 44, origin: 58, stock: 142, age: [7, 18], img: IMG("p-03") },
      ],
      allergens: ["麸质"], allergenNote: "生产线同时加工含麸质谷物，麸质过敏宝宝注意",
      tags: ["宝宝可用", "7天无理由", "正品溯源"],
      brief: "高铁配方（每 100g 含铁 4.2mg），辅食第一口优先补铁。",
      params: { 净含量: "225g/罐", 铁含量: "4.2mg/100g" },
      tips: "第一口辅食推荐强化铁米粉，从 5g 干粉逐渐加量。",
      trial: true,
    },
    {
      id: "g06", name: "咔咪 婴儿深层保湿面霜 50g", brand: "咔咪",
      cat1: "c-wash", cat2: "面霜乳液", price: 68, origin: 98, sales: 8761,
      age: [0, 36], zone: "all", skuLabel: "规格", freight: 0,
      imgs: [IMG("p-10"), IMG("p-11")],
      skus: [
        { name: "50g 单罐", price: 68, origin: 98, stock: 356, age: [0, 36], img: IMG("p-10") },
        { name: "50g×2 保湿套装", price: 118, origin: 178, stock: 96, age: [0, 36], img: IMG("p-11") },
      ],
      allergens: ["香精"], allergenNote: "含天然植萃香氛，香精敏感宝宝建议先耳后试用",
      tags: ["宝宝可用", "拆封可退", "7天无理由"],
      brief: "神经酰胺+牛油果树果脂，秋冬干红脸的厚涂急救。",
      params: { 净含量: "50g", 适用: "面部+全身干燥处" },
      tips: "洗完澡 3 分钟内趁皮肤微湿涂面霜，锁水效果翻倍。",
      trial: true,
    },
    {
      id: "g07", name: "咔咪 婴儿洗发沐浴露二合一 300ml", brand: "咔咪",
      cat1: "c-wash", cat2: "洗护沐浴", price: 55, origin: 79, sales: 6420,
      age: [0, 36], zone: "all", skuLabel: "规格", freight: 0,
      imgs: [IMG("p-24"), IMG("p-09"), IMG("p-11")],
      skus: [
        { name: "300ml 单瓶", price: 55, origin: 79, stock: 210, age: [0, 36], img: IMG("p-24") },
        { name: "300ml+补充装", price: 89, origin: 128, stock: 130, age: [0, 36], img: IMG("p-09") },
      ],
      allergens: [], tags: ["宝宝可用", "7天无理由", "正品溯源"],
      brief: "无泪配方氨基酸表活，洗头发不糊眼，宝宝不抗拒洗澡。",
      params: { 净含量: "300ml", 泡沫: "易冲洗低泡" },
      tips: "水温 37-38℃，先加冷水再加热水，用手肘内侧试温。",
    },
    {
      id: "g08", name: "咔咪 婴儿抚触按摩油 200ml", brand: "咔咪",
      cat1: "c-wash", cat2: "按摩油", price: 62, origin: 88, sales: 5210,
      age: [0, 12], zone: "all", skuLabel: "规格", freight: 0,
      imgs: [IMG("p-09"), IMG("p-10")],
      skus: [{ name: "200ml", price: 62, origin: 88, stock: 175, age: [0, 12], img: IMG("p-09") }],
      allergens: [], tags: ["宝宝可用", "7天无理由"],
      brief: "山茶油基底抚触油，抚触+头垢软化一瓶两用。",
      params: { 净含量: "200ml", 用法: "洗澡后取 3-5 滴抚触" },
      tips: "每天 10 分钟抚触有助宝宝睡眠与亲子依恋建立。",
    },
    {
      id: "g09", name: "咔咪 新生儿洗护礼盒 5件套", brand: "咔咪",
      cat1: "c-wash", cat2: "洗护沐浴", price: 168, origin: 238, sales: 3312,
      age: [0, 6], zone: "all", skuLabel: "规格", freight: 0,
      imgs: [IMG("p-23"), IMG("p-24")],
      skus: [{ name: "5件套礼盒", price: 168, origin: 238, stock: 88, age: [0, 6], img: IMG("p-23") }],
      allergens: [], tags: ["正品溯源", "7天无理由", "宝宝可用"],
      brief: "待产包洗护一站备齐：沐浴露+面霜+抚触油+护臀膏+小毛巾。",
      params: { 内容: "5 件套", 适合: "新生儿送礼" },
      tips: "新生儿皮肤屏障薄，前 3 个月用清水洗澡也足够。",
      giftbox: true,
    },
    {
      id: "g10", name: "芽芽屋 婴儿纯棉连体衣 A类 3件装", brand: "芽芽屋",
      cat1: "c-wear", cat2: "连体衣", price: 99, origin: 149, sales: 11230,
      age: [0, 12], zone: "all", skuLabel: "尺码", freight: 0,
      imgs: [IMG("p-12"), IMG("n-04")],
      skus: [
        { name: "52码（0-1月）", price: 89, origin: 139, stock: 120, age: [0, 1], img: IMG("p-12") },
        { name: "59码（1-3月）", price: 94, origin: 144, stock: 165, age: [1, 3], img: IMG("p-12") },
        { name: "66码（3-6月）", price: 99, origin: 149, stock: 6, age: [3, 6], img: IMG("p-12") },
        { name: "73码（6-12月）", price: 104, origin: 154, stock: 142, age: [6, 12], img: IMG("p-12") },
      ],
      allergens: [], tags: ["宝宝可用", "7天无理由", "正品溯源"],
      brief: "A 类纯棉彩棉，无骨缝制不磨皮肤，蝴蝶衣穿脱方便。",
      params: { 面料: "100% 棉（A 类）", 工艺: "无骨缝制" },
      tips: "宝宝穿衣比大人多半层即可，摸后颈判断冷热。",
    },
    {
      id: "g11", name: "芽芽屋 秋冬针织婴儿套装", brand: "芽芽屋",
      cat1: "c-wear", cat2: "外出服", price: 129, origin: 189, sales: 4210,
      age: [3, 18], zone: "girl", skuLabel: "尺码", freight: 0,
      imgs: [IMG("p-13"), IMG("n-10")],
      skus: [
        { name: "66码（3-6月）", price: 119, origin: 179, stock: 78, age: [3, 6], img: IMG("p-13") },
        { name: "73码（6-12月）", price: 129, origin: 189, stock: 92, age: [6, 12], img: IMG("p-13") },
        { name: "80码（12-18月）", price: 136, origin: 199, stock: 54, age: [12, 18], img: IMG("p-13") },
      ],
      allergens: [], tags: ["7天无理由", "正品溯源"],
      brief: "软糯奶油针织开衫套装，保暖不扎肤，出街出片两不误。",
      params: { 面料: "腈纶混纺（内衬纯棉）" },
      tips: "针织外套作为夹层穿搭，室内及时脱掉防捂热。",
    },
    {
      id: "g12", name: "芽芽屋 婴儿外出服礼盒", brand: "芽芽屋",
      cat1: "c-wear", cat2: "外出服", price: 159, origin: 229, sales: 2890,
      age: [6, 24], zone: "boy", skuLabel: "尺码", freight: 0,
      imgs: [IMG("p-14"), IMG("p-15")],
      skus: [
        { name: "73码（6-12月）", price: 149, origin: 219, stock: 66, age: [6, 12], img: IMG("p-14") },
        { name: "80码（12-24月）", price: 159, origin: 229, stock: 71, age: [12, 24], img: IMG("p-14") },
      ],
      allergens: [], tags: ["7天无理由", "正品溯源"],
      brief: "外出两件套+帽子三件礼盒，男宝蓝白配色清新干净。",
      params: { 内容: "上衣+裤子+帽子" },
      tips: "出行装备先备推车凉席和帽子，防晒比防晒霜更适合小月龄。",
    },
    {
      id: "g13", name: "蜜芽精选 新生儿大礼盒 母婴待产必备", brand: "蜜芽精选",
      cat1: "c-mom", cat2: "待产待物", price: 299, origin: 429, sales: 6651,
      age: [0, 3], zone: "all", skuLabel: "规格", freight: 0,
      imgs: [IMG("p-15"), IMG("p-12"), IMG("p-13")],
      skus: [{ name: "经典版 12件", price: 299, origin: 429, stock: 45, age: [0, 3], img: IMG("p-15") }],
      allergens: [], tags: ["正品溯源", "保税直发", "7天无理由"],
      brief: "待产包一站配齐：衣物+洗护+纸尿裤试用装+隔尿垫，进产房前最后一课。",
      params: { 内容: "12 件套", 适合: "孕晚期 32 周后备好" },
      tips: "待产包建议 34 周前装箱完成，证件单独放透明袋。",
      giftbox: true, group: true,
    },
    {
      id: "g14", name: "派派熊 木制过家家厨房玩具", brand: "派派熊",
      cat1: "c-toy", cat2: "过家家", price: 139, origin: 199, sales: 5621,
      age: [24, 72], zone: "all", skuLabel: "规格", freight: 0,
      imgs: [IMG("p-16"), IMG("n-07")],
      skus: [{ name: "厨房套装 20件", price: 139, origin: 199, stock: 64, age: [24, 72], img: IMG("p-16") }],
      allergens: [], tags: ["宝宝可用", "7天无理由"],
      brief: "水性漆榉木材质，边角圆润打磨，语言爆发期的角色扮演神器。",
      params: { 材质: "榉木+水性漆", 件数: "20 件" },
      tips: "2 岁后进入假装游戏高峰期，陪玩时多提问少示范。",
    },
    {
      id: "g15", name: "派派熊 回力小车 6只装", brand: "派派熊",
      cat1: "c-toy", cat2: "益智玩具", price: 45, origin: 69, sales: 8930,
      age: [12, 48], zone: "boy", skuLabel: "规格", freight: 0,
      imgs: [IMG("p-17"), IMG("n-11")],
      skus: [{ name: "6只经典款", price: 45, origin: 69, stock: 230, age: [12, 48], img: IMG("p-17") }],
      allergens: [], tags: ["宝宝可用", "7天无理由"],
      brief: "无小零件设计大尺寸回力车，锻炼爬行追视与大运动。",
      params: { 材质: "ABS 环保料", 尺寸: "约 11cm/只" },
      tips: "把车推远让宝宝爬着追，是最简单的运动早教。",
    },
    {
      id: "g16", name: "派派熊 六面盒早教益智玩具", brand: "派派熊",
      cat1: "c-toy", cat2: "益智玩具", price: 99, origin: 149, sales: 7422,
      age: [6, 24], zone: "all", skuLabel: "规格", freight: 0,
      imgs: [IMG("p-18"), IMG("p-16")],
      skus: [{ name: "七面盒升级版", price: 99, origin: 149, stock: 156, age: [6, 24], img: IMG("p-18") }],
      allergens: [], tags: ["宝宝可用", "7天无理由"],
      brief: " shape 配对+齿轮+串珠六面合一，一盒顶半年早教课。",
      params: { 材质: "ABS", 供电: "部分音效 2×AAA" },
      tips: "6-12 月重点玩抓握与敲击面，一岁后引入配对玩法。",
    },
    {
      id: "g17", name: "小禾食研 亲子启蒙绘本 8册礼盒", brand: "小禾食研",
      cat1: "c-toy", cat2: "绘本", price: 79, origin: 118, sales: 6718,
      age: [6, 36], zone: "all", skuLabel: "套系", freight: 0,
      imgs: [IMG("p-28"), IMG("p-27")],
      skus: [
        { name: "认知启蒙 8 册", price: 79, origin: 118, stock: 187, age: [6, 24], img: IMG("p-28") },
        { name: "情绪管理 8 册", price: 88, origin: 128, stock: 94, age: [18, 36], img: IMG("p-27") },
      ],
      allergens: [], tags: ["宝宝可用", "7天无理由"],
      brief: "圆角厚纸板撕不烂，可水洗油墨，亲子共读入门首选。",
      params: { 开本: "180×180mm 纸板书", 册数: "8 册" },
      tips: "每天固定 10 分钟亲子共读，比读多久更重要的是坚持。",
    },
    {
      id: "g18", name: "派派熊 宝宝认知卡片 100张", brand: "派派熊",
      cat1: "c-toy", cat2: "早教卡片", price: 35, origin: 55, sales: 9921,
      age: [6, 36], zone: "all", skuLabel: "规格", freight: 0,
      imgs: [IMG("p-27"), IMG("p-28")],
      skus: [{ name: "认知卡 100 张", price: 35, origin: 55, stock: 312, age: [6, 36], img: IMG("p-27") }],
      allergens: [], tags: ["宝宝可用", "7天无理由"],
      brief: "双面覆膜防水圆角卡，水果动物交通全收录。",
      params: { 张数: "100 张", 工艺: "双面覆膜圆角" },
      tips: "卡片闪示节奏 1-2 秒/张，宝宝视线跟住再换下一张。",
    },
    {
      id: "g19", name: "麦兜家 高景观婴儿推车 可坐可躺", brand: "麦兜家",
      cat1: "c-go", cat2: "婴儿推车", price: 1299, origin: 1799, sales: 2104,
      age: [0, 36], zone: "all", skuLabel: "配色", freight: 0,
      imgs: [IMG("p-19"), IMG("n-11")],
      skus: [
        { name: "奶油白", price: 1299, origin: 1799, stock: 22, age: [0, 36], img: IMG("p-19") },
        { name: "雾霾蓝", price: 1299, origin: 1799, stock: 18, age: [0, 36], img: IMG("p-19") },
      ],
      allergens: [], tags: ["正品溯源", "7天无理由", "运费险"],
      brief: "一键收车可登机，睡篮+座椅双模式，避震轮过减速带稳。",
      params: { 重量: "7.8kg", 承重: "≤18kg", 收车: "一键折叠" },
      tips: "0-6 月务必用平躺睡篮模式，保护脊柱发育。",
    },
    {
      id: "g20", name: "麦兜家 多功能腰凳背带 四季通用", brand: "麦兜家",
      cat1: "c-go", cat2: "腰凳背带", price: 199, origin: 299, sales: 4530,
      age: [3, 24], zone: "all", skuLabel: "配色", freight: 0,
      imgs: [IMG("p-20"), IMG("n-11")],
      skus: [
        { name: "燕麦色", price: 199, origin: 299, stock: 48, age: [3, 24], img: IMG("p-20") },
        { name: "雾粉色", price: 199, origin: 299, stock: 3, age: [3, 24], img: IMG("p-20") },
      ],
      allergens: [], tags: ["7天无理由", "正品溯源"],
      brief: "前抱后背双模式，宽肩带分压设计，抱娃逛街不累腰。",
      params: { 承重: "≤15kg", 模式: "横抱/前抱/后背" },
      tips: "3 月龄以下请使用横抱模式，头颈需要完全支撑。",
    },
    {
      id: "g21", name: "贝呵 宽口径防胀气奶瓶 240ml", brand: "贝呵",
      cat1: "c-new", cat2: "喂养用品", price: 76, origin: 108, sales: 13210,
      age: [0, 24], zone: "all", skuLabel: "规格", freight: 0,
      imgs: [IMG("p-21"), IMG("n-02")],
      skus: [
        { name: "160ml（新生儿）", price: 68, origin: 98, stock: 198, age: [0, 6], img: IMG("p-21") },
        { name: "240ml（6月+）", price: 76, origin: 108, stock: 245, age: [6, 24], img: IMG("p-21") },
      ],
      allergens: [], tags: ["正品溯源", "宝宝可用", "7天无理由"],
      brief: "ppsu 材质耐摔，V 型防胀气奶嘴孔，夜奶少拍嗝。",
      params: { 材质: "PPSU", 耐温: "180℃", 奶嘴: "Y字十字孔可选" },
      tips: "奶嘴 2-3 个月更换一次，流速随月龄升级。",
    },
    {
      id: "g22", name: "贝呵 奶瓶安抚套装 喂养礼盒", brand: "贝呵",
      cat1: "c-new", cat2: "喂养用品", price: 159, origin: 226, sales: 3382,
      age: [0, 12], zone: "all", skuLabel: "规格", freight: 0,
      imgs: [IMG("p-22"), IMG("p-21")],
      skus: [{ name: "奶瓶+安抚+奶嘴刷", price: 159, origin: 226, stock: 84, age: [0, 12], img: IMG("p-22") }],
      allergens: [], tags: ["正品溯源", "7天无理由"],
      brief: "新生儿喂养三件套，送新生宝宝妈妈的实用礼。",
      params: { 内容: "3 件套" },
      tips: "安抚奶嘴引入建议满月后，避免乳头混淆。",
    },
    {
      id: "g23", name: "麦兜家 婴儿感温浴盆 大号可坐躺", brand: "麦兜家",
      cat1: "c-home", cat2: "浴盆", price: 129, origin: 189, sales: 3842,
      age: [0, 36], zone: "all", skuLabel: "规格", freight: 0,
      imgs: [IMG("p-11"), IMG("p-23")],
      skus: [
        { name: "基础款", price: 129, origin: 189, stock: 76, age: [0, 36], img: IMG("p-11") },
        { name: "豪华款+浴网", price: 159, origin: 229, stock: 42, age: [0, 12], img: IMG("p-23") },
      ],
      allergens: [], tags: ["宝宝可用", "7天无理由"],
      brief: "感温变色排水塞，水温超过 38℃ 自动提示，防滑躺椅设计。",
      params: { 尺寸: "86×50cm", 材质: "PP 无气味" },
      tips: "浴盆水位到宝宝腰际即可，全程一臂距离之内寸步不离。",
    },
    {
      id: "g24", name: "蜜芽精选 孕妈待产包 入院必备 22件", brand: "蜜芽精选",
      cat1: "c-mom", cat2: "待产待物", price: 169, origin: 249, sales: 5240,
      age: [-1, -1], zone: "mom", skuLabel: "规格", freight: 0,
      imgs: [IMG("p-25"), IMG("p-26")],
      skus: [
        { name: "基础版 22件", price: 169, origin: 249, stock: 121, age: [-1, -1], img: IMG("p-25") },
        { name: "加量版 30件", price: 219, origin: 319, stock: 66, age: [-1, -1], img: IMG("p-26") },
      ],
      allergens: [], tags: ["正品溯源", "7天无理由"],
      brief: "孕妈待产用品一站打包：产褥垫+月子纸+一次性内裤+吸管杯。",
      params: { 内容: "22 件套", 适用: "孕 32 周起" },
      tips: "入院包与家中待产包分开装箱，避免临产手忙脚乱。",
      ageLabel: "孕期适用",
    },
    {
      id: "g25", name: "蜜芽精选 孕期妈妈营养品礼盒", brand: "蜜芽精选",
      cat1: "c-nut", cat2: "孕妈营养", price: 259, origin: 359, sales: 3160,
      age: [-1, -1], zone: "mom", skuLabel: "规格", freight: 0,
      imgs: [IMG("p-26"), IMG("p-25")],
      skus: [
        { name: "孕期复合维生素 60片", price: 259, origin: 359, stock: 89, age: [-1, -1], img: IMG("p-26") },
        { name: "DHA+叶酸组合", price: 319, origin: 429, stock: 47, age: [-1, -1], img: IMG("p-26") },
      ],
      allergens: [], tags: ["正品溯源", "保税直发", "7天无理由"],
      brief: "孕早中晚期分段营养方案，具体补充方案请遵医嘱。",
      params: { 规格: "60片/盒", 适用: "备孕-哺乳期" },
      tips: "营养素补充因人而异，服用前建议与产检医生确认。",
      ageLabel: "孕期适用",
    },
  ];

  /* ---------------- 商品评价（种子，商详展示） ---------------- */
  const REVIEWS = [
    { id: "r01", pid: "g01", user: "糯米小麻麻", avatar: IMG("av-01"), stars: 5, date: "2026-11-02",
      content: "宝宝转到 2 段了，不拉肚子不上火，溶解也很快。囤了两罐正好赶上活动！", imgs: [IMG("n-01")],
      labels: ["追评"], ageLabel: "7月龄" },
    { id: "r02", pid: "g01", user: "花生妈", avatar: IMG("av-04"), stars: 4, date: "2026-10-28",
      content: "宝宝有点牛奶蛋白敏感，医生建议喝深度水解，普通奶粉先停了，客服很耐心给退了款。", imgs: [],
      labels: ["过敏反馈"], ageLabel: "10月龄" },
    { id: "r03", pid: "g02", user: "小汤圆妈妈", avatar: IMG("av-02"), stars: 5, date: "2026-11-05",
      content: "L 码勒大腿换了 XL 刚刚好，夜用 12 小时不漏，反渗几乎没有。", imgs: [IMG("n-03")],
      labels: ["尺码反馈"], ageLabel: "21月龄" },
    { id: "r04", pid: "g02", user: "nine酱", avatar: IMG("av-05"), stars: 5, date: "2026-10-30",
      content: "拆开用了两片来追评：没有红屁屁，腰围弹力很大，宝宝睡觉翻来翻去也不侧漏。", imgs: [],
      labels: ["追评"], ageLabel: "5月龄" },
    { id: "r05", pid: "g06", user: "云朵妈妈", avatar: IMG("av-06"), stars: 5, date: "2026-11-08",
      content: "秋冬干红脸救星，厚涂三天苹果脸回来了，味道是很淡的奶香。", imgs: [IMG("n-06")],
      labels: ["追评"], ageLabel: "13月龄" },
    { id: "r06", pid: "g04", user: "柚子外婆帮带娃", avatar: IMG("av-07"), stars: 4, date: "2026-10-22",
      content: "果泥很细腻，第一次吃新口味观察了三天没有起疹子，会回购混合装。", imgs: [IMG("n-05")],
      labels: ["过敏反馈"], ageLabel: "9月龄" },
  ];

  /* ---------------- 问答（宝妈提问） ---------------- */
  const QA = [
    { pid: "g01", q: "2段转3段需要怎么过渡呀？宝宝有点抗拒。", a: "蜜芽育儿师：新旧混合 5-7 天逐渐加量，转段期间别同时换辅食。", likes: 46 },
    { pid: "g02", q: "宝宝 6.5kg 该选 S 还是 L？", a: "热门回答：按体重选 S（4-8kg）即可，大腿围超过 24cm 再考虑 L。", likes: 89 },
    { pid: "g06", q: "湿疹宝宝能用这款面霜吗？", a: "蜜芽育儿师：轻度干燥可厚涂，湿疹发作期建议先遵医嘱用药再保湿。", likes: 61 },
  ];

  /* ---------------- Banner ---------------- */
  const BANNERS = [
    { id: "b1", img: IMG("b-01"), title: "待产套餐", link: "detail:g13", zone: "mom" },
    { id: "b2", img: IMG("b-02"), title: "新客礼包", link: "coupon", zone: "all" },
    { id: "b3", img: IMG("b-03"), title: "宝宝辅食节", link: "cat:c-food", zone: "all" },
    { id: "b4", img: IMG("b-04"), title: "孕妈专场", link: "cat:c-mom", zone: "mom" },
  ];

  /* ---------------- 首页快捷入口 ---------------- */
  const QUICKS = [
    { id: "q1", name: "新客福利", icon: "gift", link: "coupon", zone: "all" },
    { id: "q2", name: "奶粉专区", icon: "goods", link: "detail:g01", zone: "all" },
    { id: "q3", name: "纸尿裤", icon: "coupon", link: "cat:c-diap", zone: "all" },
    { id: "q4", name: "辅食零食", icon: "star", link: "cat:c-food", zone: "all" },
    { id: "q5", name: "宝宝服饰", icon: "heart", link: "cat:c-wear", zone: "all" },
    { id: "q6", name: "孕妈用品", icon: "user", link: "cat:c-mom", zone: "all" },
    { id: "q7", name: "玩具绘本", icon: "note", link: "cat:c-toy", zone: "all" },
    { id: "q8", name: "育儿好物", icon: "shield", link: "cat:c-wash", zone: "all" },
    { id: "q9", name: "优惠券", icon: "wallet", link: "coupons", zone: "all" },
    { id: "q10", name: "试用申领", icon: "trial", link: "trial", zone: "all" },
  ];

  /* ---------------- 宝宝档案 ---------------- */
  const BABIES = [
    { id: "b1", name: "小糯米", gender: "girl", birthday: "2026-03-02",
      allergens: ["牛奶蛋白", "鸡蛋"], skin: "敏感肌", avatar: IMG("av-05") },
    { id: "b2", name: "小汤圆", gender: "boy", birthday: "2025-02-14",
      allergens: [], skin: "正常", avatar: IMG("av-03") },
  ];

  /* ---------------- 优惠券 ---------------- */
  const COUPONS = [
    { id: "cp1", type: "满减", title: "全品类满减券", amount: 30, min: 199, scope: "全品类", stock: 500 },
    { id: "cp2", type: "新客", title: "新客专享券", amount: 20, min: 99, scope: "全品类", stock: 200 },
    { id: "cp3", type: "奶粉专", title: "奶粉专券", amount: 50, min: 399, scope: "仅限婴幼儿奶粉", stock: 300 },
    { id: "cp4", type: "试用", title: "试用晒单返券", amount: 10, min: 0, scope: "全品类", stock: 1000 },
    { id: "cp5", type: "满减", title: "辅食节加码券", amount: 15, min: 99, scope: "仅限宝宝辅食", stock: 400 },
  ];

  /* ---------------- 试用活动 ---------------- */
  const TRIALS = [
    { id: "t1", pid: "g02", name: "柔云纸尿裤 NB码 4片装", img: IMG("p-04"), total: 200, remain: 37,
      cond: "孕妈或 0-3 月龄宝宝", need: "收到后 7 天内提交图文晒单" },
    { id: "t2", pid: "g04", name: "小禾辅食果泥 2口味小样", img: IMG("p-07"), total: 150, remain: 12,
      cond: "6-18 月龄宝宝", need: "提交口味偏好+是否过敏反馈" },
    { id: "t3", pid: "g06", name: "咔咪婴儿面霜 5g 旅行装", img: IMG("p-10"), total: 120, remain: 56,
      cond: "全月龄", need: "提交使用前后皮肤对比" },
  ];

  /* ---------------- 秒杀场次 ---------------- */
  const SECKILLS = [
    { id: "s1", label: "14:00 场", start: "14:00", status: "live",
      items: [{ pid: "g02", sku: "S码（4-8kg）68片", price: 59, stock: 40, sold: 32 },
              { pid: "g01", sku: "2段（6-12月）", price: 219, stock: 25, sold: 21 }] },
    { id: "s2", label: "20:00 场", start: "20:00", status: "next",
      items: [{ pid: "g04", sku: "6口味混合装", price: 39.9, stock: 100, sold: 0 },
              { pid: "g21", sku: "240ml（6月+）", price: 59, stock: 60, sold: 0 }] },
  ];

  /* ---------------- 品牌团购 ---------------- */
  const GROUPS = [
    { id: "gr1", pid: "g02", sku: "L码（6-11kg）64片", price: 79, origin: 129, need: 3, joined: 2, ends: "今晚 24:00" },
    { id: "gr2", pid: "g13", sku: "经典版 12件", price: 259, origin: 429, need: 4, joined: 1, ends: "11-17 24:00" },
  ];

  /* ---------------- 收货地址 ---------------- */
  const ADDRESSES = [
    { id: "a1", name: "小糯米妈妈", phone: "138****6621", tag: "家",
      addr: "浙江省杭州市西湖区文三路 198 号 云溪小区 6 幢 2 单元 1802", isDefault: true },
    { id: "a2", name: "糯米外婆", phone: "139****0912", tag: "公司",
      addr: "浙江省杭州市拱墅区祥园路 39 号 中天写字楼 12F", isDefault: false },
  ];

  /* ---------------- 订单（跨端共享状态机） ---------------- */
  const ORDERS = [
    { id: "o2026111601", status: "待收货", created: "2026-11-15 10:22", pay: "2026-11-15 10:24",
      items: [{ pid: "g02", sku: "S码（4-8kg）68片", qty: 2, price: 84, img: IMG("p-04") },
              { pid: "g03", sku: "80抽×6包", qty: 1, price: 39.9, img: IMG("p-06") }],
      amount: 207.9, freight: 0, coupon: "cp1", couponCut: 30, payType: "微信支付",
      addr: 0, logistics: [
        { time: "2026-11-16 08:41", text: "包裹已到达【杭州文三路网点】，等待派送" },
        { time: "2026-11-15 21:10", text: "包裹已从【杭州转运中心】发出" },
        { time: "2026-11-15 18:02", text: "您的订单已出库，正在交付顺丰速运" },
        { time: "2026-11-15 10:24", text: "订单支付成功，仓库拣货中" } ],
      shipNo: "SF 1388 2206 1188" },
    { id: "o2026111502", status: "待发货", created: "2026-11-14 21:37", pay: "2026-11-14 21:39",
      items: [{ pid: "g01", sku: "2段（6-12月）", qty: 1, price: 252, img: IMG("p-01") },
              { pid: "g05", sku: "原味", qty: 1, price: 42, img: IMG("p-03") }],
      amount: 294, freight: 0, coupon: "cp3", couponCut: 50, payType: "支付宝",
      addr: 0, logistics: [{ time: "2026-11-14 21:39", text: "订单支付成功，仓库拣货中" }] },
    { id: "o2026111403", status: "已完成", created: "2026-11-09 15:04", pay: "2026-11-09 15:05",
      items: [{ pid: "g17", sku: "认知启蒙 8 册", qty: 1, price: 79, img: IMG("p-28") }],
      amount: 79, freight: 0, coupon: null, couponCut: 0, payType: "微信支付", addr: 0,
      logistics: [{ time: "2026-11-11 14:20", text: "已签收，感谢您在蜜芽宝盒购物" },
                  { time: "2026-11-10 09:12", text: "包裹运输中" }],
      shipNo: "SF 1388 1180 3421" },
    { id: "o2026111304", status: "已完成", created: "2026-11-06 09:12", pay: "2026-11-06 09:13",
      items: [{ pid: "g10", sku: "73码（6-12月）", qty: 2, price: 104, img: IMG("p-12") }],
      amount: 208, freight: 0, coupon: null, couponCut: 0, payType: "微信支付", addr: 1,
      logistics: [{ time: "2026-11-08 16:00", text: "已签收" }], shipNo: "YT 7712 3350 9981" },
    { id: "o2026111205", status: "已完成", created: "2026-11-04 20:45", pay: "2026-11-04 20:46",
      items: [{ pid: "g07", sku: "300ml 单瓶", qty: 1, price: 55, img: IMG("p-24") },
              { pid: "g08", sku: "200ml", qty: 1, price: 62, img: IMG("p-08") }],
      amount: 117, freight: 0, coupon: null, couponCut: 0, payType: "支付宝", addr: 0,
      logistics: [{ time: "2026-11-06 11:20", text: "已签收" }], shipNo: "SF 1388 0972 6610" },
    { id: "o2026111106", status: "待付款", created: "2026-11-16 09:30", pay: null,
      items: [{ pid: "g19", sku: "奶油白", qty: 1, price: 1299, img: IMG("p-19") }],
      amount: 1299, freight: 0, coupon: null, couponCut: 0, payType: null, addr: 0, logistics: [] },
    { id: "o2026111007", status: "已完成", created: "2026-11-01 13:18", pay: "2026-11-01 13:19",
      items: [{ pid: "g22", sku: "奶瓶+安抚+奶嘴刷", qty: 1, price: 159, img: IMG("p-22") }],
      amount: 159, freight: 0, coupon: null, couponCut: 0, payType: "微信支付", addr: 1,
      logistics: [{ time: "2026-11-03 10:00", text: "已签收" }], shipNo: "ZT 7531 2200 4478" },
  ];

  /* ---------------- 售后单 ---------------- */
  const AFTERSALES = [
    { id: "as01", orderId: "o2026111502", type: "过敏售后", status: "审核中",
      reason: "宝宝喝了 2 段奶粉出现红疹，医生怀疑牛奶蛋白过敏", amount: 294,
      created: "2026-11-16 08:30", evidences: [IMG("n-01")], pid: "g01" },
    { id: "as02", orderId: "o2026111403", type: "仅退款", status: "已退款", amount: 79,
      reason: "买重复了，绘本家里已有", created: "2026-11-12 10:00", evidences: [], pid: "g17" },
    { id: "as03", orderId: "o2026111304", type: "质量售后", status: "已退款", amount: 104,
      reason: "一件连体衣领口脱线", created: "2026-11-09 18:20", evidences: [IMG("n-04")], pid: "g10" },
    { id: "as04", orderId: "o2026111205", type: "过敏售后", status: "已退款", amount: 55,
      reason: "沐浴露用后宝宝起小红点，停用后消退", created: "2026-11-07 09:00", evidences: [IMG("n-06")], pid: "g07" },
  ];

  /* ---------------- 种草笔记 ---------------- */
  const NOTES = [
    { id: "n01", title: "转奶不踩雷！这份奶粉攻略直接抄", author: "糯米小麻麻", avatar: IMG("av-01"),
      img: IMG("n-01"), likes: 328, comments: 42, topic: "转奶攻略", pid: "g01",
      content: "三个娃亲测的转奶节奏：新旧奶粉 1/4 → 1/2 → 2/3，每档吃 2 天。转段期间暂停新辅食，肠胃压力小很多。奶粉认准溯源码，扫码能看到整条链路更安心。",
      products: ["g01"], status: "通过", created: "2026-11-10" },
    { id: "n02", title: "夜奶星人救星，防胀气奶瓶真的有用", author: "小汤圆妈妈", avatar: IMG("av-02"),
      img: IMG("n-02"), likes: 256, comments: 31, topic: "喂养神器", pid: "g21",
      content: "月子里胀气哭到崩溃，换了防胀气奶瓶+每顿拍嗝，明显安静了。奶瓶选宽口好清洗，PPSU 耐摔是真的。",
      products: ["g21"], status: "通过", created: "2026-11-09" },
    { id: "n03", title: "纸尿裤尺码对照表，新手妈妈存好", author: "nine酱", avatar: IMG("av-05"),
      img: IMG("n-03"), likes: 512, comments: 88, topic: "尺码攻略", pid: "g02",
      content: "体重只是参考，大腿围和腰围才是关键。勒痕明显就该换码了，我家 6.5kg 已经穿 XL 腿围款。囤货别超过 2 码，宝宝长得比想象快。",
      products: ["g02"], status: "通过", created: "2026-11-08" },
    { id: "n04", title: "秋天的第一件针织小外套", author: "云朵妈妈", avatar: IMG("av-06"),
      img: IMG("n-04"), likes: 187, comments: 22, topic: "宝宝穿搭", pid: "g11",
      content: "奶油色针织开衫绝了，内里是纯棉的完全不扎。出门配个同色系帽子，路人一直在问链接。",
      products: ["g11"], status: "通过", created: "2026-11-07" },
    { id: "n05", title: "第一次吃果泥的表情包，笑死", author: "柚子外婆帮带娃", avatar: IMG("av-07"),
      img: IMG("n-05"), likes: 401, comments: 56, topic: "辅食日记", pid: "g04",
      content: "酸到皱眉但还要张嘴要第二口哈哈哈。加辅食记得一次一种新口味，连吃三天再换，过敏原好排查。",
      products: ["g04"], status: "通过", created: "2026-11-05" },
    { id: "n06", title: "苹果脸自救：保湿面霜怎么涂才有效", author: "小雪育儿记", avatar: IMG("av-03"),
      img: IMG("n-06"), likes: 298, comments: 47, topic: "护肤干货", pid: "g06",
      content: "洗澡后 3 分钟内、虎口大小的量、由内往外抹开。秋冬空调房再配一台加湿器，三天见效。",
      products: ["g06"], status: "通过", created: "2026-11-04" },
    { id: "n07", title: "玩具收纳大法：过家家厨房这样玩", author: "乐乐爸爸", avatar: IMG("av-04"),
      img: IMG("n-07"), likes: 143, comments: 19, topic: "玩具评测", pid: "g14",
      content: "木质厨房玩具审美在线，2 岁半每天「做饭」给我吃。推荐配合收纳篮玩分类游戏。",
      products: ["g14"], status: "通过", created: "2026-11-03" },
    { id: "n08", title: "孕期囤货清单：别买这些智商税", author: "糯米小麻麻", avatar: IMG("av-01"),
      img: IMG("n-08"), likes: 377, comments: 65, topic: "孕期囤货", pid: "g24",
      content: "待产包买现成的省心很多，但记得把证件和医保卡单独放。月子帽其实普通帽子就行，别交智商税。",
      products: ["g24"], status: "通过", created: "2026-11-02" },
    { id: "n09", title: "宝宝的第一个小手手，拍下来太治愈了", author: "小汤圆妈妈", avatar: IMG("av-02"),
      img: IMG("n-09"), likes: 223, comments: 28, topic: "母婴日常", pid: "g23",
      content: "洗完澡抹抚触油的时候最配合，小手摊开的样子记录下来。浴盆感温塞很实用，再也不用手肘试温。",
      products: ["g23", "g08"], status: "通过", created: "2026-11-01" },
    { id: "n10", title: "出门遛娃装备清单（认真实测版）", author: "nine酱", avatar: IMG("av-05"),
      img: IMG("n-10"), likes: 189, comments: 24, topic: "出行装备", pid: "g19",
      content: "高景观推车+腰凳组合基本覆盖所有场景：远路推车，电梯里抱。腰凳一定要选宽肩带款，不然 30 分钟就勒。",
      products: ["g19", "g20"], status: "通过", created: "2026-10-30" },
    { id: "n11", title: "推车避震实测：过减速带的一杯满水", author: "乐乐爸爸", avatar: IMG("av-04"),
      img: IMG("n-11"), likes: 167, comments: 21, topic: "出行装备", pid: "g19",
      content: "杯架放满水过减速带几乎没洒，避震轮确实可以。折叠后能塞进轿车后备箱，一键收车单手搞定。",
      products: ["g19"], status: "通过", created: "2026-10-28" },
    { id: "n12", title: "和宝宝的亲子共读 100 天打卡", author: "云朵妈妈", avatar: IMG("av-06"),
      img: IMG("n-12"), likes: 342, comments: 52, topic: "亲子共读", pid: "g17",
      content: "从啃书期到指认期，纸板书真的抗造。每天睡前 10 分钟，100 天后宝宝会主动拿书找我。",
      products: ["g17"], status: "通过", created: "2026-10-26" },
  ];

  /* ---------------- IM 会话 ---------------- */
  const CHATS = [
    { id: "chat1", type: "客服", name: "蜜芽客服 · 小蜜", avatar: "css", unread: 2,
      last: "您好呀，请问需要帮您推荐纸尿裤尺码吗？", time: "09:41" },
    { id: "chat2", type: "客服", name: "贝呵品牌客服", avatar: "brand",
      last: "2 段库存已补货，可以下单啦～", time: "昨天" },
  ];
  const QUICK_REPLIES = ["帮我推荐纸尿裤尺码", "奶粉保质期怎么看？", "宝宝过敏了怎么办", "查询物流"];

  /* ---------------- 消息通知 ---------------- */
  const NOTIFICATIONS = [
    { id: "msg1", group: "订单通知", title: "您的订单已发货", text: "订单 o2026111601 已由顺丰揽收，点击查看物流", time: "08:41", unread: true, link: "order:o2026111601" },
    { id: "msg2", group: "活动优惠券", title: "辅食节加码券到账", text: "满 99 减 15 辅食券已放入卡包，有效期 3 天", time: "昨天", unread: true, link: "coupons" },
    { id: "msg3", group: "试用审核通知", title: "试用申请已通过", text: "恭喜！您申请的「柔云纸尿裤试用装」已通过审核", time: "11-14", unread: false, link: "trials" },
    { id: "msg4", group: "种草评论通知", title: "有人赞了你的笔记", text: "「转奶不踩雷」新增 32 个赞", time: "11-13", unread: false, link: "note:n01" },
  ];

  /* ---------------- C 端用户（演示者本人） ---------------- */
  const USER = { nickname: "糯米小麻麻", avatar: IMG("av-01"), phone: "138****6621", level: "蜜芽会员", points: 2860 };

  /* ---------------- 后台数据 ---------------- */
  const ADMIN_USERS = [
    { id: "u01", phone: "138****6621", nickname: "糯米小麻麻", babies: 2, reg: "2026-01-12", orders: 12, tag: "高价值用户", blocked: false, avatar: IMG("av-01") },
    { id: "u02", phone: "137****2233", nickname: "小汤圆妈妈", babies: 1, reg: "2026-02-03", orders: 9, tag: "高价值用户", blocked: false, avatar: IMG("av-02") },
    { id: "u03", phone: "136****9987", nickname: "nine酱", babies: 1, reg: "2026-02-18", orders: 7, tag: "—", blocked: false, avatar: IMG("av-05") },
    { id: "u04", phone: "135****4466", nickname: "云朵妈妈", babies: 1, reg: "2026-03-02", orders: 5, tag: "—", blocked: false, avatar: IMG("av-06") },
    { id: "u05", phone: "133****7712", nickname: "柚子外婆帮带娃", babies: 1, reg: "2026-03-21", orders: 4, tag: "—", blocked: false, avatar: IMG("av-07") },
    { id: "u06", phone: "132****5541", nickname: "乐乐爸爸", babies: 1, reg: "2026-04-08", orders: 6, tag: "敏感用户", blocked: false, avatar: IMG("av-04") },
    { id: "u07", phone: "131****8802", nickname: "小雪育儿记", babies: 2, reg: "2026-05-16", orders: 8, tag: "高价值用户", blocked: false, avatar: IMG("av-03") },
    { id: "u08", phone: "130****3217", nickname: "广告链接号88", babies: 0, reg: "2026-10-30", orders: 0, tag: "敏感用户", blocked: true, avatar: "css" },
  ];

  const PENDING_PRODUCTS = [
    { id: "g26", name: "贝呵 婴幼儿配方奶粉 4段 800g", brand: "贝呵", cat: "营养品/婴幼儿奶粉",
      price: 228, stock: 200, age: "36-72月", submitBy: "运营-小周", submitAt: "2026-11-16 09:12",
      imgs: [IMG("p-03")], note: "大童奶粉新品，含益生元", allergenNote: "含牛奶蛋白", status: "待审核" },
    { id: "g27", name: "芽芽屋 婴儿羽感睡袋 春秋款", brand: "芽芽屋", cat: "母婴家居/床品",
      price: 149, stock: 80, age: "6-24月", submitBy: "运营-小周", submitAt: "2026-11-15 16:40",
      imgs: [IMG("p-12")], note: "恒温纤维睡袋，四档调节", allergenNote: "", status: "待审核" },
  ];

  const SENSITIVE_WORDS = [
    { id: "w1", word: "根治湿疹", type: "医疗话术", added: "2026-10-12" },
    { id: "w2", word: "替代奶粉", type: "医疗话术", added: "2026-10-12" },
    { id: "w3", word: "最安全第一", type: "夸大功效", added: "2026-10-20" },
    { id: "w4", word: "包治过敏", type: "医疗话术", added: "2026-11-01" },
    { id: "w5", word: "加微信购买", type: "引流违规", added: "2026-11-05" },
  ];

  const PENDING_NOTES = [
    { id: "pn1", title: "这个奶粉喝了三天宝宝变成小胖墩了", author: "小雪育儿记", created: "2026-11-16 10:02",
      reason: "命中敏感词库：夸大功效", status: "待审核" },
    { id: "pn2", title: "湿疹偏方大公开，根治不复发", author: "广告链接号88", created: "2026-11-16 08:55",
      reason: "命中敏感词库：医疗话术", status: "待审核" },
  ];

  const PENDING_COMMENTS = [
    { id: "pc1", note: "n03", user: "广告链接号88", content: "同款低价看我主页 加微信购买", reason: "举报×3 · 引流违规", status: "待处理" },
    { id: "pc2", note: "n01", user: "路人甲", content: "喝奶粉的都是傻子，母乳最好", reason: "举报×1 · 引战言论", status: "待处理" },
  ];

  const ROLES = [
    { id: "role1", name: "超级管理员", desc: "全部权限", users: 1 },
    { id: "role2", name: "运营", desc: "商品/活动/内容/推送", users: 3 },
    { id: "role3", name: "客服", desc: "IM 会话/售后初审", users: 5 },
    { id: "role4", name: "商品审核员", desc: "商品/笔记/评论审核", users: 2 },
    { id: "role5", name: "财务", desc: "流水/对账/退款复核", users: 1 },
  ];

  const ADMIN_BANNERS = [
    { id: "b1", img: IMG("b-01"), title: "待产套餐", sort: 1, status: "启用", link: "商品 g13" },
    { id: "b2", img: IMG("b-02"), title: "新客礼包", sort: 2, status: "启用", link: "优惠券" },
    { id: "b3", img: IMG("b-03"), title: "宝宝辅食节", sort: 3, status: "启用", link: "分类 c-food" },
    { id: "b4", img: IMG("b-04"), title: "孕妈专场", sort: 4, status: "启用", link: "分类 c-mom" },
  ];

  const CHAT_ADMIN = [
    { id: "c1", user: "糯米小麻麻", lastQ: "帮我推荐纸尿裤尺码", time: "09:41", agent: "客服-糖糖", status: "进行中" },
    { id: "c2", user: "小汤圆妈妈", lastQ: "奶粉保质期怎么看？", time: "09:12", agent: "客服-阿澈", status: "进行中" },
    { id: "c3", user: "nine酱", lastQ: "退款多久到账", time: "昨天", agent: "客服-糖糖", status: "已完成" },
    { id: "c4", user: "云朵妈妈", lastQ: "过敏售后怎么申请", time: "昨天", agent: "未分配", status: "待分配" },
  ];

  const FINANCE_ORDERS = [
    { id: "f1", orderId: "o2026111601", type: "订单收入", amount: 207.9, channel: "微信支付", time: "2026-11-15 10:24", status: "已入账" },
    { id: "f2", orderId: "o2026111502", type: "订单收入", amount: 294, channel: "支付宝", time: "2026-11-14 21:39", status: "已入账" },
    { id: "f3", orderId: "o2026111403", type: "订单收入", amount: 79, channel: "微信支付", time: "2026-11-09 15:05", status: "已入账" },
    { id: "f4", orderId: "as02", type: "退款支出", amount: -79, channel: "原路退回", time: "2026-11-12 10:30", status: "已退款" },
    { id: "f5", orderId: "as03", type: "退款支出", amount: -104, channel: "原路退回", time: "2026-11-09 19:05", status: "已退款" },
    { id: "f6", orderId: "as04", type: "退款支出", amount: -55, channel: "原路退回", time: "2026-11-07 09:20", status: "已退款" },
    { id: "f7", orderId: "o2026111304", type: "订单收入", amount: 208, channel: "微信支付", time: "2026-11-06 09:13", status: "已入账" },
    { id: "f8", orderId: "o2026111205", type: "订单收入", amount: 117, channel: "支付宝", time: "2026-11-04 20:46", status: "已入账" },
  ];

  /* ---------------- 版本与协议 ---------------- */
  const META = {
    version: "v1.2.0 (MVP)",
    privacy: "我们仅收集为提供商品推荐与订单服务所必需的信息：宝宝档案（月龄/过敏史）用于个性化推荐与过敏规避；订单与地址信息用于履约。数据存储于本机，用于原型演示。",
    copyright: "© 2026 蜜芽宝盒 · 演示原型，图片来源 Pexels（免授权商用）",
  };

  global.DB = {
    IMG, SERVICES, CATEGORIES, BRANDS, PRODUCTS, REVIEWS, QA, BANNERS, QUICKS,
    BABIES, COUPONS, TRIALS, SECKILLS, GROUPS, ADDRESSES, ORDERS, AFTERSALES,
    NOTES, CHATS, QUICK_REPLIES, NOTIFICATIONS, USER,
    ADMIN_USERS, PENDING_PRODUCTS, SENSITIVE_WORDS, PENDING_NOTES, PENDING_COMMENTS,
    ROLES, ADMIN_BANNERS, CHAT_ADMIN, FINANCE_ORDERS, META,
  };
})(window);
