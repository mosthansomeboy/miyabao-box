/* ============================================================
   蜜芽宝盒 · 买家端 app3.js（第 3 段：宝宝档案 / 试用 / 种草圈 /
   秒杀 / 团购 / 消息 / IM）
   ============================================================ */
(function () {
  "use strict";
  const { esc, money, img, ageOf, ageRangeText, Router, UI, Ops } = Core;
  const store = Core.store;
  const A = window.App;
  const { page, productRow, productCard, price, stars, avatar, openSkuSheet } = A;
  const I = (n, s, c) => Icons.get(n, s, c);

  /* ================= 1. 宝宝档案列表 ================= */
  function renderBabies() {
    const curId = store.currentBabyId;
    const body = `
      <div class="tip-card" style="margin:12px 14px 0">${I("baby", 15)}
        宝宝档案会自动计算月龄并匹配商品，同时把过敏史纳入下单拦截——加购含过敏原的商品会二次确认。</div>
      ${store.babies.map((b) => {
        const age = ageOf(b.birthday);
        return `<div class="baby-card ${b.id === curId ? "current" : ""}" data-act="pick" data-id="${b.id}">
          ${avatar(b.avatar, 52)}
          <div style="flex:1;min-width:0">
            <div class="bc-name">${esc(b.name)}
              <span class="bc-age">${age.text}</span>
              ${b.id === curId ? '<span class="tag tag-line">当前</span>' : ""}</div>
            <div class="bc-tags">
              <span class="tag ${b.gender === "girl" ? "" : "tag-blue"}">${b.gender === "girl" ? "女宝" : "男宝"}</span>
              <span class="tag tag-gray">${esc(b.skin)}</span>
              ${(b.allergens || []).length
                ? b.allergens.map((a) => `<span class="tag bc-allergen">${I("alert", 10)} ${esc(a)}</span>`).join("")
                : '<span class="tag tag-gray">无过敏史</span>'}
            </div>
          </div>
          <button class="btn btn-ghost" style="height:30px;font-size:12px;padding:0 12px" data-act="edit" data-id="${b.id}">编辑</button>
        </div>`;
      }).join("")}
      <div style="padding:14px">
        <button class="btn btn-line btn-block" data-act="add">${I("plus", 16)} 添加宝宝档案</button>
      </div>
      <div class="card" style="margin:0 14px 20px;padding:14px 16px">
        <div style="font-size:13px;font-weight:700;margin-bottom:8px">档案能带来什么</div>
        ${[["月龄自动计算", "生日填写后自动更新，无需手改"],
           ["过敏原规避", "含过敏原商品在商详与加购时双重提醒"],
           ["尺码推荐", "纸尿裤/服饰按体重月龄给出建议尺码"]]
          .map(([t, d]) => `<div style="display:flex;gap:8px;padding:6px 0">
            <span style="color:var(--accent);margin-top:2px">${I("checkCircle", 14)}</span>
            <div><div style="font-size:12.5px">${t}</div>
              <div style="font-size:11px;color:var(--text-2)">${d}</div></div></div>`).join("")}
      </div>`;
    page({ nav: { title: "宝宝档案" }, body });
    A.setActions({
      pick: (t) => {
        Ops.setCurrentBaby(t.dataset.id);
        UI.toast(`已切换到「${Core.currentBaby().name}」`, "baby");
        renderBabies();
      },
      edit: (t) => Router.go("#/baby/" + t.dataset.id),
      add: () => Router.go("#/baby/new"),
    });
  }

  /* ================= 2. 宝宝档案编辑 ================= */
  function renderBabyEdit(params) {
    const isNew = params.id === "new";
    const b = isNew
      ? { id: "b" + Date.now().toString(36), name: "", gender: "girl", birthday: "", allergens: [], skin: "正常", avatar: DB.IMG("av-06") }
      : Core.getBaby(params.id);
    const draft = JSON.parse(JSON.stringify(b));

    const body = () => `
      <div class="card" style="margin:12px 14px 0;padding:16px;text-align:center">
        <div style="display:flex;flex-direction:column;align-items:center;gap:8px">
          ${avatar(draft.avatar, 64)}
          <div style="display:flex;gap:6px">
            ${["av-05", "av-03", "av-06", "av-01", "av-02"].map((k) => `
              <img src="${DB.IMG(k)}" data-act="ava" data-k="${k}" style="width:34px;height:34px;border-radius:999px;object-fit:cover;cursor:pointer;
                border:2px solid ${draft.avatar === DB.IMG(k) ? "var(--accent)" : "transparent"}">`).join("")}
          </div>
          <div style="font-size:11px;color:var(--text-3)">点击切换宝宝头像</div>
        </div>
      </div>
      <div class="form-item">
        <div class="form-row"><label>宝宝昵称</label>
          <input id="b-name" placeholder="如：小糯米" value="${esc(draft.name)}"></div>
        <div class="form-row"><label>性别</label>
          <div style="margin-left:auto;display:flex;gap:8px">
            <button class="cp-chip ${draft.gender === "girl" ? "on" : ""}" data-act="gender" data-g="girl">女宝</button>
            <button class="cp-chip ${draft.gender === "boy" ? "on" : ""}" data-act="gender" data-g="boy">男宝</button></div></div>
        <div class="form-row"><label>出生日期</label>
          <input id="b-birth" type="date" value="${esc(draft.birthday)}" style="text-align:right"></div>
        <div class="form-row" style="border:0"><label>当前月龄</label>
          <span class="fr-val" id="b-age" style="color:var(--accent);font-weight:700">${ageOf(draft.birthday).text}</span></div>
      </div>
      <div class="card" style="margin:12px 14px 0;padding:14px 16px">
        <div style="font-size:13px;font-weight:700">过敏史<span style="font-weight:400;font-size:11px;color:var(--text-3)">（可多选，用于下单提醒）</span></div>
        <div class="chip-pool" id="b-allergens">
          ${Core.ALLERGEN_POOL.map((a) => `<button class="cp-chip ${draft.allergens.includes(a) ? "on" : ""}" data-act="aller" data-al="${a}">${esc(a)}</button>`).join("")}
        </div>
      </div>
      <div class="card" style="margin:12px 14px 0;padding:14px 16px">
        <div style="font-size:13px;font-weight:700">肤质状况</div>
        <div class="chip-pool" id="b-skin">
          ${["正常", "敏感肌", "干燥肌", "易湿疹"].map((s) => `<button class="cp-chip ${draft.skin === s ? "on" : ""}" data-act="skin" data-skin="${s}">${esc(s)}</button>`).join("")}
        </div>
      </div>
      <div class="tip-card" style="margin:12px 14px 18px">${I("lock", 14)}
        档案仅用于个性化推荐与过敏规避，可在「我的-设置」中删除。原型演示数据保存在本机浏览器。</div>`;

    const foot = () => `<div class="cart-bar" style="gap:10px">
        ${!isNew && store.babies.length > 1 ? `<button class="btn btn-ghost" data-act="del">删除</button>` : ""}
        <button class="btn btn-cta btn-block" data-act="save">保存档案</button></div>`;

    page({ nav: { title: isNew ? "添加宝宝" : "编辑档案" }, body: body(), foot: foot() });
    wire();

    function wire() {
      A.setActions({
        save: () => {
          draft.name = (document.getElementById("b-name").value || "").trim() || "宝宝";
          draft.birthday = document.getElementById("b-birth").value;
          if (!draft.birthday) { UI.toast("请选择宝宝出生日期", "calendar"); return; }
          const age = ageOf(draft.birthday);
          if (store.babies.some((x) => x.id === draft.id)) {
            store.babies[store.babies.findIndex((x) => x.id === draft.id)] = draft;
          } else {
            store.babies.push(draft);
            store.currentBabyId = draft.id;
          }
          Core.save();
          UI.toast(`已保存 · ${draft.name} ${age.text}`, "checkCircle");
          Router.back();
        },
        del: () => {
          UI.dialog({ title: "删除宝宝档案", html: "删除后个性化推荐与过敏提醒将失效，确定删除吗？", okText: "删除", cancelText: "取消", danger: true,
            onOk() {
              store.babies = store.babies.filter((x) => x.id !== draft.id);
              if (store.currentBabyId === draft.id) store.currentBabyId = store.babies[0].id;
              Core.save(); Router.back();
            } });
        },
        ava: (t) => { sync(); draft.avatar = DB.IMG(t.dataset.k); draw(); },
        gender: (t) => { sync(); draft.gender = t.dataset.g; draw(); },
        skin: (t) => { sync(); draft.skin = t.dataset.skin; draw(); },
        aller: (t) => {
          const a = t.dataset.al, i = draft.allergens.indexOf(a);
          if (i >= 0) draft.allergens.splice(i, 1); else draft.allergens.push(a);
          t.classList.toggle("on", i < 0);
        },
      });
      // 输入同步，避免重绘丢值
      const nameEl = document.getElementById("b-name");
      if (nameEl) nameEl.addEventListener("input", () => { draft.name = nameEl.value; });
      const birthEl = document.getElementById("b-birth");
      if (birthEl) birthEl.addEventListener("input", () => {
        draft.birthday = birthEl.value;
        document.getElementById("b-age").textContent = ageOf(birthEl.value).text;
      });
    }

    function sync() {
      const nameEl = document.getElementById("b-name");
      const birthEl = document.getElementById("b-birth");
      if (nameEl) draft.name = nameEl.value;
      if (birthEl && birthEl.value) draft.birthday = birthEl.value;
    }
    function draw() {
      page({ nav: { title: isNew ? "添加宝宝" : "编辑档案" }, body: body(), foot: foot() });
      wire();
    }
  }

  /* ================= 3. 试用中心 ================= */
  function renderTrial(query) {
    const tab = (query && query.tab) || "center";
    const mine = store.myTrials;

    const center = `
      <div class="tip-card" style="margin:12px 14px 0">${I("trial", 15)}
        0 元申领试用装，收到后 7 天内提交图文晒单，审核通过返 ¥10 券。名额有限，先到先得。</div>
      ${DB.TRIALS.map((t) => {
        const applied = mine.find((m) => m.id === t.id);
        const pct = Math.round((t.total - t.remain) / t.total * 100);
        return `<div class="trial-card">
          ${img(t.img, "", "goods")}
          <div class="tc-info">
            <div class="tc-name">${esc(t.name)}</div>
            <div class="tc-cond">${I("baby", 11)} ${esc(t.cond)}</div>
            <div class="tc-cond">${I("note", 11)} ${esc(t.need)}</div>
            <div class="tc-remain"><i style="width:${pct}%"></i></div>
            <div style="display:flex;align-items:center;margin-top:8px">
              <span style="font-size:11px;color:var(--accent)">剩余 ${t.remain} 份</span>
              <button class="btn ${applied ? "btn-ghost" : "btn-cta"}" style="height:28px;font-size:12px;padding:0 14px;margin-left:auto"
                data-act="apply" data-id="${t.id}">${applied ? applied.status : "立即申领"}</button>
            </div>
          </div></div>`;
      }).join("")}
      <div style="height:8px"></div>`;

    const myList = mine.length ? mine.map((m) => {
      const def = DB.TRIALS.find((t) => t.id === m.id) || { name: "试用装", img: DB.IMG("p-04") };
      const color = { 待审核: "b-orange", 已通过: "b-green", 未通过: "b-red", 已完成: "b-blue" }[m.status] || "b-gray";
      return `<div class="trial-card">
        ${img(def.img, "", "goods")}
        <div class="tc-info">
          <div class="tc-name">${esc(def.name)}</div>
          <div class="tc-cond">申请时间 ${esc(m.appliedAt)}</div>
          <div style="display:flex;align-items:center;margin-top:10px">
            <span class="badge ${color}">${esc(m.status)}</span>
            ${m.status === "已通过" ? `<button class="btn btn-cta" style="height:28px;font-size:12px;padding:0 14px;margin-left:auto" data-act="write" data-id="${m.id}">去晒单</button>` : ""}
            ${m.status === "待审核" ? `<span style="margin-left:auto;font-size:11px;color:var(--text-3)">审核结果将通过消息通知</span>` : ""}
            ${m.status === "已完成" ? `<span style="margin-left:auto;font-size:11px;color:var(--text-3)">晒单已提交</span>` : ""}
          </div>
        </div></div>`;
    }).join("") : `<div class="empty" style="padding-top:60px">${I("trial", 50, "var(--text-3)")}还没有申领记录</div>`;

    const body = `
      <div class="order-tabs">
        <button class="${tab === "center" ? "on" : ""}" data-act="ttab" data-t="center">试用中心</button>
        <button class="${tab === "mine" ? "on" : ""}" data-act="ttab" data-t="mine">我的试用 (${mine.length})</button>
      </div>
      ${tab === "center" ? center : myList}
      <div style="height:10px"></div>`;

    page({ nav: { title: "宝宝试用" }, body });
    A.setActions({
      ttab: (t) => Router.go("#/trial?tab=" + t.dataset.t),
      apply: (t) => {
        const def = DB.TRIALS.find((x) => x.id === t.dataset.id);
        const applied = mine.find((m) => m.id === def.id);
        if (applied) { UI.toast(`该试用${applied.status}`, "alert"); return; }
        if (def.remain <= 0) { UI.toast("名额已抢完，关注下次上新", "alert"); return; }
        const baby = Core.currentBaby();
        UI.dialog({
          title: "申请试用",
          okText: "确认申领",
          cancelText: "再看看",
          wide: true,
          html: `<div style="font-size:13px;line-height:1.8">
            <b>${esc(def.name)}</b><br>
            <span style="color:var(--text-2)">适用条件：${esc(def.cond)}</span><br>
            <span style="color:var(--text-2)">任务要求：${esc(def.need)}</span>
            <div style="margin-top:10px;background:var(--bg);border-radius:10px;padding:10px 12px;font-size:12px">
              申领宝宝：${esc(baby.name)} · ${ageOf(baby.birthday).text}<br>
              收货地址：${esc((store.addresses.find((a) => a.isDefault) || store.addresses[0]).addr)}</div>
          </div>`,
          onOk() {
            const r = Ops.applyTrial(def.id);
            UI.toast(r.ok ? "申请已提交，等待审核" : r.msg, r.ok ? "checkCircle" : "alert");
            if (r.ok) renderTrial({ tab: "mine" });
          },
        });
      },
      write: (t) => Router.go("#/publish?trial=" + t.dataset.id),
    });
  }

  /* ================= 4. 种草圈 ================= */
  function topics() {
    const s = [];
    Core.allNotes().forEach((n) => { if (n.topic && s.indexOf(n.topic) < 0) s.push(n.topic); });
    return s;
  }
  function noteCard(n) {
    return `<div class="note-card" data-act="goNote" data-id="${esc(n.id)}">
      ${img(n.img, "", "note")}
      <div class="nc-body">
        <div class="nc-title ellip-2">${esc(n.title)}</div>
        <div class="nc-foot">${avatar(n.avatar, 20)}<span>${esc(n.author)}</span>
          <div class="nc-like">${I("heart", 12)} ${n.likes}</div></div>
      </div></div>`;
  }

  function renderCommunity(query) {
    const all = Core.allNotes().slice().sort((a, b) => (b.likes || 0) - (a.likes || 0));
    const cur = (query && query.topic) || "全部";
    const list = cur === "全部" ? all : all.filter((n) => n.topic === cur);
    const body = `
      <div class="msg-group" style="flex-wrap:wrap">
        ${["全部"].concat(topics()).map((t) => `<button class="mg-chip ${t === cur ? "on" : ""}" data-act="topic" data-t="${esc(t)}">${esc(t)}</button>`).join("")}
      </div>
      <div class="note-grid">${list.map(noteCard).join("") ||
        `<div class="empty" style="grid-column:1/-1">${I("note", 44, "var(--text-3)")}这个话题还没有笔记</div>`}</div>`;
    page({
      nav: { title: "育儿种草圈", act: `<button data-act="publish">${I("edit", 19)}</button>` }, body,
      foot: `<div class="cart-bar" style="justify-content:space-between;font-size:12px;color:var(--text-2)">
        <span>${I("heart", 13)} ${all.length} 篇宝妈笔记</span>
        <button class="btn btn-cta" style="height:36px;font-size:13px" data-act="publish">${I("plus", 14)} 发笔记</button></div>`,
    });
    A.setActions({
      topic: (t) => Router.go("#/community?topic=" + encodeURIComponent(t.dataset.t)),
      goNote: (t) => Router.go("#/note/" + t.dataset.id),
      publish: () => Router.go("#/publish"),
    });
  }

  function renderNoteDetail(params) {
    const n = Core.allNotes().find((x) => x.id === params.id);
    if (!n) { Router.reset("#/community"); return; }
    const pids = n.products || n.pids || [];
    const prods = pids.map((id) => Core.getProduct(id)).filter(Boolean);
    const comments = [
      { user: "小汤圆妈妈", avatar: DB.IMG("av-02"), text: "太实用了，已收藏！我家也在转段，正好用上。", time: "2 小时前" },
      { user: "云朵妈妈", avatar: DB.IMG("av-06"), text: "请问转段期间辅食要停吗？", time: "昨天" },
      { user: "蜜芽育儿师", avatar: DB.IMG("av-03"), text: "转段期间建议暂停新增辅食种类，避免肠胃负担叠加。", time: "昨天" },
    ];
    const body = `
      <div class="detail-hero">${img(n.img, "", "note")}
        <button class="back-float" data-act="__back">${I("back", 20)}</button></div>
      <div class="card" style="margin:-18px 14px 0;position:relative;padding:16px">
        <div style="font-size:17px;font-weight:800;line-height:1.5">${esc(n.title)}</div>
        <div style="display:flex;align-items:center;gap:8px;margin:12px 0 10px">
          ${avatar(n.avatar, 32)}
          <div style="flex:1"><div style="font-size:12.5px;font-weight:600">${esc(n.author)}</div>
            <div style="font-size:10.5px;color:var(--text-3)">${esc(n.created || "")} · ${esc(n.topic || "母婴日常")}</div></div>
          <span class="tag">${I("heart", 11)} ${n.likes}</span>
        </div>
        <div style="font-size:13.5px;line-height:1.85;color:var(--text-1)">${esc(n.content || "")}</div>
      </div>
      ${prods.length ? `<div class="sec-head"><span class="sec-title" style="font-size:15px">笔记同款</span></div>
        <div style="padding:0 0 8px">${prods.map(productRow).join("")}</div>` : ""}
      <div class="card" style="margin:12px 14px 18px;padding:14px 16px">
        <div style="font-size:13px;font-weight:700;margin-bottom:8px">评论 (${comments.length})</div>
        ${comments.map((c) => `<div style="display:flex;gap:8px;padding:8px 0;border-bottom:1px solid var(--line)">
          ${avatar(c.avatar, 28)}
          <div style="flex:1"><div style="font-size:12px;color:var(--text-2)">${esc(c.user)} · ${esc(c.time)}</div>
            <div style="font-size:12.5px;margin-top:3px">${esc(c.text)}</div></div></div>`).join("")}
      </div>`;
    page({
      nav: false, body,
      foot: `<div class="cart-bar" style="gap:8px">
        <input id="nt-comment" placeholder="说点什么..." style="flex:1;height:38px;background:var(--bg);border-radius:999px;padding:0 14px;font-size:13px">
        <button class="btn btn-ghost" style="height:38px;font-size:13px" data-act="like">${I("heart", 16)} ${n.likes}</button>
        <button class="btn btn-cta" style="height:38px;font-size:13px" data-act="send">发送</button></div>`,
    });
    document.body.classList.add("img-head");
    A.setActions({
      like: (t) => { Ops.likeNote(n.id); UI.toast("已点赞", "heartFill"); t.innerHTML = `${I("heartFill", 16)} ${n.likes}`; },
      send: () => {
        const v = (document.getElementById("nt-comment").value || "").trim();
        if (!v) { UI.toast("说点什么吧", "chat"); return; }
        const hit = Ops.checkSensitive(v);
        if (hit) { UI.toast(`评论含敏感词「${hit.word}」`, "alert"); return; }
        UI.toast("评论已提交，审核后展示", "checkCircle");
        document.getElementById("nt-comment").value = "";
      },
      goDetail: (t) => Router.go("#/detail/" + t.dataset.id),
      quickAdd: (t) => A.quickAdd(t.dataset.id),
    });
  }

  function renderPublish(query) {
    const trialId = query && query.trial;
    let imgs = [], topic = trialId ? "试用晒单" : "母婴日常", pids = [];
    const draftProducts = Core.allProducts().filter((p) => !p.off).slice(0, 8);

    const body = () => `
      <div class="card" style="margin:12px 14px 0;padding:14px 16px">
        <div style="font-size:13px;font-weight:700;margin-bottom:10px">上传图片<span style="font-weight:400;font-size:11px;color:var(--text-3)">（1-4 张，首图为封面）</span></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap" id="pb-imgs">
          ${imgs.map((m) => `<img src="${m}" style="width:72px;height:72px;border-radius:10px;object-fit:cover">`).join("")}
          ${imgs.length < 4 ? `<button class="f-add-img" data-act="addImg">${I("camera", 22)}</button>` : ""}
        </div>
      </div>
      <div class="form-item">
        <div class="form-row"><label>标题</label>
          <input id="pb-title" placeholder="25 字以内，说清重点" value="${esc(trialId ? "试用反馈：真实使用感受" : "")}"></div>
      </div>
      <div class="card" style="margin:12px 14px 0;padding:14px 16px">
        <textarea id="pb-content" placeholder="分享你的真实体验：宝宝月龄、使用场景、效果或踩坑..." 
          style="width:100%;height:120px;font-size:13.5px;line-height:1.8"></textarea>
        <div style="font-size:11px;color:var(--text-3);margin-top:4px" id="pb-count">0 / 500</div>
      </div>
      <div class="card" style="margin:12px 14px 0;padding:14px 16px">
        <div style="font-size:13px;font-weight:700;margin-bottom:6px">选择话题</div>
        <div class="chip-pool" id="pb-topic" style="padding:4px 0">
          ${["母婴日常", "转奶攻略", "辅食日记", "护肤干货", "出行装备", "试用晒单"].map((t) =>
            `<button class="cp-chip ${t === topic ? "on" : ""}" data-topic="${t}">${t}</button>`).join("")}
        </div>
      </div>
      <div class="card" style="margin:12px 14px 0;padding:14px 16px">
        <div style="font-size:13px;font-weight:700;margin-bottom:6px">关联商品<span style="font-weight:400;font-size:11px;color:var(--text-3)">（最多 3 件）</span></div>
        <div class="chip-pool" id="pb-prods" style="padding:4px 0">
          ${draftProducts.map((p) => `<button class="cp-chip" data-pid="${p.id}">${esc(p.name.slice(0, 10))}</button>`).join("")}
        </div>
      </div>
      <div class="tip-card" style="margin:12px 14px 18px">${I("shield", 14)}
        内容需真实客观，禁止「根治」「替代药物」等医疗话术与站外引流；敏感词命中将转人工复审。</div>`;

    const redraw = () => {
      page({ nav: { title: "发布笔记" }, body: body(),
        foot: `<div class="cart-bar" style="justify-content:center">
          <button class="btn btn-cta btn-block" data-act="submit">发布</button></div>` });
      wire();
    };
    function wire() {
      A.setActions({
        addImg: () => {
          const pool = ["n-01", "n-02", "n-03", "n-04", "n-05", "n-06", "n-07", "n-08"];
          imgs.push(DB.IMG(pool[imgs.length % pool.length]));
          redraw();
        },
        submit: () => {
          const title = (document.getElementById("pb-title").value || "").trim();
          const content = (document.getElementById("pb-content").value || "").trim();
          if (!imgs.length) { UI.toast("至少上传 1 张图片", "image"); return; }
          if (title.length < 4) { UI.toast("标题至少 4 个字", "edit"); return; }
          if (content.length < 15) { UI.toast("正文至少 15 个字，认真分享更容易被推荐", "edit"); return; }
          const hit = Ops.checkSensitive(title + content);
          if (hit) { UI.toast(`含敏感词「${hit.word}」（${hit.type}），请修改`, "alert"); return; }
          const payload = { title, content, img: imgs[0], topic, pids };
          if (trialId) Ops.submitTrialNote(trialId, payload); else Ops.publishNote(payload);
          UI.dialog({ title: "已提交审核", okText: "好的",
            html: `笔记已进入人工复审，通过后将展示在种草圈。<br><span style="color:var(--text-2)">试用晒单通过后自动发放 ¥10 返券。</span>`,
            onOk() { Router.go("#/community"); } });
        },
      });
      const tBox = document.getElementById("pb-topic");
      tBox.addEventListener("click", (e) => {
        const b = e.target.closest("[data-topic]");
        if (!b) return;
        topic = b.dataset.topic;
        tBox.querySelectorAll("[data-topic]").forEach((n) => n.classList.toggle("on", n === b));
      });
      const pBox = document.getElementById("pb-prods");
      pBox.addEventListener("click", (e) => {
        const b = e.target.closest("[data-pid]");
        if (!b) return;
        const id = b.dataset.pid, i = pids.indexOf(id);
        if (i >= 0) pids.splice(i, 1);
        else { if (pids.length >= 3) { UI.toast("最多关联 3 件商品", "alert"); return; } pids.push(id); }
        b.classList.toggle("on", i < 0);
      });
      const ta = document.getElementById("pb-content");
      ta.addEventListener("input", () => { document.getElementById("pb-count").textContent = `${ta.value.length} / 500`; });
    }
    redraw();
  }

  /* ================= 5. 秒杀 ================= */
  function renderSeckill(query) {
    const idx = +((query && query.s) || 0);
    const s = DB.SECKILLS[idx] || DB.SECKILLS[0];
    const body = `
      <div style="background:linear-gradient(140deg,#F6B98E,var(--accent));padding:18px 16px 22px;color:#fff">
        <div style="font-size:20px;font-weight:800">限时秒杀</div>
        <div style="font-size:12px;opacity:.9;margin-top:4px">每日 2 场 · 整点开抢 · 每人限购 2 件</div>
        <div style="display:flex;gap:8px;margin-top:14px" id="sk-tabs">
          ${DB.SECKILLS.map((x, i) => `<button data-s="${i}" style="padding:6px 14px;border-radius:999px;font-size:12.5px;
            background:${i === idx ? "rgba(255,255,255,.95)" : "rgba(255,255,255,.22)"};color:${i === idx ? "var(--accent)" : "#fff"};
            font-weight:${i === idx ? "700" : "400"}">${esc(x.label)}</button>`).join("")}
        </div>
        <div style="margin-top:12px;font-size:12px;display:flex;align-items:center;gap:8px">
          <span id="sk-count" class="count-pill" style="color:#fff;background:rgba(0,0,0,.16);padding:4px 10px;border-radius:999px">距开始 00:00:00</span>
          <span style="opacity:.85">${s.status === "live" ? "正在疯抢中" : "即将开始"}</span>
        </div>
      </div>
      ${s.items.map((it) => {
        const p = Core.getProduct(it.pid);
        const sku = p.skus.find((x) => x.name === it.sku) || p.skus[0];
        const pct = Math.round(it.sold / (it.sold + it.stock) * 100);
        return `<div class="card" style="margin:12px 14px 0;padding:12px;display:flex;gap:12px" data-act="goDetail" data-id="${p.id}">
          ${img(sku.img || p.imgs[0], "", "goods")}
          <div style="flex:1;min-width:0">
            <div class="ellip-2" style="font-size:13.5px;font-weight:600">${esc(p.name)}</div>
            <div style="font-size:11px;color:var(--text-2);margin-top:3px">${esc(it.sku)}</div>
            <div style="display:flex;align-items:baseline;gap:6px;margin-top:6px">
              <i class="price" style="font-size:20px"><span class="yen">¥</span>${money(it.price)}</i>
              <span class="price-origin">¥${money(sku.price)}</span>
              <span class="tag tag-cream" style="margin-left:auto">省 ¥${money(sku.price - it.price)}</span>
            </div>
            <div class="sk-stock" style="height:6px;border-radius:999px;background:var(--line);margin-top:8px;overflow:hidden">
              <i style="display:block;height:100%;width:${pct}%;background:linear-gradient(90deg,var(--cream),var(--accent))"></i></div>
            <div style="display:flex;align-items:center;margin-top:6px">
              <span style="font-size:10.5px;color:var(--accent)">已抢 ${pct}% · 仅剩 ${it.stock}</span>
              <button class="btn btn-cta" style="height:28px;font-size:12px;padding:0 14px;margin-left:auto" data-act="grab" data-id="${p.id}">立即抢</button>
            </div>
          </div></div>`;
      }).join("")}
      <div class="tip-card" style="margin:12px 14px 20px">${I("flash", 14)}
        秒杀商品不参与店铺满减，可与优惠券叠加；下单后 15 分钟内未支付自动释放库存。</div>`;
    page({ nav: { title: "秒杀会场" }, body });
    A.setActions({
      goDetail: (t) => Router.go("#/detail/" + t.dataset.id),
      grab: (t) => {
        const p = Core.getProduct(t.dataset.id);
        if (p) openSkuSheet(p, "buy");
      },
    });
    A.timers.later(() => {
      const n = document.getElementById("sk-count");
      if (!n) return;
      const d = new Date();
      let end = new Date();
      if (s.status === "live") { end.setHours(20, 0, 0, 0); }
      else { end.setHours(20, 0, 0, 0); }
      const sec = Math.max(0, Math.floor((end - d) / 1000));
      const p2 = (x) => String(x).padStart(2, "0");
      n.textContent = `${s.status === "live" ? "距结束" : "距开始"} ${p2(Math.floor(sec / 3600))}:${p2(Math.floor(sec % 3600 / 60))}:${p2(sec % 60)}`;
    }, 500);
    document.getElementById("sk-tabs").addEventListener("click", (e) => {
      const b = e.target.closest("[data-s]");
      if (b) Router.go("#/seckill?s=" + b.dataset.s);
    });
  }

  /* ================= 6. 团购 ================= */
  function renderGroup() {
    const body = `
      <div class="tip-card" style="margin:12px 14px 0">${I("team", 15)}
        品牌团购：3 人成团享团购价，24 小时未成团自动退款。开团后分享给宝妈更快成团。</div>
      ${DB.GROUPS.map((g) => {
        const p = Core.getProduct(g.pid);
        const sku = p.skus.find((x) => x.name === g.sku) || p.skus[0];
        const lack = Math.max(0, g.need - g.joined);
        return `<div class="card" style="margin:12px 14px 0;padding:12px">
          <div style="display:flex;gap:12px">
            ${img(sku.img || p.imgs[0], "", "goods")}
            <div style="flex:1;min-width:0">
              <div class="ellip-2" style="font-size:13.5px;font-weight:600">${esc(p.name)}</div>
              <div style="font-size:11px;color:var(--text-2);margin-top:3px">${esc(g.sku)}</div>
              <div style="display:flex;align-items:baseline;gap:6px;margin-top:6px">
                <i class="price" style="font-size:20px"><span class="yen">¥</span>${money(g.price)}</i>
                <span class="price-origin">¥${money(g.origin)}</span>
                <span class="tag tag-line" style="margin-left:auto">${g.need} 人团</span></div>
            </div>
          </div>
          <div style="display:flex;align-items:center;margin-top:10px;padding-top:10px;border-top:1px dashed var(--line)">
            <div class="group-joiner">
              ${[0, 1].slice(0, g.joined).map((i) => `<img src="${DB.IMG(["av-01", "av-02", "av-05"][i])}">`).join("")}
              ${Array.from({ length: lack }, () => `<span class="gj-slot">${I("plus", 13)}</span>`).join("")}
              <span style="font-size:11.5px;color:var(--text-2);margin-left:4px">还差 ${lack} 人，${esc(g.ends)}结束</span>
            </div>
            <button class="btn btn-cta" style="height:32px;font-size:13px;padding:0 16px;margin-left:auto" data-act="join" data-id="${g.id}">去拼团</button>
          </div>
        </div>`;
      }).join("")}
      <div style="height:16px"></div>`;
    page({ nav: { title: "品牌团购" }, body });
    A.setActions({
      join: (t) => {
        const g = DB.GROUPS.find((x) => x.id === t.dataset.id);
        const p = Core.getProduct(g.pid);
        UI.dialog({
          title: "拼团确认", okText: "立即参团", cancelText: "取消", wide: true,
          html: `<div style="font-size:13px;line-height:1.8">
            <b>${esc(p.name)}</b><br><span style="color:var(--text-2)">${esc(g.sku)}</span>
            <div style="margin-top:8px">拼团价 <b class="price">¥${money(g.price)}</b>
              <span class="price-origin">¥${money(g.origin)}</span></div>
            <div style="margin-top:8px;background:var(--bg);border-radius:10px;padding:10px 12px;font-size:12px;color:var(--text-2)">
              ${g.need} 人成团，当前 ${g.joined} 人已参团；${esc(g.ends)} 未成团自动原路退款。</div></div>`,
          onOk() {
            Ops.addToCart(g.pid, g.sku, 1, true);
            UI.toast("已参团，去结算完成支付", "team");
            Router.reset("#/cart");
          },
        });
      },
    });
  }

  /* ================= 7. 消息中心 ================= */
  const MSG_GROUPS = ["全部", "订单通知", "活动优惠券", "试用审核通知", "种草评论通知"];
  function groupIcon(g) {
    return { 订单通知: "truck", 活动优惠券: "coupon", 试用审核通知: "trial", 种草评论通知: "note" }[g] || "bell";
  }

  function renderMessages(query) {
    const cur = (query && query.group) || "全部";
    const all = store.notifications;
    const list = cur === "全部" ? all : all.filter((n) => n.group === cur);
    const unread = all.filter((n) => n.unread).length;

    const agents = Core.getAgents();
    const AI_LIST = [["guide", "cart", "导购"], ["service", "chat", "客服"], ["skin", "heart", "测肤"], ["find", "search", "找同款"]];
    const body = `
      <div class="sec-head" style="padding-top:8px"><span class="sec-title" style="font-size:15px">AI 助手</span>
        <span class="sec-sub">后台配置的 4 个 Agent</span></div>
      <div style="display:flex;gap:10px;padding:0 14px;overflow-x:auto">
        ${AI_LIST.map(([k, ic, tag]) => `<div class="card" style="flex:1;min-width:98px;padding:12px 8px;text-align:center" data-act="goAgent" data-k="${k}">
          <span style="width:36px;height:36px;border-radius:999px;background:linear-gradient(135deg,#E87A90,#F3B7C4);display:flex;align-items:center;justify-content:center;margin:0 auto 6px">${I(ic, 18, "#fff")}</span>
          <div style="font-size:12px;font-weight:600">${esc(agents[k].nm)}</div>
          <div style="font-size:10px;color:var(--text-3);margin-top:2px">${tag} · 在线</div>
        </div>`).join("")}
      </div>
      <div class="sec-head"><span class="sec-title" style="font-size:15px">在线客服</span>
        <span class="sec-sub">${store.chats.length} 个会话</span></div>
      ${store.chats.map((c) => `<div class="chat-list-item" data-act="goChat" data-id="${c.id}">
        <span class="cl-ava">${I("service", 22, "#fff")}</span>
        <div style="flex:1;min-width:0"><div class="cl-name">${esc(c.name)}</div>
          <div class="cl-last ellip">${esc(c.last)}</div></div>
        <div class="cl-meta"><div class="cl-time">${esc(c.time)}</div>
          ${c.unread ? `<div class="cl-badge">${c.unread}</div>` : ""}</div>
      </div>`).join("")}
      <div class="sec-head"><span class="sec-title" style="font-size:15px">通知中心</span>
        <a class="sec-more" data-act="readAll">${I("check", 13)} 全部已读</a></div>
      <div class="msg-group" style="flex-wrap:wrap">
        ${MSG_GROUPS.map((g) => `<button class="mg-chip ${g === cur ? "on" : ""}" data-act="g" data-g="${esc(g)}">${esc(g)}</button>`).join("")}
      </div>
      ${list.map((n) => `<div class="card" style="margin:8px 14px 0;padding:12px 14px;display:flex;gap:10px"
          data-act="openMsg" data-id="${esc(n.id)}">
        <span style="width:36px;height:36px;border-radius:12px;background:var(--brand-faint);color:var(--accent);
          display:flex;align-items:center;justify-content:center;flex-shrink:0">${I(groupIcon(n.group), 18)}</span>
        <div style="flex:1;min-width:0">
          <div style="display:flex;align-items:center;gap:6px">
            <b style="font-size:13px">${esc(n.title)}</b>
            ${n.unread ? `<i style="width:6px;height:6px;border-radius:999px;background:var(--accent);display:inline-block"></i>` : ""}
            <span style="margin-left:auto;font-size:10.5px;color:var(--text-3)">${esc(n.time)}</span></div>
          <div style="font-size:12px;color:var(--text-2);margin-top:4px;line-height:1.6">${esc(n.text)}</div>
        </div></div>`).join("") || `<div class="empty">${I("bell", 44, "var(--text-3)")}暂无该类通知</div>`}
      <div style="height:16px"></div>`;

    page({ tab: "messages", nav: { title: unread ? `消息 (${unread})` : "消息" }, body });
    A.setActions({
      g: (t) => Router.go("#/messages?group=" + encodeURIComponent(t.dataset.g)),
      goAgent: (t) => Router.go("#/agent/" + t.dataset.k),
      goChat: (t) => Router.go("#/chat/" + t.dataset.id),
      readAll: () => { Ops.readAllNotifications(); UI.toast("已全部标为已读", "checkCircle"); renderMessages({ group: cur }); },
      openMsg: (t) => {
        const n = store.notifications.find((x) => x.id === t.dataset.id);
        if (!n) return;
        n.unread = false; Core.save();
        if (n.link) A.quickLink(n.link);
        else Router.go("#/notice/" + n.id);
      },
    });
  }

  /* ================= 8. IM 聊天 ================= */
  const REPLIES = [
    [/尺码|体重|码数/, "宝宝体重多少呀？6.5kg 左右建议 S 码（4-8kg）；如果大腿围超过 24cm，或出现勒痕，就该换 L 码啦。"],
    [/过敏|红疹|起疹/, "过敏建议先停用并咨询儿科医生。订单可以在「我的-订单-申请售后」选择「过敏售后」，上传就诊记录可全额退款，运费我们承担。"],
    [/物流|快递|到哪/, "已为您查询：包裹已到【杭州文三路网点】，今天会安排派送，注意接听快递员电话～"],
    [/保质期|日期|新鲜/, "奶粉保质期 24 个月，罐底喷码可查生产批次；扫罐身溯源二维码能看到奶源与报关信息。"],
    [/退|换货|拆封/, "合理拆封也可以退：纸尿裤、湿巾等密封包装拆封后 7 天内未使用仍可退；质量问题我们承担运费。"],
  ];
  function autoReply(text) {
    for (const [re, ans] of REPLIES) if (re.test(text)) return ans;
    return "收到～已记录您的问题，蜜芽育儿师稍后会给出更详细的建议。也可以直接在「问答专区」查看同类问题。";
  }

  function renderChat(params) {
    const chat = store.chats.find((c) => c.id === params.id) || store.chats[0];
    if (!chat) { Router.reset("#/messages"); return; }
    if (!chat.msgs) {
      chat.msgs = chat.id === "chat1"
        ? [{ me: false, text: "您好呀，我是蜜芽客服小蜜～", time: "09:40" },
           { me: false, text: "看到您在挑纸尿裤，需要帮您推荐尺码吗？", time: "09:41" }]
        : [{ me: false, text: "2 段库存已补货，可以下单啦～", time: "昨天" }];
    }
    Ops.markRead(chat.id);
    // 拉一个关联商品作为「订单卡片」
    const relOrder = store.orders.find((o) => o.status === "待收货");

    const body = `
      <div class="im-body" id="im-body">
        <div style="text-align:center;font-size:10.5px;color:var(--text-3)">${esc(chat.name)} · 通常 1 分钟内回复</div>
        ${chat.msgs.map((m) => `
          <div class="bubble-row ${m.me ? "me" : ""}">
            <span class="b-ava">${m.me ? "" : I("service", 18, "#fff")}</span>
            <div>
              <div class="bubble">${esc(m.text)}</div>
              <div style="font-size:10px;color:var(--text-3);margin-top:3px;text-align:${m.me ? "right" : "left"}">${esc(m.time)}</div>
            </div>
          </div>`).join("")}
        ${relOrder && !chat.msgs.some((m) => m.card) ? `
          <div class="bubble-row">
            <span class="b-ava">${I("service", 18, "#fff")}</span>
            <div class="bubble" data-act="goOrder" data-id="${esc(relOrder.id)}">
              这是您最近的订单，需要我帮您盯着物流吗？
              <div class="b-goods">${img(relOrder.items[0].img, "", "goods")}
                <div style="flex:1"><div class="ellip-2" style="font-size:12px">${esc((Core.getProduct(relOrder.items[0].pid) || {}).name || "")}</div>
                  <div style="font-size:10.5px;color:var(--text-2);margin-top:3px">${esc(relOrder.shipNo || "待发货")}</div></div></div>
            </div>
          </div>` : ""}
      </div>`;

    page({
      nav: { title: chat.name, act: `<button data-act="goService">${I("question", 19)}</button>` }, body,
      foot: `<div class="im-foot">
        <div class="im-quick">${DB.QUICK_REPLIES.map((q) => `<button data-act="quick" data-q="${esc(q)}">${esc(q)}</button>`).join("")}</div>
        <div class="im-input-row">
          <input id="im-input" placeholder="输入消息，回车发送">
          <button class="send-btn" data-act="send">${I("send", 18, "#fff")}</button>
        </div></div>`,
    });

    const box = document.getElementById("im-body");
    box.scrollTop = box.scrollHeight;

    const send = (text) => {
      const v = (text || (document.getElementById("im-input").value || "")).trim();
      if (!v) return;
      chat.msgs.push({ me: true, text: v, time: "刚刚" });
      chat.last = v; chat.time = "刚刚";
      document.getElementById("im-input").value = "";
      Core.save();
      renderChat({ id: chat.id });
      setTimeout(() => {
        chat.msgs.push({ me: false, text: autoReply(v), time: "刚刚" });
        chat.last = autoReply(v);
        Core.save();
        renderChat({ id: chat.id });
      }, 900);
    };

    A.setActions({
      send: () => send(),
      quick: (t) => send(t.dataset.q),
      goOrder: (t) => Router.go("#/order/" + t.dataset.id),
      goService: () => Router.go("#/service"),
      __enter: () => send(),
    });
    const input = document.getElementById("im-input");
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") send(); });
  }

  /* ================= 路由注册 ================= */
  Router.on("babies", renderBabies);
  Router.on("baby/:id", renderBabyEdit);
  Router.on("trial", renderTrial);
  Router.on("community", renderCommunity);
  Router.on("note/:id", renderNoteDetail);
  Router.on("publish", renderPublish);
  Router.on("seckill", renderSeckill);
  Router.on("group", renderGroup);
  Router.on("messages", renderMessages);
  Router.on("chat/:id", renderChat);

  window.Pages = window.Pages || {};
  Object.assign(window.Pages, { renderBabies, renderTrial, renderCommunity, renderSeckill, renderMessages, renderChat });
})();
