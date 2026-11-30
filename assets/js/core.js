/* ============================================================
   蜜芽宝盒 · 核心框架 core.js
   职责：中央 store（localStorage 双端共享）+ hash 路由
        + 状态机映射 + 业务操作（下单/发货/售后/审核…）
        + 月龄计算 + Toast/Sheet/Dialog 等 UI 基础件
   双端（app.html / admin.html）必须读写同一个 localStorage key，
   任何写操作后统一 save() 并 emit("change")。
   ============================================================ */
(function (global) {
  "use strict";
  const DB = global.DB;
  const KEY = "mybaby_store_v1";

  /* ================= 工具函数 ================= */
  const esc = (s) => String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const money = (n) => (Math.round(n * 100) / 100).toString().replace(/\.0$/, "");
  const now = () => {
    const d = new Date();
    const p = (x) => String(x).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  };
  const today = () => now().slice(0, 10);
  const uid = (p) => p + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
  const deep = (o) => JSON.parse(JSON.stringify(o));

  /* 月龄计算：生日 → { months, text }；未来生日视为孕期 */
  function ageOf(birthday) {
    if (!birthday) return { months: null, text: "未填写" };
    const b = new Date(birthday + "T00:00:00"), n = new Date();
    let months = (n.getFullYear() - b.getFullYear()) * 12 + (n.getMonth() - b.getMonth());
    if (n.getDate() < b.getDate()) months -= 1;
    if (months < 0) {
      // 未出生：按孕周提示
      return { months: -1, text: "孕期宝宝" };
    }
    const days = Math.floor((n - b) / 86400000);
    let text;
    if (days < 31) text = `${days} 天`;
    else if (months < 12) text = `${months} 个月`;
    else text = `${Math.floor(months / 12)} 岁 ${months % 12} 个月`;
    return { months, text };
  }
  function ageRangeText(age) {
    if (!age) return "";
    if (age[0] === -1) return "孕期适用";
    if (age[0] === 0 && age[1] >= 36) return "0-3岁";
    return `${age[0]}-${age[1]}月龄`;
  }
  /* 过敏拦截：宝宝过敏史 ∩ 商品过敏原 */
  const ALLERGEN_POOL = ["牛奶蛋白", "鸡蛋", "麸质", "花生", "海鲜", "大豆", "尘螨", "乳糖不耐", "香精"];

  /* ================= Store ================= */
  /* 待审商品补齐 C 端渲染所需字段（价格/库存 → SKU 结构） */
  function normalizePending(list) {
    return list.map((p) => {
      const price = p.price || 0;
      const stock = p.stock || 0;
      const ageM = /(\d+)\s*-?\s*(\d*)/.exec(String(p.age || "0-36")) || [];
      const age = [Number(ageM[1] || 0), Number(ageM[2] || 36)];
      return Object.assign({
        sales: 0, zone: "all", skuLabel: "规格", freight: 0, off: false,
        cat1: "c-nut", cat2: (String(p.cat || "").split("/")[1] || "婴幼儿奶粉"),
        tags: ["正品溯源", "7天无理由"],
        brief: p.note || "新品，详情待补充。",
        params: { 规格: "标准装" }, tips: "商品小贴士待补充。",
        allergens: p.allergenNote ? [p.allergenNote.replace(/^含/, "").replace(/[，,].*$/, "")] : [],
        imgs: p.imgs || [],
        skus: [{ name: "标准装", price, origin: Math.round(price * 1.3), stock, age, img: (p.imgs || [])[0] }],
        price, origin: Math.round(price * 1.3),
      }, p, {
        skus: p.skus || [{ name: "标准装", price, origin: Math.round(price * 1.3), stock, age, img: (p.imgs || [])[0] }],
        age: p.age && p.age.map ? p.age : age,
      });
    });
  }

  /* ================= AI Agent 配置默认值（运营端设置 ↔ 客户端 AI 导购共用一份） ================= */
  const DEFAULT_AGENTS = {
    guide: {
      av: "1", nm: "蜜芽导购小助手",
      welcome: "你好呀～我是导购小助手。告诉我宝宝多大、有没有过敏史，我来帮你挑合适的。",
      quick: "6 个月宝宝第一口辅食吃什么\n纸尿裤怎么选尺码\n牛奶蛋白过敏能喝什么奶粉",
      sys: "你是蜜芽宝盒的导购助手。依据宝宝档案（月龄、过敏史）与商品库推荐，每次最多 3 款并说明理由；含过敏原的商品一律不推荐。",
      fallback: "这个我拿不准，先帮你转人工导购，请稍等～",
      table: "sp",
    },
    service: {
      av: "2", nm: "蜜芽客服助手",
      welcome: "您好，我是蜜芽客服助手，可以帮您查订单、物流和售后进度。",
      quick: "我的订单到哪了\n怎么申请退货\n奶粉拆封了还能退吗",
      sys: "你是蜜芽宝盒的客服助手。只依据订单与售后数据作答，不承诺无法履约的时效；涉及退款金额需给出订单号与规则依据。",
      fallback: "这个问题超出我的服务范围，已为您转接人工客服。",
      table: "sp",
    },
    skin: {
      av: "3", nm: "蜜芽测肤助手",
      welcome: "上传一张面部照片，我帮你看看肤质类型，再给一套护理建议。",
      quick: "宝宝脸上起红点怎么办\n孕期能用什么面霜\n怎么判断是干性还是油性",
      sys: "你是母婴护肤顾问。仅基于照片可见特征与用户描述给建议，不做疾病诊断；出现渗出、破溃、发热等情况必须建议就医。",
      fallback: "照片不够清晰，建议在自然光下重拍一张，或直接咨询皮肤科医生。",
      table: "",
    },
    find: {
      av: "4", nm: "蜜芽找同款",
      welcome: "发张图或说说特征，我在商品库里帮你找同款和平替。",
      quick: "找这款推车的同款\n有没有更便宜的平替\n这个睡袋还有别的颜色吗",
      sys: "你是商品检索助手。按外观、品类、价位检索商品库，返回最多 5 个候选并标注相似点与价差；库内没有时明确说没有，不得编造商品。",
      fallback: "商品库里暂时没找到相近的，可以换个说法或上传更清晰的图片再试。",
      table: "sp",
    },
  };

  function seed() {
    return {
      /* 外观 */
      theme: "light", zone: "all",
      /* 用户 */
      user: deep(DB.USER), logged: true, searchHistory: ["一段奶粉", "纸尿裤"],
      /* 宝宝档案 */
      babies: deep(DB.BABIES), currentBabyId: "b1",
      /* 交易 */
      cart: [
        { pid: "g02", sku: "S码（4-8kg）68片", qty: 2, price: 84, img: DB.IMG("p-04"), age: [1, 8], sel: true },
        { pid: "g03", sku: "80抽×6包", qty: 1, price: 39.9, img: DB.IMG("p-06"), age: [0, 36], sel: true },
      ],
      orders: deep(DB.ORDERS),
      aftersales: deep(DB.AFTERSALES),
      addresses: deep(DB.ADDRESSES),
      couponsMine: [
        { id: "cp2", status: "可用", got: today() },
        { id: "cp5", status: "可用", got: today() },
      ],
      favorites: ["g04", "g17"], footprints: ["g02", "g01", "g17"],
      /* 内容 */
      myReviews: [],      // 本端发布的评价（含待审/已通过）
      myNotes: [],        // 本端发布的笔记
      myTrials: [
        { id: "t1", status: "已通过", appliedAt: "2026-11-13", note: null },
      ],
      notifications: deep(DB.NOTIFICATIONS),
      chats: deep(DB.CHATS),
      /* 四个 AI Agent 的运营配置：后台改，客户端 AI 导购直接读 */
      aiAgents: deep(DEFAULT_AGENTS),
      /* 客户端 AI 导购的会话记录（按 Agent key 分组） */
      aiMsgs: {},
      /* 商品动态（覆盖静态种子） */
      products: deep(DB.PRODUCTS), extraProducts: normalizePending(deep(DB.PENDING_PRODUCTS)),
      /* 优惠券 / 秒杀场次：后台可编辑，运行时以 store 为准（静态常量只作为初始种子） */
      coupons: deep(DB.COUPONS),
      seckills: deep(DB.SECKILLS),
      /* 后台「设置」页的配置（大模型/数据库/向量库/RAG 等），需持久化，见 Core.getSettings */
      settings: {},
      /* 后台数据 */
      admin: {
        users: deep(DB.ADMIN_USERS),
        pendingProducts: [],
        pendingNotes: deep(DB.PENDING_NOTES),
        pendingComments: deep(DB.PENDING_COMMENTS),
        sensitiveWords: deep(DB.SENSITIVE_WORDS),
        finance: deep(DB.FINANCE_ORDERS),
        roles: deep(DB.ROLES),
        banners: deep(DB.ADMIN_BANNERS),
        chats: deep(DB.CHAT_ADMIN),
        kpi: { ordersToday: 42, gmvToday: 8936.5, usersToday: 23, notesToday: 6, trialsToday: 15, refundRate: 3.2 },
      },
    };
  }

  let store;
  try { store = JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { store = null; }
  if (!store || !store.orders) store = seed();
  /* 老数据兼容：补齐后加的字段，避免页面读到 undefined */
  if (!Array.isArray(store.coupons) || !store.coupons.length) store.coupons = deep(DB.COUPONS);
  if (!Array.isArray(store.seckills) || !store.seckills.length) store.seckills = deep(DB.SECKILLS);
  if (!store.settings || typeof store.settings !== "object") store.settings = {};

  const listeners = {};
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* 容量保护 */ }
    Object.values(listeners).forEach((fn) => { try { fn(); } catch (e) { console.error(e); } });
  }
  function on(name, fn) { listeners[name] = fn; }

  /* 跨标签同步：买家端与后台同时打开时，另一侧写入后本侧重建 store 并刷新订阅方。
     注意 storage 事件只会在「其它标签」触发，本标签自身写入由 save() 直接通知。 */
  window.addEventListener("storage", (e) => {
    if (e.key !== KEY || !e.newValue) return;
    try {
      const next = JSON.parse(e.newValue);
      if (!next || !next.orders) return;
      /* 就地替换内容而不是换引用：各模块都缓存了 Core.store，换引用会让它们继续读旧数据 */
      Object.keys(store).forEach((k) => { delete store[k]; });
      Object.assign(store, next);
      if (!Array.isArray(store.coupons) || !store.coupons.length) store.coupons = deep(DB.COUPONS);
      if (!Array.isArray(store.seckills) || !store.seckills.length) store.seckills = deep(DB.SECKILLS);
      if (!store.settings || typeof store.settings !== "object") store.settings = {};
      Object.values(listeners).forEach((fn) => { try { fn(); } catch (err) { console.error(err); } });
    } catch (err) { console.error("[core] 跨标签同步失败", err); }
  });

  /* ================= 数据读取 ================= */
  const allProducts = () => store.products.concat(store.extraProducts);
  const getProduct = (id) => allProducts().find((p) => p.id === id);
  /* 优惠券以 store.coupons 为准（后台可编辑），静态 DB.COUPONS 只作初始种子 */
  const coupons = () => (Array.isArray(store.coupons) && store.coupons.length ? store.coupons : DB.COUPONS);
  const couponById = (id) => coupons().find((c) => c.id === id);
  const getBaby = (id) => store.babies.find((b) => b.id === id) || store.babies[0];
  const currentBaby = () => getBaby(store.currentBabyId);
  const getOrder = (id) => store.orders.find((o) => o.id === id);
  const getAfter = (id) => store.aftersales.find((a) => a.id === id);
  const reviewsOf = (pid) =>
    DB.REVIEWS.filter((r) => r.pid === pid)
      .concat(store.myReviews.filter((r) => r.pid === pid && r.status === "已通过"));
  const allNotes = () =>
    DB.NOTES.concat(store.myNotes).filter((n) => n.status === "通过" || !n.status);

  /* 订单操作日志：种子订单可能没有 history 字段，统一兜底 */
  function pushHistory(o, text) {
    if (!o) return;
    if (!Array.isArray(o.history)) o.history = [];
    o.history.unshift({ time: now(), text });
  }

  /* ================= 业务操作 ================= */
  const Ops = {

    /* ---- 商品 ---- */
    toggleProductOff(pid, off) {
      const p = getProduct(pid); if (!p) return;
      p.off = off;
      if (off) Ops.notify("商品通知", `您关注的「${p.name}」已下架`, "", "订单通知");
      save();
    },
    auditProduct(pid, pass) {
      const p = store.extraProducts.find((x) => x.id === pid);
      if (!p) return;
      if (pass) {
        p.status = "通过";
        store.products.push(p);
        store.extraProducts = store.extraProducts.filter((x) => x.id !== pid);
        Ops.notify("商品上新", `新品「${p.name}」已上架`, "detail:" + pid, "活动优惠券");
      } else { p.status = "已驳回"; }
      save();
    },
    restock(pid, skuName, delta) {
      const p = getProduct(pid); if (!p) return;
      const sku = p.skus.find((s) => s.name === skuName);
      if (sku) { sku.stock = Math.max(0, sku.stock + delta); save(); }
    },

    /* ---- 购物车 ---- */
    addToCart(pid, skuName, qty, skipAllergenCheck) {
      const p = getProduct(pid), sku = p && p.skus.find((s) => s.name === skuName);
      if (!sku) return { ok: false };
      const baby = currentBaby();
      const clash = !skipAllergenCheck && baby && (baby.allergens || [])
        .filter((a) => (p.allergens || []).includes(a));
      if (clash && clash.length) {
        return { ok: false, allergen: clash, note: p.allergenNote };
      }
      const line = store.cart.find((l) => l.pid === pid && l.sku === skuName);
      if (line) line.qty += qty;
      else store.cart.push({ pid, sku: skuName, qty, price: sku.price, img: sku.img || p.imgs[0], age: sku.age });
      save();
      return { ok: true };
    },
    setCartQty(index, qty) { if (store.cart[index]) { store.cart[index].qty = Math.max(1, qty); save(); } },
    removeCart(index) { store.cart.splice(index, 1); save(); },

    /* ---- 优惠券 ---- */
    claimCoupon(cid) {
      if (store.couponsMine.find((c) => c.id === cid)) return { ok: false, msg: "已领取" };
      store.couponsMine.push({ id: cid, status: "可用", got: today() });
      Ops.notify("活动优惠券", "优惠券领取成功，快去下单吧～", "coupons", "活动优惠券");
      save();
      return { ok: true };
    },
    usableCoupons(amount, items) {
      return store.couponsMine.filter((c) => {
        if (c.status !== "可用") return false;
        const def = couponById(c.id);
        if (!def) return false;
        if (amount < def.min) return false;
        if (def.scope === "仅限婴幼儿奶粉" && !(items || []).some((l) => (getProduct(l.pid) || {}).cat2 === "婴幼儿奶粉")) return false;
        if (def.scope === "仅限宝宝辅食" && !(items || []).some((l) => (getProduct(l.pid) || {}).cat1 === "c-food")) return false;
        return true;
      });
    },
    consumeCoupon(cid) {
      const c = store.couponsMine.find((x) => x.id === cid);
      if (c) c.status = "已使用";
    },
    /* 取消/退款后把券退回可用状态（同一张券只退一次） */
    refundCoupon(cid) {
      if (!cid) return;
      const c = store.couponsMine.find((x) => x.id === cid);
      if (c && c.status === "已使用") c.status = "可用";
    },
    /* 后台编辑优惠券：整体写回 store.coupons */
    saveCoupon(id, patch) {
      const list = coupons();
      const target = list.find((c) => c.id === id);
      if (!target) return { ok: false, msg: "券不存在" };
      ["title", "amount", "min", "stock", "scope", "type"].forEach((k) => {
        if (patch[k] !== undefined && patch[k] !== "") target[k] = k === "amount" || k === "min" || k === "stock" ? Number(patch[k]) : patch[k];
      });
      store.coupons = deep(list);
      save();
      return { ok: true };
    },

    /* ---- 订单 ---- */
    createOrder({ items, addrId, couponId, payType, remark }) {
      const addr = store.addresses.find((a) => a.id === addrId) || store.addresses[0];
      /* 逐行取快照价，同时复核库存：任何一行不足直接拒绝，避免超卖 */
      const lines = [];
      for (const l of items) {
        const p = getProduct(l.pid);
        const sku = p && p.skus.find((s) => s.name === l.sku);
        if (!sku) return { ok: false, msg: "商品已下架或规格不存在" };
        if (sku.stock < l.qty) return { ok: false, msg: `「${p.name}」库存不足，仅剩 ${sku.stock} 件` };
        lines.push({ pid: l.pid, sku: l.sku, qty: l.qty, price: sku.price, img: sku.img || p.imgs[0], age: sku.age });
      }
      const goods = lines.reduce((s, l) => s + l.price * l.qty, 0);
      /* 优惠券复核：已领取 + 未使用 + 达门槛 + 命中适用范围。不信任调用方直接传过来的 id */
      let cut = 0, usedCoupon = null;
      if (couponId) {
        const mine = store.couponsMine.find((c) => c.id === couponId && c.status === "可用");
        const def = couponById(couponId);
        const inScope = !!(def && (def.scope === "全品类"
          || (def.scope === "仅限婴幼儿奶粉" && lines.some((l) => (getProduct(l.pid) || {}).cat2 === "婴幼儿奶粉"))
          || (def.scope === "仅限宝宝辅食" && lines.some((l) => (getProduct(l.pid) || {}).cat1 === "c-food"))));
        if (mine && def && inScope && goods >= (def.min || 0)) {
          cut = Math.min(def.amount, goods);
          usedCoupon = couponId;
        }
      }
      const order = {
        id: "o" + Date.now().toString().slice(-8) + Math.floor(Math.random() * 90 + 10),
        status: "待发货", created: now(), pay: now(),
        items: lines, amount: Math.max(0, goods - cut), freight: 0,
        coupon: usedCoupon, couponCut: cut, payType: payType || "微信支付",
        remark: remark || "", addrId: addr ? addr.id : null, logistics: [],
        shipNo: null, history: [{ time: now(), text: "订单支付成功，仓库拣货中" }],
      };
      store.orders.unshift(order);
      if (usedCoupon) Ops.consumeCoupon(usedCoupon);
      // 库存扣减 + 月龄浏览画像
      lines.forEach((l) => { const sku = (getProduct(l.pid) || {}).skus?.find((s) => s.name === l.sku); if (sku) sku.stock = Math.max(0, sku.stock - l.qty); });
      store.admin.kpi.ordersToday += 1;
      store.admin.kpi.gmvToday += order.amount;
      Ops.notify("订单通知", `订单 ${order.id} 支付成功，正在拣货`, "order:" + order.id, "订单通知");
      save();
      return order;
    },
    payOrder(id) {
      const o = getOrder(id); if (!o) return;
      o.status = "待发货"; o.pay = now();
      pushHistory(o, "订单支付成功，仓库拣货中");
      store.admin.kpi.ordersToday += 1;
      store.admin.kpi.gmvToday += o.amount;
      save();
    },
    cancelOrder(id) {
      const o = getOrder(id); if (!o) return;
      if (o.status === "已关闭") return; // 幂等：重复取消不再二次回滚
      const wasPaid = !!o.pay;
      o.status = "已关闭";
      pushHistory(o, "订单已取消，库存与优惠券已退回");
      /* 回滚库存：下单时逐行扣过，这里逐行加回 */
      (o.items || []).forEach((it) => {
        const p = getProduct(it.pid);
        const sku = p && p.skus.find((s) => s.name === it.sku);
        if (sku) sku.stock = Math.max(0, sku.stock + it.qty);
      });
      /* 退回优惠券 */
      Ops.refundCoupon(o.coupon);
      /* 冲减当日 GMV / 单量（支付成功时已累加，避免取消后业绩虚高） */
      if (wasPaid) {
        store.admin.kpi.gmvToday = Math.max(0, Math.round((store.admin.kpi.gmvToday - o.amount) * 100) / 100);
        store.admin.kpi.ordersToday = Math.max(0, store.admin.kpi.ordersToday - 1);
      }
      save();
    },
    shipOrder(id, shipNo) {
      const o = getOrder(id); if (!o) return;
      o.status = "待收货"; o.shipNo = shipNo;
      o.logistics.unshift(
        { time: now(), text: "包裹已从【杭州转运中心】发出" },
        { time: now(), text: "您的订单已出库，正在交付顺丰速运" }
      );
      pushHistory(o, `订单已发货，运单号 ${shipNo}`);
      Ops.notify("订单通知", `订单 ${id} 已发货，运单号 ${shipNo}`, "logistics:" + id, "订单通知");
      save();
    },
    confirmReceive(id) {
      const o = getOrder(id); if (!o) return;
      o.status = "待评价";
      o.logistics.unshift({ time: now(), text: "已签收，感谢您在蜜芽宝盒购物" });
      pushHistory(o, "确认收货完成");
      save();
    },
    closeOrder(id) {
      const o = getOrder(id); if (!o) return;
      o.status = "已关闭";
      pushHistory(o, "订单关闭（退款完成）");
      save();
    },

    /* ---- 评价 ---- */
    publishReview(orderId, review) {
      const r = Object.assign({
        id: uid("r"), orderId, date: today(), status: "待审核",
        user: store.user.nickname, avatar: store.user.avatar,
      }, review);
      store.myReviews.unshift(r);
      const o = getOrder(orderId);
      if (o) { o.status = "已完成"; pushHistory(o, "评价提交成功"); }
      store.admin.pendingNotes.unshift({
        id: r.id, kind: "评价", title: `评价「${(getProduct(r.pid) || {}).name}」`,
        author: r.user, created: now(), reason: "C 端新评价，待人工复审", status: "待审核",
        payload: r,
      });
      save();
      return r;
    },
    auditReview(id, pass) {
      const r = store.myReviews.find((x) => x.id === id);
      if (r) { r.status = pass ? "已通过" : "已驳回"; }
      const pn = store.admin.pendingNotes.find((x) => x.id === id);
      if (pn) store.admin.pendingNotes = store.admin.pendingNotes.filter((x) => x.id !== id);
      save();
    },

    /* ---- 售后 ---- */
    applyAfterSale({ orderId, type, reason, amount, evidences }) {
      const as_ = {
        id: uid("as"), orderId, type, status: "审核中",
        reason, amount, evidences: evidences || [], created: now(),
        pid: (getOrder(orderId) || {}).items?.[0]?.pid,
      };
      store.aftersales.unshift(as_);
      const o = getOrder(orderId);
      if (o) { o.afterId = as_.id; pushHistory(o, `发起${type}：${reason.slice(0, 18)}…`); }
      store.admin.kpi.refundRate = Math.round((store.admin.kpi.refundRate + 0.4) * 10) / 10;
      Ops.notify("售后通知", `${type}申请已提交，等待审核`, "aftersale:" + as_.id, "订单通知");
      save();
      return as_;
    },
    auditAfterSale(id, pass, rejectReason) {
      const a = getAfter(id); if (!a) return;
      if (a.status === "已退款" || a.status === "已驳回") return; // 幂等：同一售后不重复退款
      if (pass) {
        a.status = "已退款"; a.refundedAt = now();
        const o = getOrder(a.orderId);
        if (o) {
          o.status = "已关闭";
          pushHistory(o, `${a.type}审核通过，退款 ¥${a.amount}`);
          /* 退货退款：商品回库；仅退款（货未寄回）不回库 */
          if (a.type !== "仅退款") {
            (o.items || []).forEach((it) => {
              const p = getProduct(it.pid);
              const sku = p && p.skus.find((s) => s.name === it.sku);
              if (sku) sku.stock = Math.max(0, sku.stock + it.qty);
            });
            Ops.refundCoupon(o.coupon);
          }
        }
        store.admin.finance.unshift({
          id: uid("f"), orderId: a.id, type: "退款支出", amount: -a.amount,
          channel: "原路退回", time: now(), status: "已退款",
        });
        store.admin.kpi.refundRate = Math.max(0, Math.round((store.admin.kpi.refundRate - 0.2) * 10) / 10);
        Ops.notify("售后通知", `${a.type}审核通过，¥${a.amount} 已原路退回`, "aftersale:" + id, "订单通知");
      } else {
        a.status = "已驳回"; a.rejectReason = rejectReason || "凭证不足";
        Ops.notify("售后通知", `${a.type}审核未通过：${a.rejectReason}`, "aftersale:" + id, "订单通知");
      }
      save();
    },

    /* ---- 秒杀场次：后台新建，写回 store.seckills ---- */
    addSeckill({ label, start, end, pid, sku, price, stock }) {
      const p = getProduct(pid);
      if (!p) return { ok: false, msg: "请选择有效商品" };
      const target = (p.skus || []).find((s) => s.name === sku) || (p.skus || [])[0];
      const list = (Array.isArray(store.seckills) && store.seckills.length) ? deep(store.seckills) : deep(DB.SECKILLS);
      list.unshift({
        id: uid("sk"), label: label || "限时秒杀",
        start: start || now().slice(5, 16), end: end || "", status: "idle",
        items: [{
          pid, name: p.name,
          sku: target ? target.name : "",
          price: Number(price) || (target ? target.price : 0),
          stock: Number(stock) || 10,
        }],
      });
      store.seckills = list;
      save();
      return { ok: true };
    },

    /* ---- 试用 ---- */
    applyTrial(tid) {      const exist = store.myTrials.find((t) => t.id === tid);
      if (exist) return { ok: false, msg: "已申请过该试用" };
      const def = DB.TRIALS.find((t) => t.id === tid);
      if (def && def.remain <= 0) return { ok: false, msg: "名额已抢完" };
      if (def) def.remain -= 1;
      store.myTrials.unshift({ id: tid, status: "待审核", appliedAt: today(), note: null });
      Ops.notify("试用审核通知", "试用申请已提交，审核结果将通过消息通知", "trials", "试用审核通知");
      save();
      return { ok: true };
    },
    auditTrial(tid, pass) {
      const t = store.myTrials.find((x) => x.id === tid);
      if (!t) return;
      t.status = pass ? "已通过" : "未通过";
      const def = DB.TRIALS.find((x) => x.id === tid);
      Ops.notify("试用审核通知", pass ? `「${def.name}」试用申请已通过，记得按时晒单哦` : `「${def.name}」试用申请未通过`, "trials", "试用审核通知");
      save();
    },
    submitTrialNote(tid, note) {
      const t = store.myTrials.find((x) => x.id === tid);
      if (t) { t.status = "已完成"; t.note = note; }
      Ops.publishNote(note);
    },

    /* ---- 种草 ---- */
    publishNote({ title, content, img, topic, pids }) {
      const n = {
        id: uid("n"), title, content, img, topic: topic || "母婴日常",
        pids: pids || [], author: store.user.nickname, avatar: store.user.avatar,
        likes: 0, comments: 0, status: "待审核", created: today(),
      };
      store.myNotes.unshift(n);
      store.admin.pendingNotes.unshift({
        id: n.id, kind: "笔记", title, author: n.author, created: now(),
        reason: "C 端新笔记，待人工复审", status: "待审核", payload: n,
      });
      save();
      return n;
    },
    auditNote(id, pass) {
      const n = store.myNotes.find((x) => x.id === id);
      if (n) n.status = pass ? "通过" : "已下架";
      store.admin.pendingNotes = store.admin.pendingNotes.filter((x) => x.id !== id);
      save();
    },
    likeNote(id) {
      const n = allNotes().find((x) => x.id === id);
      if (n) { n.likes = (n.likes || 0) + 1; save(); }
    },

    /* ---- 敏感词 ---- */
    checkSensitive(text) {
      const hit = store.admin.sensitiveWords.find((w) => (text || "").includes(w.word));
      return hit || null;
    },
    addSensitiveWord(word, type) {
      store.admin.sensitiveWords.unshift({ id: uid("w"), word, type, added: today() });
      save();
    },
    removeSensitiveWord(id) {
      store.admin.sensitiveWords = store.admin.sensitiveWords.filter((w) => w.id !== id);
      save();
    },

    /* ---- IM ---- */
    sendChat(chatId, text) {
      const chat = store.chats.find((c) => c.id === chatId);
      if (chat) { chat.last = text; chat.time = "刚刚"; chat.unread = 0; }
      store.admin.chats.find((c) => c.id === chatId);
      save();
    },
    markRead(chatId) {
      const chat = store.chats.find((c) => c.id === chatId);
      if (chat) { chat.unread = 0; save(); }
    },
    assignChat(id, agent) {
      const c = store.admin.chats.find((x) => x.id === id);
      if (c) { c.agent = agent; c.status = "进行中"; save(); }
    },
    pushMessage({ title, text }) {
      Ops.notify(title, text, "coupons", "活动优惠券");
    },

    /* ---- 用户 ---- */
    toggleUserBlocked(id) {
      const u = store.admin.users.find((x) => x.id === id);
      if (!u) return;
      u.blocked = !u.blocked;
      /* 后台用户与买家端当前登录用户是同一人时（手机号一致），封禁要真正落到买家端 */
      if (store.user && store.user.phone && store.user.phone === u.phone) store.user.blocked = u.blocked;
      save();
    },
    tagUser(id, tag) {
      const u = store.admin.users.find((x) => x.id === id);
      if (u) { u.tag = tag; save(); }
    },
    /* 买家端判断当前用户是否被封禁：下单/发言前拦截 */
    isBlocked() { return !!(store.user && store.user.blocked); },

    /* ---- 系统通知 ---- */
    notify(title, text, link, group) {
      store.notifications.unshift({
        id: uid("m"), group: group || "订单通知", title, text,
        time: now().slice(11) || "刚刚", unread: true, link: link || "",
      });
    },
    readAllNotifications() {
      store.notifications.forEach((n) => { n.unread = false; });
      save();
    },

    /* ---- 外观 ---- */
    setTheme(theme) { store.theme = theme; save(); },
    setZone(zone) { store.zone = zone; save(); },
    setCurrentBaby(id) { store.currentBabyId = id; save(); },

    /* ---- 重置 ---- */
    reset() {
      const fresh = seed();
      /* 同样是就地替换，保持外部持有的 Core.store 引用有效 */
      Object.keys(store).forEach((k) => { delete store[k]; });
      Object.assign(store, fresh);
      try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {}
      Object.values(listeners).forEach((fn) => { try { fn(); } catch (e) {} });
    },
  };

  /* ================= 订单状态机映射 ================= */
  const ORDER_ACTIONS = {
    "待付款": [
      { key: "pay", text: "去支付", type: "cta" },
      { key: "cancel", text: "取消订单", type: "line" },
    ],
    "待发货": [
      { key: "remind", text: "提醒发货", type: "line" },
      { key: "after", text: "申请售后", type: "line" },
    ],
    "待收货": [
      { key: "logistics", text: "查看物流", type: "line" },
      { key: "after", text: "申请售后", type: "line" },
      { key: "receive", text: "确认收货", type: "cta" },
    ],
    "待评价": [
      { key: "after", text: "申请售后", type: "line" },
      { key: "review", text: "去评价", type: "cta" },
    ],
    "已完成": [
      { key: "after", text: "申请售后", type: "line" },
      { key: "again", text: "再次购买", type: "cta" },
    ],
    "已关闭": [{ key: "again", text: "再次购买", type: "cta" }],
  };

  const AS_STEPS = {
    "审核中": 1, "审核通过-退款中": 2, "已退款": 3, "已驳回": 1,
  };

  /* ================= Router ================= */
  const Router = {
    routes: [],
    stack: [],              // 页面栈：供 __back 使用（不依赖浏览器历史）
    on(pattern, handler) { this.routes.push({ pattern, keys: pattern.split("/").filter(Boolean), handler }); },
    go(hash) { if (location.hash === hash) this.run(); else location.hash = hash; },
    /* 返回上一页；栈空时回首页，避免把演示页退到空白 */
    back() {
      if (this.stack.length > 1) this.stack.pop();
      const prev = this.stack[this.stack.length - 1] || "#/home";
      if (location.hash === prev) this.run(); else location.hash = prev;
    },
    /* 供 tabbar 切换使用：清空栈并以目标页为新根，防止“返回”回到别的 tab */
    reset(hash) {
      this.stack = [hash];
      if (location.hash === hash) this.run(); else location.hash = hash;
    },
    run() {
      const full = location.hash || "#/home";
      if (this.stack[this.stack.length - 1] !== full) this.stack.push(full);
      if (this.stack.length > 30) this.stack = this.stack.slice(-20);
      const raw = full.slice(2); // 去掉 #/
      const [pathPart, queryPart] = raw.split("?");
      const segs = pathPart.split("/").filter(Boolean);
      const query = {};
      (queryPart || "").split("&").filter(Boolean).forEach((kv) => {
        const [k, v] = kv.split("="); query[k] = decodeURIComponent(v || "");
      });
      for (const r of this.routes) {
        if (r.keys.length !== segs.length) continue;
        const params = {}; let ok = true;
        r.keys.forEach((k, i) => {
          if (k.startsWith(":")) params[k.slice(1)] = decodeURIComponent(segs[i]);
          else if (k !== segs[i]) ok = false;
        });
        if (ok) { r.handler(params, query); return; }
      }
      // 兜底
      const fb = this.routes.find((r) => r.pattern === "*");
      if (fb) fb.handler({}, query);
    },
    start() { window.addEventListener("hashchange", () => this.run()); this.run(); },
  };

  /* ================= UI 基础件 ================= */
  const UI = {
    /* Toast */
    toast(msg, icon) {
      const wrap = document.createElement("div");
      wrap.className = "ui-toast";
      wrap.innerHTML = `${icon ? Icons.get(icon, 22, "#fff") : ""}<span>${esc(msg)}</span>`;
      document.body.appendChild(wrap);
      setTimeout(() => wrap.classList.add("show"), 10);
      setTimeout(() => { wrap.classList.remove("show"); setTimeout(() => wrap.remove(), 300); }, 1900);
    },

    /* 中央对话框：ops 返回 true 关闭 */
    dialog({ title, html, okText = "确定", cancelText = "", danger = false, onOk, wide }) {
      const mask = document.createElement("div");
      mask.className = "ui-mask";
      mask.innerHTML = `
        <div class="ui-dialog ${wide ? "wide" : ""}">
          ${title ? `<div class="ui-dialog-title">${esc(title)}</div>` : ""}
          <div class="ui-dialog-body">${html}</div>
          <div class="ui-dialog-btns">
            ${cancelText ? `<button class="btn btn-ghost" data-act="cancel">${esc(cancelText)}</button>` : ""}
            <button class="btn ${danger ? "btn-ghost danger" : "btn-cta"}" data-act="ok">${esc(okText)}</button>
          </div>
        </div>`;
      document.body.appendChild(mask);
      requestAnimationFrame(() => mask.classList.add("show"));
      const close = () => { mask.classList.remove("show"); setTimeout(() => mask.remove(), 220); };
      mask.addEventListener("click", (e) => {
        if (e.target === mask) { close(); return; }
        const act = e.target.closest("[data-act]");
        if (!act) return;
        if (act.dataset.act === "cancel") close();
        if (act.dataset.act === "ok") {
          let keep = false;
          if (onOk) keep = onOk(mask, close) === false;
          if (!keep) close();
        }
      });
      return { close, el: mask };
    },

    /* 底部抽屉 */
    sheet({ title, html, onMount, full }) {
      const mask = document.createElement("div");
      mask.className = "ui-mask bottom";
      mask.innerHTML = `
        <div class="ui-sheet ${full ? "full" : ""}">
          <div class="ui-sheet-head">
            <span class="ui-sheet-title">${esc(title || "")}</span>
            <button class="ui-sheet-close">${Icons.get("close", 20)}</button>
          </div>
          <div class="ui-sheet-body noscroll">${html}</div>
        </div>`;
      document.body.appendChild(mask);
      requestAnimationFrame(() => mask.classList.add("show"));
      const close = () => { mask.classList.remove("show"); setTimeout(() => mask.remove(), 240); };
      mask.querySelector(".ui-sheet-close").onclick = close;
      mask.addEventListener("click", (e) => { if (e.target === mask) close(); });
      if (onMount) onMount(mask.querySelector(".ui-sheet-body"), close);
      return { close, el: mask };
    },
  };

  /* 图片加载失败兜底 */
  function imgFallback(el) {
    el.onerror = null;
    const kind = el.dataset.fb || "goods";
    const grad = { goods: "linear-gradient(135deg,#FCDFE6,#FFF7F9)", note: "linear-gradient(135deg,#DFF1FB,#FFF7F9)", mom: "linear-gradient(135deg,#FBE8D2,#FFF7F9)" }[kind] || "linear-gradient(135deg,#FCDFE6,#FFF7F9)";
    el.style.cssText += `background:${grad};display:flex;align-items:center;justify-content:center;`;
    el.innerHTML = Icons.get("baby", 30, "rgba(232,122,144,.6)");
  }

  /* 图片标签（含兜底） */
  function img(src, cls, fb) {
    return `<img class="${cls || ""}" src="${src}" data-fb="${fb || "goods"}" loading="lazy" onerror="window.__imgFb(this)">`;
  }

  global.__imgFb = imgFallback;
  global.__core = { esc, money, now, today, uid, deep, img, imgFallback };

  /* 导出 */
  global.Core = {
    esc, money, now, today, uid, deep, img,
    ageOf, ageRangeText, ALLERGEN_POOL,
    get store() { return store; },
    save, on, reset: () => Ops.reset(),

    /* ---- AI Agent 配置：运营端写，客户端读，共用 localStorage ---- */
    /* 系统默认（深拷贝，调用方可随意改不会污染默认值） */
    defaultAgents: () => deep(DEFAULT_AGENTS),
    /* 运行时配置：以默认值为底，叠加 store 里已保存的，保证字段永远齐全 */
    getAgents() {
      const base = deep(DEFAULT_AGENTS);
      const saved = store.aiAgents || {};
      Object.keys(base).forEach((k) => {
        if (saved[k]) base[k] = Object.assign(base[k], saved[k]);
      });
      return base;
    },
    /* 运营端保存：整份写回并持久化，客户端下次读取即生效 */
    saveAgents(agents) {
      store.aiAgents = deep(agents);
      save();
    },
    agentMeta: [
      { k: "guide", name: "AI 导购", icon: "cart", desc: "按月龄与过敏史推荐商品" },
      { k: "service", name: "AI 客服", icon: "chat", desc: "订单、物流与售后答疑" },
      { k: "skin", name: "AI 测肤", icon: "scan", desc: "识别肤质并给护理建议" },
      { k: "find", name: "AI 找同款", icon: "search", desc: "按图片或描述检索相似商品" },
    ],
    allProducts, getProduct, getBaby, currentBaby, getOrder, getAfter, reviewsOf, allNotes,
    Ops, ORDER_ACTIONS, AS_STEPS, Router, UI,
    /* 运行时以 store 为准（后台可编辑）：静态常量只作初始种子 */
    get COUPONS() { return coupons(); },
    get SECKILLS() { return (Array.isArray(store.seckills) && store.seckills.length) ? store.seckills : DB.SECKILLS; },
    TRIALS: DB.TRIALS, GROUPS: DB.GROUPS,
    /* 后台「设置」页持久化：整份存进 store.settings，刷新后仍生效 */
    getSettings: () => deep(store.settings || {}),
    saveSettings(patch) {
      store.settings = Object.assign({}, store.settings || {}, deep(patch || {}));
      save();
    },
  };
})(window);
