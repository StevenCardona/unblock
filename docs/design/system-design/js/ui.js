/*
  Unblock — minimal shared interactions for the design system and the wireframes.
  No libraries. Everything here is presentation only (no data, no API).
  Respects prefers-reduced-motion through CSS; timers still tick so states can be reviewed.
*/
(function () {
  'use strict';

  /* ── 1. Icon sprite (line icons, 24×24, currentColor) ─────────────────
     Injected inline so <svg class="i"><use href="#i-map"/></svg> works from file:// too. */
  const ICONS = {
    map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5z"/><path d="M4 19a2 2 0 0 1 2-2h13"/>',
    'book-open': '<path d="M2 5h6a4 4 0 0 1 4 4v11a3 3 0 0 0-3-3H2z"/><path d="M22 5h-6a4 4 0 0 0-4 4v11a3 3 0 0 1 3-3h7z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-5.5 7-5.5s7 2 7 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.6c2.4.6 4 2.4 4 5.4"/>',
    flame: '<path d="M12 22c4.4 0 7-2.8 7-6.6 0-3.9-2.6-6.3-4.3-8.4-.4 2-1.4 3.2-2.7 3.6.3-3.3-1-6.4-4-8.6.3 3.7-1.6 5.9-3 7.7C3.9 11.2 5 22 12 22z"/>',
    gem: '<path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M12 21 8 9l4-6 4 6z"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    star: '<path d="m12 2.8 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.6l-5.8 3.1 1.1-6.5L2.6 9.6l6.5-.9z"/>',
    lock: '<rect x="4" y="10.5" width="16" height="10.5" rx="2.5"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/>',
    unlock: '<rect x="4" y="10.5" width="16" height="10.5" rx="2.5"/><path d="M8 10.5V7a4 4 0 0 1 7.7-1.5"/>',
    check: '<path d="m4.5 12.5 5 5L20 7"/>',
    'check-circle': '<circle cx="12" cy="12" r="9.5"/><path d="m7.5 12.5 3 3 6-6.5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    'x-circle': '<circle cx="12" cy="12" r="9.5"/><path d="m9 9 6 6M15 9l-6 6"/>',
    'chevron-right': '<path d="m9 5 7 7-7 7"/>',
    'chevron-left': '<path d="m15 5-7 7 7 7"/>',
    'chevron-down': '<path d="m5 9 7 7 7-7"/>',
    'arrow-right': '<path d="M4 12h16M14 6l6 6-6 6"/>',
    'arrow-left': '<path d="M20 12H4M10 6l-6 6 6 6"/>',
    'arrow-up': '<path d="M12 20V4M6 10l6-6 6 6"/>',
    'arrow-down': '<path d="M12 4v16M6 14l6 6 6-6"/>',
    play: '<path d="M7 4.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.8l-12-7.5A1 1 0 0 0 7 4.5z"/>',
    pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
    stop: '<rect x="5" y="5" width="14" height="14" rx="3"/>',
    volume: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19.5 5.5a9 9 0 0 1 0 13"/>',
    mic: '<rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5"/>',
    'mic-off': '<path d="M3 3l18 18M9 9v2a3 3 0 0 0 5.1 2.1M15 9.3V5.5a3 3 0 0 0-5.7-1.3"/><path d="M5 11a7 7 0 0 0 11.6 5.3M19 11a7 7 0 0 1-.6 2.8M12 18v3.5"/>',
    headphones: '<path d="M3 17v-4a9 9 0 0 1 18 0v4"/><rect x="3" y="14" width="5" height="7" rx="2"/><rect x="16" y="14" width="5" height="7" rx="2"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.8-4M4 4v4h4M4 13a8 8 0 0 0 14.8 4M20 20v-4h-4"/>',
    bookmark: '<path d="M6 3h12v18l-6-4.5L6 21z"/>',
    'thumbs-up': '<path d="M7 10v11H3V10zM7 10l4-8a3 3 0 0 1 3 3v4h5.5a2 2 0 0 1 2 2.4l-1.4 7A2 2 0 0 1 18.1 21H7"/>',
    'thumbs-down': '<path d="M7 14V3H3v11zM7 14l4 8a3 3 0 0 0 3-3v-4h5.5a2 2 0 0 0 2-2.4l-1.4-7A2 2 0 0 0 18.1 3H7"/>',
    target: '<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="1.5"/>',
    bell: '<path d="M6 9a6 6 0 1 1 12 0c0 6 2.5 8 2.5 8h-17S6 15 6 9z"/><path d="M10 21a2.2 2.2 0 0 0 4 0"/>',
    'bell-off': '<path d="M3 3l18 18M8.7 3.8A6 6 0 0 1 18 9c0 2.4.4 4.2 1 5.5M17 17H3.5S6 15 6 9c0-.7.1-1.3.3-1.9"/><path d="M10 21a2.2 2.2 0 0 0 4 0"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    shield: '<path d="M12 2.5 4 5.5v6c0 5 3.4 8.8 8 10 4.6-1.2 8-5 8-10v-6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    'eye-off': '<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.6 9.6 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    mail: '<rect x="2.5" y="4.5" width="19" height="15" rx="2.5"/><path d="m3 6.5 9 6.5 9-6.5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.5-4.5"/>',
    filter: '<path d="M3 4.5h18l-7 8.5v6.5l-4-2v-4.5z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
    upload: '<path d="M12 15V3M7 8l5-5 5 5M4 20h16"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    globe: '<circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c2.6 2.6 4 6 4 9.5s-1.4 6.9-4 9.5c-2.6-2.6-4-6-4-9.5s1.4-6.9 4-9.5z"/>',
    clock: '<circle cx="12" cy="12" r="9.5"/><path d="M12 7v5l3.5 2"/>',
    calendar: '<rect x="3" y="4.5" width="18" height="17" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>',
    alert: '<path d="M12 3 2 20.5h20z"/><path d="M12 10v4.5M12 17.5v.1"/>',
    info: '<circle cx="12" cy="12" r="9.5"/><path d="M12 11v6M12 7.5v.1"/>',
    help: '<circle cx="12" cy="12" r="9.5"/><path d="M9.5 9.2a2.6 2.6 0 0 1 5 .8c0 1.8-2.5 2.2-2.5 4M12 17.3v.1"/>',
    'wifi-off': '<path d="M3 3l18 18M8.5 16.4a5 5 0 0 1 7 0M5 12.9a10 10 0 0 1 4.2-2.6M14.6 10.2A10 10 0 0 1 19 12.9M2 9.2a15 15 0 0 1 4.2-2.7M11 5a15 15 0 0 1 11 4.2M12 20v.1"/>',
    home: '<path d="m3 11 9-7.5 9 7.5"/><path d="M5.5 9.5V20h13V9.5"/>',
    trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H3.5a3.5 3.5 0 0 0 4 4M17 6h3.5a3.5 3.5 0 0 1-4 4M12 14v3.5M8 21h8l-1-3.5H9z"/>',
    bag: '<path d="M5 8h14l-1 13H6z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/>',
    palette: '<path d="M12 21.5a9.5 9.5 0 1 1 9.5-9.5c0 2.6-2.1 3.5-4 3.5h-2a2 2 0 0 0-1.4 3.4 1.6 1.6 0 0 1-1.1 2.6z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10.5" cy="7" r="1.2"/><circle cx="15" cy="7.5" r="1.2"/>',
    edit: '<path d="M4 20h4L19.5 8.5a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    note: '<path d="M5 3h10l4 4v14H5z"/><path d="M14 3v5h5M8.5 12.5h7M8.5 16.5h5"/>',
    list: '<path d="M9 6h12M9 12h12M9 18h12M4 6h.1M4 12h.1M4 18h.1"/>',
    layers: '<path d="m12 3 9.5 5-9.5 5-9.5-5z"/><path d="m2.5 13 9.5 5 9.5-5"/>',
    chart: '<path d="M3 21h18M6 17v-5M11 17V7M16 17v-8M21 17v-3"/>',
    cpu: '<rect x="5" y="5" width="14" height="14" rx="2.5"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    file: '<path d="M6 2.5h8.5L19 7v14.5H6z"/><path d="M14 2.5V7.5h5M9 12.5h7M9 16.5h7"/>',
    history: '<path d="M3.5 12a8.5 8.5 0 1 0 2.5-6L3.5 8.5"/><path d="M3.5 3.5v5h5M12 7.5V12l3 2"/>',
    keyboard: '<rect x="2" y="5" width="20" height="14" rx="2.5"/><path d="M6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 13h.1M18 13h.1M10 13h4M7 16h10"/>',
    sparkles: '<path d="M10 3.5 11.8 8l4.7 1.8-4.7 1.8L10 16l-1.8-4.4L3.5 9.8 8.2 8z"/><path d="M18 14l.9 2.1 2.1.9-2.1.9L18 20l-.9-2.1L15 17l2.1-.9z"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13M12 8S10.5 3.5 8 3.5a2.2 2.2 0 0 0 0 4.5zM12 8s1.5-4.5 4-4.5a2.2 2.2 0 0 1 0 4.5z"/>',
    copy: '<rect x="8" y="8" width="13" height="13" rx="2.5"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
    external: '<path d="M14 3h7v7M21 3l-9 9M19 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
    maximize: '<path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/>',
    phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18.5h2"/>',
    monitor: '<rect x="2.5" y="3.5" width="19" height="13" rx="2"/><path d="M8 21h8M12 16.5V21"/>',
    share: '<path d="M12 15V3M7.5 7.5 12 3l4.5 4.5"/><path d="M8 11H5.5v10h13V11H16"/>',
    lightbulb: '<path d="M9 18h6M10 21.5h4M12 2.5a6.5 6.5 0 0 0-4 11.6c.8.7 1 1.4 1 2.4h6c0-1 .2-1.7 1-2.4a6.5 6.5 0 0 0-4-11.6z"/>',
    message: '<path d="M21 12a8.5 8.5 0 0 1-12.4 7.6L3 21l1.5-5A8.5 8.5 0 1 1 21 12z"/>',
    pencil: '<path d="M16.5 3.5a2.8 2.8 0 0 1 4 4L8 20l-5 1 1-5z"/>',
    umbrella: '<path d="M22 12a10 10 0 0 0-20 0z"/><path d="M12 12v7a2 2 0 0 0 4 0M12 2v1"/>',
    snowflake: '<path d="M12 2v20M4.5 6.5l15 11M19.5 6.5l-15 11M9 3.5l3 2.5 3-2.5M9 20.5l3-2.5 3 2.5"/>',
    wrench: '<path d="M14.7 6.3a4 4 0 0 0 5 5l-9.4 9.4a2.1 2.1 0 0 1-3-3z"/><path d="M14.7 6.3 17 4l3 3-2.3 2.3"/>',
    briefcase: '<rect x="2.5" y="7" width="19" height="13" rx="2.5"/><path d="M9 7V4.5h6V7M2.5 13h19"/>',
    code: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
    bug: '<rect x="7" y="8" width="10" height="12" rx="5"/><path d="M9 8V6a3 3 0 0 1 6 0v2M3 13h4M17 13h4M4 7l3 2M20 7l-3 2M4 19l3-2M20 19l-3-2"/>',
    zap: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    key: '<circle cx="8" cy="15" r="4.5"/><path d="M11.2 11.8 20 3M16 7l3 3M14 9l2 2"/>',
    link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3.3-3.3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3.3 3.3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
    grid: '<rect x="3" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5"/>',
    swords: '<path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2M9.5 6.5 3 13M5 16l3 3"/>',
    wave: '<path d="M2 12h2M6 8v8M10 4v16M14 7v10M18 10v4M22 12h0"/>',
    type: '<path d="M4 7V4h16v3M9 20h6M12 4v16"/>',
    send: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>',
    pin: '<path d="M12 21.5s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9.5" r="2.5"/>',
    smile: '<circle cx="12" cy="12" r="9.5"/><path d="M8 14.5a5 5 0 0 0 8 0M9 9.5h.1M15 9.5h.1"/>',
    coffee: '<path d="M4 9h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 2.5c0 1.5 1 1.5 1 3M12 2.5c0 1.5 1 1.5 1 3"/>',
    presentation: '<path d="M2.5 3.5h19M4 3.5v11h16v-11M12 14.5V19M8 21l4-2 4 2"/><path d="m8 11 3-3 2 2 3-3"/>',
    handshake: '<path d="m11 17 2 2a1.4 1.4 0 0 0 2-2M14 14l2.5 2.5a1.4 1.4 0 0 0 2-2l-4-4M7 13l-4-4 4-5 3 2h3"/><path d="M21 9l-4-5-4 2-4 4a1.4 1.4 0 0 0 2 2l3-2 4 4"/>',
  };

  function injectSprite() {
    if (document.getElementById('ub-sprite')) {
      return;
    }
    const symbols = Object.entries(ICONS)
      .map(([name, body]) => `<symbol id="i-${name}" viewBox="0 0 24 24">${body}</symbol>`)
      .join('');
    const holder = document.createElement('div');
    holder.innerHTML = `<svg id="ub-sprite" xmlns="http://www.w3.org/2000/svg" style="display:none">${symbols}</svg>`;
    document.body.prepend(holder.firstChild);
  }

  /* ── 2. Tabs: [data-tabs] > [role=tab][aria-controls] ──────────────── */
  function initTabs(root) {
    root.querySelectorAll('[data-tabs]').forEach((group) => {
      const tabs = group.querySelectorAll('[role="tab"]');
      tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
          tabs.forEach((other) => {
            other.setAttribute('aria-selected', String(other === tab));
            const panel = document.getElementById(other.getAttribute('aria-controls'));
            if (panel) {
              panel.hidden = other !== tab;
            }
          });
        });
      });
    });
  }

  /* ── 3. Dialogs: [data-open="id"] opens <dialog id>, [data-close] closes ── */
  function initDialogs(root) {
    root.querySelectorAll('[data-open]').forEach((trigger) => {
      trigger.addEventListener('click', (event) => {
        event.preventDefault();
        const dialog = document.getElementById(trigger.dataset.open);
        if (dialog && typeof dialog.showModal === 'function') {
          dialog.showModal();
        }
      });
    });
    root.querySelectorAll('dialog [data-close]').forEach((button) => {
      button.addEventListener('click', () => button.closest('dialog').close());
    });
    root.querySelectorAll('dialog.modal').forEach((dialog) => {
      dialog.addEventListener('click', (event) => {
        if (event.target === dialog) {
          dialog.close();
        }
      });
    });
  }

  /* ── 4. Toasts: [data-toast="success|warning|error|level|info"] [data-toast-text] ── */
  const TOAST_ICON = { success: 'check-circle', warning: 'alert', error: 'x-circle', level: 'sparkles', info: 'info' };
  function showToast(kind, title, text) {
    let stack = document.querySelector('.toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.className = 'toast-stack';
      stack.setAttribute('aria-live', 'polite');
      document.body.appendChild(stack);
    }
    const toast = document.createElement('div');
    toast.className = `toast toast-${kind}`;
    toast.setAttribute('role', 'status');
    toast.innerHTML = `<svg class="i"><use href="#i-${TOAST_ICON[kind] || 'info'}"/></svg><div class="grow"><div class="title">${title}</div>${text ? `<div class="small">${text}</div>` : ''}</div><button class="toast-close" aria-label="Cerrar"><svg class="i i-sm"><use href="#i-x"/></svg></button>`;
    toast.querySelector('.toast-close').addEventListener('click', () => toast.remove());
    stack.appendChild(toast);
    setTimeout(() => toast.remove(), 4500);
  }
  function initToasts(root) {
    root.querySelectorAll('[data-toast]').forEach((trigger) => {
      trigger.addEventListener('click', () => showToast(trigger.dataset.toast, trigger.dataset.toastTitle || 'Listo', trigger.dataset.toastText || ''));
    });
  }

  /* ── 5. Countdown timers: [data-countdown="45"] (warning at 10 s) ──── */
  function initCountdowns(root) {
    root.querySelectorAll('[data-countdown]').forEach((timer) => {
      let seconds = Number(timer.dataset.countdown);
      const label = timer.querySelector('[data-time]') || timer;
      const render = () => {
        const minutes = Math.floor(seconds / 60);
        label.textContent = `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
        timer.classList.toggle('is-warning', seconds <= 10 && !timer.classList.contains('is-prep'));
      };
      render();
      const id = setInterval(() => {
        seconds = seconds > 0 ? seconds - 1 : Number(timer.dataset.countdown);
        render();
      }, 1000);
      timer.dataset.timerId = String(id);
    });
  }

  /* ── 6. Live wave bars: .live-wave gets 28 bars with random peaks ──── */
  function initWaves(root) {
    root.querySelectorAll('.live-wave:not([data-ready])').forEach((wave) => {
      wave.dataset.ready = 'true';
      for (let index = 0; index < 28; index += 1) {
        const bar = document.createElement('span');
        bar.style.setProperty('--i', String(index));
        bar.style.setProperty('--peak', `${35 + Math.round(Math.random() * 60)}%`);
        wave.appendChild(bar);
      }
    });
    root.querySelectorAll('.audio-wave:not([data-ready])').forEach((wave) => {
      wave.dataset.ready = 'true';
      const played = Number(wave.dataset.played || 0);
      for (let index = 0; index < 48; index += 1) {
        const bar = document.createElement('span');
        bar.style.setProperty('--h', `${20 + Math.round(Math.abs(Math.sin(index * 0.7)) * 60 + Math.random() * 15)}%`);
        if (index < played * 48) {
          bar.classList.add('is-played');
        }
        wave.appendChild(bar);
      }
    });
  }

  /* ── 7. Fake audio playback: [data-audio] button + sibling .audio-wave + .plays-left b ── */
  function initAudio(root) {
    root.querySelectorAll('[data-audio]').forEach((button) => {
      button.addEventListener('click', () => {
        const player = button.closest('.audio-player');
        const bars = player ? player.querySelectorAll('.audio-wave span') : [];
        const left = player ? player.querySelector('.plays-left b') : null;
        if (left) {
          const remaining = Math.max(0, Number(left.textContent) - 1);
          left.textContent = String(remaining);
          if (remaining === 0) {
            setTimeout(() => { button.disabled = true; }, bars.length * 60);
          }
        }
        bars.forEach((bar) => bar.classList.remove('is-played'));
        bars.forEach((bar, index) => setTimeout(() => bar.classList.add('is-played'), index * 60));
      });
    });
  }

  /* ── 8. OTP inputs auto-advance ───────────────────────────────────── */
  function initOtp(root) {
    root.querySelectorAll('.otp').forEach((group) => {
      const inputs = [...group.querySelectorAll('input')];
      inputs.forEach((input, index) => {
        input.addEventListener('input', () => {
          input.value = input.value.replace(/\D/g, '').slice(-1);
          if (input.value && inputs[index + 1]) {
            inputs[index + 1].focus();
          }
        });
        input.addEventListener('keydown', (event) => {
          if (event.key === 'Backspace' && !input.value && inputs[index - 1]) {
            inputs[index - 1].focus();
          }
        });
      });
    });
  }

  /* ── 9. Password strength: input[data-strength="id-of-.strength"] ─── */
  function initStrength(root) {
    root.querySelectorAll('[data-strength]').forEach((input) => {
      const meter = document.getElementById(input.dataset.strength);
      const label = meter ? document.getElementById(`${input.dataset.strength}-label`) : null;
      const names = ['', 'Débil', 'Regular', 'Buena', 'Fuerte'];
      input.addEventListener('input', () => {
        const value = input.value;
        let level = 0;
        if (value.length > 0) { level = 1; }
        if (value.length >= 10) { level = 2; }
        if (value.length >= 10 && /\d/.test(value) && /[A-Z]/i.test(value)) { level = 3; }
        if (value.length >= 14 && /[^A-Za-z0-9]/.test(value)) { level = 4; }
        meter.dataset.level = String(level);
        if (label) {
          label.textContent = names[level] ? `Seguridad: ${names[level]}` : 'Mínimo 10 caracteres';
        }
      });
    });
  }

  /* ── 10. Max selections: [data-max="3"] containing checkboxes ─────── */
  function initMax(root) {
    root.querySelectorAll('[data-max]').forEach((group) => {
      const max = Number(group.dataset.max);
      const boxes = group.querySelectorAll('input[type="checkbox"]');
      const counter = group.parentElement.querySelector('[data-max-counter]');
      const update = () => {
        const checked = [...boxes].filter((box) => box.checked).length;
        boxes.forEach((box) => {
          box.disabled = !box.checked && checked >= max;
          box.closest('label').classList.toggle('is-disabled', box.disabled);
        });
        if (counter) {
          counter.textContent = `${checked} de ${max}`;
        }
      };
      boxes.forEach((box) => box.addEventListener('change', update));
      update();
    });
  }

  /* ── 11. Text counters: textarea[data-counter="min-max"] ──────────── */
  function initCounters(root) {
    root.querySelectorAll('[data-words], [data-chars]').forEach((field) => {
      const output = document.getElementById(field.dataset.output);
      const byWords = field.hasAttribute('data-words');
      const [min, max] = (field.dataset.words || field.dataset.chars).split('-').map(Number);
      const update = () => {
        const count = byWords ? field.value.trim().split(/\s+/).filter(Boolean).length : field.value.length;
        output.textContent = `${count} / ${byWords ? `${min}–${max} palabras` : `${max}`}`;
        output.classList.toggle('is-over', count > max);
      };
      field.addEventListener('input', update);
      update();
    });
  }

  /* ── 12. Sentence build: tap words in .word-bank to move them to .answer-line ── */
  function initSentenceBuild(root) {
    root.querySelectorAll('[data-sentence-build]').forEach((builder) => {
      const line = builder.querySelector('.answer-line');
      builder.querySelectorAll('.word-bank .word-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          if (chip.classList.contains('is-used')) {
            return;
          }
          chip.classList.add('is-used');
          const placed = document.createElement('button');
          placed.type = 'button';
          placed.className = 'word-chip';
          placed.textContent = chip.textContent;
          placed.addEventListener('click', () => {
            placed.remove();
            chip.classList.remove('is-used');
          });
          line.appendChild(placed);
        });
      });
    });
  }

  /* ── 13. Option picking: [data-options] .option toggles .is-selected; number keys pick ── */
  function initOptions(root) {
    root.querySelectorAll('[data-options]').forEach((list) => {
      const options = [...list.querySelectorAll('.option')];
      options.forEach((option) => option.addEventListener('click', () => {
        options.forEach((other) => other.classList.toggle('is-selected', other === option));
      }));
    });
  }

  /* ── 14. Confetti: .confetti gets pieces in brand colours ─────────── */
  const CONFETTI = ['#84cc16', '#5b4be6', '#06b6d4', '#f97316', '#fbbf24', '#db2777'];
  function initConfetti(root) {
    root.querySelectorAll('.confetti:not([data-ready])').forEach((layer) => {
      layer.dataset.ready = 'true';
      for (let index = 0; index < 46; index += 1) {
        const piece = document.createElement('span');
        piece.style.setProperty('--x', `${Math.random() * 100}%`);
        piece.style.setProperty('--c', CONFETTI[index % CONFETTI.length]);
        piece.style.setProperty('--r', `${Math.round(Math.random() * 360)}deg`);
        piece.style.setProperty('--d', `${(Math.random() * 0.6).toFixed(2)}s`);
        layer.appendChild(piece);
      }
    });
  }

  /* ── 15. Replay animations: [data-replay="selector"] restarts CSS animations ── */
  function initReplay(root) {
    root.querySelectorAll('[data-replay]').forEach((button) => {
      button.addEventListener('click', () => {
        const target = document.querySelector(button.dataset.replay);
        if (!target) {
          return;
        }
        const clone = target.cloneNode(true);
        clone.querySelectorAll('[data-ready]').forEach((node) => {
          node.removeAttribute('data-ready');
          node.innerHTML = '';
        });
        target.replaceWith(clone);
        initConfetti(clone.parentElement);
      });
    });
  }

  /* ── 16. Reduced-motion demo switch: [data-reduce-motion] checkbox ── */
  function initReduceMotion(root) {
    root.querySelectorAll('[data-reduce-motion]').forEach((box) => {
      box.addEventListener('change', () => document.documentElement.classList.toggle('reduce-motion', box.checked));
    });
  }

  function init(root) {
    initTabs(root);
    initDialogs(root);
    initToasts(root);
    initCountdowns(root);
    initWaves(root);
    initAudio(root);
    initOtp(root);
    initStrength(root);
    initMax(root);
    initCounters(root);
    initSentenceBuild(root);
    initOptions(root);
    initConfetti(root);
    initReplay(root);
    initReduceMotion(root);
  }

  window.UnblockUI = { init, showToast, initConfetti };
  document.addEventListener('DOMContentLoaded', () => {
    injectSprite();
    init(document);
  });
})();
