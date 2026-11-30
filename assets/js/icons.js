/* ============================================================
   蜜芽宝盒 · 线性圆角 SVG 图标库 icons.js
   用法：Icons.get('search', 20) 返回 SVG 字符串
   统一 24×24 viewBox，stroke 1.7，round linecap/linejoin
   ============================================================ */
(function (global) {
  "use strict";

  const P = {}; // name -> path/body 片段

  /* ---- 导航 / 基础 ---- */
  P.search = '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.2 4.2"/>';
  P.scan = '<path d="M4 8V6.5A2.5 2.5 0 0 1 6.5 4H8"/><path d="M16 4h1.5A2.5 2.5 0 0 1 20 6.5V8"/><path d="M20 16v1.5a2.5 2.5 0 0 1-2.5 2.5H16"/><path d="M8 20H6.5A2.5 2.5 0 0 1 4 17.5V16"/><path d="M4 12h16"/>';
  P.bell = '<path d="M18 9.5a6 6 0 1 0-12 0c0 4-1.6 5.4-1.6 5.4h15.2S18 13.5 18 9.5Z"/><path d="M10 18.5a2.2 2.2 0 0 0 4 0"/>';
  P.home = '<path d="M4 10.5 12 4l8 6.5"/><path d="M5.5 9.5V19a1 1 0 0 0 1 1H10v-5.5h4V20h3.5a1 1 0 0 0 1-1V9.5"/>';
  P.grid = '<rect x="4" y="4" width="7" height="7" rx="2.2"/><rect x="13" y="4" width="7" height="7" rx="2.2"/><rect x="4" y="13" width="7" height="7" rx="2.2"/><rect x="13" y="13" width="7" height="7" rx="2.2"/>';
  P.cart = '<path d="M4 5h2.2l1.3 2M7.5 7h12l-1.8 7.5a2 2 0 0 1-2 1.5H10a2 2 0 0 1-2-1.5L7.5 7Z"/><circle cx="10" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/>';
  P.chat = '<path d="M12 4.5c4.7 0 8 3 8 7s-3.3 7-8 7c-1 0-2-.14-2.9-.4L5 19.5l1-3.4A6.6 6.6 0 0 1 4 11.5c0-4 3.3-7 8-7Z"/>';
  P.user = '<circle cx="12" cy="8.2" r="3.7"/><path d="M5 20c.6-3.6 3.4-5.6 7-5.6s6.4 2 7 5.6"/>';
  P.back = '<path d="M14.5 5.5 8 12l6.5 6.5"/>';
  P.right = '<path d="M9.5 5.5 16 12l-6.5 6.5"/>';
  P.down = '<path d="M5.5 9.5 12 16l6.5-6.5"/>';
  P.up = '<path d="M5.5 14.5 12 8l6.5 6.5"/>';
  P.close = '<path d="M6 6l12 12M18 6 6 18"/>';
  P.more = '<circle cx="5.5" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="18.5" cy="12" r="1.2" fill="currentColor" stroke="none"/>';

  /* ---- 交互 / 标记 ---- */
  P.heart = '<path d="M12 20s-7.5-4.6-7.5-9.7A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7C19.5 15.4 12 20 12 20Z"/>';
  P.heartFill = '<path d="M12 20s-7.5-4.6-7.5-9.7A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7C19.5 15.4 12 20 12 20Z" fill="currentColor" stroke="none"/>';
  P.star = '<path d="m12 4.8 2.1 4.3 4.7.7-3.4 3.3.8 4.7L12 15.6l-4.2 2.2.8-4.7-3.4-3.3 4.7-.7L12 4.8Z"/>';
  P.starFill = '<path d="m12 4.8 2.1 4.3 4.7.7-3.4 3.3.8 4.7L12 15.6l-4.2 2.2.8-4.7-3.4-3.3 4.7-.7L12 4.8Z" fill="currentColor" stroke="none"/>';
  P.plus = '<path d="M12 5.5v13M5.5 12h13"/>';
  P.minus = '<path d="M5.5 12h13"/>';
  P.check = '<path d="m5 12.5 4.5 4.5L19 7.5"/>';
  P.checkCircle = '<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.2 2.4 2.4 4.8-5"/>';
  P.alert = '<circle cx="12" cy="12" r="8.5"/><path d="M12 8v5"/><circle cx="12" cy="16.2" r="0.9" fill="currentColor" stroke="none"/>';
  P.closeCircle = '<circle cx="12" cy="12" r="8.5"/><path d="M9 9l6 6M15 9l-6 6"/>';
  P.filter = '<path d="M4 6.5h16M7 12h10M10 17.5h4"/>';
  P.edit = '<path d="M4.5 19.5 5 16l9.5-9.5a1.7 1.7 0 0 1 2.4 0l1.6 1.6a1.7 1.7 0 0 1 0 2.4L9 20l-3.5.5Z"/><path d="m13.5 7.5 3 3"/>';
  P.trash = '<path d="M5 7h14"/><path d="M9.5 7V5.5A1.5 1.5 0 0 1 11 4h2a1.5 1.5 0 0 1 1.5 1.5V7"/><path d="M7 7l.8 11a2 2 0 0 0 2 1.9h4.4a2 2 0 0 0 2-1.9L17 7"/>';
  P.camera = '<path d="M4.5 8.5A1.8 1.8 0 0 1 6.3 6.7h1.6l1.2-1.8h5.8l1.2 1.8h1.6a1.8 1.8 0 0 1 1.8 1.8v8A1.8 1.8 0 0 1 17.7 18.3H6.3a1.8 1.8 0 0 1-1.8-1.8v-8Z"/><circle cx="12" cy="12.5" r="3"/>';
  P.image = '<rect x="4" y="5" width="16" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="m5 17.5 4.5-4 3.5 3 3-2.5 4.5 3.5"/>';
  P.share = '<circle cx="6.5" cy="12" r="2.3"/><circle cx="17" cy="6.5" r="2.3"/><circle cx="17" cy="17.5" r="2.3"/><path d="m8.6 10.9 6.3-3.3M8.6 13.1l6.3 3.3"/>';

  /* ---- 电商 / 服务 ---- */
  P.service = '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12.6" r="3.2"/><path d="M8.8 12.6V11a3.2 3.2 0 0 1 6.4 0v1.6"/><path d="M15.2 15.8v.7a2.3 2.3 0 0 1-2.3 2.3H11"/>';
  P.shield = '<path d="M12 4l7 2.6v5.6c0 4.4-3 7.3-7 8.8-4-1.5-7-4.4-7-8.8V6.6L12 4Z"/><path d="m9 11.8 2.2 2.2 3.8-4"/>';
  P.trace = '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/>';
  P.return7 = '<path d="M4.5 12a7.5 7.5 0 1 1 2.2 5.3"/><path d="M4 12.8V8.4h4.4" transform="rotate(45 6.2 10.6)"/><path d="M9 12.5h6M12.5 10l2.5 2.5-2.5 2.5"/>';
  P.insure = '<rect x="4.5" y="5" width="15" height="14" rx="2.5"/><path d="M8 10.5h8M8 14h5"/>';
  P.coupon = '<path d="M4 8.5A1.8 1.8 0 0 1 5.8 6.7h12.4A1.8 1.8 0 0 1 20 8.5v1.8a1.9 1.9 0 0 0 0 3.4v1.8a1.8 1.8 0 0 1-1.8 1.8H5.8A1.8 1.8 0 0 1 4 15.5v-1.8a1.9 1.9 0 0 0 0-3.4V8.5Z"/><path d="M12 8.5v7" stroke-dasharray="2.2 2.2"/>';
  P.gift = '<rect x="4.5" y="9.5" width="15" height="10" rx="2"/><path d="M4.5 13.5h15M12 9.5v10"/><path d="M12 9.5S10.8 4.5 8.4 4.5a2 2 0 0 0 0 5M12 9.5s1.2-5 3.6-5a2 2 0 0 1 0 5"/>';
  P.clock = '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2.2"/>';
  P.flash = '<path d="M13 3.5 6 13h5l-1 7.5 7-9.5h-5l1-7.5Z"/>';
  P.team = '<circle cx="9" cy="9" r="3"/><path d="M4 19c.5-3 2.5-4.6 5-4.6s4.5 1.6 5 4.6"/><path d="M15.5 6.4a3 3 0 0 1 0 5.2M17 14.6c2 .6 3.2 2 3.5 4.4"/>';
  P.trial = '<rect x="5" y="7.5" width="14" height="12" rx="2"/><path d="M9 7.5V6a3 3 0 0 1 6 0v1.5"/><path d="m9 13 2 2 4-4.2"/>';
  P.note = '<rect x="5" y="4" width="14" height="16" rx="2.5"/><path d="M9 9h6M9 12.5h6M9 16h3.5"/>';
  P.baby = '<circle cx="12" cy="12" r="8.5"/><circle cx="9.2" cy="10.5" r="0.9" fill="currentColor" stroke="none"/><circle cx="14.8" cy="10.5" r="0.9" fill="currentColor" stroke="none"/><path d="M9.5 14.6a3.4 3.4 0 0 0 5 0"/><path d="M12 3.5v-1M7 4.5l-.6-1M17 4.5l.6-1"/>';
  P.truck = '<path d="M3.5 7.5h10.5v9H3.5zM14 10.5h3.4l2.6 3v3h-6"/><circle cx="7.5" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/><path d="M9.1 18h6.3" />';
  P.refund = '<path d="M12 4.5a7.5 7.5 0 1 1-7.4 8.8"/><path d="M4.6 8.5 4.5 13l4.5.2"/><path d="M12 8.8V12l2.6 1.8"/>';
  P.location = '<path d="M12 20.5s-6.5-5.3-6.5-10a6.5 6.5 0 0 1 13 0c0 4.7-6.5 10-6.5 10Z"/><circle cx="12" cy="10.3" r="2.3"/>';
  P.phone = '<path d="M7.5 4.5h3l1.2 3.4-2 1.5a10 10 0 0 0 4.9 4.9l1.5-2 3.4 1.2v3a1.6 1.6 0 0 1-1.8 1.6C10.5 17.6 6.4 13.5 5.9 6.3A1.6 1.6 0 0 1 7.5 4.7Z" transform="translate(0 -0.2)"/>';
  P.wallet = '<rect x="4" y="6.5" width="16" height="12" rx="2.5"/><path d="M4 10h16"/><path d="M15.5 14.2h2.5"/>';
  P.vip = '<path d="m5 8 3.5 3L12 5.5 15.5 11 19 8l-1.4 9H6.4L5 8Z"/>';
  P.moon = '<path d="M19 13.5A7.5 7.5 0 0 1 10.5 5 7.5 7.5 0 1 0 19 13.5Z"/>';
  P.sun = '<circle cx="12" cy="12" r="4.2"/><path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6 18 18M18 6l-1.4 1.4M7.4 16.6 6 18"/>';
  P.setting = '<circle cx="12" cy="12" r="3"/><path d="M12 4.2 13.3 6h2.1l1 1.9 2 .6.4 2.2-.9 1.9.9 1.9-.4 2.2-2 .6-1 1.9h-2.1L12 19.8 10.7 18H8.6l-1-1.9-2-.6-.4-2.2.9-1.9-.9-1.9.4-2.2 2-.6 1-1.9h2.1L12 4.2Z" transform="scale(0.98) translate(0.2 0.2)"/>';
  P.question = '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.6A2.5 2.5 0 0 1 14.4 10c0 1.6-2.4 1.9-2.4 3.6"/><circle cx="12" cy="16.6" r="0.9" fill="currentColor" stroke="none"/>';
  P.tip = '<path d="M9.5 18.5h5M10.5 21h3"/><path d="M12 3.8a5.7 5.7 0 0 1 3.3 10.4c-.7.5-.8 1-.8 1.8h-5c0-.8-.1-1.3-.8-1.8A5.7 5.7 0 0 1 12 3.8Z"/>';
  P.send = '<path d="M20 4.5 4 11l6 2.2L12.2 19 20 4.5Z"/><path d="M10 13.2 20 4.5"/>';
  P.goods = '<path d="M5.5 8.5 12 4.5l6.5 4v7L12 19.5l-6.5-4v-7Z"/><path d="M5.5 8.5 12 12.5l6.5-4M12 12.5v7"/>';
  P.address = '<rect x="4.5" y="7" width="15" height="12.5" rx="2"/><path d="M9 7V5.8A1.8 1.8 0 0 1 10.8 4h2.4A1.8 1.8 0 0 1 15 5.8V7"/><path d="M4.5 11.5h15"/>';
  P.invoice = '<path d="M6.5 4h11a1.5 1.5 0 0 1 1.5 1.5V20l-3-1.6-3 1.6-3-1.6L7 20l-2-1V5.5A1.5 1.5 0 0 1 6.5 4Z" transform="translate(0.5 0)"/><path d="M9 9h6M9 12.5h6"/>';
  P.foot = '<path d="M8 4.5c-2.5 0-3 3.5-3 6.5s1.5 6 3 6 1.6-2 4-2 4.5 1.8 6 .5c1.6-1.4-.5-4-.5-8 0-3.5-1.5-4.5-3-3.5s-2 1-3.5 1-2-1.5-3-.5Z" transform="rotate(90 12 12) scale(0.86) translate(2 2)"/>';
  P.help = '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.6A2.5 2.5 0 0 1 14.4 10c0 1.6-2.4 1.9-2.4 3.6"/><circle cx="12" cy="16.6" r="0.9" fill="currentColor" stroke="none"/>';
  P.refresh = '<path d="M19.5 12a7.5 7.5 0 0 1-13.3 4.7"/><path d="M4.5 12a7.5 7.5 0 0 1 13.3-4.7"/><path d="M17.8 3.8v3.5h-3.5M6.2 20.2v-3.5h3.5"/>';
  P.calendar = '<rect x="4.5" y="5.5" width="15" height="14" rx="2"/><path d="M8 3.8V7M16 3.8V7M4.5 10h15"/><path d="M8.5 13.5h2M13.5 13.5h2M8.5 16.5h2"/>';
  P.eye = '<path d="M3.5 12S7 6.5 12 6.5s8.5 5.5 8.5 5.5-3.5 5.5-8.5 5.5S3.5 12 3.5 12Z"/><circle cx="12" cy="12" r="2.6"/>';
  P.lock = '<rect x="5.5" y="10.5" width="13" height="9" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/><circle cx="12" cy="15" r="1.2" fill="currentColor" stroke="none"/>';
  P.logout = '<path d="M14 4.5H7A1.5 1.5 0 0 0 5.5 6v12A1.5 1.5 0 0 0 7 19.5h7"/><path d="M11 12h9M17 8.5 20.5 12 17 15.5"/>';
  P.play = '<circle cx="12" cy="12" r="8.5"/><path d="M10 8.8v6.4l5.4-3.2L10 8.8Z" fill="currentColor" stroke="none"/>';

  const FILLED = { heartFill: 1, starFill: 1 };

  const Icons = {
    names: Object.keys(P),
    get(name, size, color) {
      const body = P[name];
      if (!body) return "";
      const s = size || 20;
      const fill = FILLED[name] ? "none" : "none";
      return (
        '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="' + fill +
        '" stroke="' + (color || "currentColor") + '" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        body + "</svg>"
      );
    },
    has(name) { return !!P[name]; }
  };

  global.Icons = Icons;
})(window);
