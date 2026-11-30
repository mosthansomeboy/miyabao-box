/* ============================================================
   蜜芽宝盒 · 买家端 app2.js（第 2 段：购物车 / 结算 / 支付 / 订单 / 售后）
   依赖 app.js 暴露的 window.App.page / setActions
   ============================================================ */
(function () {
  "use strict";
  const { esc, money, img, ageOf, ageRangeText, Router, UI, Ops, ORDER_ACTIONS } = Core;
  const store = Core.store;
  const A = window.App;
  const { page, productRow, price, stars, avatar } = A;
  const I = (n, s, c) => Icons.get(n, s, c);

  /* ================= 金额与明细工具 ================= */
  const couponDef = (id) => Core.COUPONS.find((c) => c.id === id) || null;

  function skuOf(l) {
    const p = Core.getProduct(l.pid);
    if (!p) return null;
    return p.skus.find((s) => s.name === l.sku) || p.skus[0] || null;
  }
  function lineAmount(l) {
    const s = skuOf(l);
    return (s ? s.price : l.price || 0) * l.qty;
  }
  function calcAmount(items, couponId) {
    const goods = Math.round(items.reduce((s, l) => s + lineAmount(l), 0) * 100) / 100;
    const def = couponDef(couponId);
    const cut = def ? Math.min(def.amount, goods) : 0;
    const freight = goods >= 99 || goods === 0 ? 0 : 8;
    return { goods, cut, freight, pay: Math.round((goods - cut + freight) * 100) / 100 };
  }
  function countOf(items) { return items.reduce((s, l) => s + l.qty, 0); }

  /* ================= 收银台 ================= */
  function cashier(amount, onPaid) {
    const opt = (key, name, desc, color, icon) => `
      <div class="pay-opt ${key === "微信支付" ? "on" : ""}" data-pay="${key}">
        <span class="po-ico" style="background:${color}">${I(icon, 18, "#fff")}</span>
        <div style="flex:1"><div>${name}</div>
          <div style="font-size:11px;color:var(--text-2)">${desc}</div></div>
        <span class="ck-check ${key === "微信支付" ? "on" : ""}">${I("check", 13, "#fff")}</span>
      </div>`;
    const d = UI.dialog({
      title: "收银台",
      okText: `确认支付 ¥${money(amount)}`,
      cancelText: "稍后支付",
      html: `<div style="text-align:center;margin-bottom:8px">
          <div style="font-size:11.5px;color:var(--text-2)">应付金额</div>
          <i class="price" style="font-size:30px"><span class="yen">¥</span>${money(amount)}</i>
        </div>
        <div style="margin:8px -18px 0;border-top:1px solid var(--line)">
          ${opt("微信支付", "微信支付", "推荐 · 支持零钱与银行卡", "#4E9E6B", "wallet")}
          ${opt("支付宝", "支付宝", "花呗分期可用", "#4E97BC", "wallet")}
          ${opt("余额支付", "蜜芽余额", "可用 ¥520.00", "#C98A3B", "vip")}
        </div>`,
      onOk(mask) {
        const picked = mask.querySelector(".pay-opt.on");
        onPaid(picked ? picked.dataset.pay : "微信支付");
      },
    });
    d.el.addEventListener("click", (e) => {
      const o = e.target.closest(".pay-opt");
      if (!o) return;
      d.el.querySelectorAll(".pay-opt").forEach((n) => {
        n.classList.toggle("on", n === o);
        n.querySelector(".ck-check").classList.toggle("on", n === o);
      });
    });
  }

  /* ================= 1. 购物车 ================= */
  function renderCart() {
    // 清理失效行（商品下架/被审核删除）
    store.cart = store.cart.filter((l) => {
      const p = Core.getProduct(l.pid);
      return p && !p.off && p.status !== "待审核";
    });

    if (!store.cart.length) {
      page({
        tab: "cart", nav: { title: "购物车" },
        body: `<div class="empty" style="padding-top:90px">${I("cart", 56, "var(--text-3)")}
          <div>购物车还是空的<br><span style="font-size:12px;color:var(--text-3)">去挑点宝宝好物吧</span></div>
          <button class="btn btn-cta" style="margin-top:8px" data-act="goHome">去逛逛</button></div>`,
      });
      A.setActions({ goHome: () => Router.reset("#/home") });
      return;
    }

    // 按品牌分组
    const groups = [];
    const map = {};
    store.cart.forEach((l, i) => {
      const p = Core.getProduct(l.pid);
      if (!map[p.brand]) { map[p.brand] = { brand: p.brand, rows: [] }; groups.push(map[p.brand]); }
      map[p.brand].rows.push({ l, i, p });
    });

    const sel = store.cart.filter((l) => l.sel !== false);
    const sum = sel.reduce((s, l) => s + lineAmount(l), 0);
    const allSel = sel.length === store.cart.length;

    const body = `
      <div class="cart-coupon" data-act="claimCoupon">
        <span style="color:var(--accent)">${I("coupon", 17)}</span>
        <div style="flex:1;font-size:12.5px">
          <b>满 199 减 30</b>　<span style="color:var(--text-2)">${sum >= 199
            ? "已满 199，本单可用"
            : `再买 ¥${money(199 - sum)} 可用`}</span></div>
        <span class="tag">${sum >= 199 ? "去领券" : "去凑单"}</span>
      </div>
      ${groups.map((g) => `
        <div class="cart-shop">
          <div class="cart-head">${I("shield", 14, "var(--accent)")} ${esc(g.brand)} 旗舰店
            <span class="cart-brand-pick" data-act="brandPick" data-brand="${esc(g.brand)}">领券 ${I("right", 11)}</span></div>
          ${g.rows.map(({ l, i, p }) => {
            const sku = skuOf(l) || { price: l.price, stock: 0, age: [0, 36] };
            const out = sku.stock <= 0;
            const bm = ageOf(Core.currentBaby().birthday).months;
            const mismatch = !out && bm >= 0 && sku.age && sku.age[0] >= 0 && (bm < sku.age[0] || bm > sku.age[1]);
            return `<div class="cart-item ${out ? "out" : ""}">
              <span class="ck-check ${l.sel !== false && !out ? "on" : ""}" data-act="toggleItem" data-i="${i}">${I("check", 12, "#fff")}</span>
              ${img(sku.img || p.imgs[0], "", "goods")}
              <div class="ci-info" data-act="goDetail" data-id="${p.id}">
                <div class="ci-name ellip-2">${esc(p.name)}</div>
                <div class="ci-sku">${esc(l.sku)}${out ? `<span class="ci-tag">缺货</span>` : ""}
                  ${mismatch ? `<span style="color:var(--warn)">月龄不匹配</span>` : ""}</div>
                <div class="ci-row">
                  <i class="price ci-price"><span class="yen">¥</span>${money(sku.price)}</i>
                  <div class="qty-stepper" style="margin-left:auto">
                    <button data-act="minus" data-i="${i}">${I("minus", 14)}</button>
                    <b>${l.qty}</b>
                    <button data-act="plus" data-i="${i}">${I("plus", 14)}</button>
                  </div>
                </div>
              </div>
            </div>`;
          }).join("")}
        </div>`).join("")}
      <div class="tip-card" style="margin:0 14px 14px">${I("insure", 14)}
        合理拆封可退：纸尿裤/湿巾等密封包装拆封后 7 天内未使用仍可退，过敏可凭诊断全额退。</div>
      <div style="height:6px"></div>`;

    const foot = `<div class="cart-bar">
      <div class="cb-all" data-act="toggleAll">
        <span class="ck-check ${allSel ? "on" : ""}">${I("check", 12, "#fff")}</span>全选</div>
      <div class="cb-sum">合计 <i class="price"><span class="yen">¥</span>${money(sum)}</i>
        <div style="font-size:11px;color:var(--text-3)">已选 ${countOf(sel)} 件</div></div>
      <button class="btn btn-cta ${sel.length ? "" : "btn-disabled"}" data-act="goCheckout">去结算</button>
    </div>`;

    page({ tab: "cart", nav: { title: `购物车 (${countOf(store.cart)})` }, body, foot });
    A.setActions({
      goHome: () => Router.reset("#/home"),
      goDetail: (t) => Router.go("#/detail/" + t.dataset.id),
      claimCoupon: () => { const r = Ops.claimCoupon("cp1"); UI.toast(r.ok ? "满 199 减 30 已领取" : r.msg, r.ok ? "checkCircle" : "alert"); if (r.ok) renderCart(); },
      brandPick: () => UI.toast("店铺券已自动匹配最优", "coupon"),
      toggleItem: (t) => {
        const i = +t.dataset.i;
        const sku = skuOf(store.cart[i]);
        if (sku && sku.stock <= 0) { UI.toast("该规格缺货，先去逛逛别的", "alert"); return; }
        store.cart[i].sel = store.cart[i].sel === false;
        Core.save(); renderCart();
      },
      toggleAll: () => {
        const next = !(store.cart.every((l) => l.sel !== false));
        store.cart.forEach((l) => { l.sel = next; });
        Core.save(); renderCart();
      },
      plus: (t) => { const i = +t.dataset.i; Ops.setCartQty(i, store.cart[i].qty + 1); renderCart(); },
      minus: (t) => {
        const i = +t.dataset.i;
        if (store.cart[i].qty <= 1) {
          UI.dialog({ title: "移出购物车？", html: "确定要删除这件商品吗？", okText: "删除", cancelText: "再想想", danger: true,
            onOk() { Ops.removeCart(i); UI.toast("已移出购物车", "trash"); renderCart(); } });
          return;
        }
        Ops.setCartQty(i, store.cart[i].qty - 1); renderCart();
      },
      goCheckout: () => {
        const picked = store.cart.filter((l) => l.sel !== false);
        if (!picked.length) { UI.toast("请先勾选要结算的商品", "alert"); return; }
        Core.tempCheckout = { items: picked.map((l) => ({ pid: l.pid, sku: l.sku, qty: l.qty })), fromCart: true };
        Router.go("#/checkout");
      },
    });
  }

  /* ================= 2. 结算 ================= */
  function renderCheckout() {
    const draft = Core.tempCheckout;
    if (!draft || !draft.items || !draft.items.length) { Router.reset("#/cart"); return; }
    const items = draft.items;
    let addrId = draft.addrId || (store.addresses.find((a) => a.isDefault) || store.addresses[0] || {}).id;
    let couponId = draft.couponId || null;
    let payType = draft.payType || "微信支付";
    let remark = draft.remark || "";
    let invoice = draft.invoice || "不需要";

    const addr = store.addresses.find((a) => a.id === addrId) || store.addresses[0];
    const usable = Ops.usableCoupons(calcAmount(items).goods, items);
    if (couponId && !usable.some((c) => c.id === couponId)) couponId = null;
    const amt = calcAmount(items, couponId);

    const body = `
      <div class="card" style="margin:12px 14px 0" data-act="pickAddr">
        <div class="addr-card">
          ${I("location", 18)}
          <div style="flex:1">
            <div class="ac-name">${esc(addr.name)}<em>${esc(addr.phone)}</em>
              ${addr.isDefault ? '<span class="ac-tag">默认</span>' : ""}</div>
            <div class="ac-addr">${esc(addr.addr)}</div>
          </div>
          ${I("right", 15, "var(--text-3)")}
        </div>
      </div>
      <div class="cart-shop">
        <div class="cart-head">${I("goods", 14, "var(--accent)")} 共 ${countOf(items)} 件商品</div>
        ${items.map((l) => {
          const p = Core.getProduct(l.pid), sku = skuOf(l);
          return `<div class="cart-item" style="padding:8px 0">
            ${img((sku && sku.img) || p.imgs[0], "", "goods")}
            <div class="ci-info">
              <div class="ci-name ellip-2">${esc(p.name)}</div>
              <div class="ci-sku">${esc(l.sku)} × ${l.qty}</div>
            </div>
            <i class="price" style="font-size:15px">¥${money(sku ? sku.price : l.price)}</i>
          </div>`;
        }).join("")}
      </div>
      <div class="card" style="margin:12px 14px 0">
        <div class="settle-list">
          <div class="cs-item2" data-act="pickCoupon">
            <span style="color:var(--accent)">${I("coupon", 15)}</span>优惠券
            <span class="v" style="color:${couponId ? "var(--accent)" : "var(--text-2)"}">
              ${couponId ? `-¥${money(amt.cut)}` : usable.length ? `${usable.length} 张可用` : "暂无可用"} ${I("right", 13)}</span>
          </div>
          <div class="cs-item2"><span style="color:var(--accent)">${I("truck", 15)}</span>运费
            <span class="v">${amt.freight ? `¥${money(amt.freight)}` : "包邮"}</span></div>
          <div class="cs-item2" data-act="pickInvoice"><span style="color:var(--accent)">${I("invoice", 15)}</span>发票
            <span class="v">${esc(invoice)} ${I("right", 13)}</span></div>
        </div>
      </div>
      <div class="card" style="margin:12px 14px 0">
        <div class="pay-opt ${payType === "微信支付" ? "on" : ""}" data-pay="微信支付">
          <span class="po-ico" style="background:#4E9E6B">${I("wallet", 18, "#fff")}</span>
          <div style="flex:1">微信支付<div style="font-size:11px;color:var(--text-2)">推荐使用</div></div>
          <span class="ck-check ${payType === "微信支付" ? "on" : ""}">${I("check", 13, "#fff")}</span></div>
        <div class="pay-opt ${payType === "支付宝" ? "on" : ""}" data-pay="支付宝">
          <span class="po-ico" style="background:#4E97BC">${I("wallet", 18, "#fff")}</span>
          <div style="flex:1">支付宝<div style="font-size:11px;color:var(--text-2)">花呗分期可用</div></div>
          <span class="ck-check ${payType === "支付宝" ? "on" : ""}">${I("check", 13, "#fff")}</span></div>
      </div>
      <div class="form-item">
        <div class="form-row"><label>订单备注</label>
          <input id="ck-remark" placeholder="选填，如：放门口" value="${esc(remark)}"></div>
      </div>
      <div class="tip-card" style="margin:12px 14px 16px">${I("shield", 14)}
        过敏包退：宝宝食用/接触后出现过敏反应，上传就诊记录可全额退款，运费由平台承担。</div>`;

    const foot = `<div class="cart-bar">
      <div class="cb-sum" style="text-align:left">合计 <i class="price"><span class="yen">¥</span>${money(amt.pay)}</i>
        <div style="font-size:11px;color:var(--text-3)">已优惠 ¥${money(amt.cut)} · 含运费 ¥${money(amt.freight)}</div></div>
      <button class="btn btn-cta" data-act="submit">提交订单</button>
    </div>`;

    page({ nav: { title: "确认订单" }, body, foot });
    A.setActions({
      pickAddr: () => {
        UI.sheet({
          title: "选择收货地址",
          html: `<div>${store.addresses.map((a) => `
            <div class="addr-card" data-aid="${a.id}" style="border-bottom:1px solid var(--line)">
              ${I("location", 17)}
              <div style="flex:1"><div class="ac-name">${esc(a.name)}<em>${esc(a.phone)}</em></div>
                <div class="ac-addr">${esc(a.addr)}</div></div>
              <span class="ck-check ${a.id === addrId ? "on" : ""}">${I("check", 12, "#fff")}</span>
            </div>`).join("")}</div>
            <div style="padding:14px 16px">
              <button class="btn btn-line btn-block" data-add>+ 新增收货地址</button></div>`,
          onMount(el, close) {
            el.addEventListener("click", (e) => {
              const row = e.target.closest("[data-aid]");
              if (row) {
                draft.addrId = row.dataset.aid; Core.tempCheckout = draft;
                close(); renderCheckout(); return;
              }
              if (e.target.closest("[data-add]")) { close(); Router.go("#/address/new"); }
            });
          },
        });
      },
      pickCoupon: () => {
        UI.sheet({
          title: `可用优惠券 (${usable.length})`,
          html: `<div style="padding:0 0 10px">
            ${usable.map((c) => {
              const d = couponDef(c.id);
              if (!d) return "";
              return `<div class="coupon-card" data-cid="${c.id}" style="margin:10px 16px">
                <div class="cc-left"><div class="cc-amount"><span class="yen">¥</span>${d.amount}</div>
                  <div class="cc-min">满 ${d.min} 可用</div></div>
                <div class="cc-right"><div class="cc-title">${esc(d.title)}</div>
                  <div class="cc-scope">${esc(d.scope)}</div>
                  <div class="cc-row"><span class="cc-date">有效期至 2026-12-31</span>
                    <span class="ck-check ${c.id === couponId ? "on" : ""}" style="margin-left:auto">${I("check", 12, "#fff")}</span></div>
                </div></div>`;
            }).join("") || `<div class="empty">暂无可用于本单的优惠券</div>`}
            <div style="padding:6px 16px"><button class="btn btn-ghost btn-block" data-none>不使用优惠券</button></div></div>`,
          onMount(el, close) {
            el.addEventListener("click", (e) => {
              const c = e.target.closest("[data-cid]");
              if (c) { draft.couponId = c.dataset.cid; Core.tempCheckout = draft; close(); renderCheckout(); return; }
              if (e.target.closest("[data-none]")) { draft.couponId = null; Core.tempCheckout = draft; close(); renderCheckout(); }
            });
          },
        });
      },
      pickInvoice: () => {
        UI.sheet({
          title: "发票",
          html: `<div style="padding:6px 16px">
            ${["不需要", "电子普通发票（个人）", "电子普通发票（单位）"].map((x) => `
              <div class="cs-item2" data-inv="${x}" style="border-bottom:1px solid var(--line)">
                ${esc(x)}<span class="ck-check ${invoice === x ? "on" : ""}" style="margin-left:auto">${I("check", 12, "#fff")}</span></div>`).join("")}
            </div>`,
          onMount(el, close) {
            el.addEventListener("click", (e) => {
              const r = e.target.closest("[data-inv]");
              if (!r) return;
              draft.invoice = r.dataset.inv; Core.tempCheckout = draft; close(); renderCheckout();
            });
          },
        });
      },
      submit: () => {
        const rmk = (document.getElementById("ck-remark") || {}).value || "";
        draft.remark = rmk;
        // 库存复核（并发友好）
        const bad = items.find((l) => { const s = skuOf(l); return !s || s.stock < l.qty; });
        if (bad) { UI.toast("有商品库存不足，请调整数量", "alert"); return; }
        /* 账号被封禁时禁止下单：后台「用户管理-封禁」会同步当前登录用户 */
        if (Ops.isBlocked()) { UI.toast("账号已被封禁，无法下单，请联系客服", "alert"); return; }
        cashier(amt.pay, (pay) => {
          const order = Ops.createOrder({ items, addrId: addr.id, couponId, payType: pay, remark: rmk });
          if (!order || order.ok === false) { UI.toast((order && order.msg) || "下单失败，请重试", "alert"); return; }
          if (draft.fromCart) {
            store.cart = store.cart.filter((l) => !(items.some((it) => it.pid === l.pid && it.sku === l.sku) && l.sel !== false));
          }
          Core.tempCheckout = null;
          Core.save();
          Router.go("#/payresult/" + order.id);
        });
      },
    });
  }

  /* ================= 3. 支付结果 ================= */
  function renderPayResult(params) {
    const o = Core.getOrder(params.id);
    if (!o) { Router.reset("#/orders"); return; }
    const body = `
      <div style="padding:46px 24px 10px;text-align:center">
        <div style="width:76px;height:76px;border-radius:999px;background:var(--brand-soft);color:var(--accent);
          display:flex;align-items:center;justify-content:center;margin:0 auto 16px">${I("checkCircle", 44)}</div>
        <div style="font-size:20px;font-weight:800">支付成功</div>
        <div style="font-size:12.5px;color:var(--text-2);margin-top:6px">我们会尽快为你打包发货，云南白药也追不上宝宝长得快</div>
        <i class="price" style="font-size:30px;display:block;margin-top:14px"><span class="yen">¥</span>${money(o.amount)}</i>
        <div style="font-size:11.5px;color:var(--text-3);margin-top:4px">${esc(o.payType)} · 订单号 ${esc(o.id)}</div>
      </div>
      <div class="card" style="margin:18px 14px 0">
        <div class="settle-list">
          <div class="cs-item2">收货信息<span class="v" style="font-size:12px;color:var(--text-2);max-width:190px;text-align:right">
            ${esc((store.addresses.find((a) => a.id === o.addrId) || store.addresses[0]).name)} ${esc((store.addresses.find((a) => a.id === o.addrId) || store.addresses[0]).phone)}</span></div>
          <div class="cs-item2">支付方式<span class="v">${esc(o.payType || "-")}</span></div>
          <div class="cs-item2">下单时间<span class="v">${esc(o.created)}</span></div>
        </div>
      </div>
      <div class="tip-card" style="margin:14px">${I("gift", 14)} 晒单返 ¥10 券：确认收货后发布图文评价即可领取，过敏反馈同样计入。</div>
      <div style="padding:6px 14px 24px;display:flex;gap:10px">
        <button class="btn btn-line btn-block" data-act="goHome">继续逛逛</button>
        <button class="btn btn-cta btn-block" data-act="goOrder">查看订单</button>
      </div>`;
    page({ nav: { title: "支付结果", solid: true }, body });
    A.setActions({
      goHome: () => Router.reset("#/home"),
      goOrder: () => Router.go("#/order/" + o.id),
    });
  }

  /* ================= 4. 订单列表 ================= */
  const OTABS = ["全部", "待付款", "待发货", "待收货", "待评价", "退款售后"];

  function orderCard(o) {
    const acts = ORDER_ACTIONS[o.status] || [];
    const first = o.items[0];
    const p = Core.getProduct(first.pid) || { name: "", brand: "蜜芽宝盒", imgs: [first.img] };
    return `<div class="order-card">
      <div class="oc-head"><span style="display:flex;align-items:center;gap:4px">${I("goods", 13, "var(--text-3)")}${esc(p.brand)}</span>
        <span class="oc-status ${o.status === "待付款" ? "warn" : ""}">${esc(o.status)}</span></div>
      <div class="oc-goods" data-act="goOrder" data-id="${esc(o.id)}">
        ${img(first.img || p.imgs[0], "", "goods")}
        <div style="flex:1;min-width:0">
          <div class="ellip-2" style="font-size:13px">${esc(p.name)}</div>
          <div style="font-size:11px;color:var(--text-2);margin-top:4px">${esc(first.sku)} × ${first.qty}</div>
          ${o.afterId ? `<div style="font-size:11px;color:var(--warn);margin-top:3px">售后处理中</div>` : ""}
        </div>
        <div style="text-align:right;flex-shrink:0">
          <i class="price" style="font-size:14.5px">¥${money(first.price)}</i>
          ${o.items.length > 1 ? `<div class="oc-more" style="justify-content:flex-end">等 ${o.items.length} 件 ${I("right", 11)}</div>` : ""}
        </div>
      </div>
      <div class="oc-amount">共 ${countOf(o.items)} 件　实付 <b class="price" style="font-size:15px">¥${money(o.amount)}</b></div>
      <div class="oc-actions">
        ${acts.map((a) => `<button class="btn ${a.type === "cta" ? "btn-cta" : "btn-ghost"}" data-act="oact" data-key="${a.key}" data-id="${esc(o.id)}">${a.text}</button>`).join("")}
      </div>
    </div>`;
  }

  function renderOrders(query) {
    const cur = (query && query.tab) || "全部";
    const list = cur === "退款售后" ? [] : store.orders.filter((o) => cur === "全部" || o.status === cur);
    const ass = store.aftersales;

    const body = `
      <div class="order-tabs">
        ${OTABS.map((t) => `<button class="${t === cur ? "on" : ""}" data-act="otab" data-t="${t}">${t}</button>`).join("")}
      </div>
      ${cur === "退款售后"
        ? (ass.length ? ass.map(afterCard).join("") : emptyBox("refund", "暂无售后记录"))
        : (list.length ? list.map(orderCard).join("") : emptyBox("goods", "这里还没有订单"))}
      <div style="height:10px"></div>`;

    page({ nav: { title: "我的订单", act: `<button data-act="goService">${I("service", 19)}</button>` }, body });
    A.setActions({
      otab: (t) => Router.go("#/orders?tab=" + encodeURIComponent(t.dataset.t)),
      goOrder: (t) => Router.go("#/order/" + t.dataset.id),
      oact: (t) => orderAction(t.dataset.key, t.dataset.id),
      goService: () => Router.go("#/service"),
      goAfter: (t) => Router.go("#/aftersale/" + t.dataset.id),
      goHome: () => Router.reset("#/home"),
    });
  }
  function emptyBox(icon, text) {
    return `<div class="empty" style="padding-top:70px">${I(icon, 52, "var(--text-3)")}
      <div>${esc(text)}</div><button class="btn btn-cta" style="margin-top:8px" data-act="goHome">去逛逛</button></div>`;
  }

  function afterCard(a) {
    const o = Core.getOrder(a.orderId) || { items: [{}] };
    const p = Core.getProduct(a.pid) || Core.getProduct(o.items[0].pid) || { name: "", imgs: [o.items[0].img] };
    const color = { 审核中: "b-orange", 已退款: "b-green", 已驳回: "b-red" }[a.status] || "b-gray";
    return `<div class="order-card" data-act="goAfter" data-id="${esc(a.id)}">
      <div class="oc-head"><span>${esc(a.type)}</span>
        <span class="badge ${color}" style="margin-left:auto">${esc(a.status)}</span></div>
      <div class="oc-goods">
        ${img(p.imgs ? p.imgs[0] : o.items[0].img, "", "goods")}
        <div style="flex:1;min-width:0">
          <div class="ellip-2" style="font-size:13px">${esc(p.name)}</div>
          <div style="font-size:11px;color:var(--text-2);margin-top:4px">${esc(a.reason)}</div>
        </div>
        <i class="price" style="font-size:14.5px">¥${money(a.amount)}</i>
      </div>
      <div class="oc-actions"><button class="btn btn-ghost" data-act="goAfter" data-id="${esc(a.id)}">查看进度</button></div>
    </div>`;
  }

  function orderAction(key, id) {
    const o = Core.getOrder(id);
    if (!o) return;
    if (key === "pay") {
      cashier(o.amount, (pay) => {
        Ops.payOrder(id); o.payType = pay; Core.save();
        UI.toast("支付成功", "checkCircle"); renderOrders({ tab: "全部" });
      });
    }
    if (key === "cancel") {
      UI.dialog({ title: "取消订单", html: "取消后优惠券将退回卡包，确定取消吗？", okText: "取消订单", cancelText: "再想想", danger: true,
        onOk() { Ops.cancelOrder(id); UI.toast("订单已取消", "check"); renderOrders({ tab: "全部" }); } });
    }
    if (key === "remind") UI.toast("已提醒商家发货", "bell");
    if (key === "after") Router.go("#/aftersale/apply/" + id);
    if (key === "logistics") Router.go("#/logistics/" + id);
    if (key === "receive") {
      UI.dialog({ title: "确认收货", html: "请确认已收到商品并检查无破损，确认后订单将进入待评价。", okText: "确认收货", cancelText: "还没收到",
        onOk() { Ops.confirmReceive(id); UI.toast("已确认收货，别忘了晒单返券", "checkCircle"); renderOrders({ tab: "待评价" }); } });
    }
    if (key === "review") Router.go("#/review/" + id);
    if (key === "again") {
      o.items.forEach((it) => Ops.addToCart(it.pid, it.sku, it.qty, true));
      UI.toast("已加入购物车", "checkCircle");
      Router.reset("#/cart");
    }
  }

  /* ================= 5. 订单详情 ================= */
  function renderOrderDetail(params) {
    const o = Core.getOrder(params.id);
    if (!o) { Router.reset("#/orders"); return; }
    const addr = store.addresses.find((a) => a.id === o.addrId) || store.addresses[0];
    const acts = ORDER_ACTIONS[o.status] || [];
    const as_ = o.afterId ? Core.getAfter(o.afterId) : null;
    const statusText = {
      待付款: "等待付款", 待发货: "商家正在拣货", 待收货: "包裹在路上", 待评价: "已签收，待评价", 已完成: "交易完成", 已关闭: "订单已关闭",
    }[o.status] || o.status;

    const body = `
      <div class="status-hero">
        <h3>${esc(statusText)}</h3>
        <p>${o.status === "待付款" ? "请在 24 小时内完成支付，超时订单自动关闭"
          : o.status === "待发货" ? "仓库已开始打包，预计 24 小时内发出"
          : o.status === "待收货" ? `运单号 ${esc(o.shipNo || "-")}，可在物流详情查看` 
          : o.status === "已关闭" ? "如有疑问可联系客服处理" : "感谢你在蜜芽宝盒的每一次选择"}</p>
      </div>
      <div class="card" style="margin:12px 14px 0">
        <div class="addr-card">${I("location", 18)}
          <div style="flex:1"><div class="ac-name">${esc(addr.name)}<em>${esc(addr.phone)}</em></div>
            <div class="ac-addr">${esc(addr.addr)}</div></div></div>
      </div>
      <div class="cart-shop">
        <div class="cart-head">${I("goods", 14, "var(--accent)")} ${esc((Core.getProduct(o.items[0].pid) || {}).brand || "蜜芽宝盒")}</div>
        ${o.items.map((it) => {
          const p = Core.getProduct(it.pid) || { name: "商品已下架", imgs: [it.img] };
          return `<div class="cart-item" data-act="goDetail" data-id="${it.pid}">
            ${img(it.img || p.imgs[0], "", "goods")}
            <div class="ci-info"><div class="ci-name ellip-2">${esc(p.name)}</div>
              <div class="ci-sku">${esc(it.sku)} × ${it.qty}</div></div>
            <i class="price" style="font-size:15px">¥${money(it.price)}</i></div>`;
        }).join("")}
        <div style="padding:10px 0 12px;border-top:1px dashed var(--line)">
          <div class="cs-item2" style="border:0;padding:4px 0;font-size:12.5px;color:var(--text-2)">
            商品金额<span class="v" style="margin-left:auto">¥${money(o.amount + (o.couponCut || 0) - (o.freight || 0))}</span></div>
          <div class="cs-item2" style="border:0;padding:4px 0;font-size:12.5px;color:var(--text-2)">
            优惠券<span class="v" style="margin-left:auto;color:var(--accent)">-¥${money(o.couponCut || 0)}</span></div>
          <div class="cs-item2" style="border:0;padding:4px 0;font-size:12.5px;color:var(--text-2)">
            运费<span class="v" style="margin-left:auto">${o.freight ? "¥" + money(o.freight) : "包邮"}</span></div>
          <div class="cs-item2" style="border:0;padding:6px 0 0;font-size:13px">
            <b>实付款</b><i class="price v" style="margin-left:auto;font-size:19px">¥${money(o.amount)}</i></div>
        </div>
      </div>
      ${as_ ? `<div class="card" style="margin:12px 14px 0" data-act="goAfter" data-id="${esc(as_.id)}">
        <div class="settle-list"><div class="cs-item2">${I("refund", 15)} ${esc(as_.type)}
          <span class="v badge ${as_.status === "已退款" ? "b-green" : as_.status === "已驳回" ? "b-red" : "b-orange"}">${esc(as_.status)}</span></div></div>
      </div>` : ""}
      <div class="card" style="margin:12px 14px 0">
        <div class="settle-list">
          <div class="cs-item2">订单编号<span class="v" style="font-size:12px;color:var(--text-2)">${esc(o.id)}</span></div>
          <div class="cs-item2">下单时间<span class="v" style="font-size:12px;color:var(--text-2)">${esc(o.created)}</span></div>
          <div class="cs-item2">支付方式<span class="v" style="font-size:12px;color:var(--text-2)">${esc(o.payType || "未支付")}</span></div>
          ${o.remark ? `<div class="cs-item2">订单备注<span class="v" style="font-size:12px;color:var(--text-2)">${esc(o.remark)}</span></div>` : ""}
        </div>
      </div>
      <div class="card" style="margin:12px 14px 14px">
        <div class="d-block" style="padding:4px 16px 8px"><h4>${I("clock", 14)} 订单进度</h4>
          <div class="timeline">${(o.logistics || []).slice(0, 3).map((t, i) => `
            <div class="tl-item ${i === 0 ? "on" : ""}"><div class="tl-text">${esc(t.text)}</div>
              <div class="tl-time">${esc(t.time)}</div></div>`).join("") || `<div class="tl-item on"><div class="tl-text">等待物流信息</div></div>`}</div>
        </div>
      </div>`;

    const foot = `<div class="cart-bar" style="justify-content:flex-end">
      <button class="btn btn-ghost" data-act="goService">联系客服</button>
      ${acts.map((a) => `<button class="btn ${a.type === "cta" ? "btn-cta" : "btn-ghost"}" data-act="oact" data-key="${a.key}" data-id="${esc(o.id)}">${a.text}</button>`).join("")}
    </div>`;

    page({ nav: { title: "订单详情" }, body, foot });
    A.setActions({
      goDetail: (t) => Router.go("#/detail/" + t.dataset.id),
      goService: () => Router.go("#/service"),
      goAfter: (t) => Router.go("#/aftersale/" + t.dataset.id),
      oact: (t) => {
        orderAction(t.dataset.key, t.dataset.id);
        if (t.dataset.key === "pay" || t.dataset.key === "cancel") setTimeout(() => renderOrderDetail({ id: o.id }), 400);
      },
    });
  }

  /* ================= 6. 物流 ================= */
  function renderLogistics(params) {
    const o = Core.getOrder(params.id);
    if (!o) { Router.reset("#/orders"); return; }
    const addr = store.addresses.find((a) => a.id === o.addrId) || store.addresses[0];
    const body = `
      <div class="card" style="margin:12px 14px 0;padding:14px 16px">
        <div style="display:flex;align-items:center;gap:10px">
          <span style="width:38px;height:38px;border-radius:12px;background:var(--brand-faint);color:var(--accent);
            display:flex;align-items:center;justify-content:center">${I("truck", 20)}</span>
          <div style="flex:1"><div style="font-size:14px;font-weight:700">顺丰速运</div>
            <div style="font-size:11.5px;color:var(--text-2);margin-top:2px">运单号 ${esc(o.shipNo || "待分配")}</div></div>
          <button class="btn2 btn2-line" style="height:28px;font-size:12px" data-act="copy">复制</button>
        </div>
      </div>
      <div class="card" style="margin:12px 14px 0">
        <div class="addr-card">${I("location", 17)}
          <div style="flex:1"><div style="font-size:13px">${esc(addr.name)} ${esc(addr.phone)}</div>
            <div class="ac-addr">${esc(addr.addr)}</div></div></div>
      </div>
      <div class="card" style="margin:12px 14px 0;padding:14px 16px 4px">
        <h4 style="font-size:14px;display:flex;align-items:center;gap:6px;margin-bottom:12px">${I("clock", 15, "var(--accent)")} 物流轨迹</h4>
        <div class="timeline">${(o.logistics || []).map((t, i) => `
          <div class="tl-item ${i === 0 ? "on" : ""}"><div class="tl-text">${esc(t.text)}</div>
            <div class="tl-time">${esc(t.time)}</div></div>`).join("") || `<div class="tl-item on"><div class="tl-text">暂无轨迹，商家正在拣货</div></div>`}</div>
      </div>
      <div class="card" style="margin:12px 14px 14px;padding:12px 16px">
        ${o.items.map((it) => `<div style="display:flex;gap:10px;align-items:center;padding:6px 0">
          ${img(it.img, "", "goods")}
          <div style="flex:1;font-size:12.5px" class="ellip-2">${esc((Core.getProduct(it.pid) || {}).name || "")}</div>
          <span style="font-size:12px;color:var(--text-2)">×${it.qty}</span></div>`).join("")}
      </div>`;
    page({ nav: { title: "物流详情" }, body });
    A.setActions({
      copy: () => {
        const txt = o.shipNo || "";
        if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => UI.toast("运单号已复制", "checkCircle")).catch(() => UI.toast("运单号：" + txt));
        else UI.toast("运单号：" + txt);
      },
    });
  }

  /* ================= 7. 评价 ================= */
  function renderReview(params) {
    const o = Core.getOrder(params.id);
    if (!o) { Router.reset("#/orders"); return; }
    const it = o.items[0];
    const p = Core.getProduct(it.pid) || { name: "", imgs: [it.img] };
    let score = 5, tags = [], imgs = [], anonymous = false;
    const TAG_POOL = ["追评", "过敏反馈", "尺码反馈", "包装完好", "物流很快", "宝宝爱吃"];

    const body = `
      <div class="card" style="margin:12px 14px 0">
        <div style="display:flex;gap:10px;padding:14px 16px;align-items:center">
          ${img(it.img || p.imgs[0], "", "goods")}
          <div style="flex:1;min-width:0"><div class="ellip-2" style="font-size:13px">${esc(p.name)}</div>
            <div style="font-size:11px;color:var(--text-2);margin-top:3px">${esc(it.sku)}</div></div>
        </div>
      </div>
      <div class="card" style="margin:12px 14px 0;padding:16px">
        <div style="font-size:13px;color:var(--text-2);margin-bottom:10px">商品评分</div>
        <div id="rv-stars" style="display:flex;gap:8px;justify-content:center;padding:4px 0 6px">
          ${Array.from({ length: 5 }, (_, i) => `<button data-s="${i + 1}" style="padding:4px">${I("starFill", 32, "#F5A65B")}</button>`).join("")}
        </div>
        <div id="rv-score-text" style="text-align:center;font-size:12px;color:var(--accent);margin-bottom:6px">非常满意，宝宝很喜欢</div>
        <div class="chip-pool" id="rv-tags">
          ${TAG_POOL.map((t) => `<button class="cp-chip" data-tag="${t}">${t}</button>`).join("")}
        </div>
        <textarea id="rv-text" placeholder="说说宝宝用后的真实感受吧～（过敏、尺码、口味都可以写）"
          style="width:100%;height:96px;background:var(--bg);border-radius:12px;padding:10px 12px;font-size:13px;line-height:1.6;margin-top:10px"></textarea>
        <div style="display:flex;gap:8px;margin-top:10px" id="rv-imgs">
          <button class="f-add-img" data-act="addImg">${I("camera", 20)}</button>
        </div>
        <div class="tip-card" style="margin-top:12px">${I("shield", 14)}
          带图评价更容易被推荐；如为过敏反馈，请在描述中注明症状与停用时间，客服会主动联系跟进。</div>
        <div style="display:flex;align-items:center;margin-top:14px;font-size:12.5px;color:var(--text-2)">
          匿名评价<span class="switch" id="rv-anon" style="margin-left:auto"></span></div>
      </div>
      <div style="padding:16px 14px 24px">
        <button class="btn btn-cta btn-block" data-act="submit">发布评价</button>
      </div>`;

    page({ nav: { title: "发表评价" }, body });
    A.setActions({
      addImg: () => {
        if (imgs.length >= 4) { UI.toast("最多上传 4 张", "alert"); return; }
        const pool = ["n-01", "n-03", "n-05", "n-06", "n-10"];
        imgs.push(DB.IMG(pool[imgs.length % pool.length]));
        document.getElementById("rv-imgs").innerHTML =
          imgs.map((m) => `<img src="${m}" style="width:64px;height:64px;border-radius:10px;object-fit:cover">`).join("") +
          (imgs.length < 4 ? `<button class="f-add-img" data-act="addImg">${I("camera", 20)}</button>` : "");
      },
      submit: () => {
        const content = (document.getElementById("rv-text").value || "").trim();
        if (content.length < 8) { UI.toast("再多写几个字吧（至少 8 字）", "edit"); return; }
        const hit = Ops.checkSensitive(content);
        if (hit) { UI.toast(`含敏感词「${hit.word}」，请修改后再发布`, "alert"); return; }
        Ops.publishReview(o.id, {
          pid: it.pid, stars: score, content, imgs, labels: tags,
          anonymous, ageLabel: ageOf(Core.currentBaby().birthday).text,
        });
        UI.dialog({
          title: "评价已提交", okText: "好的",
          html: `评价将进入人工复审（含敏感词与合规校验），通过后展示在商品详情页。<br>
            <span style="color:var(--accent)">复审通过后自动发放 ¥10 晒单券。</span>`,
          onOk() { Router.go("#/orders?tab=全部"); },
        });
      },
    });

    const starBox = document.getElementById("rv-stars");
    const labels = ["", "很不满意", "不太满意", "一般般", "满意", "非常满意，宝宝很喜欢"];
    const paint = () => {
      starBox.querySelectorAll("[data-s]").forEach((b) => {
        b.innerHTML = I("starFill", 32, +b.dataset.s <= score ? "#F5A65B" : "#E4D7DB");
      });
      document.getElementById("rv-score-text").textContent = labels[score];
    };
    starBox.addEventListener("click", (e) => {
      const b = e.target.closest("[data-s]");
      if (!b) return;
      score = +b.dataset.s; paint();
    });
    document.getElementById("rv-tags").addEventListener("click", (e) => {
      const b = e.target.closest("[data-tag]");
      if (!b) return;
      const t = b.dataset.tag, i = tags.indexOf(t);
      if (i >= 0) tags.splice(i, 1); else tags.push(t);
      b.classList.toggle("on", i < 0);
    });
    document.getElementById("rv-anon").addEventListener("click", (e) => {
      anonymous = !anonymous; e.currentTarget.classList.toggle("on", anonymous);
    });
  }

  /* ================= 8. 售后申请 ================= */
  const AS_TYPES = [
    { key: "仅退款", desc: "未收到货 / 不想要了", icon: "refund" },
    { key: "退货退款", desc: "已收到货，需要退回", icon: "return7" },
    { key: "过敏售后", desc: "宝宝过敏，凭诊断全额退", icon: "alert" },
    { key: "质量售后", desc: "破损 / 瑕疵 / 少件", icon: "shield" },
  ];

  function renderAfterApply(params) {
    const o = Core.getOrder(params.id);
    if (!o) { Router.reset("#/orders"); return; }
    let type = "仅退款", reason = "", amount = o.amount, evidences = [];

    const body = () => `
      <div class="card" style="margin:12px 14px 0">
        <div style="display:flex;gap:10px;padding:14px 16px;align-items:center">
          ${img(o.items[0].img, "", "goods")}
          <div style="flex:1;min-width:0"><div class="ellip-2" style="font-size:13px">${esc((Core.getProduct(o.items[0].pid) || {}).name || "")}</div>
            <div style="font-size:11px;color:var(--text-2);margin-top:3px">订单 ${esc(o.id)} · 实付 ¥${money(o.amount)}</div></div>
        </div>
      </div>
      <div class="card" style="margin:12px 14px 0;padding:14px 16px">
        <div style="font-size:13px;font-weight:700;margin-bottom:10px">售后类型</div>
        <div class="chip-pool" id="as-types" style="padding:0">
          ${AS_TYPES.map((t) => `<button class="cp-chip ${t.key === type ? "on" : ""}" data-type="${t.key}">
            ${I(t.icon, 13)} ${t.key}</button>`).join("")}
        </div>
        <div id="as-type-desc" style="font-size:11.5px;color:var(--text-2);margin-top:8px">
          ${esc((AS_TYPES.find((t) => t.key === type) || {}).desc || "")}</div>
      </div>
      <div class="form-item">
        <div class="form-row"><label>退款金额</label>
          <input id="as-amount" value="${money(amount)}" style="text-align:right"><span style="font-size:12px;color:var(--text-2);margin-left:4px">元</span></div>
        <div class="form-row"><label>申请原因</label>
          <input id="as-reason" placeholder="请描述具体情况" value="${esc(reason)}"></div>
      </div>
      <div class="card" style="margin:12px 14px 0;padding:14px 16px">
        <div style="font-size:13px;font-weight:700;margin-bottom:4px">上传凭证<span style="font-weight:400;font-size:11px;color:var(--text-3)">（选填，最多 3 张）</span></div>
        <div style="font-size:11.5px;color:var(--text-2);margin-bottom:10px">过敏售后建议上传：宝宝皮肤/症状照片、就诊记录或医生诊断</div>
        <div style="display:flex;gap:8px" id="as-imgs"><button class="f-add-img" data-act="addImg">${I("camera", 20)}</button></div>
      </div>
      <div class="tip-card" style="margin:12px 14px 18px">${I("insure", 14)}
        售后规则：密封包装合理拆封可退（7 天内未使用）；过敏类售后凭诊断全额退款并承担退回运费；质量问题商家承担运费。</div>`;

    const redraw = () => {
      page({
        nav: { title: "申请售后" }, body: body(),
        foot: `<div class="cart-bar" style="justify-content:center">
          <button class="btn btn-cta btn-block" data-act="submit">提交申请</button></div>`,
      });
      wire();
    };
    function wire() {
      A.setActions({
        addImg: () => {
          if (evidences.length >= 3) { UI.toast("最多 3 张凭证", "alert"); return; }
          const pool = ["n-01", "n-04", "n-06"];
          evidences.push(DB.IMG(pool[evidences.length % pool.length]));
          document.getElementById("as-imgs").innerHTML =
            evidences.map((m) => `<img src="${m}" style="width:64px;height:64px;border-radius:10px;object-fit:cover">`).join("") +
            (evidences.length < 3 ? `<button class="f-add-img" data-act="addImg">${I("camera", 20)}</button>` : "");
        },
        submit: () => {
          const r = (document.getElementById("as-reason").value || "").trim();
          const amt = +(document.getElementById("as-amount").value || 0);
          if (r.length < 5) { UI.toast("请填写至少 5 个字的原因", "edit"); return; }
          if (!(amt > 0) || amt > o.amount) { UI.toast("退款金额需在 0 与实付金额之间", "alert"); return; }
          const a = Ops.applyAfterSale({ orderId: o.id, type, reason: r, amount: amt, evidences });
          UI.toast("售后申请已提交", "checkCircle");
          Router.go("#/aftersale/" + a.id);
        },
      });
      const types = document.getElementById("as-types");
      if (types) types.addEventListener("click", (e) => {
        const b = e.target.closest("[data-type]");
        if (!b) return;
        type = b.dataset.type;
        document.getElementById("as-amount").value = type === "过敏售后" ? money(o.amount) : money(amount);
        redraw();
      });
    }
    redraw();
  }

  /* ================= 9. 售后进度 ================= */
  function renderAfterProgress(params) {
    const a = Core.getAfter(params.id);
    if (!a) { Router.reset("#/aftersales"); return; }
    const o = Core.getOrder(a.orderId) || { items: [{}] };
    const steps = ["提交申请", "平台审核", "退款到账"];
    const curStep = a.status === "审核中" ? 1 : a.status === "已退款" ? 3 : 1;
    const body = `
      <div class="status-hero" style="background:linear-gradient(130deg,#B7DDF1,var(--blue))">
        <h3>${a.status === "审核中" ? "售后审核中" : a.status === "已退款" ? "退款已完成" : "申请未通过"}</h3>
        <p>${a.status === "审核中" ? "客服将在 24 小时内完成审核，请保持电话畅通"
          : a.status === "已退款" ? `¥${money(a.amount)} 已原路退回，1-3 个工作日到账`
          : `驳回原因：${esc(a.rejectReason || "凭证不足")}`}</p>
      </div>
      <div class="card" style="margin:12px 14px 0;padding:16px">
        <div style="display:flex;align-items:center">
          ${steps.map((s, i) => `
            <div style="flex:1;text-align:center;position:relative">
              <div style="width:26px;height:26px;border-radius:999px;margin:0 auto 6px;display:flex;align-items:center;justify-content:center;
                font-size:11.5px;font-weight:700;background:${i < curStep ? "var(--accent)" : "var(--line)"};color:${i < curStep ? "#fff" : "var(--text-3)"}">
                ${i < curStep ? I("check", 13, "#fff") : i + 1}</div>
              <div style="font-size:11px;color:${i < curStep ? "var(--accent)" : "var(--text-2)"}">${s}</div>
              ${i < steps.length - 1 ? `<i style="position:absolute;top:13px;left:60%;width:80%;height:2px;background:${i + 1 < curStep ? "var(--accent)" : "var(--line)"}"></i>` : ""}
            </div>`).join("")}
        </div>
      </div>
      <div class="card" style="margin:12px 14px 0">
        <div class="settle-list">
          <div class="cs-item2">售后类型<span class="v">${esc(a.type)}</span></div>
          <div class="cs-item2">退款金额<span class="v price">¥${money(a.amount)}</span></div>
          <div class="cs-item2">申请时间<span class="v" style="font-size:12px;color:var(--text-2)">${esc(a.created)}</span></div>
          <div class="cs-item2">关联订单<span class="v" style="font-size:12px;color:var(--text-2)">${esc(a.orderId)}</span></div>
        </div>
      </div>
      <div class="card" style="margin:12px 14px 0;padding:14px 16px">
        <div style="font-size:13px;font-weight:700;margin-bottom:6px">申请原因</div>
        <div style="font-size:12.5px;color:var(--text-2);line-height:1.7">${esc(a.reason)}</div>
        ${(a.evidences || []).length ? `<div style="display:flex;gap:8px;margin-top:10px">
          ${a.evidences.map((m) => `<img src="${m}" style="width:70px;height:70px;border-radius:10px;object-fit:cover">`).join("")}</div>` : ""}
      </div>
      <div class="tip-card" style="margin:12px 14px 18px">${I("alert", 14)}
        过敏售后须知：请保留商品与包装，客服可能联系补充就诊记录；退款成功后建议停用并咨询儿科医生。</div>`;
    page({ nav: { title: "售后进度" }, body,
      foot: `<div class="cart-bar" style="justify-content:flex-end">
        <button class="btn btn-ghost" data-act="goOrder">查看订单</button>
        <button class="btn btn-cta" data-act="goService">联系客服</button></div>` });
    A.setActions({
      goOrder: () => Router.go("#/order/" + a.orderId),
      goService: () => Router.go("#/chat/chat1"),
    });
  }

  function renderAfterList() {
    const list = store.aftersales;
    page({
      nav: { title: "退款/售后" },
      body: list.length ? list.map(afterCard).join("") : emptyBox("refund", "暂无售后记录"),
    });
    A.setActions({
      goAfter: (t) => Router.go("#/aftersale/" + t.dataset.id),
      goHome: () => Router.reset("#/home"),
    });
  }

  /* ================= 路由注册 ================= */
  Router.on("cart", renderCart);
  Router.on("checkout", renderCheckout);
  Router.on("payresult/:id", renderPayResult);
  Router.on("orders", renderOrders);
  Router.on("order/:id", renderOrderDetail);
  Router.on("logistics/:id", renderLogistics);
  Router.on("review/:id", renderReview);
  Router.on("aftersale/apply/:id", renderAfterApply);
  Router.on("aftersale/:id", renderAfterProgress);
  Router.on("aftersales", renderAfterList);

  window.Pages = window.Pages || {};
  Object.assign(window.Pages, { renderCart, renderCheckout, renderOrders, orderCard, cashier, calcAmount });
})();
