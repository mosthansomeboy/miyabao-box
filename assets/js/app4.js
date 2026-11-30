/* ============================================================
   蜜芽宝盒 · 买家端 app4.js（第 4 段：我的 / 优惠券 / 收藏足迹 /
   地址 / 发票 / 客服 / 设置 / 登录 + 路由启动）
   ============================================================ */
(function () {
  "use strict";
  const { esc, money, img, ageOf, ageRangeText, Router, UI, Ops } = Core;
  const store = Core.store;
  const A = window.App;
  const { page, productCard, productRow, price, stars, avatar } = A;
  const I = (n, s, c) => Icons.get(n, s, c);

  const empty = (icon, text, btn) => `<div class="empty" style="padding-top:70px">${I(icon, 52, "var(--text-3)")}
    <div>${esc(text)}</div>${btn ? `<button class="btn btn-cta" style="margin-top:8px" data-act="goHome">去逛逛</button>` : ""}</div>`;

  /* ================= 1. 我的 ================= */
  function renderMine() {
    const u = store.user;
    const baby = Core.currentBaby();
    const cnt = { 待付款: 0, 待发货: 0, 待收货: 0, 待评价: 0 };
    store.orders.forEach((o) => { if (cnt[o.status] !== undefined) cnt[o.status]++; });
    const couponN = store.couponsMine.filter((c) => c.status === "可用").length;

    const opItem = (icon, name, key, n) => `<div class="op-item" data-act="goOrders" data-tab="${key}">
      <span style="position:relative">${I(icon, 23)}${n ? `<i class="badge-dot" style="top:-4px;right:-8px">${n}</i>` : ""}</span>
      <span>${name}</span></div>`;

    const body = `
      <div class="clouds"></div>
      <div style="padding-top:30px"></div>
      <div class="mine-hero">
        <div class="mine-top">
          ${avatar(u.avatar, 56)}
          <div style="flex:1">
            <div class="mt-name">${esc(u.nickname)}</div>
            <div class="mt-lv">${I("vip", 11)} ${esc(u.level)} · 积分 ${u.points}</div>
          </div>
          <button class="mt-set" data-act="goSettings">${I("setting", 21)}</button>
        </div>
        <div style="display:flex;margin-top:16px;text-align:center">
          ${[["优惠券", couponN, "goCoupons"], ["收藏", store.favorites.length, "goFav"], ["足迹", store.footprints.length, "goFoot"]]
            .map(([n, v, act]) => `<div style="flex:1" data-act="${act}">
              <div style="font-size:17px;font-weight:800">${v}</div>
              <div style="font-size:11px;color:var(--text-2)">${n}</div></div>`).join("")}
        </div>
      </div>
      <div class="baby-portal" data-act="goBabies">
        ${baby ? avatar(baby.avatar, 40) : `<span style="width:40px;height:40px;border-radius:999px;background:var(--brand-faint);color:var(--accent);display:flex;align-items:center;justify-content:center">${I("baby", 22)}</span>`}
        <div class="bp-info">
          <div class="bp-title">${I("baby", 13)} ${baby ? esc(baby.name) : "添加宝宝档案"}
            ${baby ? `<span class="tag">${ageOf(baby.birthday).text}</span>` : ""}</div>
          <div class="bp-sub">${baby && (baby.allergens || []).length
            ? `过敏史：${esc(baby.allergens.join("、"))} · 已开启过敏规避`
            : "填写生日与过敏史，自动匹配月龄好物"}</div>
        </div>
        <span class="bp-go">${I("right", 16)}</span>
      </div>
      <div class="order-portal">
        <div class="op-head">我的订单<a data-act="goOrders" data-tab="全部">全部订单 ${I("right", 11)}</a></div>
        <div class="op-grid">
          ${opItem("wallet", "待付款", "待付款", cnt.待付款)}
          ${opItem("goods", "待发货", "待发货", cnt.待发货)}
          ${opItem("truck", "待收货", "待收货", cnt.待收货)}
          ${opItem("note", "待评价", "待评价", cnt.待评价)}
        </div>
      </div>
      <div class="menu-list">
        ${[["heart", "我的收藏", store.favorites.length + " 件", "goFav"],
           ["foot", "我的足迹", store.footprints.length + " 件", "goFoot"],
           ["refund", "退款/售后", store.aftersales.length + " 单", "goAftersales"],
           ["trial", "我的试用", store.myTrials.length + " 个", "goTrials"],
           ["note", "我的笔记", store.myNotes.length + " 篇", "goMyNotes"],
           ["coupon", "优惠券", couponN + " 张可用", "goCoupons"]]
          .map(([ic, name, val, act]) => `<div class="ml-item" data-act="${act}">${I(ic, 18)}${name}
            <span class="ml-val">${val}</span>${I("right", 14, "var(--text-3)")}</div>`).join("")}
      </div>
      <div class="menu-list">
        ${[["address", "收货地址", "goAddr"], ["invoice", "发票管理", "goInvoice"],
           ["service", "客服中心", "goService"], ["setting", "设置", "goSettings"],
           ["question", "关于蜜芽宝盒", "goAbout"]]
          .map(([ic, name, act]) => `<div class="ml-item" data-act="${act}">${I(ic, 18)}${name}
            ${I("right", 14, "var(--text-3)")}</div>`).join("")}
      </div>
      <div style="text-align:center;font-size:10.5px;color:var(--text-3);padding:18px 0 24px">
        蜜芽宝盒 ${esc(DB.META.version)} · 演示原型</div>`;

    page({ tab: "mine", nav: false, body });
    A.setActions({
      goSettings: () => Router.go("#/settings"),
      goCoupons: () => Router.go("#/coupons"),
      goFav: () => Router.go("#/favorites"),
      goFoot: () => Router.go("#/footprints"),
      goBabies: () => Router.go("#/babies"),
      goOrders: (t) => Router.go("#/orders?tab=" + encodeURIComponent(t.dataset.tab)),
      goAftersales: () => Router.go("#/aftersales"),
      goTrials: () => Router.go("#/trial?tab=mine"),
      goMyNotes: () => Router.go("#/community"),
      goAddr: () => Router.go("#/address"),
      goInvoice: () => Router.go("#/invoice"),
      goService: () => Router.go("#/service"),
      goAbout: () => UI.dialog({ title: "关于蜜芽宝盒", okText: "知道了", wide: true,
        html: `<div style="font-size:12.5px;line-height:1.9">
          <b>蜜芽宝盒 ${esc(DB.META.version)}</b><br>云朵奶感 · 柔雾粉的母婴精选商城<br><br>
          <span style="color:var(--text-2)">${esc(DB.META.copyright)}</span><br>
          <span style="color:var(--text-2)">本原型为产品方案的可交互演示，数据保存在本机浏览器，不含真实交易。</span></div>` }),
    });
  }

  /* ================= 2. 优惠券 ================= */
  function couponCard(c, mode) {
    const d = Core.COUPONS.find((x) => x.id === (c.id || c));
    if (!d) return "";
    const used = mode === "已使用" || (c.status && c.status !== "可用");
    return `<div class="coupon-card ${used ? "used" : ""}">
      <div class="cc-left"><div class="cc-amount"><span class="yen">¥</span>${d.amount}</div>
        <div class="cc-min">满 ${d.min} 可用</div></div>
      <div class="cc-right">
        <div class="cc-title">${esc(d.title)}</div>
        <div class="cc-scope">${esc(d.scope)} · ${esc(d.type)}券</div>
        <div class="cc-row"><span class="cc-date">有效期至 2026-12-31</span>
          <button class="btn ${used ? "btn-ghost" : "btn-soft"}" style="height:28px;font-size:12px;padding:0 14px;margin-left:auto"
            data-act="${mode === "center" ? "claim" : used ? "noop" : "use"}" data-id="${d.id}">
            ${mode === "center" ? (store.couponsMine.some((m) => m.id === d.id) ? "已领取" : "领取") : used ? "已失效" : "去使用"}</button>
        </div>
      </div></div>`;
  }

  function renderCoupons(query) {
    const tab = (query && query.tab) || "可用";
    const mine = store.couponsMine;
    const list = tab === "领券中心"
      ? Core.COUPONS
      : mine.filter((c) => (tab === "可用" ? c.status === "可用" : c.status !== "可用"))
        .map((c) => Object.assign({}, Core.COUPONS.find((x) => x.id === c.id) || {}, c));
    const body = `
      <div class="order-tabs">
        ${["可用", "已使用", "领券中心"].map((t) => `<button class="${t === tab ? "on" : ""}" data-act="ctab" data-t="${t}">${t}</button>`).join("")}
      </div>
      ${tab === "领券中心" ? `<div class="tip-card" style="margin:12px 14px">${I("gift", 14)} 新客礼包：首单可用 ¥20 无门槛券，记得先领再下单。</div>` : ""}
      ${list.length
        ? list.map((c) => tab === "领券中心" ? couponCard(c, "center") : couponCard(c, tab)).join("")
        : empty("coupon", "暂无优惠券")}
      <div style="height:16px"></div>`;
    page({ nav: { title: "优惠券" }, body });
    A.setActions({
      ctab: (t) => Router.go("#/coupons?tab=" + encodeURIComponent(t.dataset.t)),
      claim: (t) => {
        const r = Ops.claimCoupon(t.dataset.id);
        UI.toast(r.ok ? "领取成功，已放入卡包" : r.msg, r.ok ? "checkCircle" : "alert");
        renderCoupons({ tab: "领券中心" });
      },
      use: () => Router.reset("#/home"),
      noop: () => UI.toast("该券已使用或已过期", "alert"),
    });
  }

  /* ================= 3. 收藏 / 足迹 ================= */
  function renderFavorites() {
    const list = store.favorites.map((id) => Core.getProduct(id)).filter(Boolean);
    page({
      nav: { title: "我的收藏", act: list.length ? `<button data-act="clear">${I("trash", 18)}</button>` : "" },
      body: list.length ? `<div class="product-grid">${list.map(productCard).join("")}</div>` : empty("heart", "还没有收藏的商品", true),
    });
    A.setActions({
      goDetail: (t) => Router.go("#/detail/" + t.dataset.id),
      quickAdd: (t) => A.quickAdd(t.dataset.id),
      goHome: () => Router.reset("#/home"),
      clear: () => UI.dialog({ title: "清空收藏", html: "确定清空全部收藏吗？", okText: "清空", cancelText: "取消", danger: true,
        onOk() { store.favorites = []; Core.save(); renderFavorites(); } }),
    });
  }
  function renderFootprints() {
    const list = store.footprints.map((id) => Core.getProduct(id)).filter(Boolean);
    page({
      nav: { title: "我的足迹", act: list.length ? `<button data-act="clear">${I("trash", 18)}</button>` : "" },
      body: list.length ? `<div class="product-grid">${list.map(productCard).join("")}</div>` : empty("foot", "还没有浏览记录", true),
    });
    A.setActions({
      goDetail: (t) => Router.go("#/detail/" + t.dataset.id),
      quickAdd: (t) => A.quickAdd(t.dataset.id),
      goHome: () => Router.reset("#/home"),
      clear: () => { store.footprints = []; Core.save(); renderFootprints(); },
    });
  }

  /* ================= 4. 地址 ================= */
  function renderAddresses() {
    const body = `
      ${store.addresses.map((a) => `<div class="card" style="margin:12px 14px 0" data-act="edit" data-id="${a.id}">
        <div class="addr-card">${I("location", 18)}
          <div style="flex:1">
            <div class="ac-name">${esc(a.name)}<em>${esc(a.phone)}</em>
              ${a.isDefault ? '<span class="ac-tag">默认</span>' : `<span class="tag tag-gray" style="margin-left:6px">${esc(a.tag || "家")}</span>`}</div>
            <div class="ac-addr">${esc(a.addr)}</div>
          </div>
          ${I("edit", 15, "var(--text-3)")}
        </div>
      </div>`).join("")}
      <div style="padding:16px 14px"><button class="btn btn-line btn-block" data-act="add">${I("plus", 15)} 新增收货地址</button></div>
      <div class="tip-card" style="margin:0 14px">${I("shield", 14)} 地址信息仅用于订单履约，可在订单完成后随时删除。</div>`;
    page({ nav: { title: "收货地址" }, body });
    A.setActions({
      edit: (t) => Router.go("#/address/" + t.dataset.id),
      add: () => Router.go("#/address/new"),
    });
  }

  function renderAddressEdit(params) {
    const isNew = params.id === "new";
    const a = isNew
      ? { id: "a" + Date.now().toString(36), name: "", phone: "", tag: "家", addr: "", isDefault: store.addresses.length === 0 }
      : store.addresses.find((x) => x.id === params.id);
    if (!a) { Router.reset("#/address"); return; }
    let d = JSON.parse(JSON.stringify(a));

    const body = () => `
      <div class="form-item">
        <div class="form-row"><label>收货人</label><input id="ad-name" placeholder="请输入姓名" value="${esc(d.name)}"></div>
        <div class="form-row"><label>手机号</label><input id="ad-phone" placeholder="请输入手机号" value="${esc(d.phone)}"></div>
        <div class="form-row" style="align-items:flex-start;padding-top:14px"><label style="padding-top:2px">详细地址</label>
          <textarea id="ad-addr" placeholder="省市区 + 街道门牌" style="flex:1;text-align:right;height:64px;font-size:13.5px;line-height:1.6">${esc(d.addr)}</textarea></div>
        <div class="form-row"><label>标签</label>
          <div style="margin-left:auto;display:flex;gap:8px">
            ${["家", "公司", "父母家"].map((t) => `<button class="cp-chip ${d.tag === t ? "on" : ""}" data-tag="${t}">${t}</button>`).join("")}
          </div></div>
        <div class="form-row"><label>设为默认</label>
          <span class="switch ${d.isDefault ? "on" : ""}" id="ad-def" style="margin-left:auto"></span></div>
      </div>
      <div class="tip-card" style="margin:12px 14px">${I("phone", 14)} 手机号仅用于配送联系，原型演示请勿填写真实信息。</div>`;

    page({ nav: { title: isNew ? "新增地址" : "编辑地址" }, body: body(),
      foot: `<div class="cart-bar" style="justify-content:center">
        <button class="btn btn-cta btn-block" data-act="save">保存地址</button></div>` });

    A.setActions({
      save: () => {
        d.name = (document.getElementById("ad-name").value || "").trim();
        d.phone = (document.getElementById("ad-phone").value || "").trim();
        d.addr = (document.getElementById("ad-addr").value || "").trim();
        if (!d.name) { UI.toast("请填写收货人", "user"); return; }
        if (!/^1[3-9]\d{9}$/.test(d.phone) && !d.phone.includes("*")) { UI.toast("手机号格式不正确", "phone"); return; }
        if (d.addr.length < 8) { UI.toast("详细地址至少 8 个字", "location"); return; }
        if (d.isDefault) store.addresses.forEach((x) => { x.isDefault = false; });
        const idx = store.addresses.findIndex((x) => x.id === d.id);
        if (idx >= 0) store.addresses[idx] = d; else store.addresses.push(d);
        Core.save();
        UI.toast("地址已保存", "checkCircle");
        Router.back();
      },
    });

    document.getElementById("ad-def").addEventListener("click", (e) => {
      d.name = (document.getElementById("ad-name").value || "").trim();
      d.phone = (document.getElementById("ad-phone").value || "").trim();
      d.addr = (document.getElementById("ad-addr").value || "").trim();
      d.isDefault = !d.isDefault;
      e.currentTarget.classList.toggle("on", d.isDefault);
    });
    document.querySelectorAll("[data-tag]").forEach((b) => b.addEventListener("click", () => {
      d.name = (document.getElementById("ad-name").value || "").trim();
      d.phone = (document.getElementById("ad-phone").value || "").trim();
      d.addr = (document.getElementById("ad-addr").value || "").trim();
      d.tag = b.dataset.tag;
      document.querySelectorAll("[data-tag]").forEach((x) => x.classList.toggle("on", x === b));
    }));
  }

  /* ================= 5. 发票 ================= */
  function renderInvoice() {
    const body = `
      <div class="form-item">
        <div class="form-row"><label>抬头类型</label>
          <div style="margin-left:auto;display:flex;gap:8px" id="inv-type">
            <button class="cp-chip on" data-t="个人">个人</button>
            <button class="cp-chip" data-t="单位">单位</button></div></div>
        <div class="form-row"><label>发票抬头</label><input id="inv-title" placeholder="个人姓名或单位名称"></div>
        <div class="form-row"><label>税号</label><input id="inv-no" placeholder="单位抬头需填写"></div>
      </div>
      <div class="card" style="margin:12px 14px 0;padding:14px 16px">
        <div style="font-size:13px;font-weight:700;margin-bottom:8px">开票说明</div>
        <div style="font-size:12px;color:var(--text-2);line-height:1.8">
          · 支持电子普通发票，订单完成后 24 小时内开具<br>
          · 发票金额为实付金额，不含优惠券抵扣部分<br>
          · 育儿服务类商品按国家规定税率开票</div>
      </div>
      <div style="padding:16px 14px"><button class="btn btn-cta btn-block" data-act="save">保存开票信息</button></div>`;
    page({ nav: { title: "发票管理" }, body });
    A.setActions({
      save: () => {
        const t = (document.getElementById("inv-title").value || "").trim();
        if (!t) { UI.toast("请填写发票抬头", "invoice"); return; }
        UI.toast("开票信息已保存", "checkCircle");
      },
    });
    document.getElementById("inv-type").addEventListener("click", (e) => {
      const b = e.target.closest("[data-t]");
      if (!b) return;
      document.querySelectorAll("#inv-type .cp-chip").forEach((x) => x.classList.toggle("on", x === b));
    });
  }

  /* ================= 6. 客服中心 ================= */
  function renderService() {
    const faqs = [
      ["过敏了怎么申请售后？", "进入「我的-订单」，选择对应订单点击「申请售后」→「过敏售后」，上传宝宝症状照片与就诊记录，审核通过后全额退款（含运费）。"],
      ["纸尿裤拆封了还能退吗？", "密封包装合理拆封后 7 天内未使用可退（如只试用 2-3 片）；已使用超过 1/3 或影响二次销售的不支持无理由退货。"],
      ["怎么修改宝宝档案？", "「我的-宝宝档案」选择宝宝点编辑，生日修改后月龄自动重算，过敏史变更会立即影响商品过敏提醒。"],
      ["优惠券可以叠加吗？", "同一订单仅可使用 1 张平台券，可与店铺活动价、秒杀价叠加；运费券单独计算。"],
      ["奶粉怎么转段？", "新旧奶粉按 1/4 → 1/2 → 2/3 混合过渡 5-7 天，转段期间不建议同时新增辅食种类。"],
    ];
    const body = `
      <div class="card" style="margin:12px 14px 0;padding:16px;display:flex;gap:10px;align-items:center">
        <span style="width:44px;height:44px;border-radius:14px;background:var(--brand-faint);color:var(--accent);
          display:flex;align-items:center;justify-content:center">${I("service", 24)}</span>
        <div style="flex:1">
          <div style="font-size:14px;font-weight:700">蜜芽育儿师在线</div>
          <div style="font-size:11.5px;color:var(--text-2);margin-top:2px">9:00-22:00 · 平均 1 分钟响应</div>
        </div>
        <button class="btn btn-cta" style="height:34px;font-size:13px" data-act="chat">去咨询</button>
      </div>
      <div class="sec-head"><span class="sec-title" style="font-size:15px">常见问题</span></div>
      <div class="card" style="margin:0 14px">
        ${faqs.map(([q, a], i) => `<div class="faq-item" data-i="${i}" style="padding:14px 16px;border-bottom:1px solid var(--line);cursor:pointer">
          <div style="display:flex;align-items:center;gap:8px;font-size:13.5px">
            <b style="color:var(--accent)">Q</b>${esc(q)}<span style="margin-left:auto;color:var(--text-3)">${I("down", 14)}</span></div>
          <div class="faq-a" style="display:none;font-size:12.5px;color:var(--text-2);line-height:1.8;margin-top:8px;padding-left:18px">${esc(a)}</div>
        </div>`).join("")}
      </div>
      <div class="menu-list">
        <div class="ml-item" data-act="aftersales">${I("refund", 18)}售后申请与进度${I("right", 14, "var(--text-3)")}</div>
        <div class="ml-item" data-act="call">${I("phone", 18)}电话客服 400-800-1234${I("right", 14, "var(--text-3)")}</div>
        <div class="ml-item" data-act="trial">${I("trial", 18)}试用与晒单规则${I("right", 14, "var(--text-3)")}</div>
      </div>
      <div style="height:20px"></div>`;
    page({ nav: { title: "客服中心" }, body });
    A.setActions({
      chat: () => Router.go("#/chat/chat1"),
      aftersales: () => Router.go("#/aftersales"),
      trial: () => Router.go("#/trial"),
      call: () => UI.dialog({ title: "电话客服", okText: "知道了",
        html: "客服热线 400-800-1234<br><span style='color:var(--text-2)'>服务时间 9:00-22:00（演示号码）</span>" }),
    });
    document.querySelectorAll(".faq-item").forEach((el) => el.addEventListener("click", () => {
      const a = el.querySelector(".faq-a");
      a.style.display = a.style.display === "none" ? "block" : "none";
    }));
  }

  /* ================= 7. 设置 ================= */
  function renderSettings() {
    const dark = store.theme === "dark";
    const body = `
      <div class="card" style="margin:12px 14px 0">
        <div class="set-row">${I("moon", 18)}深色模式
          <span class="switch ${dark ? "on" : ""}" data-act="dark" style="margin-left:auto"></span></div>
        <div class="set-row" style="border-top:1px solid var(--line)">${I("baby", 18)}当前宝宝
          <span class="sr-val" data-act="goBabies">${esc(Core.currentBaby().name)} · ${ageOf(Core.currentBaby().birthday).text} ${I("right", 12)}</span></div>
      </div>
      <div class="card" style="margin:12px 14px 0;padding:14px 16px">
        <div style="font-size:13px;font-weight:700;margin-bottom:4px">首页专区主题</div>
        <div style="font-size:11.5px;color:var(--text-2)">切换后仅改变品牌色，深色模式与主题可叠加</div>
        <div class="chip-pool" data-act="zoneWrap">
          ${[["all", "推荐"], ["girl", "女宝"], ["boy", "男宝"], ["mom", "孕妈"]].map(([k, n]) =>
            `<button class="cp-chip ${(store.zone || "all") === k ? "on" : ""}" data-zone="${k}">${n}</button>`).join("")}
        </div>
      </div>
      <div class="card" style="margin:12px 14px 0">
        <div class="set-row">${I("bell", 18)}消息推送
          <span class="switch on" data-act="push" style="margin-left:auto"></span></div>
        <div class="set-row" style="border-top:1px solid var(--line)">${I("shield", 18)}过敏提醒
          <span class="switch on" data-act="push" style="margin-left:auto"></span></div>
      </div>
      <div class="menu-list">
        <div class="ml-item" data-act="clearCache">${I("refresh", 18)}清除缓存<span class="ml-val">12.8 MB</span></div>
        <div class="ml-item" data-act="privacy">${I("lock", 18)}隐私政策${I("right", 14, "var(--text-3)")}</div>
        <div class="ml-item" data-act="reset">${I("trash", 18)}重置演示数据${I("right", 14, "var(--text-3)")}</div>
        <div class="ml-item" data-act="admin">${I("grid", 18)}进入运营后台${I("right", 14, "var(--text-3)")}</div>
      </div>
      <div style="text-align:center;font-size:11px;color:var(--text-3);padding:18px 0">${esc(DB.META.version)}</div>`;

    page({ nav: { title: "设置" }, body });
    A.setActions({
      dark: (t) => {
        const next = store.theme === "dark" ? "light" : "dark";
        Ops.setTheme(next);
        t.classList.toggle("on", next === "dark");
        applyAppearance();
        UI.toast(next === "dark" ? "已切换深色模式" : "已切换浅色模式", next === "dark" ? "moon" : "sun");
      },
      zoneWrap: (t, e) => {
        const b = e.target.closest("[data-zone]");
        if (!b) return;
        const z = b.dataset.zone;
        Ops.setZone(z);
        applyAppearance();
        document.querySelectorAll("[data-zone]").forEach((n) => n.classList.toggle("on", n.dataset.zone === z));
        UI.toast("已切换专区主题，返回首页查看", "heart");
      },
      push: (t) => t.classList.toggle("on"),
      goBabies: () => Router.go("#/babies"),
      clearCache: () => { UI.toast("缓存已清理", "checkCircle"); },
      privacy: () => UI.dialog({ title: "隐私政策", okText: "知道了", wide: true,
        html: `<div style="font-size:12.5px;line-height:1.9;color:var(--text-2)">${esc(DB.META.privacy)}</div>` }),
      reset: () => UI.dialog({ title: "重置演示数据", okText: "确认重置", cancelText: "取消", danger: true,
        html: "将清空本机保存的购物车、订单、宝宝档案等所有改动，恢复到初始演示状态。",
        onOk() { Core.reset(); setTimeout(() => location.reload(), 200); } }),
      admin: () => { window.open("admin.html", "_blank"); },
    });
  }

  /* ================= 8. 登录 ================= */
  function renderLogin() {
    let seconds = 0;
    const body = `
      <div style="padding:52px 26px 0">
        <div style="width:64px;height:64px;border-radius:20px;background:linear-gradient(135deg,var(--brand),var(--accent));
          display:flex;align-items:center;justify-content:center;color:#fff;box-shadow:var(--sh-cta)">${I("heartFill", 32, "#fff")}</div>
        <div style="font-size:23px;font-weight:800;margin-top:18px">欢迎回来</div>
        <div style="font-size:12.5px;color:var(--text-2);margin-top:6px">登录后可同步宝宝档案、订单与优惠券</div>
        <div class="form-item" style="margin:26px 0 0">
          <div class="form-row"><label>手机号</label><input id="lg-phone" placeholder="请输入手机号" value="138 0000 6621"></div>
          <div class="form-row"><label>验证码</label>
            <input id="lg-code" placeholder="6 位验证码">
            <button class="btn btn-soft" id="lg-send" style="height:30px;font-size:12px;padding:0 12px">获取验证码</button></div>
        </div>
        <button class="btn btn-cta btn-block" style="margin-top:22px" data-act="login">登录 / 注册</button>
        <div style="font-size:11px;color:var(--text-3);text-align:center;margin-top:14px;line-height:1.7">
          登录即代表同意《用户协议》与《隐私政策》<br>原型演示：任意 6 位数字即可登录</div>
      </div>`;
    page({ nav: { title: "", act: `<button data-act="skip">跳过</button>` }, body });
    A.setActions({
      login: () => {
        const code = (document.getElementById("lg-code").value || "").trim();
        if (!/^\d{6}$/.test(code)) { UI.toast("请输入 6 位数字验证码", "lock"); return; }
        store.logged = true; Core.save();
        UI.toast("登录成功", "checkCircle");
        setTimeout(() => Router.reset("#/mine"), 300);
      },
      skip: () => Router.reset("#/home"),
    });
    const btn = document.getElementById("lg-send");
    btn.addEventListener("click", () => {
      if (seconds > 0) return;
      seconds = 60;
      btn.textContent = `${seconds}s`;
      btn.classList.add("btn-disabled");
      const t = setInterval(() => {
        seconds -= 1;
        btn.textContent = seconds > 0 ? `${seconds}s` : "获取验证码";
        if (seconds <= 0) { clearInterval(t); btn.classList.remove("btn-disabled"); }
      }, 1000);
      UI.toast("验证码已发送（演示：任意 6 位）", "send");
    });
  }

  /* ================= 路由注册（买家端全量） ================= */
  Router.on("home", A.renderHome);
  Router.on("search", A.renderSearch);
  Router.on("category", A.renderCategory);
  Router.on("category/:cat", A.renderCategory);
  Router.on("detail/:id", A.renderDetail);
  Router.on("aiguide", A.renderAiGuide);
  Router.on("agent/:key", A.renderAgent);
  Router.on("scan", A.renderScan);
  Router.on("notice/:id", A.renderNotice);
  Router.on("coupons", renderCoupons);
  Router.on("favorites", renderFavorites);
  Router.on("footprints", renderFootprints);
  Router.on("address", renderAddresses);
  Router.on("address/:id", renderAddressEdit);
  Router.on("invoice", renderInvoice);
  Router.on("service", renderService);
  Router.on("settings", renderSettings);
  Router.on("login", renderLogin);
  Router.on("mine", renderMine);
  Router.on("*", () => Router.reset("#/home"));

  /* ================= 外观同步 + 启动 ================= */
  function applyAppearance() {
    const b = document.body;
    b.dataset.theme = Core.store.theme === "dark" ? "dark" : "light";
    b.dataset.zone = Core.store.zone || "all";
  }
  Core.on("appearance", applyAppearance);
  applyAppearance();

  function tick() {
    const el = document.getElementById("sb-time");
    if (!el) return;
    const d = new Date();
    el.textContent = `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;
  }
  tick();
  setInterval(tick, 15000);

  // 双端联动：后台写入 store 后，买家端自动刷新
  window.addEventListener("storage", (e) => {
    if (e.key === "mybaby_store_v1") location.reload();
  });

  Router.start();
})();
