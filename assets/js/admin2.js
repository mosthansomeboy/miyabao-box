/* ============================================================
   蜜芽宝盒 · 运营后台 admin2.js（第 2 段：内容 / 营销 / 客服 /
   分类 / 财务 / 系统设置）
   依赖 admin.js 暴露的 window.Admin
   ============================================================ */
(function () {
  "use strict";
  const { esc, money, img, Ops } = Core;
  const store = Core.store;
  const I = (n, s, c) => Icons.get(n, s, c);
  const { VIEWS, table, pageHead, tabs, pager, toast, dialog, go } = Admin;
  const STATUS_CLASS = {
    待审核: "b-orange", 通过: "b-green", 已下架: "b-gray", 待处理: "b-orange",
    进行中: "b-blue", 已完成: "b-green", 待分配: "b-orange",
    已入账: "b-green", 已退款: "b-red", 启用: "b-green", 停用: "b-gray",
  };
  const bd = (t) => `<span class="badge ${STATUS_CLASS[t] || "b-gray"}">${esc(t)}</span>`;

  /* ================= 内容管理 ================= */
  let contentTab = "notes";
  VIEWS.content = (seg, query) => {
    contentTab = query.tab || contentTab;
    const pend = store.admin.pendingNotes;
    const cmts = store.admin.pendingComments;
    const words = store.admin.sensitiveWords;

    const noteRows = pend.map((n) => [
      `<b style="font-size:12px">${esc(n.title)}</b>
        <div style="font-size:10.5px;color:var(--text-3)">${esc(n.id)}</div>`,
      `<span class="badge ${n.kind === "评价" ? "b-blue" : "b-pink"}">${esc(n.kind || "笔记")}</span>`,
      esc(n.author),
      `<span style="color:#C4683B;font-size:11.5px">${esc(n.reason)}</span>`,
      esc(n.created),
      `<div class="ops">
        <button class="btn2 btn2-sm btn2-cta" data-a="pass" data-id="${esc(n.id)}">通过</button>
        <button class="btn2 btn2-sm btn2-danger" data-a="reject" data-id="${esc(n.id)}">下架</button>
        <button class="btn2 btn2-sm btn2-line" data-a="view" data-id="${esc(n.id)}">查看</button>
      </div>`,
    ]);

    const cmtRows = cmts.map((c) => [
      `<span style="font-size:12px">${esc(c.content)}</span>`,
      esc(c.user),
      `<span style="font-size:11.5px;color:var(--text-2)">${esc(c.reason)}</span>`,
      bd(c.status),
      `<div class="ops">
        <button class="btn2 btn2-sm btn2-danger" data-a="delCmt" data-id="${esc(c.id)}">删除评论</button>
        <button class="btn2 btn2-sm btn2-line" data-a="ignoreCmt" data-id="${esc(c.id)}">忽略</button>
      </div>`,
    ]);

    const wordRows = words.map((w) => [
      `<b>${esc(w.word)}</b>`,
      `<span class="badge ${w.type === "医疗话术" ? "b-red" : w.type === "引流违规" ? "b-orange" : "b-gray"}">${esc(w.type)}</span>`,
      esc(w.added),
      `<div class="ops"><button class="btn2 btn2-sm btn2-danger" data-a="delWord" data-id="${esc(w.id)}">删除</button></div>`,
    ]);

    const html = `
      ${pageHead("内容管理", `待审 ${pend.length} 条 · 待处理评论 ${cmts.length} 条 · 敏感词 ${words.length} 个`, `
        <button class="btn2 btn2-line" data-a="go" data-h="#/content?tab=words">${I("shield", 15)} 敏感词库</button>`)}
      ${tabs([["notes", "笔记 / 评价审核", pend.length], ["comments", "评论举报", cmts.length], ["words", "敏感词库", words.length]], contentTab, "ctab")}
      <div class="a-card">
        ${contentTab === "notes"
          ? table(["内容", "类型", "作者", "命中原因", "提交时间", "操作"], noteRows, "没有待审内容")
          : contentTab === "comments"
            ? table(["评论内容", "用户", "举报原因", "状态", "操作"], cmtRows, "没有待处理评论")
            : `<div class="filter-row">
                <div class="f-input">${I("plus", 14)}<input id="w-new" placeholder="新增敏感词"></div>
                <select class="f-input" id="w-type" style="min-width:120px">
                  <option>医疗话术</option><option>夸大功效</option><option>引流违规</option></select>
                <button class="btn2 btn2-cta" data-a="addWord">添加</button>
                <div class="f-input" style="margin-left:auto;min-width:200px">${I("search", 14)}
                  <input id="w-test" placeholder="输入文案检测命中"></div>
                <button class="btn2 btn2-line" data-a="test">检测</button>
              </div>
              ${table(["敏感词", "类型", "添加时间", "操作"], wordRows, "词库为空")}`
        }
      </div>
      ${contentTab === "notes" ? `<div class="a-card"><h3>审核规则</h3>
        <div style="font-size:12px;color:var(--text-2);line-height:1.9">
          · 命中敏感词库的内容自动进入人工复审（医疗话术、夸大功效、站外引流）<br>
          · 用户发布的评价与笔记均需复审后才会展示在买家端<br>
          · 过敏类反馈不得直接下架，需先由客服跟进并保留原始内容
        </div></div>` : ""}`;

    Admin.act = {
      ctab: (t) => go("#/content?tab=" + t.dataset.t),
      go: (t) => go(t.dataset.h),
      pass: (t) => {
        Ops.auditNote(t.dataset.id, true);
        Ops.auditReview(t.dataset.id, true);
        toast("审核通过，内容已展示"); Admin.route();
      },
      reject: (t) => {
        dialog({
          title: "下架内容", okText: "确认下架", width: "narrow",
          body: `<div class="f-item"><label>下架原因</label><div class="fi-ctrl">
              <input id="cj" placeholder="如：夸大功效 / 站外引流"></div></div>`,
          onOk(mask) {
            Ops.auditNote(t.dataset.id, false);
            Ops.auditReview(t.dataset.id, false);
            toast("已下架：" + (mask.querySelector("#cj").value || "违规内容"));
            Admin.route();
          },
        });
      },
      view: (t) => {
        const n = store.admin.pendingNotes.find((x) => x.id === t.dataset.id);
        const pl = n.payload || {};
        dialog({
          title: "内容预览", okText: "关闭", cancelText: "", width: "narrow",
          body: `${pl.img ? `<img src="${pl.img}" style="border-radius:10px">` : ""}
            <div style="margin-top:10px"><b>${esc(n.title)}</b>
              <div style="font-size:12.5px;color:var(--text-2);line-height:1.8;margin-top:6px">${esc(pl.content || "（评价内容见买家端）")}</div>
              <div style="margin-top:8px">${(pl.labels || []).map((l) => `<span class="badge b-pink">${esc(l)}</span>`).join(" ")}</div>
            </div>`,
        });
      },
      delCmt: (t) => {
        store.admin.pendingComments = store.admin.pendingComments.filter((c) => c.id !== t.dataset.id);
        Core.save(); toast("评论已删除"); Admin.route();
      },
      ignoreCmt: (t) => {
        const c = store.admin.pendingComments.find((x) => x.id === t.dataset.id);
        if (c) c.status = "已忽略";
        Core.save(); toast("已忽略该举报"); Admin.route();
      },
      addWord: () => {
        const el = document.getElementById("w-new");
        const w = (el.value || "").trim();
        if (!w) { toast("请输入敏感词"); return; }
        Ops.addSensitiveWord(w, document.getElementById("w-type").value);
        toast("已加入敏感词库"); Admin.route();
      },
      delWord: (t) => {
        Ops.removeSensitiveWord(t.dataset.id);
        toast("已删除该敏感词"); Admin.route();
      },
      test: () => {
        const v = (document.getElementById("w-test").value || "").trim();
        if (!v) { toast("请输入待检测文案"); return; }
        const hit = Ops.checkSensitive(v);
        toast(hit ? `命中敏感词「${hit.word}」（${hit.type}）` : "未命中敏感词，可以发布");
      },
    };
    return { html };
  };

  /* ================= 活动营销 ================= */
  VIEWS.marketing = (seg, query) => {
    const banners = store.admin.banners;
    const bRows = banners.map((b) => [
      `<img src="${b.img}" style="width:96px;height:52px;border-radius:8px;object-fit:cover">`,
      `<b style="font-size:12.5px">${esc(b.title)}</b>`,
      esc(b.link),
      `<input value="${b.sort}" data-sort="${b.id}" style="width:52px;height:28px;border:1px solid var(--line-deep);border-radius:6px;text-align:center">`,
      bd(b.status),
      `<div class="ops">
        <button class="btn2 btn2-sm btn2-line" data-a="bToggle" data-id="${b.id}">${b.status === "启用" ? "停用" : "启用"}</button>
        <button class="btn2 btn2-sm btn2-line" data-a="bEdit" data-id="${b.id}">编辑</button>
      </div>`,
    ]);

    const cRows = Core.COUPONS.map((c) => [
      `<b>${esc(c.title)}</b><div style="font-size:10.5px;color:var(--text-3)">${esc(c.type)}券</div>`,
      `<b style="color:#E87A90">¥${c.amount}</b>`,
      `满 ${c.min} 元`,
      esc(c.scope),
      `${c.stock}`,
      `<div class="ops"><button class="btn2 btn2-sm btn2-line" data-a="cEdit" data-id="${c.id}">编辑</button></div>`,
    ]);

    const skRows = DB.SECKILLS.map((s) => [
      `<b>${esc(s.label)}</b>`, esc(s.start),
      s.status === "live" ? '<span class="badge b-red">进行中</span>' : '<span class="badge b-orange">未开始</span>',
      `${s.items.length} 个商品`,
      s.items.map((it) => `<div style="font-size:11px;color:var(--text-2)">${esc((Core.getProduct(it.pid) || {}).name || "").slice(0, 16)}… ¥${money(it.price)}</div>`).join(""),
      `<div class="ops"><button class="btn2 btn2-sm btn2-line" data-a="sEdit" data-id="${s.id}">编辑</button></div>`,
    ]);

    const gRows = DB.GROUPS.map((g) => [
      `<b style="font-size:12px">${esc((Core.getProduct(g.pid) || {}).name || "")}</b>`,
      esc(g.sku), `<b>¥${money(g.price)}</b>`, `${g.joined}/${g.need} 人`, esc(g.ends),
      `<div class="ops"><button class="btn2 btn2-sm btn2-line" data-a="gEdit" data-id="${g.id}">编辑</button></div>`,
    ]);

    const html = `
      ${pageHead("活动营销", "Banner / 优惠券 / 秒杀 / 团购", `
        <button class="btn2 btn2-line" data-a="push">${I("bell", 15)} 推送活动消息</button>
        <button class="btn2 btn2-cta" data-a="newBanner">${I("plus", 15)} 新建 Banner</button>`)}
      <div class="a-card"><h3>${I("image", 15)}首页 Banner<span class="h3-act" data-a="sortSave">保存排序</span></h3>
        ${table(["图片", "标题", "跳转", "排序", "状态", "操作"], bRows)}
      </div>
      <div class="a-card"><h3>${I("coupon", 15)}优惠券<span class="h3-act" data-a="newCoupon">+ 新建券</span></h3>
        ${table(["券名称", "面额", "门槛", "适用范围", "库存", "操作"], cRows)}
      </div>
      <div class="a-card"><h3>${I("flash", 15)}秒杀场次<span class="h3-act" data-a="sEdit" data-id="new">+ 新建场次</span></h3>
        ${table(["场次", "开始时间", "状态", "商品数", "商品与秒杀价", "操作"], skRows)}
      </div>
      <div class="a-card"><h3>${I("team", 15)}品牌团购</h3>
        ${table(["商品", "规格", "团购价", "成团进度", "结束时间", "操作"], gRows)}
      </div>`;

    Admin.act = {
      sortSave: () => {
        document.querySelectorAll("[data-sort]").forEach((el) => {
          const b = store.admin.banners.find((x) => x.id === el.dataset.sort);
          if (b) b.sort = +el.value || b.sort;
        });
        Core.save(); toast("排序已保存"); Admin.route();
      },
      bToggle: (t) => {
        const b = store.admin.banners.find((x) => x.id === t.dataset.id);
        b.status = b.status === "启用" ? "停用" : "启用";
        Core.save(); toast(`Banner 已${b.status}`); Admin.route();
      },
      bEdit: (t) => {
        const b = store.admin.banners.find((x) => x.id === t.dataset.id);
        dialog({
          title: "编辑 Banner",
          body: `<div class="form-grid">
            <div class="f-item full"><label>标题</label><div class="fi-ctrl"><input id="b-title" value="${esc(b.title)}"></div></div>
            <div class="f-item"><label>跳转类型</label><div class="fi-ctrl"><select id="b-link">
              ${["商品 g13", "优惠券", "分类 c-food", "分类 c-mom"].map((x) =>
                `<option ${b.link === x ? "selected" : ""}>${x}</option>`).join("")}</select></div></div>
            <div class="f-item"><label>排序</label><div class="fi-ctrl"><input id="b-sort" value="${b.sort}"></div></div>
            <div class="f-item full"><label>Banner 图</label><div class="f-imgs">
              ${[b.img].concat([DB.IMG("b-01"), DB.IMG("b-02")]).map((m) => `<img src="${m}">`).join("")}
              <div class="f-add">${I("plus", 20)}</div></div></div>
          </div>`,
          onOk(mask) {
            b.title = mask.querySelector("#b-title").value.trim() || b.title;
            b.link = mask.querySelector("#b-link").value;
            b.sort = +mask.querySelector("#b-sort").value || b.sort;
            Core.save(); toast("Banner 已更新"); Admin.route();
          },
        });
      },
      newBanner: () => {
        dialog({
          title: "新建 Banner",
          body: `<div class="form-grid">
            <div class="f-item full"><label>标题<em>*</em></label><div class="fi-ctrl"><input id="nb-title" placeholder="如：双十一奶粮节"></div></div>
            <div class="f-item"><label>跳转</label><div class="fi-ctrl"><select id="nb-link">
              <option>商品 g01</option><option>优惠券</option><option>分类 c-food</option></select></div></div>
            <div class="f-item"><label>排序</label><div class="fi-ctrl"><input id="nb-sort" value="5"></div></div>
            <div class="f-item full"><label>图片</label><div class="f-imgs">
              <img src="${DB.IMG("b-03")}"><div class="f-add">${I("plus", 20)}</div></div></div>
          </div>`,
          onOk(mask) {
            const t = mask.querySelector("#nb-title").value.trim();
            if (!t) { toast("请填写 Banner 标题"); return false; }
            store.admin.banners.push({
              id: "b" + Date.now().toString(36), img: DB.IMG("b-03"), title: t,
              sort: +mask.querySelector("#nb-sort").value || 5, status: "启用",
              link: mask.querySelector("#nb-link").value,
            });
            Core.save(); toast("Banner 已创建"); Admin.route();
          },
        });
      },
      newCoupon: () => {
        dialog({
          title: "新建优惠券",
          body: `<div class="form-grid">
            <div class="f-item full"><label>券名称</label><div class="fi-ctrl"><input id="nc-title" placeholder="如：双十一满减券"></div></div>
            <div class="f-item"><label>面额（元）</label><div class="fi-ctrl"><input id="nc-amount" value="20"></div></div>
            <div class="f-item"><label>使用门槛（元）</label><div class="fi-ctrl"><input id="nc-min" value="99"></div></div>
            <div class="f-item"><label>适用</label><div class="fi-ctrl"><select id="nc-scope">
              <option>全品类</option><option>仅限婴幼儿奶粉</option><option>仅限宝宝辅食</option></select></div></div>
            <div class="f-item"><label>发放数量</label><div class="fi-ctrl"><input id="nc-stock" value="200"></div></div>
          </div>`,
          onOk(mask) {
            const t = mask.querySelector("#nc-title").value.trim();
            if (!t) { toast("请填写券名称"); return false; }
            Core.COUPONS.push({
              id: "cp" + Date.now().toString(36), type: "满减", title: t,
              amount: +mask.querySelector("#nc-amount").value || 10,
              min: +mask.querySelector("#nc-min").value || 0,
              scope: mask.querySelector("#nc-scope").value,
              stock: +mask.querySelector("#nc-stock").value || 100,
            });
            Core.save();   /* 落盘：否则刷新后新建的券丢失 */
            toast("优惠券已创建，买家端可领取"); Admin.route();
          },
        });
      },
      cEdit: (t) => {
        const id = t.dataset.id;
        const c = Core.COUPONS.find((x) => x.id === id);
        if (!c) { toast("优惠券不存在"); return; }
        dialog({
          title: "编辑优惠券 · " + c.title,
          body: `<div class="form-grid">
            <div class="f-item full"><label>券名称</label><div class="fi-ctrl"><input id="ce-title" value="${esc(c.title)}"></div></div>
            <div class="f-item"><label>面额（元）</label><div class="fi-ctrl"><input id="ce-amount" value="${c.amount}"></div></div>
            <div class="f-item"><label>使用门槛（元）</label><div class="fi-ctrl"><input id="ce-min" value="${c.min}"></div></div>
            <div class="f-item"><label>适用范围</label><div class="fi-ctrl"><select id="ce-scope">
              ${["全品类", "仅限婴幼儿奶粉", "仅限宝宝辅食"].map((s) => `<option${c.scope === s ? " selected" : ""}>${s}</option>`).join("")}
            </select></div></div>
            <div class="f-item"><label>剩余库存</label><div class="fi-ctrl"><input id="ce-stock" value="${c.stock}"></div></div>
          </div>`,
          onOk(mask) {
            const title = mask.querySelector("#ce-title").value.trim();
            if (!title) { toast("券名称不能为空"); return false; }
            Ops.saveCoupon(id, {
              title,
              amount: +mask.querySelector("#ce-amount").value,
              min: +mask.querySelector("#ce-min").value,
              stock: +mask.querySelector("#ce-stock").value,
              scope: mask.querySelector("#ce-scope").value,
            });
            toast("优惠券已更新，买家端结算页立即生效");
            Admin.route();
          },
        });
      },
      sEdit: (t) => {
        const id = t.dataset.id;
        if (id === "new") {
          const prods = (store.products || []).slice(0, 30);
          dialog({
            title: "新建秒杀场次",
            body: `<div class="form-grid">
              <div class="f-item full"><label>场次名称</label><div class="fi-ctrl"><input id="sk-label" value="限时秒杀"></div></div>
              <div class="f-item"><label>开始时间</label><div class="fi-ctrl"><input id="sk-start" value="11-18 20:00"></div></div>
              <div class="f-item"><label>结束时间</label><div class="fi-ctrl"><input id="sk-end" value="11-18 22:00"></div></div>
              <div class="f-item full"><label>秒杀商品</label><div class="fi-ctrl"><select id="sk-pid">
                ${prods.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join("")}
              </select></div></div>
              <div class="f-item"><label>秒杀价（元）</label><div class="fi-ctrl"><input id="sk-price" value="${money((prods[0] || {}).price || 0)}"></div></div>
              <div class="f-item"><label>场次库存</label><div class="fi-ctrl"><input id="sk-stock" value="50"></div></div>
            </div>`,
            onOk(mask) {
              const pid = mask.querySelector("#sk-pid").value;
              const r = Ops.addSeckill({
                label: mask.querySelector("#sk-label").value.trim(),
                start: mask.querySelector("#sk-start").value.trim(),
                end: mask.querySelector("#sk-end").value.trim(),
                pid,
                price: +mask.querySelector("#sk-price").value,
                stock: +mask.querySelector("#sk-stock").value,
              });
              if (!r.ok) { toast(r.msg || "创建失败"); return false; }
              toast("秒杀场次已创建并保存");
              Admin.route();
            },
          });
          return;
        }
        const s = Core.SECKILLS.find((x) => x.id === id);
        if (!s) { toast("场次不存在"); return; }
        dialog({
          title: "编辑秒杀场次",
          body: `<div class="form-grid">
            <div class="f-item"><label>场次名称</label><div class="fi-ctrl"><input id="s-label" value="${esc(s.label)}"></div></div>
            <div class="f-item"><label>开始时间</label><div class="fi-ctrl"><input id="s-start" value="${esc(s.start)}"></div></div>
            ${s.items.map((it, i) => `<div class="f-item"><label>商品 ${i + 1} 秒杀价</label>
              <div class="fi-ctrl"><input value="${money(it.price)}" data-sp="${i}"></div></div>`).join("")}
          </div>`,
          onOk(mask) {
            s.label = mask.querySelector("#s-label").value.trim() || s.label;
            s.start = mask.querySelector("#s-start").value.trim() || s.start;
            s.items.forEach((it, i) => {
              const el = mask.querySelector(`[data-sp="${i}"]`);
              if (el) it.price = +el.value || it.price;
            });
            Core.save();   /* 落盘：修改后的场次刷新仍在 */
            toast("秒杀场次已更新"); Admin.route();
          },
        });
      },
      gEdit: (t) => {
        const g = DB.GROUPS.find((x) => x.id === t.dataset.id);
        dialog({
          title: "编辑团购",
          body: `<div class="form-grid">
            <div class="f-item"><label>团购价</label><div class="fi-ctrl"><input id="g-price" value="${money(g.price)}"></div></div>
            <div class="f-item"><label>成团人数</label><div class="fi-ctrl"><input id="g-need" value="${g.need}"></div></div>
            <div class="f-item full"><label>结束时间文案</label><div class="fi-ctrl"><input id="g-ends" value="${esc(g.ends)}"></div></div>
          </div>`,
          onOk(mask) {
            g.price = +mask.querySelector("#g-price").value || g.price;
            g.need = +mask.querySelector("#g-need").value || g.need;
            g.ends = mask.querySelector("#g-ends").value;
            toast("团购活动已更新"); Admin.route();
          },
        });
      },
      push: () => {
        dialog({
          title: "推送活动消息",
          body: `<div class="form-grid">
            <div class="f-item full"><label>消息标题</label><div class="fi-ctrl"><input id="ps-title" value="双十一奶粮节开抢"></div></div>
            <div class="f-item full"><label>消息内容</label><div class="fi-ctrl"><input id="ps-text" value="全场奶粉满 399 减 50，叠加新客券更划算"></div></div>
            <div class="f-item"><label>推送人群</label><div class="fi-ctrl"><select>
              <option>全部用户</option><option>有 0-12 月龄宝宝</option><option>30 天未下单用户</option></select></div></div>
            <div class="f-item"><label>发送时间</label><div class="fi-ctrl"><select>
              <option>立即发送</option><option>今晚 20:00</option></select></div></div>
          </div>`,
          onOk(mask) {
            Ops.pushMessage({
              title: mask.querySelector("#ps-title").value || "活动通知",
              text: mask.querySelector("#ps-text").value || "",
            });
            Core.save();
            toast("推送已发送，买家端消息中心可见");
          },
        });
      },
    };
    return { html };
  };

  /* ================= 消息客服 ================= */
  VIEWS.service = (seg, query) => {
    const chats = store.admin.chats;
    const rows = chats.map((c) => [
      `<b style="font-size:12.5px">${esc(c.user)}</b>`,
      `<span style="font-size:11.5px;color:var(--text-2)">${esc(c.lastQ)}</span>`,
      esc(c.time),
      c.agent === "未分配" ? '<span class="badge b-orange">未分配</span>' : esc(c.agent),
      bd(c.status),
      `<div class="ops">
        ${c.status === "待分配" ? `<button class="btn2 btn2-sm btn2-cta" data-a="assign" data-id="${esc(c.id)}">分配客服</button>` : ""}
        <button class="btn2 btn2-sm btn2-line" data-a="close" data-id="${esc(c.id)}">结束会话</button>
      </div>`,
    ]);

    const html = `
      ${pageHead("消息客服", `${chats.filter((c) => c.status !== "已完成").length} 个进行中会话`, `
        <button class="btn2 btn2-line" data-a="replies">${I("chat", 15)} 快捷话术</button>
        <button class="btn2 btn2-cta" data-a="push">${I("send", 15)} 群发消息</button>`)}
      <div class="a-card"><h3>客服会话</h3>
        ${table(["用户", "最后提问", "时间", "接待客服", "状态", "操作"], rows, "暂无会话")}
      </div>
      <div class="a-card"><h3>客服工作台指标</h3>
        <div class="kpi-grid" style="grid-template-columns:repeat(4,1fr);margin:0">
          <div class="kpi"><div class="k-label">平均首响</div><div class="k-value">42<small>秒</small></div><div class="k-trend">优于目标 60 秒</div></div>
          <div class="kpi"><div class="k-label">今日会话</div><div class="k-value">${chats.length * 3}</div><div class="k-trend">↑ 6 个</div></div>
          <div class="kpi"><div class="k-label">满意度</div><div class="k-value">98.2<small>%</small></div><div class="k-trend">近 7 日</div></div>
          <div class="kpi"><div class="k-label">转人工率</div><div class="k-value">12<small>%</small></div><div class="k-trend down">↑ 2%</div></div>
        </div>
      </div>
      <div class="a-card"><h3>常用快捷话术</h3>
        <div style="display:flex;flex-wrap:wrap;gap:8px">
          ${DB.QUICK_REPLIES.concat(["纸尿裤尺码怎么选", "退货地址发我", "优惠券无法使用"]).map((q) =>
            `<span class="btn2 btn2-soft" style="cursor:default">${esc(q)}</span>`).join("")}
        </div>
      </div>`;

    Admin.act = {
      assign: (t) => {
        dialog({
          title: "分配客服", width: "narrow", okText: "确认分配",
          body: `<div class="f-item"><label>选择客服</label><div class="fi-ctrl"><select id="ag">
            <option>客服-糖糖</option><option>客服-阿澈</option><option>客服-小满</option></select></div></div>`,
          onOk(mask) {
            Ops.assignChat(t.dataset.id, mask.querySelector("#ag").value);
            Core.save(); toast("已分配会话"); Admin.route();
          },
        });
      },
      close: (t) => {
        const c = store.admin.chats.find((x) => x.id === t.dataset.id);
        c.status = "已完成"; Core.save(); toast("会话已结束"); Admin.route();
      },
      replies: () => toast("快捷话术已同步至买家端 IM"),
      push: () => {
        dialog({
          title: "群发消息", okText: "发送",
          body: `<div class="form-grid">
            <div class="f-item full"><label>标题</label><div class="fi-ctrl"><input id="sm-t" value="客服公告"></div></div>
            <div class="f-item full"><label>内容</label><div class="fi-ctrl"><input id="sm-c" value="双十一期间客服在线时间延长至 23:00"></div></div>
          </div>`,
          onOk(mask) {
            Ops.pushMessage({ title: mask.querySelector("#sm-t").value, text: mask.querySelector("#sm-c").value });
            Core.save(); toast("群发消息已发送");
          },
        });
      },
    };
    return { html };
  };

  /* ================= 分类管理 ================= */
  VIEWS.categories = (seg, query) => {
    const rows = DB.CATEGORIES.map((c, i) => [
      `<b style="color:#E87A90">${i + 1}</b>`,
      `<div style="display:flex;align-items:center;gap:8px">${I(c.icon, 16, "#E87A90")}<b>${esc(c.name)}</b></div>`,
      `<span style="font-size:11.5px;color:var(--text-2)">${esc(c.id)}</span>`,
      c.subs.map((s) => `<span class="badge b-gray" style="margin:0 4px 4px 0">${esc(s)}</span>`).join(""),
      `${store.products.filter((p) => p.cat1 === c.id).length} 个`,
      `<div class="ops">
        <button class="btn2 btn2-sm btn2-line" data-a="edit" data-id="${c.id}">编辑</button>
        <button class="btn2 btn2-sm btn2-danger" data-a="del" data-id="${c.id}">删除</button>
      </div>`,
    ]);

    const html = `
      ${pageHead("分类管理", `${DB.CATEGORIES.length} 个一级分类 · ${DB.CATEGORIES.reduce((s, c) => s + c.subs.length, 0)} 个二级分类`, `
        <button class="btn2 btn2-cta" data-a="add">${I("plus", 15)} 新增一级分类</button>`)}
      <div class="a-card">
        ${table(["排序", "分类名称", "标识", "二级分类", "商品数", "操作"], rows)}
      </div>
      <div class="a-card"><h3>分类规范</h3>
        <div style="font-size:12px;color:var(--text-2);line-height:1.9">
          · 一级分类不超过 10 个，保证分类页单屏可见；二级分类建议 3-5 个<br>
          · 分类图标统一使用线性圆角风格，尺寸 24×24，与买家端保持视觉一致<br>
          · 删除分类前需先迁移该分类下的商品，避免商品成为「无分类」状态
        </div></div>`;

    Admin.act = {
      add: () => {
        dialog({
          title: "新增一级分类",
          body: `<div class="form-grid">
            <div class="f-item"><label>分类名称<em>*</em></label><div class="fi-ctrl"><input id="cc-name" placeholder="如：童装童鞋"></div></div>
            <div class="f-item"><label>图标</label><div class="fi-ctrl"><select id="cc-icon">
              ${["goods", "heart", "baby", "star", "gift", "home"].map((x) => `<option>${x}</option>`).join("")}</select></div></div>
            <div class="f-item full"><label>二级分类（逗号分隔）</label>
              <div class="fi-ctrl"><input id="cc-subs" placeholder="外套, 裤装, 鞋袜"></div></div>
          </div>`,
          onOk(mask) {
            const name = mask.querySelector("#cc-name").value.trim();
            if (!name) { toast("请填写分类名称"); return false; }
            DB.CATEGORIES.push({
              id: "c-" + Date.now().toString(36), name, icon: mask.querySelector("#cc-icon").value,
              subs: (mask.querySelector("#cc-subs").value || "全部").split(/[,，\s]+/).filter(Boolean),
            });
            toast("分类已创建"); Admin.route();
          },
        });
      },
      edit: (t) => {
        const c = DB.CATEGORIES.find((x) => x.id === t.dataset.id);
        dialog({
          title: "编辑分类",
          body: `<div class="form-grid">
            <div class="f-item"><label>分类名称</label><div class="fi-ctrl"><input id="ec-name" value="${esc(c.name)}"></div></div>
            <div class="f-item"><label>图标</label><div class="fi-ctrl"><select id="ec-icon">
              ${["goods", "heart", "baby", "star", "gift", "home", "note", "coupon"].map((x) =>
                `<option ${c.icon === x ? "selected" : ""}>${x}</option>`).join("")}</select></div></div>
            <div class="f-item full"><label>二级分类</label>
              <div class="fi-ctrl"><input id="ec-subs" value="${esc(c.subs.join(", "))}"></div></div>
          </div>`,
          onOk(mask) {
            c.name = mask.querySelector("#ec-name").value.trim() || c.name;
            c.icon = mask.querySelector("#ec-icon").value;
            c.subs = mask.querySelector("#ec-subs").value.split(/[,，\s]+/).filter(Boolean);
            toast("分类已更新"); Admin.route();
          },
        });
      },
      del: (t) => {
        const c = DB.CATEGORIES.find((x) => x.id === t.dataset.id);
        const n = store.products.filter((p) => p.cat1 === c.id).length;
        if (n) { toast(`该分类下还有 ${n} 个商品，请先迁移`); return; }
        dialog({
          title: "删除分类", okText: "确认删除", width: "narrow",
          body: `确定删除「${esc(c.name)}」吗？`,
          onOk() {
            const i = DB.CATEGORIES.findIndex((x) => x.id === c.id);
            DB.CATEGORIES.splice(i, 1);
            toast("分类已删除"); Admin.route();
          },
        });
      },
    };
    return { html };
  };

  /* ================= 财务中心 ================= */
  VIEWS.finance = (seg, query) => {
    const all = store.admin.finance;
    const kw = (query.kw || "").trim();
    const type = query.type || "";
    /* 真实筛选：关键字命中流水号/单号，类型精确匹配 */
    let fin = all.slice();
    if (kw) fin = fin.filter((f) => String(f.id).includes(kw) || String(f.orderId).includes(kw));
    if (type) fin = fin.filter((f) => f.type === type);
    const income = all.filter((f) => f.amount > 0).reduce((s, f) => s + f.amount, 0);
    const refund = all.filter((f) => f.amount < 0).reduce((s, f) => s + f.amount, 0);
    const rows = fin.map((f) => [
      `<span style="font-size:11.5px">${esc(f.id)}</span>`,
      esc(f.orderId),
      `<span class="badge ${f.type === "订单收入" ? "b-green" : "b-red"}">${esc(f.type)}</span>`,
      `<b class="${f.amount < 0 ? "stock-low" : ""}" style="color:${f.amount < 0 ? "#D96B6B" : "#4E9E6B"}">${f.amount > 0 ? "+" : ""}¥${money(f.amount)}</b>`,
      esc(f.channel), esc(f.time), bd(f.status),
    ]);

    const html = `
      ${pageHead("财务中心", "流水 / 对账 / 退款复核", `
        <button class="btn2 btn2-line" data-a="export">导出对账单</button>`)}
      <div class="a-card"><h3>资金概览</h3>
        <div class="finance-sum">
          <div class="fin-chip in"><b>¥${money(income)}</b><span>累计收入</span></div>
          <div class="fin-chip out"><b>¥${money(-refund)}</b><span>累计退款</span></div>
          <div class="fin-chip"><b>¥${money(income + refund)}</b><span>净收入</span></div>
          <div class="fin-chip"><b>¥${money(income * 0.32)}</b><span>待结算（T+7）</span></div>
        </div>
      </div>
      <div class="a-card"><h3>${I("wallet", 15)}资金流水${kw || type ? ` <span style="font-size:11px;color:var(--text-2);font-weight:400">筛选后 ${fin.length} 条</span>` : ""}</h3>
        <div class="filter-row">
          <div class="f-input">${I("search", 14)}<input id="fin-kw" placeholder="订单号 / 流水号" value="${esc(kw)}"></div>
          <select class="f-input" id="fin-type" style="min-width:120px">
            ${[["", "全部类型"], ["订单收入", "订单收入"], ["退款支出", "退款支出"]]
              .map(([v, n]) => `<option value="${v}"${type === v ? " selected" : ""}>${n}</option>`).join("")}
          </select>
          <button class="btn2 btn2-cta" data-a="filter">筛选</button>
          ${kw || type ? `<button class="btn2 btn2-line" data-a="reset">重置</button>` : ""}
        </div>
        ${table(["流水号", "关联单号", "类型", "金额", "渠道", "时间", "状态"], rows, "没有符合条件的流水")}
        ${pager(fin.length)}
      </div>
      <div class="a-card"><h3>对账说明</h3>
        <div style="font-size:12px;color:var(--text-2);line-height:1.9">
          · 微信/支付宝账单每日 02:00 自动拉取并核对，差异单据进入「异常待处理」<br>
          · 退款支出计入当日支出，原路退回 1-3 个工作日到账<br>
          · 结算周期 T+7，需扣除平台佣金 3% 与支付通道费 0.6%
        </div></div>`;
    Admin.act = {
      export: () => {
        const csv = [["流水号", "关联单号", "类型", "金额", "渠道", "时间", "状态"]]
          .concat(fin.map((f) => [f.id, f.orderId, f.type, f.amount, f.channel, f.time, f.status]));
        Admin.downloadCsv("财务对账单.csv", csv);
        toast(`已导出 ${fin.length} 条流水`);
      },
      filter: () => {
        const k = (document.getElementById("fin-kw") || {}).value || "";
        const t = (document.getElementById("fin-type") || {}).value || "";
        go(`#/finance?kw=${encodeURIComponent(k.trim())}&type=${encodeURIComponent(t)}`);
      },
      reset: () => go("#/finance"),
    };
    return { html };
  };

  /* ================= 系统设置 ================= */
  VIEWS.settings = () => {
    const roles = store.admin.roles;
    /* 权限矩阵落到 store，可点击修改并持久化；首次运行时用默认矩阵初始化 */
    const perms = store.admin.permMatrix || (store.admin.permMatrix = [
      ["商品管理", [1, 1, 0, 1, 0]],
      ["订单处理", [1, 1, 1, 0, 1]],
      ["售后审核", [1, 0, 1, 0, 1]],
      ["内容审核", [1, 1, 0, 1, 0]],
      ["活动营销", [1, 1, 0, 0, 0]],
      ["客服会话", [1, 0, 1, 0, 0]],
      ["财务数据", [1, 0, 0, 0, 1]],
      ["系统设置", [1, 0, 0, 0, 0]],
    ]);
    /* 系统参数：存 store.settings.shop，刷新后不丢；未保存时用默认值 */
    const p = Object.assign(
      { shopName: "蜜芽宝盒", phone: "400-800-1234", autoConfirm: "10", afterDays: "15", unseal: "7", evidence: "需就诊记录" },
      store.settings.shop || {}
    );
    const roleRows = roles.map((r) => [
      `<b>${esc(r.name)}</b>`,
      `<span style="font-size:11.5px;color:var(--text-2)">${esc(r.desc)}</span>`,
      `${r.users} 人`,
      `<div class="ops">
        <button class="btn2 btn2-sm btn2-line" data-a="roleEdit" data-id="${r.id}">编辑</button>
        <button class="btn2 btn2-sm btn2-line" data-a="rolePerm" data-id="${r.id}">权限</button>
      </div>`,
    ]);

    const html = `
      ${pageHead("权限与参数", "角色权限 / 业务参数 / 数据维护", `
        <button class="btn2 btn2-line" data-a="reset">${I("refresh", 15)} 重置演示数据</button>`)}
      <div class="a-card"><h3>${I("user", 15)}角色与账号</h3>
        ${table(["角色", "权限说明", "成员", "操作"], roleRows)}
      </div>
      <div class="a-card"><h3>${I("lock", 15)}权限矩阵</h3>
        <div style="overflow-x:auto"><table class="table perm-table">
          <thead><tr><th>功能模块</th>${roles.map((r) => `<th>${esc(r.name)}</th>`).join("")}</tr></thead>
          <tbody>${perms.map((row, ri) => `<tr><td>${row[0]}</td>
            ${row[1].map((v, ci) => `<td><button class="perm-cell${v ? " on" : ""}" data-a="permToggle" data-r="${ri}" data-c="${ci}">${v ? I("check", 15) : "—"}</button></td>`).join("")}
          </tr>`).join("")}</tbody></table></div>
        <div style="font-size:11.5px;color:var(--text-2);margin-top:10px">点格子可直接切换权限；商品审核员仅可审核商品与内容，不可处理订单与资金，避免越权操作。</div>
      </div>
      <div class="a-card"><h3>系统参数</h3>
        <div class="form-grid">
          <div class="f-item"><label>店铺名称</label><div class="fi-ctrl"><input data-pf="shopName" value="${esc(p.shopName)}"></div></div>
          <div class="f-item"><label>客服电话</label><div class="fi-ctrl"><input data-pf="phone" value="${esc(p.phone)}"></div></div>
          <div class="f-item"><label>自动确认收货（天）</label><div class="fi-ctrl"><input data-pf="autoConfirm" value="${esc(p.autoConfirm)}"></div></div>
          <div class="f-item"><label>售后申请时效（天）</label><div class="fi-ctrl"><input data-pf="afterDays" value="${esc(p.afterDays)}"></div></div>
          <div class="f-item"><label>拆封可退期限（天）</label><div class="fi-ctrl"><input data-pf="unseal" value="${esc(p.unseal)}"></div></div>
          <div class="f-item"><label>过敏售后凭证</label><div class="fi-ctrl"><select data-pf="evidence">
            ${["需就诊记录", "照片即可"].map((v) => `<option${p.evidence === v ? " selected" : ""}>${v}</option>`).join("")}
          </select></div></div>
        </div>
        <div style="margin-top:14px"><button class="btn2 btn2-cta" data-a="saveParam">保存参数</button></div>
      </div>
      <div class="a-card"><h3>数据维护</h3>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <button class="btn2 btn2-line" data-a="export">导出全量数据（JSON）</button>
          <button class="btn2 btn2-line" data-a="reset">重置演示数据</button>
          <a class="btn2 btn2-line" href="app.html">打开买家端</a>
        </div>
        <div style="font-size:11.5px;color:var(--text-2);margin-top:10px">
          后台与买家端共享同一份浏览器本地数据（localStorage: mybaby_store_v1），一端操作另一端刷新即可看到联动效果。
        </div>
      </div>`;

    Admin.act = {
      saveParam: () => {
        const shop = {};
        document.querySelectorAll("[data-pf]").forEach((el) => { shop[el.dataset.pf] = el.value.trim(); });
        Core.saveSettings({ shop });
        toast("系统参数已保存，刷新后仍然生效");
      },
      export: () => {
        const payload = { app: "蜜芽宝盒", type: "full-data", exportedAt: new Date().toISOString(), store };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url; a.download = "miya-data.json";
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        toast("全量数据已导出为 JSON");
      },
      reset: () => {
        dialog({
          title: "重置演示数据", okText: "确认重置", width: "narrow",
          body: "将清空购物车、订单、售后与内容审核等全部改动，恢复到初始演示状态。",
          onOk() { Core.reset(); Core.save(); toast("已重置，正在刷新…"); setTimeout(() => location.reload(), 400); },
        });
      },
      roleEdit: (t) => {
        const r = store.admin.roles.find((x) => x.id === t.dataset.id);
        dialog({
          title: "编辑角色", width: "narrow",
          body: `<div class="f-item"><label>角色名称</label><div class="fi-ctrl"><input id="r-name" value="${esc(r.name)}"></div></div>
            <div class="f-item" style="margin-top:10px"><label>权限说明</label><div class="fi-ctrl"><input id="r-desc" value="${esc(r.desc)}"></div></div>`,
          onOk(mask) {
            r.name = mask.querySelector("#r-name").value.trim() || r.name;
            r.desc = mask.querySelector("#r-desc").value.trim() || r.desc;
            Core.save(); toast("角色已更新"); Admin.route();
          },
        });
      },
      rolePerm: (t) => {
        const idx = store.admin.roles.findIndex((x) => x.id === t.dataset.id);
        const r = store.admin.roles[idx];
        if (idx < 0 || !r) { toast("角色不存在"); return; }
        const m = store.admin.permMatrix;
        dialog({
          title: `「${r.name}」权限`,
          body: `<div style="font-size:12px;color:var(--text-2);margin-bottom:8px">勾选该角色可访问的功能模块，保存后同步到权限矩阵。</div>
            ${m.map((row, ri) => `<label style="display:flex;align-items:center;gap:8px;padding:6px 0;font-size:12.5px">
              <input type="checkbox" data-p="${ri}"${row[1][idx] ? " checked" : ""}> ${esc(row[0])}
            </label>`).join("")}`,
          onOk(mask) {
            mask.querySelectorAll("[data-p]").forEach((el) => {
              m[+el.dataset.p][1][idx] = el.checked ? 1 : 0;
            });
            Core.save(); toast("权限已保存"); Admin.route();
          },
        });
      },
      permToggle: (t) => {
        const ri = +t.dataset.r, ci = +t.dataset.c;
        const m = store.admin.permMatrix;
        if (!m[ri] || !m[ri][1] || m[ri][1][ci] === undefined) return;
        m[ri][1][ci] = m[ri][1][ci] ? 0 : 1;
        Core.save(); Admin.route();
      },
    };
    return { html };
  };
})();
