/* ============================================================
   蜜芽宝盒 · 运营后台 admin.js（第 1 段：壳 / 登录 / 工作台 /
   用户 / 商品 / 订单）
   后台与买家端共享同一个 localStorage store（key: mybaby_store_v1）
   ============================================================ */
(function () {
  "use strict";
  const { esc, money, img, ageRangeText, Ops } = Core;
  const store = Core.store;
  const I = (n, s, c) => Icons.get(n, s, c);
  const LOGIN_KEY = "mybaby_admin_session";

  /* ---------------- 通用件 ---------------- */
  const STATUS_CLASS = {
    待付款: "b-orange", 待发货: "b-blue", 待收货: "b-pink", 待评价: "b-cream", 已完成: "b-green", 已关闭: "b-gray",
    审核中: "b-orange", 已退款: "b-green", 已驳回: "b-red",
    待审核: "b-orange", 通过: "b-green", 已下架: "b-gray",
    进行中: "b-blue", 待分配: "b-orange",
    已入账: "b-green", 退款支出: "b-red",
    启用: "b-green", 停用: "b-gray",
  };
  const badge = (t) => `<span class="badge ${STATUS_CLASS[t] || "b-gray"}">${esc(t)}</span>`;

  const Admin = {
    act: {},
    toast(msg) {
      const el = document.createElement("div");
      el.className = "a-toast";
      el.innerHTML = `${I("checkCircle", 16, "#fff")}<span>${esc(msg)}</span>`;
      document.body.appendChild(el);
      setTimeout(() => el.classList.add("show"), 10);
      setTimeout(() => { el.classList.remove("show"); setTimeout(() => el.remove(), 250); }, 1900);
    },
    dialog({ title, body, okText = "保存", cancelText = "取消", width, onOk }) {
      const mask = document.createElement("div");
      mask.className = "a-mask";
      mask.innerHTML = `<div class="a-dialog ${width === "narrow" ? "narrow" : ""}">
        <div class="ad-head"><b>${esc(title)}</b><button class="ad-close">${I("close", 18)}</button></div>
        <div class="ad-body">${body}</div>
        <div class="ad-foot">
          ${cancelText ? `<button class="btn2 btn2-line" data-x="cancel">${esc(cancelText)}</button>` : ""}
          <button class="btn2 btn2-cta" data-x="ok">${esc(okText)}</button>
        </div></div>`;
      document.body.appendChild(mask);
      requestAnimationFrame(() => mask.classList.add("show"));
      const close = () => { mask.classList.remove("show"); setTimeout(() => mask.remove(), 200); };
      mask.querySelector(".ad-close").onclick = close;
      mask.addEventListener("click", (e) => {
        if (e.target === mask) { close(); return; }
        const b = e.target.closest("[data-x]");
        if (!b) return;
        if (b.dataset.x === "cancel") close();
        if (b.dataset.x === "ok") {
          const keep = onOk ? onOk(mask, close) === false : false;
          if (!keep) close();
        }
      });
      return { close, el: mask };
    },
    table(head, rows, emptyText) {
      /* 表头支持两种写法：字符串（普通列）/ { text, k, dir }（可排序列，k 为排序字段） */
      const th = (h) => {
        if (typeof h === "string") return `<th>${h}</th>`;
        const active = h.dir ? " on" : "";
        const arrow = h.dir === "asc" ? "↑" : h.dir === "desc" ? "↓" : "↕";
        return `<th>${h.text}<button class="th-sort${active}" data-a="sort" data-k="${h.k}">${arrow}</button></th>`;
      };
      return `<div style="overflow-x:auto"><table class="table">
        <thead><tr>${head.map(th).join("")}</tr></thead>
        <tbody>${rows.length
          ? rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")
          : `<tr><td colspan="${head.length}" style="text-align:center;color:var(--text-2);padding:34px">${esc(emptyText || "暂无数据")}</td></tr>`}
        </tbody></table></div>`;
    },
    pageHead(title, sub, actions) {      return `<div class="page-head"><h2>${esc(title)}</h2>
        <span class="ph-sub">${esc(sub || "")}</span>
        ${actions ? `<div class="ph-actions">${actions}</div>` : ""}</div>`;
    },
    tabs(list, cur, actName) {
      return `<div class="filter-row" style="gap:6px">
        ${list.map(([k, n, cnt]) => `<button class="btn2 ${k === cur ? "btn2-cta" : "btn2-line"}" data-a="${actName}" data-t="${esc(k)}">
          ${esc(n)}${cnt != null ? ` <span style="opacity:.75">${cnt}</span>` : ""}</button>`).join("")}</div>`;
    },
    pager(total, page) {
      return `<div class="pager"><span>共 ${total} 条</span>
        <button>${I("back", 13)}</button>
        ${[1, 2, 3].map((n) => `<button class="${n === (page || 1) ? "on" : ""}">${n}</button>`).join("")}
        <button>${I("right", 13)}</button></div>`;
    },
    go(hash) { if (location.hash === hash) route(); else location.hash = hash; },
    /* CSV 导出：加 UTF-8 BOM，Excel 双击打开不乱码 */
    downloadCsv(filename, rows) {
      const cell = (v) => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
      const text = rows.map((r) => r.map(cell).join(",")).join("\r\n");
      const blob = new Blob(["\uFEFF" + text], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = filename;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    },
  };
  window.Admin = Admin;

  /* ---------------- 图表 ---------------- */
  function barChart(data) {
    const w = 560, h = 180, pad = 18, max = Math.max.apply(null, data.map((d) => d.v)) * 1.2;
    const bw = (w - pad * 2) / data.length;
    return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:100%">
      <defs><linearGradient id="bg1" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#F19AAF"/><stop offset="1" stop-color="#FCDFE6"/></linearGradient></defs>
      ${data.map((d, i) => {
        const bh = Math.max(3, (d.v / max) * (h - 46));
        const x = pad + i * bw + bw * 0.22, y = h - 30 - bh;
        return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(bw * 0.56).toFixed(1)}" height="${bh.toFixed(1)}" rx="5" fill="url(#bg1)"/>
          <text x="${(x + bw * 0.28).toFixed(1)}" y="${h - 13}" font-size="10" fill="#999" text-anchor="middle">${d.k}</text>
          <text x="${(x + bw * 0.28).toFixed(1)}" y="${(y - 5).toFixed(1)}" font-size="9.5" fill="#C46880" text-anchor="middle">${d.t || ""}</text>`;
      }).join("")}
    </svg>`;
  }
  function lineChart(data) {
    const w = 560, h = 180, pad = 26, max = Math.max.apply(null, data.map((d) => d.v)) * 1.2;
    const stepX = (w - pad * 2) / (data.length - 1);
    const pts = data.map((d, i) => [pad + i * stepX, h - 34 - (d.v / max) * (h - 66)]);
    const line = pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
    return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:100%">
      <defs><linearGradient id="lg1" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#F8B1C1" stop-opacity=".45"/><stop offset="1" stop-color="#FFF7F9" stop-opacity="0"/></linearGradient></defs>
      <polygon points="${line} ${w - pad},${h - 34} ${pad},${h - 34}" fill="url(#lg1)"/>
      <polyline points="${line}" fill="none" stroke="#E87A90" stroke-width="2.6" stroke-linecap="round"/>
      ${pts.map((p, i) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4" fill="#fff" stroke="#E87A90" stroke-width="2.4"/>
        <text x="${p[0].toFixed(1)}" y="${h - 12}" font-size="17" fill="#999" text-anchor="middle">${data[i].k}</text>`).join("")}
    </svg>`;
  }
  function donut(items) {
    let acc = 0;
    const total = items.reduce((s, x) => s + x.v, 0);
    const seg = items.map((x) => {
      const from = (acc / total) * 360; acc += x.v;
      const to = (acc / total) * 360;
      return `${x.c} ${from.toFixed(1)}deg ${to.toFixed(1)}deg`;
    }).join(",");
    return `<div style="display:flex;align-items:center;gap:16px;height:100%">
      <div style="width:120px;height:120px;border-radius:999px;background:conic-gradient(${seg});position:relative;flex-shrink:0">
        <div style="position:absolute;inset:22px;border-radius:999px;background:var(--card);display:flex;flex-direction:column;
          align-items:center;justify-content:center"><b style="font-size:16px">${total}</b>
          <span style="font-size:10px;color:var(--text-2)">订单</span></div>
      </div>
      <div style="flex:1">${items.map((x) => `<div style="display:flex;align-items:center;gap:6px;font-size:11.5px;padding:3px 0">
        <i style="width:9px;height:9px;border-radius:3px;background:${x.c};display:inline-block"></i>
        ${x.k}<span style="margin-left:auto;color:var(--text-2)">${x.v}</span></div>`).join("")}</div>
    </div>`;
  }

  /* ---------------- 导航 ---------------- */
  const NAV = [
    { group: "概览", items: [{ key: "dashboard", name: "工作台", icon: "home" }] },
    { group: "交易", items: [
      { key: "orders", name: "订单管理", icon: "goods", badge: () => store.orders.filter((o) => o.status === "待发货").length },
      { key: "finance", name: "财务中心", icon: "wallet" },
    ] },
    { group: "商品", items: [
      { key: "products", name: "商品管理", icon: "shield", badge: () => store.extraProducts.length },
      { key: "categories", name: "分类管理", icon: "grid" },
    ] },
    { group: "运营", items: [
      { key: "content", name: "内容管理", icon: "note", badge: () => store.admin.pendingNotes.length + store.admin.pendingComments.length },
      { key: "marketing", name: "活动营销", icon: "flash" },
      { key: "service", name: "消息客服", icon: "chat", badge: () => store.admin.chats.filter((c) => c.status === "待分配").length },
      { key: "users", name: "用户管理", icon: "user" },
    ] },
    { group: "系统", items: [{ key: "settings", name: "权限与参数", icon: "lock" }] },
  ];
  const MENU_NAME = { syscfg: "设置" };
  NAV.forEach((g) => g.items.forEach((it) => { MENU_NAME[it.key] = it.name; }));

  /* ---------------- 登录 ---------------- */
  function renderLogin() {
    const cap = String(Math.random()).slice(2, 6).toUpperCase();
    document.body.innerHTML = `<div class="admin-login"><div class="login-box">
      <h1>蜜芽宝盒 · 运营后台</h1>
      <div class="lb-sub">MIYA BOX ADMIN · 演示环境</div>
      <div class="lb-field"><label>账号</label>
        <div class="lf-input">${I("user", 16, "#B9AFB3")}<input id="al-user" value="admin"></div></div>
      <div class="lb-field"><label>密码</label>
        <div class="lf-input">${I("lock", 16, "#B9AFB3")}<input id="al-pass" type="password" value="123456"></div></div>
      <div class="lb-field"><label>验证码</label>
        <div class="lb-captcha">
          <div class="lf-input" style="flex:1">${I("shield", 16, "#B9AFB3")}<input id="al-cap" placeholder="输入右侧字符"></div>
          <div class="cap-canvas" id="al-canvas">${cap}</div></div></div>
      <button class="btn2 btn2-cta" id="al-btn" style="width:100%;height:40px;justify-content:center;margin-top:8px">登 录</button>
      <div class="lb-tip">演示账号 admin / 123456 · 验证码不区分大小写</div>
    </div></div>`;
    let code = cap;
    document.getElementById("al-canvas").onclick = () => {
      code = String(Math.random()).slice(2, 6).toUpperCase();
      document.getElementById("al-canvas").textContent = code;
    };
    document.getElementById("al-btn").onclick = () => {
      const u = document.getElementById("al-user").value.trim();
      const p = document.getElementById("al-pass").value.trim();
      const c = document.getElementById("al-cap").value.trim().toUpperCase();
      if (u !== "admin" || p !== "123456") { Admin.toast("账号或密码错误（admin / 123456）"); return; }
      if (c !== code) { Admin.toast("验证码不正确"); return; }
      sessionStorage.setItem(LOGIN_KEY, "1");
      boot();
    };
  }

  /* ---------------- 外壳 ---------------- */
  function renderShell() {
    document.body.innerHTML = `<div class="admin-layout">
      <aside class="side">
        <div class="side-logo">
          <span class="sl-badge">${I("goods", 20, "#fff")}</span>
          <div><b>蜜芽宝盒</b><small>运营后台 ${esc(DB.META.version)}</small></div>
        </div>
        <div class="side-nav">
          ${NAV.map((g) => `<div class="nav-group-label">${g.group}</div>
            ${g.items.map((it) => `<div class="nav-item" data-key="${it.key}" data-a="nav">
              ${I(it.icon, 17)}<span>${it.name}</span>
              <span class="nav-badge" data-badge="${it.key}" style="display:none"></span></div>`).join("")}`).join("")}
        </div>
        <div class="side-bottom">
          <div class="nav-item" data-key="syscfg" data-a="nav" title="设置">
            ${I("setting", 17)}<span>设置</span>
          </div>
          <div class="side-user">
            <span class="tb-avatar" style="width:28px;height:28px;border-radius:999px;background:linear-gradient(135deg,var(--brand),var(--accent));
              display:flex;align-items:center;justify-content:center;color:#fff">${I("user", 15, "#fff")}</span>
            <div><div style="font-size:12px;color:var(--text-1)">超级管理员</div>
              <div style="font-size:10px">全部权限</div></div>
            <a href="app.html" style="margin-left:auto;font-size:11px;color:var(--accent)">买家端 →</a>
          </div>
        </div>
      </aside>
      <div class="main">
        <div class="topbar">
          <div class="crumb">运营后台 / <b id="crumb">工作台</b></div>
          <div class="topbar-right">
            <span style="font-size:11.5px;color:var(--text-2)" id="top-time"></span>
            <a class="btn2 btn2-soft" href="index.html">返回封面</a>
            <button class="btn2 btn2-line" data-a="logout">退出</button>
            <span class="tb-avatar">${I("user", 16, "#fff")}</span>
            <div class="tb-user">admin<small>超级管理员</small></div>
          </div>
        </div>
        <div class="content" id="admin-content"></div>
      </div>
    </div>`;
    bindShell();
    route();
  }

  function bindShell() {
    document.querySelector(".side").addEventListener("click", (e) => {
      const n = e.target.closest(".nav-item");
      if (n) Admin.go("#/" + n.dataset.key);
    });
    document.querySelector(".topbar").addEventListener("click", (e) => {
      if (e.target.closest('[data-a="logout"]')) {
        sessionStorage.removeItem(LOGIN_KEY);
        document.body.innerHTML = "";
        renderLogin();
      }
    });
    const content = document.getElementById("admin-content");
    content.addEventListener("click", (e) => {
      const t = e.target.closest("[data-a]");
      if (!t) return;
      const fn = Admin.act[t.dataset.a];
      if (fn) fn(t, e);
    });
    /* 滑块走 input 事件；知识库 chip 走 change 事件同步选中样式 */
    content.addEventListener("input", (e) => {
      const t = e.target.closest("[data-a='cfgRange']");
      if (t && Admin.act.cfgRange) Admin.act.cfgRange(t, e);
    });
    content.addEventListener("change", (e) => {
      const chip = e.target.closest && e.target.closest(".kb-chip");
      if (chip) chip.classList.toggle("on", e.target.checked);
    });
  }

  function paintBadges() {
    document.querySelectorAll("[data-badge]").forEach((el) => {
      const key = el.dataset.badge;
      const def = NAV.reduce((a, g) => a.concat(g.items), []).find((x) => x.key === key);
      const n = def && def.badge ? def.badge() : 0;
      el.textContent = n || "";
      el.style.display = n ? "flex" : "none";
    });
  }

  /* ---------------- 路由 ---------------- */
  const VIEWS = {};
  function route() {
    const raw = (location.hash || "#/dashboard").slice(2);
    const [path, qs] = raw.split("?");
    const seg = path.split("/").filter(Boolean);
    const key = seg[0] || "dashboard";
    const query = {};
    (qs || "").split("&").filter(Boolean).forEach((kv) => {
      const [k, v] = kv.split("="); query[k] = decodeURIComponent(v || "");
    });
    const view = VIEWS[key] || VIEWS.dashboard;
    document.querySelectorAll(".nav-item").forEach((n) => n.classList.toggle("on", n.dataset.key === key));
    const crumb = document.getElementById("crumb");
    if (crumb) crumb.textContent = MENU_NAME[key] || "工作台";
    Admin.act = {};
    const out = view(seg, query) || {};
    const host = document.getElementById("admin-content");
    if (!host) return;   /* 壳体尚未渲染（如停留在登录页）时忽略路由，避免空引用报错 */
    host.innerHTML = typeof out === "string" ? out : out.html;
    if (out.mount) out.mount();
    paintBadges();
    try { window.scrollTo(0, 0); } catch (e) { /* jsdom 环境忽略 */ }
  }
  Admin.route = route;
  Admin.refresh = () => route();
  Admin.VIEWS = VIEWS;

  /* ================= 工作台 ================= */
  VIEWS.dashboard = () => {
    const k = store.admin.kpi;
    const kpi = (label, value, unit, trend, icon, down) => `<div class="kpi">
      <span class="k-ico">${I(icon, 18)}</span>
      <div class="k-label">${label}</div>
      <div class="k-value">${value}<small>${unit || ""}</small></div>
      <div class="k-trend ${down ? "down" : ""}">${trend}</div></div>`;

    const gmv = [
      { k: "11-10", v: 6200, t: "6.2k" }, { k: "11-11", v: 8900, t: "8.9k" },
      { k: "11-12", v: 7100, t: "7.1k" }, { k: "11-13", v: 9400, t: "9.4k" },
      { k: "11-14", v: 7600, t: "7.6k" }, { k: "11-15", v: 10300, t: "10.3k" },
      { k: "11-16", v: k.gmvToday, t: money(k.gmvToday) },
    ];
    const users = [{ k: "11-10", v: 12 }, { k: "11-11", v: 18 }, { k: "11-12", v: 15 },
      { k: "11-13", v: 22 }, { k: "11-14", v: 19 }, { k: "11-15", v: 26 }, { k: "11-16", v: k.usersToday }];
    const mix = [
      { k: "奶粉辅食", v: 38, c: "#F8B1C1" }, { k: "纸尿裤湿巾", v: 31, c: "#87C8E8" },
      { k: "洗护护肤", v: 16, c: "#FFD39B" }, { k: "玩具服饰", v: 15, c: "#E87A90" },
    ];
    const todos = [
      { n: store.extraProducts.length, name: "商品待审核", icon: "shield", go: "#/products?tab=audit" },
      { n: store.admin.pendingNotes.length + store.admin.pendingComments.length, name: "内容待审核", icon: "note", go: "#/content" },
      { n: store.aftersales.filter((a) => a.status === "审核中").length, name: "售后待处理", icon: "refund", go: "#/orders?tab=售后单" },
      { n: store.orders.filter((o) => o.status === "待发货").length, name: "订单待发货", icon: "truck", go: "#/orders?tab=待发货" },
      { n: store.chats.reduce((s, c) => s + (c.unread || 0), 0), name: "客服未读消息", icon: "chat", go: "#/service" },
      { n: store.products.filter((p) => p.skus.some((s) => s.stock <= 10)).length, name: "SKU 库存预警", icon: "alert", go: "#/products?tab=stock" },
    ];
    const hot = store.products.concat(store.extraProducts).filter((p) => !p.off)
      .sort((a, b) => b.sales - a.sales).slice(0, 5);
    const salesRows = hot.map((p, i) => [
      `<b style="color:${i < 3 ? "#E87A90" : "var(--text-2)"}">${i + 1}</b>`,
      `<div class="td-goods">${img(p.imgs[0])}<div><div class="tg-name">${esc(p.name)}</div>
        <div class="tg-sub">${esc(p.brand)} · ${esc(p.cat2 || "")}</div></div></div>`,
      `¥${money(p.price)}`, `${p.sales}`, `¥${money(p.price * p.sales)}`,
      `${p.skus.reduce((s, x) => s + x.stock, 0)}`,
    ]);

    const html = `
      ${Admin.pageHead("工作台", `数据截至 ${Core.now().slice(11)}`, `
        <button class="btn2 btn2-line" data-a="go" data-h="#/products?tab=audit">${I("shield", 15)} 商品审核</button>
        <button class="btn2 btn2-cta" data-a="go" data-h="#/products">${I("plus", 15)} 新增商品</button>`)}
      <div class="kpi-grid">
        ${kpi("今日订单", k.ordersToday, "笔", "↑ 12.4% 环比昨日", "goods")}
        ${kpi("今日 GMV", money(k.gmvToday), "元", "↑ 8.6% 环比昨日", "wallet")}
        ${kpi("新增用户", k.usersToday, "人", "↑ 3.2% 环比昨日", "user")}
        ${kpi("内容发布", k.notesToday, "篇", "↓ 1 篇 环比昨日", "note", true)}
        ${kpi("试用申领", k.trialsToday, "份", "↑ 5 份 环比昨日", "trial")}
        ${kpi("退款率", k.refundRate, "%", "低于行业均值 4.1%", "refund")}
      </div>
      <div class="chart-grid">
        <div class="a-card"><h3>${I("tip", 15)}近 7 日 GMV 趋势<span class="h3-act">导出</span></h3>
          <div class="chart-box">${barChart(gmv)}</div></div>
        <div class="a-card"><h3>订单品类构成</h3><div class="chart-box">${donut(mix)}</div></div>
        <div class="a-card"><h3>新增用户</h3><div class="chart-box">${lineChart(users)}</div></div>
      </div>
      <div class="a-card"><h3>待办事项<span class="h3-act">全部处理 →</span></h3>
        <div class="todo-grid">
          ${todos.map((t) => `<div class="todo" data-a="go" data-h="${t.go}">
            <span class="t-ico">${I(t.icon, 19)}</span>
            <div><div class="t-num">${t.n}</div><div class="t-name">${t.name}</div></div>
            ${I("right", 15)}</div>`).join("")}
        </div>
      </div>
      <div class="a-card" style="margin-top:14px"><h3>热销商品 TOP5<span class="h3-act" data-a="go" data-h="#/products">商品管理 →</span></h3>
        ${Admin.table(["#", "商品", "售价", "销量", "销售额", "库存"], salesRows)}
      </div>
      <div class="a-card" style="margin-top:14px"><h3>快捷操作</h3>
        <div class="quick-ops">
          ${[["plus", "新增商品", "#/products"], ["shield", "商品审核", "#/products?tab=audit"],
             ["flash", "创建活动", "#/marketing"], ["chat", "客服会话", "#/service"],
             ["note", "内容审核", "#/content"], ["setting", "权限设置", "#/settings"]]
            .map(([ic, n, h]) => `<div class="quick-op" data-a="go" data-h="${h}">${I(ic, 20)}${n}</div>`).join("")}
        </div>
      </div>`;

    Admin.act = { go: (t) => Admin.go(t.dataset.h) };
    return { html, mount: () => { } };
  };

  /* ================= 用户管理 ================= */
  VIEWS.users = (seg, query) => {
    const kw = (query.kw || "").toLowerCase();
    const sort = query.sort === "babies" || query.sort === "orders" ? query.sort : "";
    const dir = query.dir === "asc" ? "asc" : "desc";
    let list = store.admin.users.slice();
    if (kw) list = list.filter((u) => u.nickname.toLowerCase().includes(kw) || u.phone.includes(kw));
    if (sort) list.sort((a, b) => (a[sort] - b[sort]) * (dir === "asc" ? 1 : -1));
    const rows = list.map((u) => [
      `<div class="td-goods">${u.avatar === "css"
        ? `<span style="width:36px;height:36px;border-radius:999px;background:var(--line);display:flex;align-items:center;justify-content:center">${I("user", 17)}</span>`
        : `<img src="${u.avatar}">`}
        <div><div class="tg-name">${esc(u.nickname)}</div><div class="tg-sub">${esc(u.phone)}</div></div></div>`,
      `${u.babies} 个`,
      `${u.orders} 单`,
      esc(u.reg),
      u.tag === "—" ? '<span style="color:var(--text-3)">—</span>' : badge(u.tag),
      u.blocked ? badge("已封禁") : badge("正常"),
      `<div class="ops">
        <button class="btn2 btn2-sm btn2-line" data-a="detail" data-id="${u.id}">详情</button>
        <button class="btn2 btn2-sm ${u.blocked ? "btn2-soft" : "btn2-danger"}" data-a="block" data-id="${u.id}">${u.blocked ? "解封" : "封禁"}</button>
        <button class="btn2 btn2-sm btn2-line" data-a="tag" data-id="${u.id}">打标</button>
      </div>`,
    ]);

    const html = `
      ${Admin.pageHead("用户管理", `共 ${store.admin.users.length} 位注册用户`, ``)}
      <div class="a-card">
        <div class="filter-row">
          <div class="f-input">${I("search", 14)}<input id="u-kw" placeholder="昵称 / 手机号" value="${esc(query.kw || "")}"></div>
          <button class="btn2 btn2-cta" data-a="search">查询</button>
          <button class="btn2 btn2-line" data-a="export">导出 CSV</button>
          <span style="margin-left:auto;font-size:11.5px;color:var(--text-2)">点击「宝宝档案 / 累计订单」表头可排序</span>
        </div>
        ${Admin.table([
          "用户",
          { text: "宝宝档案", k: "babies", dir: sort === "babies" ? dir : "" },
          { text: "累计订单", k: "orders", dir: sort === "orders" ? dir : "" },
          "注册时间", "用户标签", "状态", "操作",
        ], rows)}
        ${Admin.pager(list.length)}
      </div>`;

    Admin.act = {
      search: () => {
        const v = document.getElementById("u-kw").value.trim();
        Admin.go("#/users?kw=" + encodeURIComponent(v) + (sort ? `&sort=${sort}&dir=${dir}` : ""));
      },
      sort: (t) => {
        const k = t.dataset.k;
        /* 同一列反复点：降序 → 升序 → 取消排序 */
        const nextDir = (sort === k && dir === "desc") ? "asc" : "desc";
        const nextSort = (sort === k && dir === "asc") ? "" : k;
        Admin.go(`#/users?kw=${encodeURIComponent(query.kw || "")}${nextSort ? `&sort=${nextSort}&dir=${nextDir}` : ""}`);
      },
      export: () => {
        /* 真实导出：Blob + a[download]，不依赖服务端 */
        const rows = [["昵称", "手机号", "宝宝数", "累计订单", "注册时间", "标签", "状态"]]
          .concat(list.map((u) => [u.nickname, u.phone, u.babies, u.orders, u.reg, u.tag, u.blocked ? "已封禁" : "正常"]));
        Admin.downloadCsv("用户列表.csv", rows);
        Admin.toast(`已导出 ${list.length} 位用户`);
      },
      detail: (t) => {
        const u = store.admin.users.find((x) => x.id === t.dataset.id);
        const orders = store.orders.filter((o) => o.status !== "已关闭").slice(0, 3);
        Admin.dialog({
          title: "用户详情", okText: "关闭", cancelText: "", width: "narrow",
          body: `<div style="display:flex;gap:12px;align-items:center;margin-bottom:14px">
              ${u.avatar === "css" ? "" : `<img src="${u.avatar}" style="width:52px;height:52px;border-radius:999px;object-fit:cover">`}
              <div><b style="font-size:15px">${esc(u.nickname)}</b>
                <div style="font-size:11.5px;color:var(--text-2)">${esc(u.phone)} · 注册于 ${esc(u.reg)}</div></div>
            </div>
            <ul class="kv-list">
              <li><b>宝宝档案</b><span class="kv-val">${u.babies} 个（月龄自动匹配已开启）</span></li>
              <li><b>累计订单</b><span class="kv-val">${u.orders} 单</span></li>
              <li><b>用户标签</b><span class="kv-val">${esc(u.tag)}</span></li>
              <li><b>账号状态</b><span class="kv-val">${u.blocked ? "已封禁" : "正常"}</span></li>
              <li><b>最近订单</b><span class="kv-val">${orders.map((o) => o.id.slice(-4) + " " + o.status).join(" / ") || "—"}</span></li>
            </ul>`,
        });
      },
      block: (t) => {
        const u = store.admin.users.find((x) => x.id === t.dataset.id);
        if (!u.blocked) {
          Admin.dialog({
            title: "封禁账号", okText: "确认封禁", width: "narrow",
            body: `封禁后该用户将无法下单与发布内容，历史订单不受影响。<br>
              <span style="color:var(--text-2);font-size:12px">用户：${esc(u.nickname)}（${esc(u.phone)}）</span>`,
            onOk() { Ops.toggleUserBlocked(u.id); Admin.toast("已封禁该账号"); route(); },
          });
        } else {
          Ops.toggleUserBlocked(u.id); Admin.toast("已解除封禁"); route();
        }
      },
      tag: (t) => {
        const u = store.admin.users.find((x) => x.id === t.dataset.id);
        const d = Admin.dialog({
          title: "设置用户标签", okText: "关闭", cancelText: "", width: "narrow",
          body: `<div class="filter-row" style="margin:0">
            ${["高价值用户", "敏感用户", "复购潜力", "—"].map((x) => `<button class="btn2 btn2-line" data-tag="${x}">${x}</button>`).join("")}</div>
            <div style="font-size:11.5px;color:var(--text-2);margin-top:10px">标签用于分层运营与客服优先级排序。</div>`,
        });
        d.el.addEventListener("click", (e) => {
          const b = e.target.closest("[data-tag]");
          if (!b) return;
          Ops.tagUser(u.id, b.dataset.tag);
          Admin.toast(`已标记为「${b.dataset.tag}」`);
          d.close();
          route();
        });
      },
    };
    return { html };
  };

  /* ================= 商品管理 ================= */
  let prodTab = "list";
  VIEWS.products = (seg, query) => {
    prodTab = query.tab || prodTab;
    const all = store.products.concat(store.extraProducts);
    const lowStock = all.filter((p) => p.skus.some((s) => s.stock <= 10));

    const listRows = all.map((p) => [
      `<div class="td-goods">${img(p.imgs[0])}<div>
        <div class="tg-name">${esc(p.name)}</div>
        <div class="tg-sub">${esc(p.brand)} · ${esc(p.cat2 || "")} · ${esc(p.ageLabel || ageRangeText(p.age))}</div></div></div>`,
      `<b>¥${money(p.price)}</b><div style="font-size:10.5px;color:var(--text-3)">原价 ¥${money(p.origin)}</div>`,
      `${p.skus.reduce((s, x) => s + x.stock, 0)}`,
      `${p.sales}`,
      p.off ? badge("已下架") : badge("通过"),
      `<div class="ops">
        <button class="btn2 btn2-sm btn2-line" data-a="sku" data-id="${p.id}">SKU</button>
        <button class="btn2 btn2-sm btn2-line" data-a="edit" data-id="${p.id}">编辑</button>
        <button class="btn2 btn2-sm ${p.off ? "btn2-soft" : "btn2-danger"}" data-a="off" data-id="${p.id}">${p.off ? "上架" : "下架"}</button>
      </div>`,
    ]);

    const auditRows = store.extraProducts.map((p) => [
      `<div class="td-goods">${img(p.imgs[0])}<div><div class="tg-name">${esc(p.name)}</div>
        <div class="tg-sub">${esc(p.cat)} · ${esc(p.age)}</div></div></div>`,
      esc(p.brand), `¥${money(p.price)}`, esc(p.submitBy), esc(p.submitAt),
      p.allergenNote ? `<span class="badge b-orange">含过敏原</span>` : `<span class="badge b-gray">无</span>`,
      badge("待审核"),
      `<div class="ops">
        <button class="btn2 btn2-sm btn2-cta" data-a="pass" data-id="${p.id}">通过</button>
        <button class="btn2 btn2-sm btn2-danger" data-a="reject" data-id="${p.id}">驳回</button>
        <button class="btn2 btn2-sm btn2-line" data-a="preview" data-id="${p.id}">预览</button>
      </div>`,
    ]);

    const stockRows = lowStock.map((p) => [
      `<div class="td-goods">${img(p.imgs[0])}<div><div class="tg-name">${esc(p.name)}</div>
        <div class="tg-sub">${esc(p.brand)}</div></div></div>`,
      p.skus.map((s) => `${esc(s.name)}<span class="${s.stock <= 10 ? "stock-low" : ""}"> ${s.stock}</span>`).join("<br>"),
      `<b class="${p.skus.some((s) => s.stock === 0) ? "stock-low" : ""}">${p.skus.reduce((a, b) => a + b.stock, 0)}</b>`,
      p.skus.some((s) => s.stock === 0) ? badge("缺货") : badge("低库存"),
      `<div class="ops"><button class="btn2 btn2-sm btn2-cta" data-a="restock" data-id="${p.id}">补货</button>
        <button class="btn2 btn2-sm btn2-line" data-a="sku" data-id="${p.id}">查看 SKU</button></div>`,
    ]);

    const html = `
      ${Admin.pageHead("商品管理", `在售 ${all.filter((p) => !p.off).length} 个 · 待审 ${store.extraProducts.length} 个`, `
        <button class="btn2 btn2-line" data-a="go" data-h="#/products?tab=stock">${I("alert", 15)} 库存预警 ${lowStock.length}</button>
        <button class="btn2 btn2-cta" data-a="create">${I("plus", 15)} 新增商品</button>`)}
      ${Admin.tabs([["list", "商品列表", all.length], ["audit", "待审核", store.extraProducts.length], ["stock", "库存预警", lowStock.length]], prodTab, "ptab")}
      <div class="a-card">
        ${prodTab === "list" ? Admin.table(["商品", "价格", "总库存", "销量", "状态", "操作"], listRows, "暂无商品")
          : prodTab === "audit" ? Admin.table(["商品", "品牌", "价格", "提交人", "提交时间", "过敏提示", "状态", "操作"], auditRows, "没有待审核商品")
            : Admin.table(["商品", "SKU 库存", "总库存", "预警", "操作"], stockRows, "库存健康，无预警")}
        ${Admin.pager(prodTab === "audit" ? store.extraProducts.length : all.length)}
      </div>`;

    Admin.act = {
      ptab: (t) => Admin.go("#/products?tab=" + t.dataset.t),
      go: (t) => Admin.go(t.dataset.h),
      off: (t) => {
        const p = Core.getProduct(t.dataset.id);
        if (p.off) { Ops.toggleProductOff(p.id, false); Admin.toast("已重新上架"); route(); return; }
        Admin.dialog({
          title: "下架商品", okText: "确认下架", width: "narrow",
          body: `<b>${esc(p.name)}</b><br><span style="font-size:12px;color:var(--text-2)">
            下架后买家端不可购买，已关注用户会收到缺货通知。</span>`,
          onOk() { Ops.toggleProductOff(p.id, true); Admin.toast("已下架并通知关注用户"); route(); },
        });
      },
      sku: (t) => {
        const p = Core.getProduct(t.dataset.id);
        Admin.dialog({
          title: `SKU 矩阵 · ${p.name}`,
          okText: "保存库存", cancelText: "关闭",
          body: `<table class="table sku-table"><thead><tr>
              <th>规格</th><th>售价</th><th>库存</th><th>适配月龄</th><th>状态</th></tr></thead><tbody>
              ${p.skus.map((s) => `<tr><td>${esc(s.name)}</td>
                <td><input value="${money(s.price)}" data-sku-price="${esc(s.name)}"></td>
                <td><input value="${s.stock}" data-sku-stock="${esc(s.name)}"></td>
                <td><span class="age-pill">${ageRangeText(s.age)}</span></td>
                <td>${s.stock <= 10 ? badge("库存预警") : badge("通过")}</td></tr>`).join("")}
            </tbody></table>
            <div style="font-size:11.5px;color:var(--text-2);margin-top:10px">
              提示：SKU 库存低于 10 件自动进入库存预警；月龄区间用于下单时的适龄提示。</div>`,
          onOk(mask) {
            p.skus.forEach((s) => {
              const st = mask.querySelector(`[data-sku-stock="${s.name}"]`);
              const pr = mask.querySelector(`[data-sku-price="${s.name}"]`);
              if (st) s.stock = Math.max(0, +st.value || 0);
              if (pr) s.price = Math.max(0, +pr.value || s.price);
            });
            Core.save(); Admin.toast("SKU 已保存"); route();
          },
        });
      },
      edit: (t) => {
        const p = Core.getProduct(t.dataset.id);
        Admin.dialog({
          title: "编辑商品",
          body: `<div class="form-grid">
            <div class="f-item full"><label>商品名称</label><div class="fi-ctrl"><input id="p-name" value="${esc(p.name)}"></div></div>
            <div class="f-item"><label>售价</label><div class="fi-ctrl"><input id="p-price" value="${money(p.price)}"></div></div>
            <div class="f-item"><label>原价</label><div class="fi-ctrl"><input id="p-origin" value="${money(p.origin)}"></div></div>
            <div class="f-item"><label>品牌</label><div class="fi-ctrl"><input id="p-brand" value="${esc(p.brand)}"></div></div>
            <div class="f-item"><label>适用月龄</label><div class="fi-ctrl"><input id="p-age" value="${esc(p.ageLabel || ageRangeText(p.age))}"></div></div>
            <div class="f-item full"><label>过敏原提示</label><div class="fi-ctrl"><input id="p-allergen" value="${esc(p.allergenNote || "")}"></div></div>
            <div class="f-item full"><label>商品卖点</label><div class="fi-ctrl"><input id="p-brief" value="${esc(p.brief || "")}"></div></div>
          </div>`,
          onOk(mask) {
            p.name = mask.querySelector("#p-name").value.trim() || p.name;
            p.price = +mask.querySelector("#p-price").value || p.price;
            p.origin = +mask.querySelector("#p-origin").value || p.origin;
            p.brand = mask.querySelector("#p-brand").value.trim() || p.brand;
            p.ageLabel = mask.querySelector("#p-age").value.trim();
            p.allergenNote = mask.querySelector("#p-allergen").value.trim();
            p.brief = mask.querySelector("#p-brief").value.trim();
            Core.save(); Admin.toast("商品信息已更新"); route();
          },
        });
      },
      pass: (t) => {
        Ops.auditProduct(t.dataset.id, true);
        Admin.toast("审核通过，商品已上架并推送上新通知");
        route();
      },
      reject: (t) => {
        Admin.dialog({
          title: "驳回商品", okText: "确认驳回", width: "narrow",
          body: `<div class="f-item"><label>驳回原因</label>
            <div class="fi-ctrl"><input id="rj" placeholder="如：缺少过敏原标注 / 资质不全"></div></div>`,
          onOk(mask) {
            Ops.auditProduct(t.dataset.id, false);
            Admin.toast("已驳回：" + (mask.querySelector("#rj").value || "资质不全"));
            route();
          },
        });
      },
      preview: (t) => {
        const p = store.extraProducts.find((x) => x.id === t.dataset.id);
        Admin.dialog({
          title: "商品预览", okText: "关闭", cancelText: "", width: "narrow",
          body: `${img(p.imgs[0], "", "goods")}
            <div style="margin-top:10px"><b>${esc(p.name)}</b>
            <ul class="kv-list" style="margin-top:8px">
              <li><b>类目</b><span class="kv-val">${esc(p.cat)}</span></li>
              <li><b>品牌</b><span class="kv-val">${esc(p.brand)}</span></li>
              <li><b>售价</b><span class="kv-val">¥${money(p.price)}</span></li>
              <li><b>月龄</b><span class="kv-val">${esc(p.age)}</span></li>
              <li><b>过敏提示</b><span class="kv-val">${esc(p.allergenNote || "无")}</span></li>
              <li><b>提交</b><span class="kv-val">${esc(p.submitBy)} · ${esc(p.submitAt)}</span></li>
            </ul></div>`,
        });
      },
      restock: (t) => {
        const p = Core.getProduct(t.dataset.id);
        Admin.dialog({
          title: "快速补货", width: "narrow",
          body: `<div class="f-item"><label>选择规格</label><div class="fi-ctrl">
              <select id="rs-sku">${p.skus.map((s) => `<option value="${esc(s.name)}">${esc(s.name)}（当前 ${s.stock}）</option>`).join("")}</select></div></div>
            <div class="f-item" style="margin-top:10px"><label>补货数量</label>
              <div class="fi-ctrl"><input id="rs-n" value="50"></div></div>`,
          onOk(mask) {
            const sku = mask.querySelector("#rs-sku").value;
            const n = +mask.querySelector("#rs-n").value || 0;
            Ops.restock(p.id, sku, n);
            Admin.toast(`已补货 ${n} 件：${sku}`);
            route();
          },
        });
      },
      create: () => {
        Admin.dialog({
          title: "新增商品",
          body: `<div class="form-grid">
            <div class="f-item full"><label>商品名称<em>*</em></label><div class="fi-ctrl"><input id="np-name" placeholder="品牌 + 品名 + 规格"></div></div>
            <div class="f-item"><label>品牌</label><div class="fi-ctrl"><select id="np-brand">
              ${DB.BRANDS.map((b) => `<option>${b}</option>`).join("")}</select></div></div>
            <div class="f-item"><label>一级分类</label><div class="fi-ctrl"><select id="np-cat">
              ${DB.CATEGORIES.map((c) => `<option value="${c.name}/${c.subs[0]}">${c.name}</option>`).join("")}</select></div></div>
            <div class="f-item"><label>售价<em>*</em></label><div class="fi-ctrl"><input id="np-price" placeholder="0.00"></div></div>
            <div class="f-item"><label>原价</label><div class="fi-ctrl"><input id="np-origin" placeholder="0.00"></div></div>
            <div class="f-item"><label>库存</label><div class="fi-ctrl"><input id="np-stock" value="100"></div></div>
            <div class="f-item"><label>适用月龄</label><div class="fi-ctrl"><input id="np-age" placeholder="6-24月"></div></div>
            <div class="f-item full"><label>过敏原提示</label><div class="fi-ctrl"><input id="np-allergen" placeholder="如：含牛奶蛋白"></div></div>
            <div class="f-item full"><label>商品图</label><div class="f-imgs">
              <img src="${DB.IMG("p-01")}"><img src="${DB.IMG("p-02")}"><div class="f-add">${I("plus", 20)}</div></div></div>
          </div>`,
          onOk(mask) {
            const name = mask.querySelector("#np-name").value.trim();
            const price = +mask.querySelector("#np-price").value;
            if (!name || !price) { Admin.toast("请填写商品名称与售价"); return false; }
            const cat = mask.querySelector("#np-cat").value.split("/");
            const p = {
              id: "g" + Date.now().toString(36),
              name, brand: mask.querySelector("#np-brand").value,
              cat1: (DB.CATEGORIES.find((c) => c.name === cat[0]) || {}).id, cat2: cat[1],
              price, origin: +mask.querySelector("#np-origin").value || Math.round(price * 1.3),
              sales: 0, age: [0, 36], zone: "all", skuLabel: "规格", freight: 0,
              imgs: [DB.IMG("p-01"), DB.IMG("p-02")],
              skus: [{ name: "标准装", price, origin: price, stock: +mask.querySelector("#np-stock").value || 100, age: [0, 36], img: DB.IMG("p-01") }],
              allergens: [], allergenNote: mask.querySelector("#np-allergen").value.trim(),
              tags: ["正品溯源", "7天无理由"], brief: "新增商品，待补充详情。",
              params: { 产地: "中国", 保质期: "24个月" }, tips: "商品小贴士待补充。",
              status: "待审核", submitBy: "admin", submitAt: Core.now(), off: false,
            };
            store.extraProducts.unshift(p);
            Core.save(); Admin.toast("已提交，等待审核"); route();
          },
        });
      },
    };
    return { html };
  };

  /* ================= 订单管理 ================= */
  const ORDER_TABS = ["全部", "待付款", "待发货", "待收货", "待评价", "已完成", "售后单"];
  VIEWS.orders = (seg, query) => {
    const cur = query.tab || "全部";
    const oRows = store.orders
      .filter((o) => cur === "全部" || cur === "售后单" ? cur !== "售后单" : o.status === cur)
      .map((o) => {
        const p = Core.getProduct(o.items[0].pid) || {};
        const addr = store.addresses.find((a) => a.id === o.addrId) || store.addresses[0] || {};
        return [
          `<b style="font-size:11.5px">${esc(o.id)}</b><div style="font-size:10.5px;color:var(--text-3)">${esc(o.created)}</div>`,
          `<div class="td-goods">${img(o.items[0].img)}<div><div class="tg-name">${esc(p.name || "商品")}</div>
            <div class="tg-sub">${esc(o.items[0].sku)} × ${o.items[0].qty}${o.items.length > 1 ? ` 等 ${o.items.length} 件` : ""}</div></div></div>`,
          esc(addr.name || "—"),
          `<b>¥${money(o.amount)}</b>`,
          badge(o.status),
          `<div class="ops">
            <button class="btn2 btn2-sm btn2-line" data-a="detail" data-id="${esc(o.id)}">详情</button>
            ${o.status === "待发货" ? `<button class="btn2 btn2-sm btn2-cta" data-a="ship" data-id="${esc(o.id)}">发货</button>` : ""}
            ${o.status === "待付款" ? `<button class="btn2 btn2-sm btn2-soft" data-a="close" data-id="${esc(o.id)}">关闭</button>` : ""}
          </div>`,
        ];
      });

    const asRows = store.aftersales.map((a) => {
      const p = Core.getProduct(a.pid) || {};
      return [
        `<b style="font-size:11.5px">${esc(a.id)}</b><div style="font-size:10.5px;color:var(--text-3)">${esc(a.created)}</div>`,
        `<div class="td-goods">${img((p.imgs || [DB.IMG("p-01")])[0])}<div><div class="tg-name">${esc(p.name || a.reason)}</div>
          <div class="tg-sub">订单 ${esc(a.orderId)}</div></div></div>`,
        `<span class="badge ${a.type === "过敏售后" ? "b-red" : "b-blue"}">${esc(a.type)}</span>`,
        `<span style="font-size:11.5px;color:var(--text-2)">${esc(a.reason).slice(0, 22)}…</span>`,
        `<b>¥${money(a.amount)}</b>`,
        badge(a.status),
        `<div class="ops">
          ${a.status === "审核中"
            ? `<button class="btn2 btn2-sm btn2-cta" data-a="asPass" data-id="${esc(a.id)}">通过</button>
               <button class="btn2 btn2-sm btn2-danger" data-a="asReject" data-id="${esc(a.id)}">驳回</button>`
            : `<button class="btn2 btn2-sm btn2-line" data-a="asDetail" data-id="${esc(a.id)}">详情</button>`}
        </div>`,
      ];
    });

    const counts = ORDER_TABS.map((t) => [t, t,
      t === "售后单" ? store.aftersales.length
        : t === "全部" ? store.orders.length : store.orders.filter((o) => o.status === t).length]);

    const html = `
      ${Admin.pageHead("订单管理", `今日 ${store.admin.kpi.ordersToday} 单 · GMV ¥${money(store.admin.kpi.gmvToday)}`, `
        <button class="btn2 btn2-line" data-a="export">导出订单</button>`)}
      ${Admin.tabs(counts, cur, "otab")}
      <div class="a-card">
        ${cur === "售后单"
          ? Admin.table(["售后单号", "商品", "类型", "原因", "退款金额", "状态", "操作"], asRows, "暂无售后单")
          : Admin.table(["订单号", "商品", "收货人", "实付", "状态", "操作"], oRows, "暂无订单")}
        ${Admin.pager(cur === "售后单" ? store.aftersales.length : store.orders.length)}
      </div>`;

    Admin.act = {
      otab: (t) => Admin.go("#/orders?tab=" + encodeURIComponent(t.dataset.t)),
      export: () => {
        const rows = [["订单号", "商品", "收货人", "实付", "状态", "下单时间"]].concat(
          store.orders.map((o) => {
            const addr = store.addresses.find((a) => a.id === o.addrId) || store.addresses[0] || {};
            const items = (o.items || []).map((i) => `${(Core.getProduct(i.pid) || {}).name || i.pid} ${i.sku}×${i.qty}`).join(" | ");
            return [o.id, items, addr.name || "—", o.amount, o.status, o.created];
          })
        );
        Admin.downloadCsv("订单列表.csv", rows);
        Admin.toast(`已导出 ${store.orders.length} 笔订单`);
      },
      detail: (t) => {
        const o = Core.getOrder(t.dataset.id);
        const addr = store.addresses.find((a) => a.id === o.addrId) || store.addresses[0] || {};
        Admin.dialog({
          title: "订单详情", okText: "关闭", cancelText: "", width: "narrow",
          body: `<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">
              <b style="font-size:14px">${esc(o.id)}</b>${badge(o.status)}
              <span style="margin-left:auto;font-size:11.5px;color:var(--text-2)">${esc(o.created)}</span></div>
            ${o.items.map((it) => `<div style="display:flex;gap:10px;align-items:center;padding:6px 0;border-bottom:1px dashed var(--line)">
              ${img(it.img)}<div style="flex:1"><div style="font-size:12.5px">${esc((Core.getProduct(it.pid) || {}).name || "")}</div>
                <div style="font-size:11px;color:var(--text-2)">${esc(it.sku)} × ${it.qty}</div></div>
              <b>¥${money(it.price)}</b></div>`).join("")}
            <ul class="kv-list" style="margin-top:10px">
              <li><b>收货信息</b><span class="kv-val">${esc(addr.name || "")} ${esc(addr.phone || "")}<br>${esc(addr.addr || "")}</span></li>
              <li><b>实付金额</b><span class="kv-val">¥${money(o.amount)}（优惠 ¥${money(o.couponCut || 0)}）</span></li>
              <li><b>支付方式</b><span class="kv-val">${esc(o.payType || "未支付")}</span></li>
              <li><b>运单号</b><span class="kv-val">${esc(o.shipNo || "未发货")}</span></li>
              <li><b>备注</b><span class="kv-val">${esc(o.remark || "无")}</span></li>
            </ul>`,
        });
      },
      ship: (t) => {
        const o = Core.getOrder(t.dataset.id);
        Admin.dialog({
          title: "订单发货", width: "narrow",
          body: `<div class="f-item"><label>物流公司</label><div class="fi-ctrl"><select id="sh-com">
              <option>顺丰速运</option><option>圆通速递</option><option>中通快递</option></select></div></div>
            <div class="f-item" style="margin-top:10px"><label>运单号</label>
              <div class="fi-ctrl"><input id="sh-no" value="SF ${Math.floor(Math.random() * 9e11 + 1e11)}"></div></div>
            <div style="font-size:11.5px;color:var(--text-2);margin-top:10px">
              发货后买家会收到「订单已发货」通知，订单状态变为待收货。</div>`,
          onOk(mask) {
            const no = mask.querySelector("#sh-no").value.trim();
            Ops.shipOrder(o.id, no);
            Admin.toast("发货成功，已通知买家");
            route();
          },
        });
      },
      close: (t) => {
        Admin.dialog({
          title: "关闭订单", okText: "确认关闭", width: "narrow",
          body: "关闭后订单不可恢复，未支付订单将释放库存。",
          onOk() { Ops.closeOrder(t.dataset.id); Admin.toast("订单已关闭"); route(); },
        });
      },
      asPass: (t) => {
        const a = Core.getAfter(t.dataset.id);
        Admin.dialog({
          title: "售后审核 · 通过", okText: "确认退款",
          body: `<b>${esc(a.type)}</b>　退款 ¥${money(a.amount)}<br>
            <span style="font-size:12px;color:var(--text-2)">原因：${esc(a.reason)}</span>
            <div style="margin-top:10px;background:var(--bg);border-radius:8px;padding:10px;font-size:11.5px;color:var(--text-2)">
              通过后将原路退款，订单状态置为已关闭，并生成一条退款流水。</div>`,
          onOk() { Ops.auditAfterSale(a.id, true); Admin.toast("已通过并退款"); route(); },
        });
      },
      asReject: (t) => {
        Admin.dialog({
          title: "售后审核 · 驳回", okText: "确认驳回",
          body: `<div class="f-item"><label>驳回原因</label><div class="fi-ctrl">
              <input id="as-r" placeholder="如：凭证不足 / 超出售后时效"></div></div>`,
          onOk(mask) {
            Ops.auditAfterSale(t.dataset.id, false, mask.querySelector("#as-r").value || "凭证不足");
            Admin.toast("已驳回并通知买家"); route();
          },
        });
      },
      asDetail: (t) => {
        const a = Core.getAfter(t.dataset.id);
        Admin.dialog({
          title: "售后单详情", okText: "关闭", cancelText: "", width: "narrow",
          body: `<ul class="kv-list">
              <li><b>售后类型</b><span class="kv-val">${esc(a.type)}</span></li>
              <li><b>状态</b><span class="kv-val">${badge(a.status)}</span></li>
              <li><b>退款金额</b><span class="kv-val">¥${money(a.amount)}</span></li>
              <li><b>申请时间</b><span class="kv-val">${esc(a.created)}</span></li>
              <li><b>原因</b><span class="kv-val">${esc(a.reason)}</span></li>
              <li><b>凭证</b><span class="kv-val">${(a.evidences || []).length ? a.evidences.length + " 张" : "未上传"}</span></li>
            </ul>${(a.evidences || []).map((m) => `<img src="${m}" style="width:86px;height:86px;border-radius:8px;object-fit:cover;margin:8px 6px 0 0">`).join("")}`,
        });
      },
    };
    return { html };
  };

  /* ================= 设置（Agent 后台：大模型 / 数据库 / AI 配置） ================= */
  const CFG_TABS = [["llm", "大模型配置"], ["db", "数据库配置"], ["ai", "AI 配置"]];
  let cfgTab = "llm";

  /* ---- 默认配置（原型数据，固化在前端；不发起真实网络请求） ---- */
  const CFG_DEFAULTS = {
    provider: "doubao", apiKey: "", apiBase: "https://ark.cn-beijing.volces.com/api/v3",
    chatModel: "doubao-pro-32k", embedModel: "doubao-embedding-text-240715",
    temperature: 0.7, maxTokens: 4096, topP: 1, freqPenalty: 0,
    timeout: 30, retries: 3, stream: true, proxy: false, proxyAddr: "", fallbackModel: "",
    /* 本机实测：MySQL 8.0（服务 MySQL80）· 127.0.0.1:3306 · 库「母婴」已建（utf8mb4）；密码不入库于前端 */
    dbType: "mysql", dbHost: "127.0.0.1", dbPort: 3306, dbName: "母婴", dbUser: "root", dbPass: "",
    vecType: "chroma", vecHost: "127.0.0.1:8000", vecKey: "", vecDim: 1536, vecCollection: "knowledge_base", vecMetric: "cosine",
    redis: false, redisHost: "127.0.0.1", redisPort: 6379, redisPass: "", redisDb: 0,
    /* 四个 AI Agent 各自独立配置；字段与页面一一对应：头像/名称/开场白/快捷提示语/系统提示词/兜底回复/关联数据表 */
    aiAgent: "guide",
    agents: {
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
    },
    contextRounds: 10, longMemory: true, sessionTtl: 30, persist: true,
    toolMode: "auto", maxToolRounds: 5,
    tools: { search: true, code: false, db: true, file: true, calc: true },
    rag: true, ragMode: "hybrid", ragTopK: 5, ragThreshold: 0.7, ragCite: true,
    ragKb: ["母婴知识库", "售后政策库"],
    sensitive: true,
    fallbackText: "抱歉，该问题超出我的服务范围，已为您转接人工客服。",
    refuse: "医疗诊断、处方建议、金融投资等话题。",
  };
  /* 深拷贝默认值：agents 是嵌套对象，浅拷贝会让运行时改动污染 CFG_DEFAULTS */
  /* 先取默认值，再叠加已保存的配置：刷新后服务商/密钥/模型/数据库设置不丢 */
  const cfg = Object.assign(JSON.parse(JSON.stringify(CFG_DEFAULTS)), Core.getSettings().cfg || {});
  /* AI Agent 配置以双端共享的 store 为准：后台改过，客户端 AI 导购读同一份 */
  cfg.agents = Core.getAgents();
  /* 初始均为「未验证」：任何连接状态必须经过真实校验后才允许变为已连接 */
  const cfgStatus = { llm: "warn", db: "warn", vec: "warn" }; // ok / warn / error
  const ST_LABEL = { ok: "已连接", warn: "未验证", error: "连接失败" };

  /* ---- 服务商注册表：覆盖市面常见服务商，自动匹配官方 API 地址与模型列表 ---- */
  const P_GROUPS = [["domestic", "国内服务商"], ["oversea", "海外服务商"], ["local", "本地推理"], ["custom", "自定义"]];
  const PROVIDERS = {
    doubao:      { g: "domestic", name: "字节豆包（火山方舟）", base: "https://ark.cn-beijing.volces.com/api/v3", chat: ["doubao-pro-32k", "doubao-lite-32k", "doubao-pro-128k", "doubao-1.5-pro-32k"], embed: ["doubao-embedding-text-240715", "doubao-embedding-large-text-240915"] },
    qwen:        { g: "domestic", name: "通义千问（阿里百炼）", base: "https://dashscope.aliyuncs.com/compatible-mode/v1", chat: ["qwen-plus", "qwen-turbo", "qwen-max", "qwen-long"], embed: ["text-embedding-v3", "text-embedding-v2"] },
    wenxin:      { g: "domestic", name: "文心一言（百度千帆）", base: "https://qianfan.baidubce.com/v2", chat: ["ernie-4.0-8k", "ernie-speed-128k", "ernie-lite-8k"], embed: ["bge-large-zh", "bge-large-en"] },
    hunyuan:     { g: "domestic", name: "腾讯混元", base: "https://api.hunyuan.cloud.tencent.com/v1", chat: ["hunyuan-turbos-latest", "hunyuan-lite", "hunyuan-standard"], embed: ["hunyuan-embedding"] },
    zhipu:       { g: "domestic", name: "智谱 AI（GLM）", base: "https://open.bigmodel.cn/api/paas/v4", chat: ["glm-4-plus", "glm-4-air", "glm-4-flash", "glm-4-long"], embed: ["embedding-3"] },
    deepseek:    { g: "domestic", name: "DeepSeek 深度求索", base: "https://api.deepseek.com/v1", chat: ["deepseek-chat", "deepseek-reasoner"], embed: [] },
    moonshot:    { g: "domestic", name: "月之暗面（Kimi）", base: "https://api.moonshot.cn/v1", chat: ["moonshot-v1-8k", "moonshot-v1-32k", "moonshot-v1-128k"], embed: [] },
    minimax:     { g: "domestic", name: "MiniMax", base: "https://api.minimax.chat/v1", chat: ["abab6.5s-chat", "abab5.5-chat", "MiniMax-Text-01"], embed: ["embo-01"] },
    stepfun:     { g: "domestic", name: "阶跃星辰", base: "https://api.stepfun.com/v1", chat: ["step-2-16k", "step-1v-8k", "step-1-flash"], embed: ["text-embedding"] },
    siliconflow: { g: "domestic", name: "硅基流动 SiliconFlow", base: "https://api.siliconflow.cn/v1", chat: ["deepseek-ai/DeepSeek-V3", "Qwen/Qwen2.5-72B-Instruct", "THUDM/glm-4-9b-chat"], embed: ["BAAI/bge-m3", "BAAI/bge-large-zh-v1.5"] },
    baichuan:    { g: "domestic", name: "百川智能", base: "https://api.baichuan-ai.com/v1", chat: ["Baichuan4", "Baichuan3-Turbo", "Baichuan2-Turbo"], embed: [] },
    lingyi:      { g: "domestic", name: "零一万物", base: "https://api.lingyiwanwu.com/v1", chat: ["yi-lightning", "yi-large", "yi-medium"], embed: [] },
    spark:       { g: "domestic", name: "讯飞星火", base: "https://spark-api-open.xf-yun.com/v1", chat: ["4.0Ultra", "generalv3.5", "lite"], embed: [] },
    openai:      { g: "oversea", name: "OpenAI", base: "https://api.openai.com/v1", chat: ["gpt-4o", "gpt-4o-mini", "gpt-4.1", "o3-mini"], embed: ["text-embedding-3-small", "text-embedding-3-large"] },
    anthropic:   { g: "oversea", name: "Anthropic Claude", base: "https://api.anthropic.com", chat: ["claude-sonnet-4-20250514", "claude-3-5-haiku-20241022", "claude-opus-4-20250514"], embed: [] },
    gemini:      { g: "oversea", name: "Google Gemini（OpenAI 兼容）", base: "https://generativelanguage.googleapis.com/v1beta/openai", chat: ["gemini-2.0-flash", "gemini-1.5-pro", "gemini-1.5-flash"], embed: ["text-embedding-004"] },
    xai:         { g: "oversea", name: "xAI（Grok）", base: "https://api.x.ai/v1", chat: ["grok-3", "grok-3-mini", "grok-2-1212"], embed: [] },
    mistral:     { g: "oversea", name: "Mistral AI", base: "https://api.mistral.ai/v1", chat: ["mistral-large-latest", "mistral-small-latest", "open-mistral-nemo"], embed: ["mistral-embed"] },
    groq:        { g: "oversea", name: "Groq（高速推理）", base: "https://api.groq.com/openai/v1", chat: ["llama-3.3-70b-versatile", "llama-3.1-8b-instant", "mixtral-8x7b-32768"], embed: [] },
    together:    { g: "oversea", name: "Together AI", base: "https://api.together.xyz/v1", chat: ["meta-llama/Llama-3.3-70B-Instruct-Turbo", "Qwen/Qwen2.5-72B-Instruct-Turbo"], embed: ["BAAI/bge-large-en-v1.5"] },
    openrouter:  { g: "oversea", name: "OpenRouter（聚合网关）", base: "https://openrouter.ai/api/v1", chat: ["openai/gpt-4o", "anthropic/claude-3.5-sonnet", "google/gemini-2.0-flash-001"], embed: [] },
    cohere:      { g: "oversea", name: "Cohere", base: "https://api.cohere.com/v2", chat: ["command-r-plus", "command-r", "command"], embed: ["embed-multilingual-v3.0", "embed-english-v3.0"] },
    azure:       { g: "oversea", name: "Azure OpenAI", base: "https://{资源名}.openai.azure.com", chat: ["gpt-4o", "gpt-4o-mini", "gpt-35-turbo"], embed: ["text-embedding-3-small"] },
    ollama:      { g: "local", name: "本地 Ollama", base: "http://127.0.0.1:11434/v1", chat: ["llama3.1", "qwen2.5", "gemma2"], embed: ["nomic-embed-text", "bge-m3"], noAuth: true },
    lmstudio:    { g: "local", name: "本地 LM Studio", base: "http://127.0.0.1:1234/v1", chat: ["本地已加载模型"], embed: [], noAuth: true },
    custom:      { g: "custom", name: "自定义 OpenAI 兼容接口", base: "", chat: [], embed: [] },
  };
  const NO_EMBED = [["", "该服务商不提供 Embedding 模型（可改用自定义接口）"]];

  /* ---- 面板内公共控件 ---- */
  const helpTip = (text) => `<span class="help" title="${esc(text)}">${I("question", 13)}</span>`;
  const fItem = (label, ctrl, tip, full, cls) => `
    <div class="f-item ${full ? "full" : ""}">
      <label>${esc(label)}${tip ? helpTip(tip) : ""}</label>
      <div class="fi-ctrl ${cls || ""}">${ctrl}</div>
    </div>`;
  const sel = (key, options) => `<select data-f="${key}">${options.map(([v, n]) =>
    `<option value="${v}" ${cfg[key] === v ? "selected" : ""}>${esc(n)}</option>`).join("")}</select>`;
  const txt = (key, placeholder, type) => `<input data-f="${key}" type="${type || "text"}" value="${esc(cfg[key] == null ? "" : cfg[key])}" placeholder="${esc(placeholder || "")}">`;
  const switchRow = (key, label, desc) => `
    <div class="switch-row">
      <div class="sr-text"><b>${esc(label)}</b><span>${esc(desc)}</span></div>
      <button class="switch ${cfg[key] ? "on" : ""}" data-a="cfgToggle" data-key="${key}" role="switch" aria-checked="${cfg[key]}"><i></i></button>
    </div>`;
  const sliderRow = (key, label, min, max, step, desc) => `
    <div class="slider-row">
      <div class="sr-text"><b>${esc(label)}</b><span>${esc(desc)}</span></div>
      <div class="sr-ctrl">
        <input type="range" min="${min}" max="${max}" step="${step}" value="${cfg[key]}" data-f="${key}" data-a="cfgRange">
        <b class="sr-val" id="val-${key}">${cfg[key]}</b>
      </div>
    </div>`;
  const statusDot = (kind, name) => `
    <span class="st-item"><i class="st-dot ${cfgStatus[kind]}" id="st-${kind}"></i>
      <span id="st-${kind}-text">${esc(name)} · ${ST_LABEL[cfgStatus[kind]]}</span></span>`;

  /* ---- 面板：大模型 ---- */
  /* 服务商下拉按「国内 / 海外 / 本地 / 自定义」分组，值即 PROVIDERS 的 key */
  function providerSelect() {
    const groups = P_GROUPS.map(([g, label]) => {
      const items = Object.keys(PROVIDERS).filter((k) => PROVIDERS[k].g === g);
      if (!items.length) return "";
      return `<optgroup label="${esc(label)}">${items.map((k) =>
        `<option value="${k}" ${cfg.provider === k ? "selected" : ""}>${esc(PROVIDERS[k].name)}</option>`).join("")}</optgroup>`;
    }).join("");
    return `<select data-f="provider">${groups}</select>`;
  }
  /* 当前服务商的测试端点，直接展示将请求的真实 URL，便于核对 */
  function testEndpoint() {
    const p = PROVIDERS[cfg.provider] || PROVIDERS.custom;
    const base = String(cfg.apiBase || "").trim().replace(/\/+$/, "") || "（未填写地址）";
    if (cfg.provider === "anthropic") return `POST ${base}/v1/messages · x-api-key`;
    if (cfg.provider === "openrouter") return `GET ${base}/key · Bearer（该平台 /models 公开，不能用它验密钥）`;
    if (p.noAuth) return `GET ${base}/models · 无需鉴权`;
    return `GET ${base}/models · Bearer`;
  }
  function panelLlm() {
    const p = PROVIDERS[cfg.provider] || PROVIDERS.custom;
    const chatOpts = p.chat.length ? p.chat.map((m) => [m, m]) : [["", "请填写服务商支持的模型名（在高级配置或自定义接口中输入）"]];
    const embedOpts = p.embed.length ? p.embed.map((m) => [m, m]) : NO_EMBED;
    return `
      <div class="cfg-body">
        <div class="a-card">
          <h3>${I("flash", 15)}基础连接配置</h3>
          <div class="form-grid">
            ${fItem("模型服务商", providerSelect(), "切换服务商后，下方 API 地址、对话模型、Embedding 模型会自动切换为该服务商的官方配置")}
            <div class="f-item"><label>API Key${helpTip(p.noAuth ? "本地推理服务无需密钥" : "仅保存在本机浏览器 localStorage，不上传服务器；测试连接会真实携带该密钥请求服务商")}</label>
              <div class="fi-ctrl">${I("lock", 15, "#B9AFB3")}<input type="password" data-f="apiKey" value="${esc(cfg.apiKey)}" placeholder="${p.noAuth ? "本地服务无需填写" : "sk-…（未填写时无法测试）"}">
                <button class="eye" data-a="cfgEye" type="button">${I("eye", 15, "#B9AFB3")}</button></div></div>
            ${fItem("API 服务地址", txt("apiBase", "https://…"), "已按服务商自动填充官方地址；可改填代理地址或私有化部署地址（Azure 需替换 {资源名}）", true)}
            ${fItem("默认对话模型", sel("chatModel", chatOpts))}
            ${fItem("Embedding 模型", sel("embedModel", embedOpts), p.embed.length ? "用于知识库向量化，独立于对话模型" : "该服务商未提供 Embedding 端点，知识库需另配向量化服务")}
          </div>
          <div class="card-act"><button class="btn2 btn2-line" data-a="cfgTest" data-kind="llm">${I("checkCircle", 15)}测试连接</button>
            <span class="act-tip" id="llm-tip">校验请求：${esc(testEndpoint())}（真实发起，未通过不会标记为已连接）</span></div>
        </div>

        <div class="a-card">
          <h3>${I("grid", 15)}推理参数</h3>
          ${sliderRow("temperature", "温度 Temperature", 0, 2, 0.1, "值越高回复越发散有创意，值越低越严谨稳定")}
          ${sliderRow("topP", "Top P 核采样", 0, 1, 0.05, "专业调优项，普通场景建议保持默认 1")}
          <div class="form-grid" style="margin-top:12px">
            ${fItem("最大输出 Token", txt("maxTokens", "4096"), "限制单次回复的最大生成长度")}
            ${fItem("频率惩罚", txt("freqPenalty", "0"), "取值 -2 ~ 2，用于降低回复重复度")}
          </div>
        </div>

        <div class="a-card">
          <div class="cfg-collapse ${cfg.proxy ? "open" : ""}" data-a="cfgCollapse">
            <b>${I("setting", 15)}高级配置</b><span class="cc-arrow">${I("down", 14)}</span>
          </div>
          <div class="cfg-collapse-body">
            <div class="form-grid">
              ${fItem("接口超时时间（秒）", txt("timeout", "30"))}
              ${fItem("失败自动重试次数", txt("retries", "3"))}
            </div>
            <div style="margin-top:12px">${switchRow("stream", "流式输出", "开启后对话逐字返回；关闭则整段返回")}</div>
            <div style="margin-top:12px">${switchRow("proxy", "代理服务器", "通过本地代理访问模型接口")}</div>
            ${cfg.proxy ? `<div class="form-grid" style="margin-top:12px">${fItem("代理地址", txt("proxyAddr", "http://127.0.0.1:7890"), "", true)}</div>` : ""}
            <div class="form-grid" style="margin-top:12px">
              ${fItem("降级备用模型", txt("fallbackModel", "主模型故障时自动切换（可选）"), "主模型不可用时自动切换到备选方案", true)}
            </div>
          </div>
        </div>
      </div>`;
  }

  /* ---- 面板：数据库 ---- */
  function panelDb() {
    return `
      <div class="cfg-body">
        <div class="a-card">
          <h3>${I("goods", 15)}关系型数据库</h3>
          <div class="card-sub">存储对话记录、用户信息与系统配置等业务数据</div>
          <div class="cfg-fact">${I("checkCircle", 13)}本机探测：MySQL 8.0 已在 127.0.0.1:3306 监听，数据库「母婴」已创建（utf8mb4 / utf8mb4_0900_ai_ci）</div>
          <div class="form-grid">
            ${fItem("数据库类型", sel("dbType", [["sqlite", "SQLite（轻量默认）"], ["mysql", "MySQL"], ["postgresql", "PostgreSQL"]]))}
            ${fItem("数据库名称", txt("dbName", "母婴"))}
            ${fItem("主机地址", txt("dbHost", "127.0.0.1"))}
            ${fItem("端口", txt("dbPort", "3306"))}
            ${fItem("账号", txt("dbUser", "root"))}
            <div class="f-item"><label>密码${helpTip("密码不写入原型页面源码，只在会话内使用")}</label><div class="fi-ctrl"><input type="password" data-f="dbPass" value="${esc(cfg.dbPass)}" placeholder="本机 root 密码"></div></div>
          </div>
          <div class="card-act"><button class="btn2 btn2-line" data-a="cfgTest" data-kind="db">${I("checkCircle", 15)}测试连接</button>
            <span class="act-tip" id="db-tip">浏览器不能直连数据库 TCP 端口，仅探测端口可达性；真实鉴权需服务端执行</span></div>
          <div class="card-act" style="margin-top:8px">
            <button class="btn2 btn2-line" data-a="exportSql">${I("goods", 15)} 导出商品 SQL 快照</button>
            <span class="act-tip">页面运行时数据存在浏览器 localStorage；导出后在 MySQL 里执行即可同步到「母婴」库</span>
          </div>
        </div>

        <div class="a-card">
          <h3>${I("trace", 15)}向量数据库</h3>
          <div class="card-sub">存储知识库向量，支撑 RAG 语义检索</div>
          <div class="form-grid">
            ${fItem("向量库类型", sel("vecType", [["chroma", "Chroma（本地轻量默认）"], ["milvus", "Milvus"], ["pgvector", "PGVector"], ["pinecone", "Pinecone"], ["weaviate", "Weaviate"]]))}
            ${fItem("相似度算法", sel("vecMetric", [["cosine", "余弦相似度"], ["euclidean", "欧氏距离"], ["dot", "内积"]]))}
            ${fItem("连接地址 / 端口", txt("vecHost", "127.0.0.1:8000"), "本地型仅需填写数据目录，服务型填写地址端口", true)}
            <div class="f-item"><label>API 密钥${helpTip("云服务型向量库必填")}</label><div class="fi-ctrl"><input type="password" data-f="vecKey" value="${esc(cfg.vecKey)}" placeholder="••••••••"></div></div>
            ${fItem("向量维度", txt("vecDim", "1536"), "自动与 Embedding 模型匹配，也可手动修改")}
            ${fItem("默认集合名", txt("vecCollection", "knowledge_base"))}
          </div>
          <div class="card-act"><button class="btn2 btn2-line" data-a="cfgTest" data-kind="vec">${I("checkCircle", 15)}测试连接</button>
            <span class="act-tip" id="vec-tip">${cfgStatus.vec === "warn" ? "尚未配置连接信息，测试通过后状态将更新" : "验证向量集合可读写"}</span></div>
        </div>

        <div class="a-card">
          <div class="card-head-row">
            <h3>${I("wallet", 15)}缓存配置（可选）</h3>
            <button class="switch ${cfg.redis ? "on" : ""}" data-a="cfgToggle" data-key="redis" role="switch" aria-checked="${cfg.redis}"><i></i></button>
          </div>
          <div class="card-sub">缓存会话上下文与热点知识库向量，提升响应速度</div>
          ${cfg.redis ? `<div class="form-grid" style="margin-top:12px">
            ${fItem("主机地址", txt("redisHost", "127.0.0.1"))}
            ${fItem("端口", txt("redisPort", "6379"))}
            <div class="f-item"><label>密码</label><div class="fi-ctrl"><input type="password" data-f="redisPass" value="${esc(cfg.redisPass)}" placeholder="无密码可留空"></div></div>
            ${fItem("DB 序号", txt("redisDb", "0"))}
          </div>` : `<div class="cfg-empty">未启用 Redis 缓存，会话上下文将直接读取业务数据库</div>`}
        </div>
      </div>`;
  }

  /* ---- 面板：AI 配置 ---- */
  /* ---- 面板：AI 配置（左侧 Agent 子菜单 + 右侧单 Agent 配置） ---- */
  const AI_AGENTS = [
    { k: "guide", name: "AI 导购", icon: "cart", desc: "按月龄与过敏史推荐商品" },
    { k: "service", name: "AI 客服", icon: "chat", desc: "订单、物流与售后答疑" },
    { k: "skin", name: "AI 测肤", icon: "scan", desc: "识别肤质并给护理建议" },
    { k: "find", name: "AI 找同款", icon: "search", desc: "按图片或描述检索相似商品" },
  ];
  /* 关联数据表取自本机业务库「母婴」，目前只建了 sp（商品表），其余表建成后追加即可 */
  const AI_TABLES = [["", "不关联"], ["sp", "sp · 商品表（母婴库）"]];

  function panelAi() {
    const tools = [
      ["search", "联网搜索", "检索公开网页信息补充回答"],
      ["code", "代码执行器", "在沙箱中运行计算与脚本（默认关闭）"],
      ["db", "数据库查询", "在授权范围内查询业务库数据"],
      ["file", "文件解析", "解析 PDF / Word / Excel 等附件"],
      ["calc", "计算器", "完成数值计算与单位换算"],
    ];
    const kbChips = ["母婴知识库", "售后政策库", "商品资料库"].map((k) => `
      <label class="kb-chip ${cfg.ragKb.includes(k) ? "on" : ""}">
        <input type="checkbox" data-kb="${esc(k)}" ${cfg.ragKb.includes(k) ? "checked" : ""} style="display:none">${esc(k)}
      </label>`).join("");

    const cur = AI_AGENTS.some((x) => x.k === cfg.aiAgent) ? cfg.aiAgent : AI_AGENTS[0].k;
    cfg.aiAgent = cur;
    const meta = AI_AGENTS.find((x) => x.k === cur);
    const a = cfg.agents[cur];
    const avRow = `<div class="ai-avs">${["1", "2", "3", "4"].map((v) =>
      `<button type="button" class="ai-av-dot av-${v} ${a.av === v ? "on" : ""}" data-a="aiAvatar" data-v="${v}" title="头像样式 ${v}">${I(meta.icon, 13, "#fff")}</button>`).join("")}</div>`;
    /* Agent 字段挂在 cfg.agents[cur] 下，不能复用按 cfg[key] 取值的 txt()，这里单独渲染 */
    const aiInp = (k, v, ph) => `<input data-f="${k}" value="${esc(v == null ? "" : v)}" placeholder="${esc(ph || "")}">`;

    return `
      <div class="cfg-body">
        <div class="ai-agents">
          <div class="ai-nav">
            <div class="ai-nav-title">Agent 列表</div>
            ${AI_AGENTS.map((it) => `
              <button type="button" class="ai-nav-item ${it.k === cur ? "on" : ""}" data-a="aiSwitch" data-k="${it.k}">
                <span class="ai-nav-ico">${I(it.icon, 16)}</span>
                <span class="ai-nav-txt"><b>${esc(it.name)}</b><small>${esc(it.desc)}</small></span>
              </button>`).join("")}
          </div>

          <div class="ai-pane">
            <div class="a-card">
              <div class="ai-head">
                <div class="ai-avatar av-${esc(a.av)}">${I(meta.icon, 22, "#fff")}</div>
                <div class="ai-head-txt"><b>${esc(a.nm)}</b><small>${esc(meta.name)} · 独立配置</small></div>
              </div>
              <div class="form-grid" style="margin-top:16px">
                ${fItem("头像", avRow, "原型提供 4 种内置头像样式；自定义图片需接入对象存储", true)}
                ${fItem("名称", aiInp("ai_nm", a.nm, "如：蜜芽导购小助手"))}
                ${fItem("关联数据表", `<select data-f="ai_table">${AI_TABLES.map(([k, n]) =>
                  `<option value="${k}" ${a.table === k ? "selected" : ""}>${esc(n)}</option>`).join("")}</select>`,
                  "Agent 运行时只能查询这里选中的表；本机业务库 母婴 现只有 sp 一张表，其余表建成后加到下拉里", true)}
                ${fItem("开场白", `<textarea data-f="ai_welcome" rows="2">${esc(a.welcome)}</textarea>`, "用户新建会话时自动发送的第一句话", true, "ta")}
                ${fItem("快捷提示语", `<textarea data-f="ai_quick" rows="3">${esc(a.quick)}</textarea>`, "每行一条，显示在输入框上方供用户一键点选", true, "ta")}
                ${fItem("系统提示词", `<textarea data-f="ai_sys" rows="5">${esc(a.sys)}</textarea>`, "支持 {{history}}、{{knowledge}}、{{time}} 占位符", true, "ta")}
                ${fItem("兜底回复", `<textarea data-f="ai_fallback" rows="2">${esc(a.fallback)}</textarea>`, "模型无法回答、触发拒答或工具调用失败时返回的话术", true, "ta")}
              </div>
            </div>

            <div class="ai-global-title">全局设置 · 对 4 个 Agent 同时生效</div>

            <div class="a-card">
              <h3>${I("clock", 15)}对话与记忆</h3>
              <div class="form-grid">
                ${fItem("上下文携带轮数", txt("contextRounds", "10"), "每次请求携带的历史对话数量")}
                ${fItem("会话超时时间（分钟）", txt("sessionTtl", "30"), "无交互后会话自动结束")}
              </div>
              <div style="margin-top:12px">${switchRow("longMemory", "长期记忆", "自动总结对话关键信息并沉淀为长期记忆")}</div>
              <div style="margin-top:12px">${switchRow("persist", "对话持久化", "将所有对话存入业务数据库，便于售后追溯")}</div>
            </div>

            <div class="a-card">
              <h3>${I("grid", 15)}工具调用能力</h3>
              <div class="form-grid" style="margin-bottom:12px">
                ${fItem("调用模式", sel("toolMode", [["auto", "自动调用"], ["confirm", "人工确认"], ["off", "禁用工具"]]), "控制工具调用是否需要人工审批")}
                ${fItem("最大工具调用轮次", txt("maxToolRounds", "5"), "防止 Agent 无限循环调用")}
              </div>
              ${tools.map(([k, n, d]) => `
                <div class="switch-row">
                  <div class="sr-text"><b>${esc(n)}</b><span>${esc(d)}</span></div>
                  <button class="switch ${cfg.tools[k] ? "on" : ""}" data-a="cfgTool" data-key="${k}" role="switch" aria-checked="${cfg.tools[k]}"><i></i></button>
                </div>`).join("")}
            </div>

            <div class="a-card">
              <div class="card-head-row">
                <h3>${I("note", 15)}RAG 知识库</h3>
                <button class="switch ${cfg.rag ? "on" : ""}" data-a="cfgToggle" data-key="rag" role="switch" aria-checked="${cfg.rag}"><i></i></button>
              </div>
              ${cfg.rag ? `
              <div class="form-grid" style="margin-top:12px">
                ${fItem("检索模式", sel("ragMode", [["vector", "纯向量检索"], ["hybrid", "关键词 + 向量混合检索"]]))}
                ${fItem("单轮召回条数", txt("ragTopK", "5"))}
              </div>
              <div style="margin-top:12px">${sliderRow("ragThreshold", "相似度阈值", 0, 1, 0.05, "低于阈值的内容不参与召回")}</div>
              <div style="margin-top:12px">${switchRow("ragCite", "展示引用来源", "回复末尾标注知识出处")}</div>
              <div class="f-item" style="margin-top:12px"><label>默认关联知识库</label>
                <div class="kb-list">${kbChips}</div></div>` : `<div class="cfg-empty">已关闭 RAG，Agent 将仅基于模型自身知识作答</div>`}
            </div>

            <div class="a-card">
              <h3>${I("shield", 15)}内容安全</h3>
              <div style="margin-bottom:12px">${switchRow("sensitive", "敏感词过滤", "命中词库的内容在输出前拦截并替换")}</div>
              <div class="form-grid">
                ${fItem("拒答领域", `<textarea data-f="refuse" rows="2">${esc(cfg.refuse)}</textarea>`, "", true, "ta")}
              </div>
            </div>
          </div>
        </div>
      </div>`;
  }

  VIEWS.syscfg = (seg, query) => {
    cfgTab = query.tab || cfgTab;
    if (!CFG_TABS.some((x) => x[0] === cfgTab)) cfgTab = "llm";
    const panel = cfgTab === "llm" ? panelLlm() : cfgTab === "db" ? panelDb() : panelAi();
    const html = `
      ${Admin.pageHead("Agent 设置", "大模型连接 · 数据存储 · 行为边界，基础配置开箱即用，高级项默认折叠")}
      <div class="cfg-tabs">
        ${CFG_TABS.map(([k, n]) => `<button class="cfg-tab ${k === cfgTab ? "on" : ""}" data-a="cfgTab" data-t="${k}">${n}</button>`).join("")}
      </div>
      <div class="cfg-panel">
        <div class="cfg-status">
          ${statusDot("llm", "大模型")}${statusDot("db", "业务数据库")}${statusDot("vec", "向量库")}
          <div class="cfg-status-act">
            <button class="btn2 btn2-sm btn2-line" data-a="cfgImport">导入配置</button>
            <button class="btn2 btn2-sm btn2-line" data-a="cfgExport">导出配置</button>
          </div>
        </div>
        ${panel}
        <div class="cfg-foot">
          <span class="cf-note">配置保存在本机浏览器 localStorage；API Key 为明文存储，仅适用于原型演示，生产环境请改用服务端密钥托管。</span>
          <button class="btn2 btn2-line" data-a="cfgReset">恢复本页默认</button>
          <button class="btn2 btn2-cta" data-a="cfgSave">保存配置</button>
        </div>
      </div>`;

    /* ---- 事件 ---- */
    /* 当前 Agent 的 7 个字段 → cfg.agents[cfg.aiAgent]；切 Agent / 保存 / 导出前都要先收口 */
    const collectAi = () => {
      const g = cfg.agents[cfg.aiAgent];
      if (!g || !document.querySelector('[data-f="ai_nm"]')) return;  /* 不在 AI Tab 上 */
      const v = (k) => { const el = document.querySelector('[data-f="' + k + '"]'); return el ? el.value : ""; };
      g.nm = v("ai_nm");
      g.welcome = v("ai_welcome");
      g.quick = v("ai_quick").split("\n").filter((x) => x.trim() !== "").join("\n");
      g.sys = v("ai_sys");
      g.fallback = v("ai_fallback");
      g.table = v("ai_table");
    };
    const collect = () => {
      document.querySelectorAll("[data-f]").forEach((el) => {
        const key = el.dataset.f;
        if (key.indexOf("ai_") === 0) return;   /* Agent 字段由 collectAi 单独处理，避免污染 cfg 顶层 */
        cfg[key] = el.type === "number" || /^(maxTokens|topP|temperature|freqPenalty|timeout|retries|dbPort|vecDim|redisPort|redisDb|contextRounds|sessionTtl|maxToolRounds|ragTopK|ragThreshold)$/.test(el.dataset.f)
          ? (el.value === "" ? "" : Number(el.value)) : el.value;
      });
      /* 仅当知识库 chip 当前在 DOM 中时回写，避免切 Tab 后清空已选 */
      const kbInputs = document.querySelectorAll(".kb-chip input");
      if (kbInputs.length) cfg.ragKb = Array.from(kbInputs).filter((i) => i.checked).map((i) => i.dataset.kb);
      collectAi();
    };
    Admin.act = {
      cfgTab: (t) => Admin.go("#/syscfg?tab=" + t.dataset.t),
      /* 左侧子菜单切 Agent：先存当前，再换 key 重渲染 */
      aiSwitch: (t) => {
        collect();
        cfg.aiAgent = t.dataset.k;
        Admin.route();
      },
      /* 换头像样式：只改预览与选中态，不整页重渲染，避免输入焦点丢失 */
      aiAvatar: (t) => {
        const g = cfg.agents[cfg.aiAgent];
        if (g) g.av = t.dataset.v;
        const head = document.querySelector(".ai-avatar");
        if (head) head.className = "ai-avatar av-" + t.dataset.v;
        document.querySelectorAll(".ai-av-dot").forEach((b) => b.classList.toggle("on", b === t));
      },
      cfgToggle: (t) => {
        cfg[t.dataset.key] = !cfg[t.dataset.key];
        t.classList.toggle("on", cfg[t.dataset.key]);
        t.setAttribute("aria-checked", cfg[t.dataset.key]);
        /* 总开关联动条件渲染区块，重渲染当前面板 */
        if (["proxy", "redis", "rag"].includes(t.dataset.key)) Admin.route();
      },
      cfgTool: (t) => { const k = t.dataset.key; cfg.tools[k] = !cfg.tools[k]; t.classList.toggle("on", cfg.tools[k]); t.setAttribute("aria-checked", cfg.tools[k]); },
      cfgRange: (t) => { cfg[t.dataset.f] = Number(t.value); const v = document.getElementById("val-" + t.dataset.f); if (v) v.textContent = t.value; },
      cfgCollapse: (t) => t.classList.toggle("open"),
      cfgEye: (t) => { const input = t.closest(".fi-ctrl").querySelector("input"); if (input) input.type = input.type === "password" ? "text" : "password"; },
      /* ---------- 真实连接测试：携带当前密钥发起真实请求，按响应判定 ---------- */
      cfgTest: async (t) => {
        const kind = t.dataset.kind;
        collect();
        t.disabled = true; t.classList.add("is-loading");
        const oldHtml = t.innerHTML;
        t.innerHTML = "真实校验中…";
        let res;
        try {
          res = kind === "llm" ? await testLlm() : kind === "db" ? await testDb() : await testVec();
        } catch (e) {
          res = { status: "error", msg: "测试流程异常：" + e.message };
        }
        t.disabled = false; t.classList.remove("is-loading"); t.innerHTML = oldHtml;
        setSt(kind, res.status);
        const tip = document.getElementById(kind + "-tip");
        if (tip) tip.textContent = res.msg;
        Admin.toast((res.status === "ok" ? "连接测试成功：" : "连接测试未通过：") + res.msg);
      },
      cfgImport: () => {
        /* 真实导入：选文件 → 读文本 → 校验 JSON → 合并进 cfg 并落库 */
        const input = document.createElement("input");
        input.type = "file";
        input.accept = ".json,application/json";
        input.onchange = () => {
          const f = input.files && input.files[0];
          if (!f) return;
          const reader = new FileReader();
          reader.onload = () => {
            try {
              const data = JSON.parse(String(reader.result || ""));
              const body = data && data.cfg ? data.cfg : data;
              if (!body || typeof body !== "object") throw new Error("文件内容不是配置对象");
              Object.assign(cfg, body);
              if (data && data.agents) cfg.agents = Object.assign(Core.defaultAgents(), data.agents);
              collect();
              Core.saveAgents(cfg.agents);
              const { agents, ...rest } = cfg;
              Core.saveSettings({ cfg: rest });
              ["llm", "db", "vec"].forEach((k) => { cfgStatus[k] = "warn"; });
              Admin.route();
              Admin.toast("配置导入成功，已保存到本地");
            } catch (err) {
              Admin.toast("导入失败：" + (err && err.message ? err.message : "JSON 解析错误"));
            }
          };
          reader.readAsText(f, "utf-8");
        };
        input.click();
      },
      cfgExport: () => {
        collect();
        const payload = { app: "蜜芽宝盒", type: "agent-config", exportedAt: new Date().toISOString(), cfg, agents: cfg.agents };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url; a.download = "miya-agent-config.json";
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        Admin.toast("配置 JSON 已导出到下载目录");
      },
      cfgReset: () => {
        /* 深拷贝：agents 是嵌套对象，浅拷贝会让默认值与运行时共享引用 */
        Object.assign(cfg, JSON.parse(JSON.stringify(CFG_DEFAULTS)));
        cfg.agents = Core.defaultAgents();   /* 恢复系统默认 Agent 文案，保存后才写回共享库 */
        ["llm", "db", "vec"].forEach((k) => { cfgStatus[k] = "warn"; });
        Admin.toast("已恢复默认配置"); Admin.route();
      },
      cfgSave: () => {
        collect();
        /* agents 走共享库（客户端 AI 导购读它）；其余配置存 settings，刷新后仍生效 */
        Core.saveAgents(cfg.agents);
        const { agents, ...rest } = cfg;
        Core.saveSettings({ cfg: rest });
        Admin.toast("配置已保存到本地，客户端 AI 导购已同步");
      },
      /* 把当前商品导出成可直接执行的 SQL：补齐「页面数据 → MySQL」的同步环节 */
      exportSql: () => {
        const esc2 = (v) => String(v == null ? "" : v).replace(/'/g, "''");
        const rows = store.products.map((p) => {
          const stock = (p.skus || []).reduce((s, x) => s + (x.stock || 0), 0);
          return `('${esc2(p.id)}', '${esc2(p.name)}', ${Number(p.price) || 0}, ${stock}, ${Number(p.sales) || 0}, '${esc2(p.brand)}', '${esc2(p.cat1)}', '${esc2(p.cat2)}')`;
        });
        const sql = `-- 蜜芽宝盒 商品快照（由运营后台导出）\n-- 运行环境：MySQL 8.0 / 库「母婴」/ utf8mb4\nCREATE TABLE IF NOT EXISTS sp_snapshot (\n  spbh VARCHAR(24) PRIMARY KEY COMMENT '商品编号',\n  spmc VARCHAR(120) COMMENT '商品名称',\n  jg DECIMAL(10,2) COMMENT '价格',\n  kc INT COMMENT '库存',\n  xl INT COMMENT '销量',\n  pp VARCHAR(60) COMMENT '品牌',\n  lb1 VARCHAR(40) COMMENT '一级分类',\n  lb2 VARCHAR(60) COMMENT '二级分类'\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品快照（后台导出）';\nTRUNCATE TABLE sp_snapshot;\nINSERT INTO sp_snapshot (spbh, spmc, jg, kc, xl, pp, lb1, lb2) VALUES\n${rows.join(",\n")};\n`;
        const blob = new Blob([sql], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url; a.download = "sp_snapshot.sql";
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        Admin.toast(`已导出 ${store.products.length} 件商品的 SQL 快照`);
      },
    };

    /* ---- 服务商切换联动：官方地址与模型列表同步切换；配置一变，旧验证结果立即作废 ---- */
    /* 必须在 mount 里绑定：route 是先拿到 html 字符串再写入 DOM，view 函数体内的 querySelector
       命中的是上一次渲染留下的节点（马上会被销毁），绑上去等于没绑。 */
    const mount = () => {
      const pvSel = document.querySelector('select[data-f="provider"]');
      if (pvSel) pvSel.addEventListener("change", () => {
        collect();
        const p = PROVIDERS[cfg.provider] || PROVIDERS.custom;
        cfg.apiBase = p.base || "";            /* 自定义接口清空地址，等用户自行填写 */
        cfg.chatModel = p.chat.length ? p.chat[0] : "";
        cfg.embedModel = p.embed.length ? p.embed[0] : "";
        cfgStatus.llm = "warn";                /* 换了服务商，之前的连接结论不再可信 */
        Admin.route();
        Admin.toast("已切换至 " + p.name + "，接口地址与模型列表已同步");
      });
      /* 密钥 / 地址 / 模型被改动 → 之前的「已连接」必须失效 */
      ["apiKey", "apiBase", "chatModel", "embedModel"].forEach((k) => {
        const el = document.querySelector(`[data-f="${k}"]`);
        if (!el) return;
        el.addEventListener("change", () => {
          cfg[k] = el.value;
          if (cfgStatus.llm === "ok") { cfgStatus.llm = "warn"; Admin.route(); }
        });
      });
      /* 多行文本框随内容自动增高：文字永远完整可见，不会缩在框里被裁掉 */
      document.querySelectorAll(".ai-pane textarea").forEach((el) => {
        const fit = () => {
          el.style.height = "auto";
          el.style.height = Math.min(el.scrollHeight, 320) + "px";
        };
        fit();
        el.addEventListener("input", fit);
      });
    };
    return { html, mount };
  };

  /* ================= 真实连接校验实现 ================= */
  /* 带超时的真实 fetch；结果只依据真实 HTTP 响应判定，绝不伪造成功 */
  function realFetch(url, opts, ms) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), ms || 8000);
    return fetch(url, Object.assign({ signal: ctl.signal }, opts || {})).finally(() => clearTimeout(timer));
  }
  function setSt(kind, status) {
    cfgStatus[kind] = status;
    const dot = document.getElementById("st-" + kind);
    const text = document.getElementById("st-" + kind + "-text");
    if (dot) dot.className = "st-dot " + status;
    if (text) text.textContent = text.textContent.split(" · ")[0] + " · " + ST_LABEL[status];
  }

  async function testLlm() {
    const key = String(cfg.apiKey || "").trim();
    const base = String(cfg.apiBase || "").trim().replace(/\/+$/, "");
    const p = PROVIDERS[cfg.provider] || PROVIDERS.custom;
    if (!base) return { status: "error", msg: "请先填写 API 服务地址" };
    if (!key && !p.noAuth) return { status: "warn", msg: "尚未填写 API Key，未做任何判定（状态保持「未验证」）" };
    const authFail = (s, url) => ({ status: "error", msg: `鉴权失败（HTTP ${s}）：${url} 拒绝了该密钥，请检查密钥是否正确、是否有权限` });
    const netFail = (why) => ({ status: "warn", msg: `无法从浏览器完成真实校验（${why}）。常见原因：服务商未开放浏览器跨域(CORS)、本地网络不可达或密钥所在环境受限。连接状态保持「未验证」，绝不判为已连接` });
    try {
      /* OpenRouter 的 /models 是公开端点（无密钥也返回 200），用它判密钥必然假成功；
         改用需要鉴权的 /key 端点，才能真实反映密钥状态 */
      if (cfg.provider === "openrouter") {
        const r = await realFetch(base + "/key", { headers: { Authorization: "Bearer " + key } }, 10000);
        if (r.status === 401 || r.status === 403) return authFail(r.status, base + "/key");
        if (r.ok) return { status: "ok", msg: `鉴权通过：${base}/key 返回 200，密钥有效` };
        return { status: "warn", msg: `服务可达但返回 HTTP ${r.status}，无法确认密钥有效性` };
      }
      /* Anthropic 走独立的 Messages API */
      if (cfg.provider === "anthropic") {
        const r = await realFetch(base + "/v1/messages", {
          method: "POST",
          headers: {
            "content-type": "application/json", "x-api-key": key,
            "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true",
          },
          body: JSON.stringify({ model: cfg.chatModel || "claude-3-5-haiku-20241022", max_tokens: 1, messages: [{ role: "user", content: "ping" }] }),
        }, 10000);
        if (r.status === 401 || r.status === 403) return authFail(r.status, base + "/v1/messages");
        if (r.ok) return { status: "ok", msg: `鉴权通过：${base}/v1/messages 返回 200` };
        return { status: "warn", msg: `服务可达但返回 HTTP ${r.status}，请检查模型名与密钥权限` };
      }
      /* 其余服务商均为 OpenAI 兼容接口：先 GET /models 鉴权，404 时回退 POST chat/completions */
      let r = await realFetch(base + "/models", { headers: { Authorization: "Bearer " + key } }, 10000);
      if (r.status === 401 || r.status === 403) return authFail(r.status, base + "/models");
      if (!r.ok && (r.status === 404 || r.status === 405)) {
        r = await realFetch(base + "/chat/completions", {
          method: "POST",
          headers: { "content-type": "application/json", Authorization: "Bearer " + key },
          body: JSON.stringify({ model: cfg.chatModel || "", messages: [{ role: "user", content: "ping" }], max_tokens: 1, stream: false }),
        }, 10000);
        if (r.status === 401 || r.status === 403) return authFail(r.status, base + "/chat/completions");
        if (r.ok) return { status: "ok", msg: `鉴权通过：${base}/chat/completions 返回 200` };
        if (r.status === 400) return { status: "warn", msg: "服务可达且密钥未被拒（400 多为模型名不匹配），请确认对话模型填写正确后重试" };
        return { status: "warn", msg: `服务可达但返回 HTTP ${r.status}` };
      }
      if (r.ok) return { status: "ok", msg: `鉴权通过：${base}/models 返回 200，密钥有效` };
      if (r.status === 400) return { status: "warn", msg: "服务可达但返回 400，请检查 API 服务地址格式（Azure 需替换 {资源名}）" };
      return { status: "warn", msg: `服务可达但返回 HTTP ${r.status}` };
    } catch (e) {
      return netFail(e && e.name === "AbortError" ? "请求超时" : "跨域或网络不可达");
    }
  }

  async function testDb() {
    /* 浏览器无法建立 MySQL/PostgreSQL 的 TCP 连接：SQLite 也只是本地文件，前端无法打开。
       因此这里一律不给"已连接"，只做端口可达性探测，并如实说明。 */
    if (cfg.dbType === "sqlite") {
      return { status: "warn", msg: "SQLite 为本地文件数据库，浏览器不能打开该文件校验；请由服务端（Node/Python）执行连接测试" };
    }
    const dsn = `${cfg.dbHost}:${cfg.dbPort}/${cfg.dbName}`;
    try {
      await realFetch(`http://${cfg.dbHost}:${cfg.dbPort}`, { mode: "no-cors" }, 5000);
      return { status: "warn", msg: `端口 ${cfg.dbHost}:${cfg.dbPort} 有响应（${dsn}），但浏览器无法完成 MySQL 握手与鉴权，状态保持「未验证」` };
    } catch (e) {
      return { status: "warn", msg: `无法从浏览器探测 ${dsn}：数据库端口不接受跨域请求，这不代表连接失败，请用服务端健康检查确认` };
    }
  }

  async function testVec() {
    const host = String(cfg.vecHost || "").trim();
    if (!host) return { status: "error", msg: "请先填写向量库连接地址" };
    /* Chroma 提供 HTTP 健康检查接口，可做真实探测 */
    try {
      const r = await realFetch(`http://${host}/api/v1/heartbeat`, {}, 5000);
      if (r.ok) return { status: "ok", msg: "向量库服务可达：heartbeat 返回 200" };
      return { status: "warn", msg: `向量库服务可达但返回 HTTP ${r.status}` };
    } catch (e) {
      return { status: "warn", msg: `无法连通 http://${host}（服务未启动或跨域受限），状态保持「未验证」` };
    }
  }

  /* ---------------- 启动 ---------------- */
  function boot() {
    if (!sessionStorage.getItem(LOGIN_KEY)) { renderLogin(); return; }
    document.body.className = "admin-body";
    renderShell();
    const t = () => {
      const el = document.getElementById("top-time");
      if (el) el.textContent = Core.now();
    };
    t(); setInterval(t, 30000);
  }
  window.addEventListener("hashchange", () => { if (sessionStorage.getItem(LOGIN_KEY)) route(); });
  // 双端联动：买家端写入 store 后，后台自动刷新
  window.addEventListener("storage", (e) => {
    if (e.key === "mybaby_store_v1" && sessionStorage.getItem(LOGIN_KEY)) location.reload();
  });
  boot();
})();
