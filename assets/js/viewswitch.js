/* ============================================================
   蜜芽宝盒 · 视图切换器（页面左上角）
   两个选项滑动切换：客户端 / 后台端
   - 在 app.html / admin.html 两个页面注入
   - 位于 iframe 内时不注入
   ============================================================ */
(function () {
  "use strict";
  if (window.self !== window.top) return; /* iframe 内不注入 */

  const CUR = /app\.html|admin\.html/.test(location.pathname)
    ? (location.pathname.toLowerCase().endsWith("app.html") ? "app" : "admin")
    : null;
  if (!CUR) return;

  const ITEMS = [
    { k: "app", label: "客户端", href: "app.html#/home" },
    { k: "admin", label: "后台端", href: "admin.html" },
  ];
  const idx = Math.max(0, ITEMS.findIndex((i) => i.k === CUR));

  const style = document.createElement("style");
  style.textContent = `
    body .vs-switch { position: fixed; top: 14px; left: 14px; z-index: 9999;
      display: flex; background: rgba(255,255,255,.92);
      border: 1px solid #FBE0E8; border-radius: 999px; padding: 3px;
      box-shadow: 0 8px 24px rgba(232,122,144,.22); backdrop-filter: blur(8px);
      font-family: inherit; }
    .vs-switch .vs-thumb { position: absolute; top: 3px; left: 3px; height: calc(100% - 6px);
      border-radius: 999px; background: linear-gradient(135deg,#F8B1C1,#E87A90);
      transition: transform .28s cubic-bezier(.4,0,.2,1), width .28s cubic-bezier(.4,0,.2,1);
      box-shadow: 0 4px 12px rgba(232,122,144,.35); }
    .vs-switch a { position: relative; z-index: 1; padding: 6px 14px; border-radius: 999px;
      font-size: 12.5px; font-weight: 600; color: #8A7580; text-decoration: none;
      transition: color .2s; white-space: nowrap; }
    .vs-switch a.on { color: #fff; }
    /* 后台有 220px 侧栏，切换器右移让开侧栏 logo */
    body.admin-body .vs-switch { left: 232px; }
    @media (max-width: 640px) { .vs-switch { top: 8px; left: 8px; } body.admin-body .vs-switch { left: 8px; } .vs-switch a { padding: 5px 10px; font-size: 12px; } }
  `;
  document.head.appendChild(style);   /* 必须挂到文档，否则上面这些样式一条都不会生效 */

  const box = document.createElement("nav");
  box.className = "vs-switch";
  box.setAttribute("aria-label", "视图切换");
  box.innerHTML = `<span class="vs-thumb"></span>` + ITEMS.map((i) =>
    `<a href="${i.href}" class="${i.k === CUR ? "on" : ""}" data-k="${i.k}">${i.label}</a>`).join("");

  function place() {
    const on = box.querySelector("a.on");
    const thumb = box.querySelector(".vs-thumb");
    if (on && thumb) {
      thumb.style.width = on.offsetWidth + "px";
      thumb.style.transform = `translateX(${on.offsetLeft - 3}px)`;
    }
  }
  document.body.appendChild(box);
  place();
  window.addEventListener("resize", place);
  window.addEventListener("load", place);
})();
