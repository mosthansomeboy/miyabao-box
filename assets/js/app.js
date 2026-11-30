/* ============================================================
   蜜芽宝盒 · 买家端 app.js（第 1 段：框架 / 首页 / 搜索 / 分类 / 详情）
   ============================================================ */
(function () {
  "use strict";
  const { esc, money, img, ageOf, ageRangeText, Router, UI, Ops, ORDER_ACTIONS } = Core;
  const store = Core.store;
  const DB = window.DB;

  let timers = [];
  const later = (fn, ms) => timers.push(setInterval(fn, ms));
  const once = (fn, ms) => timers.push(setTimeout(fn, ms));
  function clearTimers() {
    timers.forEach((t) => { clearInterval(t); clearTimeout(t); });
    timers = [];
  }

  /* ---------------- 页面装载 ---------------- */
  const screen = () => document.getElementById("app-screen");
  let currentActions = {};

  function page({ tab, nav, body, foot }) {
    clearTimers();
    document.body.classList.remove("img-head");
    const el = document.createElement("div");
    el.className = "page active";
    const navbarHtml = nav === false ? "" : `
      <div class="navbar ${nav && nav.solid ? "solid" : ""}">
        <button class="nb-back" data-act="__back">${Icons.get("back", 20)}</button>
        <div class="nb-title">${nav && nav.title ? esc(nav.title) : ""}</div>
        <div class="nb-act">${(nav && nav.act) || ""}</div>
      </div>`;
    el.innerHTML = navbarHtml + `
      <div class="page-scroll noscroll">${body}</div>
      ${foot || ""}
      ${tab ? tabbar(tab) : ""}`;
    screen().innerHTML = "";
    screen().appendChild(el);
    bind(el);
    return el;
  }

  const TABS = [
    { key: "home", name: "首页", icon: "home" },
    { key: "category", name: "分类", icon: "grid" },
    { key: "cart", name: "购物车", icon: "cart" },
    { key: "messages", name: "消息", icon: "chat" },
    { key: "mine", name: "我的", icon: "user" },
  ];
  function tabbar(active) {
    const unread = store.notifications.filter((n) => n.unread).length;
    const cartN = store.cart.reduce((s, l) => s + l.qty, 0);
    return `<div class="tabbar">${TABS.map((t) => {
      let dot = "";
      if (t.key === "cart" && cartN) dot = `<i class="badge-dot">${cartN}</i>`;
      if (t.key === "messages" && unread) dot = `<i class="badge-dot">${unread}</i>`;
      return `<button data-act="__tab" data-tab="${t.key}" class="${active === t.key ? "on" : ""}">
        ${Icons.get(t.icon, 22)}<span>${t.name}</span>${dot}</button>`;
    }).join("")}</div>`;
  }

  function bind(el) {
    el.addEventListener("click", (e) => {
      const t = e.target.closest("[data-act]");
      if (!t) return;
      if (t.dataset.stop && e.target.closest("[data-stop]") !== t) return;
      const act = t.dataset.act;
      if (act === "__back") { Router.back(); return; }
      if (act === "__tab") { Router.reset("#/" + t.dataset.tab); return; }
      if (currentActions[act]) { e.stopPropagation(); currentActions[act](t, e); }
    });
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && currentActions.__enter) currentActions.__enter(e);
    });
  }

  /* ---------------- 通用片段 ---------------- */
  function productCard(p) {
    const flash = p.seckill ? `<span class="pc-tag-lb">限时秒杀</span>` : (p.giftbox ? `<span class="pc-tag-lb">新手礼盒</span>` : "");
    return `<div class="p-card${p.off ? " off" : ""}" data-act="goDetail" data-id="${p.id}">
      <div class="pc-img">${img(p.imgs[0])}${flash}
        <span class="pc-age">${esc(p.ageLabel || ageRangeText(p.age))}</span></div>
      <div class="pc-body">
        <div class="pc-name">${esc(p.name)}</div>
        <div class="pc-tags">${p.tags.slice(0, 2).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
        <div class="pc-row"><i class="price pc-price"><span class="yen">¥</span>${money(p.price)}</i>
          <span class="price-origin">¥${money(p.origin)}</span>
          <span class="pc-sales">已售${(p.sales / 1000).toFixed(1)}k</span></div>
      </div></div>`;
  }
  function productRow(p) {
    return `<div class="p-row">
      ${img(p.imgs[0], "pr-img")}
      <div style="flex:1;min-width:0" data-act="goDetail" data-id="${p.id}">
        <div class="ellip-2" style="font-size:13.5px;font-weight:600">${esc(p.name)}</div>
        <div style="margin-top:5px;font-size:11px;color:var(--text-2)">月龄 ${esc(p.ageLabel || ageRangeText(p.age))} · 已售 ${p.sales}</div>
        <div class="pc-row" style="margin-top:5px"><i class="price" style="font-size:17px"><span class="yen">¥</span>${money(p.price)}</i>
          <span class="price-origin">¥${money(p.origin)}</span></div>
      </div>
      <button class="btn btn-soft" style="height:30px;font-size:12px;padding:0 13px;align-self:center" data-act="quickAdd" data-id="${p.id}">加购</button>
    </div>`;
  }
  const stars = (n) => Array.from({ length: 5 }, (_, i) =>
    Icons.get(i < n ? "starFill" : "star", 13, i < n ? "#F5A65B" : "#DCD0D4")).join("");
  const price = (n, cls) => `<i class="price ${cls || ""}"><span class="yen">¥</span>${money(n)}</i>`;
  const avatar = (src, s) => `<img src="${src}" style="width:${s || 32}px;height:${s || 32}px;border-radius:999px;object-fit:cover;flex-shrink:0">`;

  function quickLink(link) {
    if (!link) { UI.toast("演示页面", "note"); return; }
    const [k, v] = link.split(":");
    if (k === "detail") Router.go("#/detail/" + v);
    else if (k === "cat") Router.go("#/category/" + v);
    else if (k === "order") Router.go("#/order/" + v);
    else if (k === "logistics") Router.go("#/logistics/" + v);
    else if (k === "aftersale") Router.go("#/aftersale/" + v);
    else if (k === "note") Router.go("#/note/" + v);
    else Router.go("#/" + k);
  }
  function quickAdd(pid) {
    const p = Core.getProduct(pid);
    if (!p || p.off) { UI.toast("商品已下架", "closeCircle"); return; }
    openSkuSheet(p, "cart");
  }

  /* ================= 首页 ================= */
  /* Agent 头像的 4 种内置渐变，与运营端设置页的 ai-av-dot 保持一致 */
  function avGrad(v) {
    const g = { "1": ["#F8B1C1", "#E87A90"], "2": ["#9CCBEF", "#5B9BD5"], "3": ["#B7E0C8", "#5EA97B"], "4": ["#F7CD8E", "#E39A43"] }[v] || ["#F8B1C1", "#E87A90"];
    return `linear-gradient(135deg,${g[0]},${g[1]})`;
  }

  function renderHome() {
    const zone = store.zone || "all";
    const ag = Core.getAgents().guide;   /* 导购 Agent 的名称/开场白由运营端配置 */
    const shown = DB.BANNERS.filter((b) => zone === "all" || b.zone === "all" || b.zone === zone);
    let bi = 0;
    const zoneName = { all: "为你推荐", girl: "女宝精选", boy: "男宝精选", mom: "孕妈精选" }[zone];
    const feed = Core.allProducts()
      .filter((p) => !p.off && p.status !== "待审核")
      .filter((p) => zone === "all" || p.zone === zone || p.zone === "all")
      .sort((a, b) => b.sales - a.sales);

    const body = `
      <div class="clouds"></div>
      <div style="padding-top:34px"></div>
      <div class="home-top">
        <div class="home-search" data-act="goSearch">${Icons.get("search", 17)}
          <span class="hint" id="search-hint">纸尿裤</span></div>
        <div class="home-ico" data-act="scanToast">${Icons.get("scan", 20)}</div>
        <div class="home-ico" data-act="goMessages">${Icons.get("bell", 20)}
          ${store.notifications.some((n) => n.unread) ? '<i class="badge-dot"></i>' : ""}</div>
      </div>
      <div class="zone-tabs">
        ${[["all", "推荐", "heart"], ["girl", "女宝", "baby"], ["boy", "男宝", "baby"], ["mom", "孕妈", "user"]]
          .map(([k, n, ic]) => `<div class="zone-tab ${zone === k ? "active" : ""}" data-act="setZone" data-zone="${k}">
            ${Icons.get(ic, 14)} ${n}</div>`).join("")}
      </div>
      <div class="banner-wrap">
        <div class="banner-track" id="banner-track">
          ${shown.map((b, i) => `<div class="banner-item ${i === 0 ? "on" : ""}" data-act="bannerGo" data-link="${esc(b.link)}">
            ${img(b.img)}<div class="banner-caption">${esc(b.title)}</div></div>`).join("")}
        </div>
        <div class="banner-dots" id="banner-dots">${shown.map((_, i) => `<i class="${i === 0 ? "on" : ""}"></i>`).join("")}</div>
      </div>
      <div class="quick-grid">
        ${DB.QUICKS.map((q) => `<div class="quick-item" data-act="quickGo" data-link="${esc(q.link)}">
          <div class="qi-ico">${Icons.get(q.icon, 20)}</div><span>${esc(q.name)}</span></div>`).join("")}
      </div>
      <div class="ai-entry" data-act="openAiGuide">
        <span class="ai-entry-ava" style="background:${avGrad(ag.av)}">${Icons.get("cart", 18, "#fff")}</span>
        <div class="ai-entry-txt"><b>${esc(ag.nm)}</b><span>${esc(ag.welcome)}</span></div>
        <span class="ai-entry-go">去咨询</span>
      </div>
      <div class="sec-head"><span class="sec-ico">${Icons.get("flash", 18)}</span>
        <span class="sec-title">限时秒杀</span><span class="count-pill" id="sec-countdown"></span>
        <a class="sec-more" data-act="goSeckill">会场 ${Icons.get("right", 13)}</a></div>
      <div class="seckill-strip">
        ${DB.SECKILLS[0].items.map((it) => {
          const p = Core.getProduct(it.pid);
          const sku = p.skus.find((s) => s.name === it.sku) || p.skus[0];
          const pct = Math.round(it.sold / (it.sold + it.stock) * 100);
          return `<div class="seckill-item" data-act="goDetail" data-id="${p.id}">
            ${img(sku.img || p.imgs[0])}
            <div class="sk-price">¥${money(it.price)}</div>
            <div style="font-size:10px;color:var(--text-3);text-decoration:line-through">¥${money(sku.price)}</div>
            <div class="sk-stock"><i style="width:${pct}%"></i></div>
            <div style="font-size:10px;color:var(--accent);margin-top:4px">已抢${pct}%</div></div>`;
        }).join("")}
      </div>
      <div class="feature-row">
        <div class="feature-card tint" data-act="goDetail" data-id="g13">
          <div class="fc-title">${Icons.get("gift", 16)} 新手妈妈礼盒</div>
          <div class="fc-sub">待产包 / 新生儿套装</div><div class="fc-cta">¥299 起</div>
          ${img(DB.IMG("p-15"))}</div>
        <div class="feature-card" data-act="goTrial">
          <div class="fc-title">${Icons.get("trial", 16)} 宝宝试用</div>
          <div class="fc-sub">0 元申领 · 晒单返券</div><div class="fc-cta">去申领</div>
          ${img(DB.IMG("p-04"))}</div>
        <div class="feature-card" data-act="goGroup">
          <div class="fc-title">${Icons.get("team", 16)} 品牌团购</div>
          <div class="fc-sub">多宝妈拼团更划算</div><div class="fc-cta">去拼团</div>
          ${img(DB.IMG("p-01"))}</div>
        <div class="feature-card tint" data-act="goCommunity">
          <div class="fc-title">${Icons.get("note", 16)} 育儿种草</div>
          <div class="fc-sub">宝妈晒单 · 图文笔记</div><div class="fc-cta">去逛逛</div>
          ${img(DB.IMG("n-01"))}</div>
      </div>
      <div class="sec-head"><span class="sec-ico">${Icons.get("heart", 17)}</span>
        <span class="sec-title">${zoneName}</span><span class="sec-sub">已按宝宝月龄匹配</span></div>
      <div class="product-grid">${feed.slice(0, 12).map(productCard).join("")}</div>
      <div class="sec-head" style="padding-top:6px"><span class="sec-title" style="font-size:16px">猜你喜欢</span></div>
      <div style="padding:0 0 16px">${feed.slice(12, 18).map(productRow).join("")}</div>`;

    page({ tab: "home", nav: false, body });
    currentActions = {
      goSearch: () => Router.go("#/search"),
      goMessages: () => Router.go("#/messages"),
      scanToast: () => Router.go("#/scan"),
      setZone: (t) => { Ops.setZone(t.dataset.zone); renderHome(); },
      goSeckill: () => Router.go("#/seckill"),
      goTrial: () => Router.go("#/trial"),
      goGroup: () => Router.go("#/group"),
      goCommunity: () => Router.go("#/community"),
      goDetail: (t) => Router.go("#/detail/" + t.dataset.id),
      quickGo: (t) => quickLink(t.dataset.link),
      bannerGo: (t) => quickLink(t.dataset.link),
      quickAdd: (t) => quickAdd(t.dataset.id),
      openAiGuide: () => Router.go("#/aiguide"),
    };

    const track = document.getElementById("banner-track");
    if (track) later(() => {
      bi = (bi + 1) % shown.length;
      track.querySelectorAll(".banner-item").forEach((n, i) => n.classList.toggle("on", i === bi));
      const dots = document.getElementById("banner-dots");
      if (dots) dots.querySelectorAll("i").forEach((n, i) => n.classList.toggle("on", i === bi));
    }, 3200);

    const hints = ["纸尿裤", "一段奶粉", "宝宝面霜", "孕妇待产包"];
    let hi = 0;
    later(() => {
      const h = document.getElementById("search-hint");
      if (!h) return;
      hi = (hi + 1) % hints.length;
      h.textContent = hints[hi];
      h.classList.remove("fade"); void h.offsetWidth; h.classList.add("fade");
    }, 2600);

    later(() => {
      const n = document.getElementById("sec-countdown");
      if (!n) return;
      const end = new Date(); end.setHours(20, 0, 0, 0);
      const s = Math.max(0, Math.floor((end - Date.now()) / 1000));
      n.innerHTML = `距 20:00 场 <b>${String(Math.floor(s / 3600)).padStart(2, "0")}</b>:<b>${String(Math.floor(s % 3600 / 60)).padStart(2, "0")}</b>:<b>${String(s % 60).padStart(2, "0")}</b>`;
    }, 500);
  }

  /* ================= SKU 弹层 ================= */
  let skuState = null;
  function openSkuSheet(p, mode) {
    skuState = { skuIdx: 0, qty: 1 };
    const baby = Core.currentBaby();
    const babyMonths = ageOf(baby.birthday).months;
    const clash = (baby.allergens || []).filter((a) => (p.allergens || []).includes(a));

    UI.sheet({
      title: "选择规格",
      html: `
        <div class="sku-head">
          <img id="sku-img" src="${p.skus[0].img || p.imgs[0]}">
          <div style="flex:1;padding-top:8px">
            <div style="font-size:21px;font-weight:800;color:var(--accent)"><span style="font-size:12px">¥</span><span id="sku-price">${money(p.skus[0].price)}</span></div>
            <div style="font-size:11.5px;color:var(--text-3);margin-top:3px">库存 <span id="sku-stock">${p.skus[0].stock}</span> 件</div>
            <div style="font-size:11.5px;color:#4E97BC;margin-top:3px">适配月龄：<span id="sku-age">${ageRangeText(p.skus[0].age)}</span></div>
          </div>
        </div>
        <div class="sku-groups">
          <div class="sku-group">
            <div class="sg-label">${esc(p.skuLabel || "规格")}</div>
            <div class="sg-opts" id="sku-opts">
              ${p.skus.map((s, i) => `<button class="sku-opt ${i === 0 ? "on" : ""}" data-i="${i}">${esc(s.name)}
                <span class="age-hint">${ageRangeText(s.age)}</span></button>`).join("")}
            </div>
          </div>
          <div class="sku-group">
            <div class="sg-label">购买数量</div>
            <div class="qty-stepper">
              <button data-qa="minus">${Icons.get("minus", 15)}</button><b id="sku-qty">1</b>
              <button data-qa="plus">${Icons.get("plus", 15)}</button></div>
          </div>
        </div>
        ${clash.length ? `<div class="allergen-bar" style="margin:0 16px 10px">${Icons.get("alert", 15)}
          <div><b>过敏提醒：</b>宝宝档案含「${esc(clash.join("、"))}」，${esc(p.allergenNote || "本品含相关过敏原")}</div></div>` : ""}
        <div class="sku-foot">
          <div style="flex:1;font-size:12px;color:var(--text-2)">小计
            <span id="sku-sum" style="font-size:17px;color:var(--accent);font-weight:800">¥${money(p.skus[0].price)}</span></div>
          <button class="btn btn-soft" data-qa="cart">加入购物车</button>
          <button class="btn btn-cta" data-qa="buy">立即购买</button>
        </div>`,
      onMount(bodyEl, close) {
        const refresh = () => {
          const sku = p.skus[skuState.skuIdx];
          bodyEl.querySelector("#sku-price").textContent = money(sku.price);
          bodyEl.querySelector("#sku-stock").textContent = sku.stock;
          bodyEl.querySelector("#sku-age").textContent = ageRangeText(sku.age);
          bodyEl.querySelector("#sku-qty").textContent = skuState.qty;
          bodyEl.querySelector("#sku-sum").textContent = "¥" + money(sku.price * skuState.qty);
          bodyEl.querySelector("#sku-img").src = sku.img || p.imgs[0];
        };
        bodyEl.addEventListener("click", (e) => {
          const opt = e.target.closest(".sku-opt");
          if (opt) {
            skuState.skuIdx = +opt.dataset.i;
            bodyEl.querySelectorAll(".sku-opt").forEach((n) => n.classList.toggle("on", n === opt));
            refresh(); return;
          }
          const qa = e.target.closest("[data-qa]");
          if (!qa) return;
          if (qa.dataset.qa === "plus") { skuState.qty = Math.min(99, skuState.qty + 1); refresh(); }
          if (qa.dataset.qa === "minus") { skuState.qty = Math.max(1, skuState.qty - 1); refresh(); }
          if (qa.dataset.qa === "cart" || qa.dataset.qa === "buy") doAdd(close, qa.dataset.qa);
        });
        function doAdd(close, m) {
          const sku = p.skus[skuState.skuIdx];
          if (sku.stock <= 0) { UI.toast("该规格暂时缺货", "closeCircle"); return; }
          if (babyMonths >= 0 && sku.age[0] >= 0 && (babyMonths < sku.age[0] || babyMonths > sku.age[1])) {
            UI.toast(`该规格适配 ${ageRangeText(sku.age)}，请确认`, "baby");
          }
          const res = Ops.addToCart(p.id, sku.name, skuState.qty);
          if (!res.ok && res.allergen) {
            close();
            UI.dialog({
              title: "过敏风险提醒", okText: "仍要加购", cancelText: "看看别的", danger: true,
              html: `<div class="allergen-bar" style="margin:0">${Icons.get("alert", 16)}
                <div><b>「${esc(baby.name)}」档案含：${esc(res.allergen.join("、"))}</b><br>
                ${esc(res.note || "")}<br>
                <span style="color:var(--text-2);font-size:12px">建议先咨询医生，或选择不含该过敏原的商品。</span></div></div>`,
              onOk() {
                Ops.addToCart(p.id, sku.name, skuState.qty, true);
                UI.toast("已按你的确认加入购物车", "checkCircle");
                Router.go("#/cart");
              },
            });
            return;
          }
          if (!res.ok) { UI.toast(res.msg || "加购失败", "closeCircle"); return; }
          UI.toast(`已加入购物车 ×${skuState.qty}`, "checkCircle");
          close();
          if (m === "buy") { Core.tempCheckout = { items: [{ pid: p.id, sku: sku.name, qty: skuState.qty }] }; Router.go("#/checkout"); }
          else Router.go("#/cart");
        }
      },
    });
  }

  /* ================= AI 导购（数据来自运营端「设置-AI 配置-AI 导购」） ================= */
  const AI_AGENT_KEY = "guide";
  const AGENT_ICON = { guide: "cart", service: "chat", skin: "heart", find: "search" };
  const AGENT_TAG = { guide: "AI 导购 · 在线", service: "AI 客服 · 在线", skin: "AI 测肤 · 在线", find: "AI 找同款 · 在线" };

  /* 其他 Agent 的话术：规则命中给固定答复，否则用后台配置的兜底回复；guide 走下面的原有规则 */
  function agentReply(text, ag, key) {
    const t = String(text || "");
    if (key === "service") {
      if (/订单|物流|到哪|发货/.test(t)) return "在「我的-全部订单」能看到实时状态；已发货的订单点进去可以查物流轨迹。";
      if (/退货|退款|售后/.test(t)) return "在订单详情点「申请售后」，选择原因并上传凭证，审核通过后原路退回 1-3 个工作日。";
      if (/拆封|能退/.test(t)) return "母婴食品类拆封后不支持无理由退货；质量问题可凭照片申请售后。";
      return ag.fallback || "这个问题超出我的服务范围，已为您转接人工客服。";
    }
    if (key === "skin") {
      if (/红点|红疹|湿疹/.test(t)) return "先停用新换的产品，保持局部清洁干燥；出现渗出、破溃或发热请及时就医。";
      if (/干|油|混合/.test(t)) return "清洁后 2 小时观察 T 区与面颊：全面紧绷偏干，全脸出油偏油，T 区油面颊干为混合。";
      if (/面霜|护肤|护理/.test(t)) return "孕期选无香精、无酒精的保湿霜，先在耳后做 24 小时斑贴测试。";
      return ag.fallback || "建议在自然光下重拍一张照片，或直接咨询皮肤科医生。";
    }
    if (key === "find") {
      if (/推车|睡袋|同款|平替|颜色/.test(t)) return "商品库里找到 3 款相近的：可以点开商品看相似推荐，或在「分类」里按价位筛选。";
      return ag.fallback || "商品库里暂时没找到相近的，换个说法或上传更清晰的图片再试。";
    }
    return null;
  }

  /* 命中常见意图给固定答复，其余一律用运营端配置的「兜底回复」 */
  function aiReply(text, ag) {
    if (/尺码|体重|码数/.test(text)) return "宝宝体重多少呀？6.5kg 左右建议 S 码（4-8kg）；大腿围超过 24cm 或出现勒痕，就该换 L 码啦。";
    if (/过敏|红疹|起疹/.test(text)) return "过敏建议先停用并观察。可以在「我的-订单-申请售后」选「过敏售后」，上传就诊记录后运费我们承担。";
    if (/辅食|米粉|第一口/.test(text)) return "6 个月可以从铁强化米粉开始，第一次 1 勺、每天 1 次，连吃 3 天没有过敏再加下一种。";
    if (/奶粉|一段|二段|转奶/.test(text)) return "1 段适合 0-6 个月、2 段 6-12 个月；转奶按新旧混合、每 3 天多换一勺，别一次全换。";
    if (/纸尿裤|尿不湿/.test(text)) return "按体重选码：S 4-8kg、M 6-11kg、L 9-14kg；夜里可以换吸量更大的夜用款，减少漏尿。";
    if (/推车|睡袋|同款|平替/.test(text)) return "可以在首页搜索框直接搜品类，也能进「分类」按价位筛选；需要我按宝宝月龄挑 3 款吗？";
    return ag.fallback || "这个我拿不准，先帮你转人工导购。";
  }

  /* 通用 Agent 页：guide / service / skin / find 共用，配置全部来自 store.aiAgents */
  function renderAgent(params) {
    /* 路由传的是 { key } 对象，直接调用时传字符串 */
    const key0 = typeof params === "string" ? params : (params && params.key);
    const key = AGENT_ICON[key0] ? key0 : "guide";
    const ag = Core.getAgents()[key];
    if (!store.aiMsgs) store.aiMsgs = {};
    if (!Array.isArray(store.aiMsgs[key]) || !store.aiMsgs[key].length) {
      store.aiMsgs[key] = [{ me: false, text: ag.welcome, time: "刚刚" }];
      Core.save();
    }
    const msgs = store.aiMsgs[key];
    const quicks = String(ag.quick || "").split("\n").map((s) => s.trim()).filter(Boolean);

    const send = (text) => {
      const v = String(text || (document.getElementById("ai-input").value || "")).trim();
      if (!v) return;
      msgs.push({ me: true, text: v, time: "刚刚" });
      Core.save();
      renderAiGuide();
      once(() => {
        msgs.push({ me: false, text: (agentReply(v, ag, key) || aiReply(v, ag)), time: "刚刚" });
        Core.save();
        renderAgent(key);
      }, 800);
    };

    currentActions = {
      aiQuick: (t) => send(t.dataset.q),
      aiSend: () => send(),
    };

    const body = `
      <div class="im-body" id="ai-body">
        <div class="ai-guide-head">
          <span class="ai-ava" style="background:${avGrad(ag.av)}">${Icons.get(AGENT_ICON[key], 20, "#fff")}</span>
          <div><b>${esc(ag.nm)}</b><small>${AGENT_TAG[key]}</small></div>
        </div>
        ${msgs.map((m) => `
          <div class="bubble-row ${m.me ? "me" : ""}">
            <span class="b-ava" style="${m.me ? "" : "background:" + avGrad(ag.av)}">${m.me ? "" : Icons.get(AGENT_ICON[key], 18, "#fff")}</span>
            <div>
              <div class="bubble">${esc(m.text)}</div>
              <div style="font-size:10px;color:var(--text-3);margin-top:3px;text-align:${m.me ? "right" : "left"}">${esc(m.time)}</div>
            </div>
          </div>`).join("")}
      </div>`;

    page({
      nav: { title: ag.nm },
      body,
      foot: `<div class="im-foot">
        <div class="im-quick">${quicks.map((q) => `<button data-act="aiQuick" data-q="${esc(q)}">${esc(q)}</button>`).join("")}</div>
        <div class="im-input-row">
          <input id="ai-input" placeholder="说说宝宝月龄和需求…">
          <button class="send-btn" data-act="aiSend">${Icons.get("send", 18, "#fff")}</button>
        </div></div>`,
    });

    const box = document.getElementById("ai-body");
    box.scrollTop = box.scrollHeight;
    const input = document.getElementById("ai-input");
    if (input) input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); send(); }
    });
  }

  function renderAiGuide() { renderAgent("guide"); }

  /* ================= 扫一扫（编码查询 + 摄像头条码识别，不支持时降级手动输入） ================= */
  function renderScan() {
    const body = `
      <div style="padding:14px 16px">
        <div class="card" style="padding:18px">
          <div style="font-size:13px;color:var(--text-2);line-height:1.8">
            输入商品编码（如 g01）会跳转到对应商品；支持摄像头的环境可以直接扫码。
          </div>
          <div style="display:flex;gap:8px;margin-top:14px">
            <div style="flex:1;display:flex;align-items:center;gap:8px;border:1px solid var(--line-deep);border-radius:10px;padding:0 10px;background:#fff">
              ${Icons.get("search", 15)}
              <input id="scan-code" placeholder="商品编码 / 条形码" style="border:0;outline:0;height:38px;flex:1;font-size:13px">
            </div>
            <button class="btn btn-cta" style="height:40px;padding:0 16px" data-act="scanQuery">查询</button>
          </div>
          <div id="scan-tip" style="margin-top:12px;font-size:12px;color:var(--text-3)"></div>
          <button class="btn2 btn2-line" style="width:100%;height:40px;margin-top:14px" data-act="scanCam">启用摄像头识别</button>
          <div id="scan-cam-box" style="margin-top:12px;display:none">
            <video id="scan-video" playsinline muted style="width:100%;border-radius:12px;background:#000"></video>
          </div>
        </div>
        <div class="card" style="padding:16px;margin-top:12px">
          <b style="font-size:13px">可用编码示例</b>
          <div style="font-size:12px;color:var(--text-2);margin-top:8px;line-height:1.9">
            g01 爱他美卓萃 1 段 · g02 柔云纸尿裤 · g04 小禾辅食果泥<br>
            也可以直接输入商品名称的一部分。
          </div>
        </div>
      </div>`;

    page({ nav: { title: "扫一扫" }, body });

    const tip = (msg) => { const el = document.getElementById("scan-tip"); if (el) el.textContent = msg; };

    /* 编码 → 商品：id 精确匹配优先，其次按名称模糊匹配 */
    const findProduct = (code) => {
      const raw = String(code || "").trim().toLowerCase();
      if (!raw) return null;
      const list = Core.allProducts().filter((p) => !p.off);
      return list.find((p) => p.id.toLowerCase() === raw)
        || list.find((p) => p.name.toLowerCase().includes(raw));
    };

    currentActions = {
      scanQuery: () => {
        const code = (document.getElementById("scan-code") || {}).value || "";
        if (!code.trim()) { UI.toast("请输入商品编码", "scan"); return; }
        const p = findProduct(code);
        if (!p) { tip("没有找到对应商品，换个编码或输入商品名称试试"); UI.toast("未找到该商品", "alert"); return; }
        tip("已识别：" + p.name);
        Router.go("#/detail/" + p.id);
      },
      scanCam: async () => {
        const box = document.getElementById("scan-cam-box");
        const video = document.getElementById("scan-video");
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          tip("当前环境不支持摄像头（用 file:// 打开时受限），请手动输入编码"); return;
        }
        if (!("BarcodeDetector" in window)) {
          tip("当前浏览器不支持自动条码识别，请手动输入编码"); return;
        }
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
          box.style.display = "block";
          video.srcObject = stream;
          await video.play();
          tip("摄像头已启动，对准条形码…");
          const detector = new window.BarcodeDetector({ formats: ["ean_13", "ean_8", "code_128", "qr_code"] });
          const tick = async () => {
            if (!video.srcObject) return;
            try {
              const codes = await detector.detect(video);
              if (codes && codes.length) {
                const p = findProduct(codes[0].rawValue);
                if (p) {
                  stream.getTracks().forEach((tr) => tr.stop());
                  tip("已识别：" + codes[0].rawValue);
                  Router.go("#/detail/" + p.id);
                  return;
                }
                tip("识别到 " + codes[0].rawValue + "，商品库无对应编码，请手动查询");
              }
            } catch (e) { /* 单帧识别失败继续下一帧 */ }
            once(tick, 300);
          };
          tick();
        } catch (e) {
          tip("摄像头启动失败：" + (e && e.message ? e.message : "权限被拒绝") + "，请改用手动输入");
        }
      },
    };
  }

  /* ================= 通知详情（没有外链的系统通知也有独立页面） ================= */
  function renderNotice(params) {
    const id = typeof params === "string" ? params : (params && params.id);
    const n = store.notifications.find((x) => x.id === id);
    if (!n) { UI.toast("通知不存在", "alert"); Router.go("#/messages"); return; }
    if (n.unread) { n.unread = false; Core.save(); }
    const body = `
      <div style="padding:14px 16px">
        <div class="card" style="padding:18px">
          <div style="font-size:16px;font-weight:700">${esc(n.title)}</div>
          <div style="font-size:11.5px;color:var(--text-3);margin-top:6px">${esc(n.group || "通知")} · ${esc(n.time || "")}</div>
          <div style="font-size:13px;color:var(--text-1);line-height:1.9;margin-top:14px">${esc(n.text || "")}</div>
          ${n.link ? `<div style="margin-top:18px"><button class="btn btn-cta" style="width:100%;height:40px" data-act="noticeGo">查看相关页面</button></div>` : ""}
        </div>
        <div style="text-align:center;margin-top:16px;font-size:12px;color:var(--text-3)">— 蜜芽宝盒 · 消息中心 —</div>
      </div>`;
    page({ nav: { title: "通知详情" }, body });
    currentActions = { noticeGo: () => A.quickLink(n.link) };
  }

  /* ================= 搜索 ================= */
  function renderSearch(query) {
    const kw = (query && query.kw) || "";
    const hotWords = ["一段奶粉", "纸尿裤", "宝宝面霜", "待产包", "辅食", "绘本", "DHA"];
    const results = kw ? Core.allProducts().filter((p) => !p.off &&
      (p.name.includes(kw) || p.brand.includes(kw) || (p.cat2 || "").includes(kw))) : [];

    const body = `
      <div class="search-wrap">
        <div class="search-input">${Icons.get("search", 17, "var(--accent)")}
          <input id="kw" placeholder="纸尿裤 / 一段奶粉 / 宝宝面霜" value="${esc(kw)}">
          <button class="btn btn-cta" style="height:30px;font-size:12.5px;padding:0 14px" data-act="doSearch">搜索</button>
        </div>
      </div>
      ${kw ? `
        <div class="sec-head" style="padding-top:6px"><span class="sec-title" style="font-size:15px">「${esc(kw)}」共 ${results.length} 件</span></div>
        <div class="product-grid" style="padding-top:0">${results.map(productCard).join("") ||
          `<div class="empty" style="grid-column:1/-1">${Icons.get("search", 44, "var(--text-3)")}没找到相关商品，换个词试试</div>`}</div>`
        : `
        <div class="sec-head" style="padding-top:6px"><span class="sec-title" style="font-size:15px">搜索历史</span>
          <a class="sec-more" data-act="clearHistory">${Icons.get("trash", 13)} 清空</a></div>
        <div class="history-chips" style="padding:0 16px">${store.searchHistory.map((h) =>
          `<button data-act="kwGo" data-kw="${esc(h)}">${esc(h)}</button>`).join("") ||
          '<span style="font-size:12px;color:var(--text-3)">暂无搜索历史</span>'}</div>
        <div class="sec-head"><span class="sec-title" style="font-size:15px">热门搜索</span></div>
        <div class="history-chips" style="padding:0 16px">${hotWords.map((h, i) =>
          `<button data-act="kwGo" data-kw="${esc(h)}" style="${i < 3 ? "color:var(--accent)" : ""}">${i < 3 ? "🔥 " : ""}${esc(h)}</button>`).join("")}</div>
        <div class="sec-head"><span class="sec-title" style="font-size:15px">大家都在买</span></div>
        <div class="product-grid" style="padding-top:0">${Core.allProducts().filter((p) => !p.off)
          .sort((a, b) => b.sales - a.sales).slice(0, 6).map(productCard).join("")}</div>`}`;

    page({ nav: { title: "搜索" }, body });
    currentActions = {
      doSearch,
      kwGo: (t) => Router.go("#/search?kw=" + encodeURIComponent(t.dataset.kw)),
      clearHistory: () => { store.searchHistory = []; Core.save(); renderSearch(); },
      goDetail: (t) => Router.go("#/detail/" + t.dataset.id),
      quickAdd: (t) => quickAdd(t.dataset.id),
      __enter: doSearch,
    };
    document.getElementById("kw").addEventListener("keydown", (e) => { if (e.key === "Enter") doSearch(); });
    function doSearch() {
      const v = document.getElementById("kw").value.trim();
      if (!v) { UI.toast("输入想找的母婴好物吧", "search"); return; }
      if (!store.searchHistory.includes(v)) store.searchHistory.unshift(v);
      store.searchHistory = store.searchHistory.slice(0, 8);
      Core.save();
      Router.go("#/search?kw=" + encodeURIComponent(v));
    }
  }

  /* ================= 分类 ================= */
  function renderCategory(params) {
    const catId = (params && params.cat) || DB.CATEGORIES[0].id;
    const cat = DB.CATEGORIES.find((c) => c.id === catId) || DB.CATEGORIES[0];
    let sub = "全部";
    const filters = { age: null, brand: null, free: false, trial: false };

    page({ tab: "category", nav: false, body: "" });
    const el = screen().querySelector(".page");
    const sc = el.querySelector(".page-scroll");
    draw();

    function draw() {
      let list = Core.allProducts().filter((p) => !p.off && p.cat1 === cat.id && p.status !== "待审核");
      if (sub !== "全部") list = list.filter((p) => p.cat2 === sub);
      if (filters.age != null) list = list.filter((p) => p.age[0] >= 0 && p.age[0] <= filters.age && p.age[1] >= filters.age);
      if (filters.brand) list = list.filter((p) => p.brand === filters.brand);
      if (filters.free) list = list.filter((p) => p.freight === 0);
      if (filters.trial) list = list.filter((p) => p.trial);

      sc.innerHTML = `
        <div class="cat-layout">
          <div class="cat-side noscroll">
            ${DB.CATEGORIES.map((c) => `<div class="cs-item ${c.id === cat.id ? "active" : ""}" data-act="pickCat" data-id="${c.id}">
              ${Icons.get(c.icon, 13)}<span>${esc(c.name)}</span></div>`).join("")}
          </div>
          <div class="cat-main noscroll">
            <div class="cat-banner">${img(catCover(cat.id))}<div class="cb-name">${esc(cat.name)}</div></div>
            <div class="sub-chips">
              <button class="chip ${sub === "全部" ? "active" : ""}" data-act="pickSub" data-sub="全部">全部</button>
              ${cat.subs.map((s) => `<button class="chip ${sub === s ? "active" : ""}" data-act="pickSub" data-sub="${esc(s)}">${esc(s)}</button>`).join("")}
            </div>
            <div class="filter-bar">
              <button class="fbtn ${filters.age != null ? "on" : ""}" data-act="openFilter">月龄</button>
              <button class="fbtn ${filters.brand ? "on" : ""}" data-act="openFilter">品牌</button>
              <button class="fbtn ${filters.free ? "on" : ""}" data-act="toggleFree">包邮</button>
              <button class="fbtn ${filters.trial ? "on" : ""}" data-act="toggleTrial">试用装</button>
            </div>
            <div class="product-grid" style="padding:0 0 20px">${list.map(productCard).join("") ||
              `<div class="empty" style="grid-column:1/-1">${Icons.get("goods", 44, "var(--text-3)")}该分类暂无商品</div>`}</div>
          </div>
        </div>`;
      currentActions = {
        pickCat: (t) => Router.go("#/category/" + t.dataset.id),
        pickSub: (t) => { sub = t.dataset.sub; draw(); },
        toggleFree: () => { filters.free = !filters.free; draw(); },
        toggleTrial: () => { filters.trial = !filters.trial; draw(); },
        openFilter: () => openFilterSheet(draw, filters),
        goDetail: (t) => Router.go("#/detail/" + t.dataset.id),
        quickAdd: (t) => quickAdd(t.dataset.id),
      };
    }
  }
  function catCover(id) {
    const map = {
      "c-mom": "b-04", "c-new": "p-05", "c-food": "b-03", "c-diap": "p-04", "c-wear": "p-14",
      "c-wash": "p-09", "c-toy": "p-18", "c-home": "p-23", "c-go": "p-19", "c-nut": "p-02",
    };
    return DB.IMG(map[id] || "p-05");
  }
  function openFilterSheet(redraw, filters) {
    const ages = [["不限", null], ["0-3月", 1], ["4-6月", 5], ["7-12月", 9], ["1-3岁", 24], ["3岁+", 48]];
    let age = filters.age, brand = filters.brand;
    UI.sheet({
      title: "筛选",
      html: `
        <div style="padding:0 16px">
          <div class="sg-label" style="font-size:12.5px;color:var(--text-2);margin:10px 0 10px">适用月龄</div>
          <div class="chip-pool" style="padding:0">
            ${ages.map(([n, v]) => `<button class="cp-chip ${age === v ? "on" : ""}" data-age="${v == null ? "" : v}">${n}</button>`).join("")}
          </div>
          <div class="sg-label" style="font-size:12.5px;color:var(--text-2);margin:16px 0 10px">品牌</div>
          <div class="chip-pool" style="padding:0">
            <button class="cp-chip ${!brand ? "on" : ""}" data-brand="">全部</button>
            ${DB.BRANDS.map((b) => `<button class="cp-chip ${brand === b ? "on" : ""}" data-brand="${esc(b)}">${esc(b)}</button>`).join("")}
          </div>
        </div>
        <div style="display:flex;gap:10px;padding:18px 16px 8px">
          <button class="btn btn-ghost btn-block" data-fa="reset">重置</button>
          <button class="btn btn-cta btn-block" data-fa="ok">查看结果</button>
        </div>`,
      onMount(bodyEl, close) {
        bodyEl.addEventListener("click", (e) => {
          const ageBtn = e.target.closest("[data-age]");
          const brandBtn = e.target.closest("[data-brand]");
          if (ageBtn) {
            age = ageBtn.dataset.age === "" ? null : +ageBtn.dataset.age;
            bodyEl.querySelectorAll("[data-age]").forEach((n) => n.classList.toggle("on", n === ageBtn));
          }
          if (brandBtn) {
            brand = brandBtn.dataset.brand || null;
            bodyEl.querySelectorAll("[data-brand]").forEach((n) => n.classList.toggle("on", n === brandBtn));
          }
          const fa = e.target.closest("[data-fa]");
          if (fa) {
            if (fa.dataset.fa === "reset") { age = null; brand = null; }
            filters.age = age; filters.brand = brand;
            redraw(); close();
          }
        });
      },
    });
  }

  /* ================= 商品详情 ================= */
  let detailTab = "shots";
  function renderDetail(params) {
    const p = Core.getProduct(params.id);
    if (!p) { Router.go("#/home"); return; }
    const baby = Core.currentBaby();
    const bm = ageOf(baby.birthday).months;
    const clash = (baby.allergens || []).filter((a) => (p.allergens || []).includes(a));
    const liked = store.favorites.includes(p.id);
    let di = 0;
    const revs = Core.reviewsOf(p.id);
    if (!store.footprints.includes(p.id)) { store.footprints.unshift(p.id); Core.save(); }

    const body = `
      <div class="detail-hero">
        <div class="detail-swiper" id="d-swiper">
          ${p.imgs.map((m, i) => `<div class="ds-item ${i === 0 ? "on" : ""}">${img(m)}</div>`).join("")}
        </div>
        <div class="ds-dots" id="d-dots">${p.imgs.map((_, i) => `<i class="${i === 0 ? "on" : ""}"></i>`).join("")}</div>
        <button class="back-float" data-act="__back">${Icons.get("back", 20)}</button>
      </div>
      <div class="detail-card">
        <div class="d-price-row">${price(p.price, "d-price")}
          <span class="price-origin">¥${money(p.origin)}</span>
          <span style="font-size:11px;color:var(--text-3)">已售 ${p.sales}</span>
          <span class="tag tag-blue" style="margin-left:auto">${esc(p.brand)}</span></div>
        <div class="d-name">${esc(p.name)}</div>
        <div class="d-sub">适用月龄 ${esc(p.ageLabel || ageRangeText(p.age))} · ${esc(p.skuLabel || "规格")}可选 · ${esc(p.brief)}</div>
        <div class="d-services">${p.tags.map((t) => `<span class="tag">${Icons.get("check", 10)} ${esc(t)}</span>`).join("")}</div>
      </div>
      ${p.off ? `<div class="allergen-bar">${Icons.get("closeCircle", 15)}<div><b>该商品已下架，暂时无法购买</b></div></div>`
        : clash.length ? `<div class="allergen-bar">${Icons.get("alert", 15)}
            <div><b>过敏提示：</b>${esc(baby.name)} 档案含「${esc(clash.join("、"))}」。${esc(p.allergenNote || "")}</div></div>` : ""}
      <div class="age-bar">${Icons.get("baby", 14)}
        ${bm < 0 ? "孕期妈妈" : `「${esc(baby.name)}」${ageOf(baby.birthday).text}`} · 本品建议 ${esc(ageRangeText(p.age))}
        ${bm >= 0 && p.age[0] >= 0 && (bm < p.age[0] || bm > p.age[1]) ? " · ⚠ 月龄不完全匹配" : " · 月龄匹配"}</div>
      <div style="height:10px"></div>
      <div style="background:var(--card)">
        <div class="detail-tabs">
          ${[["shots", "宝宝实拍"], ["reviews", `宝妈评价 ${revs.length}`], ["qa", "问答专区"], ["tips", "育儿小贴士"]]
            .map(([k, n]) => `<button class="${detailTab === k ? "on" : ""}" data-act="dtab" data-tab="${k}">${n}</button>`).join("")}
        </div>
        <div id="detail-tab-body"></div>
      </div>
      <div class="d-block" style="padding-bottom:28px">
        <h4>${Icons.get("insure", 15)} 商品参数</h4>
        <ul class="param-list">
          <li><b>品牌</b>${esc(p.brand)}</li>
          <li><b>适用月龄</b>${esc(p.ageLabel || ageRangeText(p.age))}</li>
          ${Object.entries(p.params).map(([k, v]) => `<li><b>${esc(k)}</b>${esc(v)}</li>`).join("")}
          ${(p.allergens || []).length ? `<li><b>过敏提示</b>${esc(p.allergenNote || p.allergens.join("、"))}</li>` : ""}
          <li><b>服务</b>${p.tags.join(" · ")}</li>
        </ul>
        <button class="btn2 btn2-line" style="width:100%;height:40px;margin-top:12px" data-act="findSame">
          ${Icons.get("search", 15)} 找同款 / 平替（AI 找同款）
        </button>
      </div>`;

    const foot = `
      <div class="detail-foot">
        <div class="df-icon" data-act="goChat">${Icons.get("service", 22)}客服</div>
        <div class="df-icon ${liked ? "liked" : ""}" data-act="fav">${Icons.get(liked ? "heartFill" : "heart", 22)}收藏</div>
        <button class="df-btn df-cart" data-act="addCart">加入购物车</button>
        <button class="df-btn df-buy" data-act="buyNow">${p.off ? "已下架" : "立即购买"}</button>
      </div>`;

    page({ nav: false, body, foot });
    document.body.classList.add("img-head");
    drawTab();

    currentActions = {
      __back: () => Router.back(),
      dtab: (t) => {
        detailTab = t.dataset.tab;
        document.querySelectorAll(".detail-tabs button").forEach((b) => b.classList.toggle("on", b.dataset.tab === detailTab));
        drawTab();
      },
      fav: () => {
        const i = store.favorites.indexOf(p.id);
        if (i >= 0) store.favorites.splice(i, 1); else store.favorites.unshift(p.id);
        Core.save();
        UI.toast(i >= 0 ? "已取消收藏" : "已收藏", "heart");
        renderDetail(params);
      },
      addCart: () => p.off ? UI.toast("商品已下架", "closeCircle") : openSkuSheet(p, "cart"),
      buyNow: () => p.off ? UI.toast("商品已下架", "closeCircle") : openSkuSheet(p, "buy"),
      goChat: () => Router.go("#/chat/chat1"),
      findSame: () => Router.go("#/agent/find"),
    };

    function drawTab() {
      const box = document.getElementById("detail-tab-body");
      if (!box) return;
      if (detailTab === "shots") {
        box.innerHTML = `<div class="d-block">${p.imgs.map((m) =>
          `<div style="border-radius:var(--r-card);overflow:hidden;margin-bottom:10px">${img(m)}</div>`).join("")}
          <div class="tip-card">${Icons.get("camera", 14)} 图片为宝妈实拍与品牌实物图，未做过度美化。</div></div>`;
      } else if (detailTab === "reviews") {
        const fs = ["全部", "追评", "过敏反馈", "尺码反馈"];
        box.innerHTML = `<div class="d-block">
          <div class="filter-bar" style="margin-bottom:4px">${fs.map((f, i) =>
            `<button class="fbtn ${i === 0 ? "on" : ""}" data-rf="${f}">${f}</button>`).join("")}</div>
          <div id="rev-list">${revList("全部")}</div></div>`;
        box.querySelectorAll("[data-rf]").forEach((b) => b.onclick = () => {
          box.querySelectorAll("[data-rf]").forEach((x) => x.classList.remove("on"));
          b.classList.add("on");
          document.getElementById("rev-list").innerHTML = revList(b.dataset.rf);
        });
      } else if (detailTab === "qa") {
        box.innerHTML = `<div class="d-block">${DB.QA.map((q) => `
          <div class="qa-item"><div class="qa-q"><i>问</i>${esc(q.q)}</div>
            <div class="qa-a"><i>答</i>${esc(q.a)}</div>
            <div style="font-size:10.5px;color:var(--text-3);margin-top:6px">${q.likes} 人觉得有用</div></div>`).join("")}
          <div class="tip-card">${Icons.get("question", 14)} 还有疑问？点击左下角客服，蜜芽育儿师在线答疑。</div></div>`;
      } else {
        box.innerHTML = `<div class="d-block"><div class="tip-card">${Icons.get("tip", 14)} ${esc(p.tips || "母婴好物使用小贴士持续更新。")}</div></div>`;
      }
    }
    function revList(f) {
      const list = f === "全部" ? revs : revs.filter((r) => (r.labels || []).includes(f));
      if (!list.length) return `<div class="empty">${Icons.get("note", 38, "var(--text-3)")}暂无该类型评价</div>`;
      return list.map((r) => `<div class="review-item">
        <div class="review-head">${avatar(r.avatar, 30)}
          <div><div class="rname">${esc(r.user)}</div>
            <div style="font-size:10px;color:var(--text-3)">${esc(r.date)} · ${esc(r.ageLabel || "")}</div></div>
          <div class="rstars">${stars(r.stars)}</div></div>
        <div class="review-content">${esc(r.content)}</div>
        ${(r.imgs || []).length ? `<div class="review-imgs">${r.imgs.map((m) => img(m)).join("")}</div>` : ""}
        ${(r.labels || []).length ? `<div class="review-labels">${r.labels.map((l) =>
          `<span class="tag ${l === "过敏反馈" ? "tag-cream" : ""}">${esc(l)}</span>`).join("")}</div>` : ""}
      </div>`).join("");
    }

    later(() => {
      di = (di + 1) % p.imgs.length;
      document.querySelectorAll("#d-swiper .ds-item").forEach((n, i) => n.classList.toggle("on", i === di));
      document.querySelectorAll("#d-dots i").forEach((n, i) => n.classList.toggle("on", i === di));
    }, 3200);
  }

  /* 挂载到 window.App，供后续分段（app2/app3/app4）与后台复用 */
  window.App = {
    page, tabbar, productCard, productRow, price, stars, avatar,
    quickLink, quickAdd, openSkuSheet,
    renderHome, renderSearch, renderCategory, renderDetail, renderAiGuide,
    renderAgent, renderScan, renderNotice,
    setActions: (a) => { currentActions = a; },
    getActions: () => currentActions,
    timers: { later, once, clearTimers },
    get store() { return store; },
  };
})();
