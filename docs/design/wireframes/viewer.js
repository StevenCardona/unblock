/*
  Wireframe viewer: shared shells (app, admin), review bar (views, widths, sheet) and the page list.
  Presentation only. Each wireframe: <body data-wf="12" data-shell="app|admin|none" data-nav="map">,
  views as <section class="wf-view" data-label="…" [data-note="…"] [data-explore]>, sheet as <template id="wf-sheet">.
*/
(function () {
  'use strict';

  /* ── Page list (single source for the directory and prev/next) ─────── */
  const GROUPS = [
    { id: 'base', title: 'Base y estados globales', icon: 'layers' },
    { id: 'access', title: 'Bienvenida y cuenta', icon: 'key' },
    { id: 'first', title: 'Primera visita', icon: 'sparkles' },
    { id: 'path', title: 'Mapa y mundos', icon: 'map' },
    { id: 'play', title: 'Prueba de nivel y reproductor', icon: 'play' },
    { id: 'study', title: 'Estudio', icon: 'book' },
    { id: 'me', title: 'Perfil, tienda y ajustes', icon: 'user' },
    { id: 'reach', title: 'Notificaciones, PWA y correos', icon: 'bell' },
    { id: 'admin', title: 'Panel admin (escritorio)', icon: 'cpu' },
  ];
  const PAGES = [
    { n: '01', file: '01-app-shell.html', title: 'App shell', route: '— (layout (app))', group: 'base', desc: 'Barra superior: logo, Mapa · Estudio, racha, gemas, meta y menú de usuario; barra inferior móvil, skip link.' },
    { n: '02', file: '02-global-states.html', title: 'Estados globales', route: '/offline · error · 404', group: 'base', desc: 'Sin conexión, error, mantenimiento, 404, cuenta bloqueada, menor de 18, re-aceptar textos.' },
    { n: '03', file: '03-welcome.html', title: 'Bienvenida', route: '/ · /en', group: 'access', desc: 'Página pública indexable: propuesta de valor y "Continuar con Google".' },
    { n: '04', file: '04-legal.html', title: 'Términos y privacidad', route: '/terms · /privacy', group: 'access', desc: 'Documento legal con índice lateral y versión.' },
    { n: '05', file: '05-sign-up.html', title: 'Registro', route: '/sign-up', group: 'access', desc: 'Google primero, formulario, fortaleza, casillas legales y +18.' },
    { n: '06', file: '06-verify-email.html', title: 'Verificar correo', route: '/verify', group: 'access', desc: 'Código de 6 dígitos, reenviar, errores y oferta de app autenticadora.' },
    { n: '07', file: '07-sign-in.html', title: 'Ingreso', route: '/sign-in', group: 'access', desc: 'Google + correo, recordar dispositivo, bloqueo de 15 minutos.' },
    { n: '08', file: '08-second-factor.html', title: 'Segundo factor', route: '/sign-in/verify', group: 'access', desc: 'Código por correo, app autenticadora o código de recuperación.' },
    { n: '09', file: '09-forgot-password.html', title: 'Recuperar contraseña', route: '/forgot-password', group: 'access', desc: 'Correo → código → nueva contraseña → listo.' },
    { n: '10', file: '10-onboarding.html', title: 'Onboarding', route: '/onboarding', group: 'first', desc: 'Las 16 preguntas, un tipo por pantalla, progreso, Atrás y retomar.' },
    { n: '11', file: '11-avatar.html', title: 'Editor de avatar', route: '/avatar', group: 'first', desc: 'Constructor por piezas, colores, inventario e ítems de tienda.' },
    { n: '12', file: '12-map.html', title: 'Mapa (Home)', route: '/map', group: 'path', desc: 'Vista principal a pantalla completa: mapa de temporada con Plan de hoy y misiones flotando a la derecha; modo exploración con candados.' },
    { n: '13', file: '13-gems-tutorial.html', title: 'Tutorial de gemas', route: '/map (overlay)', group: 'path', desc: 'Los 4 pasos para aprender a usar las 200 gemas iniciales.' },
    { n: '14', file: '14-world.html', title: 'Mundo', route: '/map/worlds/[worldKey]', group: 'path', desc: 'Guía, 5 pasos con estrellas, reto final, conceptos del mundo.' },
    { n: '15', file: '15-placement.html', title: 'Prueba de nivel', route: '/placement · /sections/[s] · /result', group: 'play', desc: 'Intro, pantalla completa (decisión), audio y micrófono, secciones, resultados con radar.' },
    { n: '16', file: '16-stage-intro.html', title: 'Inicio del paso', route: '/map/worlds/[worldKey]/stages/[stageId]', group: 'play', desc: 'Contexto de la guía y modelo con frases clave.' },
    { n: '17', file: '17-player-listening.html', title: 'Ejercicios de escucha', route: '/stage-sessions/[id] (foco)', group: 'play', desc: 'LISTEN_CHOICE, LISTEN_EXPLAIN, DICTATION con sus estados.' },
    { n: '18', file: '18-player-speaking.html', title: 'Ejercicios hablados', route: '/stage-sessions/[id] (foco)', group: 'play', desc: 'Micrófono, consentimiento de voz, grabadora, "No puedo hablar ahora".' },
    { n: '19', file: '19-player-reading-writing.html', title: 'Lectura y escritura', route: '/stage-sessions/[id] (foco)', group: 'play', desc: 'READING_COMPREHENSION, WRITE_TASK, SENTENCE_BUILD; integridad.' },
    { n: '20', file: '20-player-feedback.html', title: 'Feedback del ejercicio', route: '/stage-sessions/[id] (foco)', group: 'play', desc: 'Calificando, correcciones, pronunciación, acciones, error de IA, salir.' },
    { n: '21', file: '21-stage-results.html', title: 'Resultado del paso', route: '/stage-sessions/[id]/result', group: 'play', desc: 'Aprobado, "Casi…", reto final y mundo completado.' },
    { n: '22', file: '22-review-session.html', title: 'Sesión de repaso', route: '/review/[sessionId]', group: 'play', desc: 'Tarjetas PHRASE_REVIEW con formatos que rotan, resumen.' },
    { n: '23', file: '23-celebrations.html', title: 'Celebraciones', route: 'overlay', group: 'play', desc: 'Paso, estrellas, mundo, subnivel, racha, logro, meta, error vencido.' },
    { n: '24', file: '24-study-for-you.html', title: 'Estudio · Para ti', route: '/study', group: 'study', desc: 'Portada personalizada; en exploración, secciones vacías con CTA.' },
    { n: '25', file: '25-study-concepts.html', title: 'Conceptos', route: '/study/concepts', group: 'study', desc: 'Biblioteca con filtros, resaltado por tus debilidades.' },
    { n: '26', file: '26-concept.html', title: 'Ficha de concepto', route: '/study/concepts/[slug]', group: 'study', desc: 'Explicación, ejemplos, errores típicos, "Tu caso", quiz.' },
    { n: '27', file: '27-study-notes.html', title: 'Mis apuntes', route: '/study/notes', group: 'study', desc: 'Temporada → mundo → paso, buscador y detalle.' },
    { n: '28', file: '28-study-glossary.html', title: 'Glosario', route: '/study/glossary', group: 'study', desc: 'Términos con audio, categorías, disponible antes de la prueba.' },
    { n: '29', file: '29-study-saved.html', title: 'Guardados', route: '/study/saved', group: 'study', desc: 'Filtros, nota personal, Practicar otra vez.' },
    { n: '30', file: '30-study-mistakes.html', title: 'Mis errores', route: '/study/mistakes', group: 'study', desc: 'Categorías con tendencia y estado, Practicar esto.' },
    { n: '31', file: '31-study-review.html', title: 'Repaso', route: '/study/review', group: 'study', desc: 'Repaso de hoy y repaso libre.' },
    { n: '32', file: '32-profile.html', title: 'Perfil', route: '/profile', group: 'me', desc: 'Avatar, rango, radar con subniveles, stats, logros.' },
    { n: '33', file: '33-achievements.html', title: 'Logros', route: '/profile/achievements', group: 'me', desc: 'Insignias ganadas y por ganar.' },
    { n: '34', file: '34-store.html', title: 'Tienda', route: '/store', group: 'me', desc: 'Ítems, protector de racha, reparar racha, confirmación.' },
    { n: '35', file: '35-settings.html', title: 'Ajustes', route: '/profile/settings', group: 'me', desc: 'Datos, metas, recordatorio, idioma, notificaciones, vacaciones, animaciones.' },
    { n: '36', file: '36-settings-security.html', title: 'Ajustes · Seguridad', route: '/profile/settings#security', group: 'me', desc: 'Contraseña, app autenticadora, códigos de recuperación, sesiones.' },
    { n: '37', file: '37-settings-privacy.html', title: 'Ajustes · Privacidad', route: '/profile/settings#privacy', group: 'me', desc: 'Mis datos, memorias, consentimientos, exportar, borrar cuenta.' },
    { n: '38', file: '38-notifications-pwa.html', title: 'Notificaciones y PWA', route: '—', group: 'reach', desc: 'Permiso push, permiso negado, guía iPhone, instalar, notificación.' },
    { n: '39', file: '39-emails.html', title: 'Correos', route: '— (API, Resend)', group: 'reach', desc: 'Código, contraseña cambiada, racha perdida, reporte semanal.' },
    { n: 'a01', file: 'a01-sign-in.html', title: 'Admin · Ingreso', route: 'admin /sign-in', group: 'admin', desc: 'Correo + contraseña + TOTP obligatorio.' },
    { n: 'a02', file: 'a02-dashboard.html', title: 'Admin · Dashboard', route: 'admin /', group: 'admin', desc: 'Usuarios, embudo, retención, niveles, mapa, IA.' },
    { n: 'a03', file: 'a03-users.html', title: 'Admin · Usuarios', route: 'admin /users', group: 'admin', desc: 'Lista, ficha por pestañas, acciones con motivo.' },
    { n: 'a04', file: 'a04-curriculum.html', title: 'Admin · Currículo', route: 'admin /curriculum', group: 'admin', desc: 'Temporadas, mundos, pasos, guías; borrador → publicado.' },
    { n: 'a05', file: 'a05-content.html', title: 'Admin · Contenido', route: 'admin /content', group: 'admin', desc: 'Plantillas, conceptos y glosario con borrador IA, catálogos.' },
    { n: 'a06', file: 'a06-ai-console.html', title: 'Admin · Consola IA', route: 'admin /ai', group: 'admin', desc: 'Rutas, prompts y versiones, golden set, cola de revisión, uso.' },
    { n: 'a07', file: 'a07-settings-plans.html', title: 'Admin · Ajustes y planes', route: 'admin /settings', group: 'admin', desc: 'app_settings, planes y beneficios, roles.' },
    { n: 'a08', file: 'a08-audit-log.html', title: 'Admin · Audit log', route: 'admin /audit-log', group: 'admin', desc: 'Quién cambió qué, con valor anterior y nuevo.' },
  ];
  window.WF = { GROUPS, PAGES };

  const icon = (name, extra = '') => `<svg class="i ${extra}"><use href="#i-${name}"/></svg>`;
  const body = document.body;
  const params = new URLSearchParams(location.search);
  const framed = params.get('frame') === '1';
  if (framed) {
    document.documentElement.classList.add('wf-framed');
  }

  /* ── Index mode ─────────────────────────────────────────────────────── */
  if (body.dataset.wfIndex !== undefined) {
    const main = document.getElementById('wf-index');
    main.innerHTML = GROUPS.map((group) => {
      const cards = PAGES.filter((page) => page.group === group.id).map((page) => `
        <a class="wf-card" href="${page.file}"><span class="wf-card-num">${page.n}</span><b>${page.title}</b><span class="wf-card-route">${page.route}</span><span class="wf-card-desc">${page.desc}</span></a>`).join('');
      return `<section class="wf-group"><div class="wf-group-head"><span class="icon-badge">${icon(group.icon)}</span><h2 class="h2">${group.title}</h2></div><div class="wf-grid">${cards}</div></section>`;
    }).join('');
    return;
  }

  /* ── Shells ─────────────────────────────────────────────────────────── */
  const views = [...document.querySelectorAll('.wf-view')];
  const shell = body.dataset.shell || 'none';
  const nav = body.dataset.nav || '';

  function appShell() {
    const link = (key, href, label, ic, review) => `<a class="${nav === key ? 'is-active' : ''}" href="${href}" ${nav === key ? 'aria-current="page"' : ''}>${icon(ic)}${label}${review ? '<span data-shell-review></span>' : ''}</a>`;
    const menuItem = (href, label, ic) => `<a class="user-menu-item" href="${href}">${icon(ic)}${label}</a>`;
    const app = document.createElement('div');
    app.className = 'app is-learner';
    app.innerHTML = `
      <a class="skip-link" href="#main">Saltar al contenido</a>
      <header class="topbar is-night">
        <a class="brand" href="12-map.html"><img src="../assets/logo/mark.svg" alt="">unblock</a>
        <nav class="topnav" aria-label="Navegación principal">${link('map', '12-map.html', 'Mapa', 'map')}${link('study', '24-study-for-you.html', 'Estudio', 'book', true)}</nav>
        <span class="topbar-end">
          <span data-shell-explore></span>
          <a class="stat on-night stat-streak" href="32-profile.html" data-shell-streak></a>
          <a class="stat on-night stat-gems" href="34-store.html" data-shell-gems></a>
          <a class="stat on-night stat-goal hide-mobile" href="12-map.html" data-shell-goal></a>
          <button class="user-button ${nav === 'profile' ? 'is-active' : ''}" type="button" popovertarget="user-menu" aria-label="Menú de usuario: Camila"><span class="avatar"><img src="../assets/avatar/learner.svg" alt=""></span>${icon('chevron-down', 'i-sm hide-mobile')}</button>
        </span>
        <div class="user-menu" id="user-menu" popover>
          <div class="user-menu-head"><span class="avatar"><img src="../assets/avatar/learner.svg" alt=""></span><div><b>Camila</b><div class="small muted" data-shell-level></div></div></div>
          ${menuItem('32-profile.html', 'Perfil', 'user')}${menuItem('33-achievements.html', 'Logros', 'trophy')}${menuItem('11-avatar.html', 'Tu personaje', 'smile')}${menuItem('34-store.html', 'Tienda', 'bag')}${menuItem('35-settings.html', 'Ajustes', 'settings')}
          <hr>
          ${menuItem('07-sign-in.html', 'Cerrar sesión', 'logout')}
        </div>
      </header>
      <main class="content" id="main"></main>
      <nav class="bottom-nav" aria-label="Navegación principal">${link('map', '12-map.html', 'Mapa', 'map')}${link('study', '24-study-for-you.html', 'Estudio', 'book', true)}</nav>`;
    if (body.dataset.content === 'full') {
      app.querySelector('#main').classList.add('is-full');
    }
    return app;
  }

  function adminShell() {
    const items = [['dashboard', 'a02-dashboard.html', 'Dashboard', 'chart'], ['users', 'a03-users.html', 'Usuarios', 'users'], ['curriculum', 'a04-curriculum.html', 'Currículo', 'map'], ['content', 'a05-content.html', 'Contenido', 'file'], ['ai', 'a06-ai-console.html', 'Consola IA', 'cpu'], ['settings', 'a07-settings-plans.html', 'Ajustes y planes', 'sliders'], ['audit', 'a08-audit-log.html', 'Audit log', 'history']];
    const app = document.createElement('div');
    app.className = 'app';
    app.innerHTML = `
      <a class="skip-link" href="#main">Saltar al contenido</a>
      <aside class="sidebar" aria-label="Navegación del panel">
        <a class="brand" href="a02-dashboard.html"><img src="../assets/logo/mark.svg" alt="">unblock <span class="badge badge-night" style="margin-left:4px">admin</span></a>
        <nav class="nav">${items.map(([key, href, label, ic]) => `<a class="nav-link ${nav === key ? 'is-active' : ''}" href="${href}">${icon(ic)}${label}</a>`).join('')}</nav>
        <div class="sidebar-card"><div class="micro" style="color:var(--color-night-muted)">Sesión</div><b style="color:#fff;display:block">Ana Admin</b><span class="badge badge-night mt-2">super_admin</span><a class="btn btn-on-night btn-sm btn-block mt-3" href="a01-sign-in.html">${icon('logout', 'i-sm')}Cerrar sesión</a></div>
      </aside>
      <div class="main">
        <header class="topbar" style="justify-content:space-between">
          <span class="row"><span class="badge badge-warning">Entorno: dev</span><span class="small muted">Todas las acciones quedan en el audit log</span></span>
          <span class="row"><span class="avatar avatar-initials">AA</span></span>
        </header>
        <main class="content" id="main" style="max-width:1320px"></main>
      </div>`;
    return app;
  }

  /* Study sub-navigation: <nav data-study-subnav="concepts"></nav> */
  const STUDY_TABS = [
    ['for-you', '24-study-for-you.html', 'Para ti'],
    ['concepts', '25-study-concepts.html', 'Conceptos'],
    ['notes', '27-study-notes.html', 'Mis apuntes'],
    ['glossary', '28-study-glossary.html', 'Glosario'],
    ['saved', '29-study-saved.html', 'Guardados'],
    ['mistakes', '30-study-mistakes.html', 'Mis errores'],
    ['review', '31-study-review.html', 'Repaso'],
  ];
  document.querySelectorAll('[data-study-subnav]').forEach((nav) => {
    const active = nav.dataset.studySubnav;
    nav.className = 'subnav';
    nav.setAttribute('aria-label', 'Secciones de Estudio');
    nav.innerHTML = STUDY_TABS.map(([key, href, label]) => `<a class="${key === active ? 'is-active' : ''}" href="${href}" ${key === active ? 'aria-current="page"' : ''}>${label}${key === 'review' && !nav.hasAttribute('data-explore') ? ' <span class="nav-count">8</span>' : ''}</a>`).join('');
  });

  if (shell === 'app' || shell === 'admin') {
    const app = shell === 'app' ? appShell() : adminShell();
    const content = app.querySelector('#main');
    views.forEach((view) => content.appendChild(view));
    body.prepend(app);
  }

  function updateAppShell(view) {
    if (shell !== 'app') {
      return;
    }
    const read = (key, fallback) => view.dataset[key] ?? body.dataset[key] ?? fallback;
    const explore = view.hasAttribute('data-explore') || body.hasAttribute('data-explore');
    const streak = Number(read('streak', '12'));
    const gems = read('gems', explore ? '200' : '250');
    const xp = Number(read('xp', explore ? '0' : '35'));
    const goal = Number(read('goal', '50'));
    const review = Number(read('review', explore ? '0' : '8'));
    document.querySelectorAll('[data-shell-streak]').forEach((el) => {
      el.classList.toggle('is-off', streak === 0);
      el.setAttribute('aria-label', `Racha: ${streak} días`);
      el.innerHTML = `${icon('flame')}${streak}`;
    });
    document.querySelectorAll('[data-shell-gems]').forEach((el) => {
      el.setAttribute('aria-label', `Gemas: ${gems}`);
      el.innerHTML = `${icon('gem')}${gems}`;
    });
    document.querySelectorAll('[data-shell-goal]').forEach((el) => {
      const percent = Math.min(100, Math.round((xp / goal) * 100));
      el.setAttribute('aria-label', `Meta de hoy: ${xp} de ${goal} XP`);
      el.innerHTML = `<span class="ring ${percent >= 100 ? 'is-done' : ''}" style="--p:${percent}"></span>${xp}/${goal} XP`;
    });
    document.querySelectorAll('[data-shell-review]').forEach((el) => {
      if (review) {
        el.outerHTML = `<span class="nav-count" data-shell-review aria-label="${review} tarjetas de repaso">${review}</span>`;
      } else {
        el.outerHTML = '<span data-shell-review></span>';
      }
    });
    document.querySelectorAll('[data-shell-level]').forEach((el) => {
      el.textContent = explore ? 'Sin prueba de nivel' : 'Mapa A2.2 · Rango A2';
    });
    document.querySelectorAll('[data-shell-explore]').forEach((el) => {
      el.innerHTML = explore ? `<a class="btn btn-success btn-sm" href="15-placement.html">${icon('target', 'i-sm')}<span class="hide-mobile">Hacer la prueba</span><span class="hide-desktop">Prueba</span></a>` : '';
    });
  }

  /* ── Views ──────────────────────────────────────────────────────────── */
  const hashParams = () => new URLSearchParams(location.hash.slice(1));
  let current = Math.min(views.length - 1, Math.max(0, Number(hashParams().get('v') || 0)));
  const note = document.createElement('div');
  note.className = 'wf-view-note';
  note.hidden = true;
  body.appendChild(note);

  function show(index) {
    current = index;
    views.forEach((view, position) => view.classList.toggle('is-current', position === index));
    const view = views[index];
    if (!view) {
      return;
    }
    updateAppShell(view);
    note.hidden = !view.dataset.note;
    note.textContent = view.dataset.note || '';
    const select = document.querySelector('.wf-bar select');
    if (select) {
      select.value = String(index);
    }
    window.scrollTo(0, 0);
    if (window.UnblockUI) {
      window.UnblockUI.initConfetti(view);
    }
  }

  window.addEventListener('hashchange', () => show(Math.min(views.length - 1, Number(hashParams().get('v') || 0))));

  /* ── Review bar ─────────────────────────────────────────────────────── */
  const number = body.dataset.wf;
  const index = PAGES.findIndex((page) => page.n === number);
  const page = PAGES[index] || { n: number, title: document.title, route: '' };
  const prev = PAGES[index - 1];
  const next = PAGES[index + 1];
  const width = Number(hashParams().get('w') || 0);

  if (!framed) {
    const bar = document.createElement('div');
    bar.className = 'wf-bar';
    bar.setAttribute('aria-label', 'Barra de revisión del wireframe');
    bar.innerHTML = `
      <a href="index.html" title="Directorio">${icon('grid')}</a>
      ${prev ? `<a href="${prev.file}" title="Anterior: ${prev.title}">${icon('chevron-left')}</a>` : ''}
      <span class="wf-num" style="display:inline-flex;align-items:center;height:34px;border-radius:10px">${page.n}</span>
      <span class="wf-title" title="${page.title}">${page.title}</span>
      ${next ? `<a href="${next.file}" title="Siguiente: ${next.title}">${icon('chevron-right')}</a>` : ''}
      <span class="wf-sep"></span>
      ${views.length > 1 ? `<select aria-label="Estado o pantalla">${views.map((view, position) => `<option value="${position}">${position + 1}. ${view.dataset.label || 'Vista'}</option>`).join('')}</select><span class="wf-count">${views.length}</span>` : ''}
      <span class="wf-sep"></span>
      <span class="wf-widths">${[0, 768, 360].map((value) => `<button type="button" data-width="${value}" class="${value === width ? 'is-active' : ''}">${value === 0 ? icon('monitor') : value === 768 ? '768' : icon('phone')}${value === 360 ? '360' : ''}</button>`).join('')}</span>
      <button type="button" class="wf-toggle" data-sheet>${icon('info')}Ficha</button>
      <button type="button" class="wf-min" title="Minimizar">${icon('minus')}</button>`;
    body.appendChild(bar);

    const select = bar.querySelector('select');
    if (select) {
      select.addEventListener('change', () => setHash(Number(select.value), width));
    }

    const template = document.getElementById('wf-sheet');
    const panel = document.createElement('div');
    panel.className = 'wf-panel';
    panel.hidden = true;
    panel.innerHTML = `<h2>${page.n} · ${page.title}</h2>${template ? template.innerHTML : '<p>Sin ficha.</p>'}`;
    body.appendChild(panel);
    bar.querySelector('[data-sheet]').addEventListener('click', (event) => {
      panel.hidden = !panel.hidden;
      event.currentTarget.classList.toggle('is-active', !panel.hidden);
    });
    bar.querySelector('.wf-min').addEventListener('click', () => bar.classList.toggle('is-min'));

    bar.querySelectorAll('[data-width]').forEach((button) => {
      button.addEventListener('click', () => setHash(current, Number(button.dataset.width)));
    });

    if (width > 0) {
      const stage = document.createElement('div');
      stage.className = 'wf-stage';
      stage.innerHTML = `<span class="wf-device-label">${width} px · vista previa real (media queries)</span><div class="wf-device ${width === 768 ? 'is-tablet' : ''}" style="width:${width + 20}px"><iframe title="Vista previa ${width} px" src="${location.pathname.split('/').pop()}?frame=1#v=${current}"></iframe></div>`;
      body.appendChild(stage);
      body.style.overflow = 'hidden';
    }
  }

  function setHash(view, newWidth) {
    const reload = newWidth !== width;
    const hash = `#v=${view}${newWidth ? `&w=${newWidth}` : ''}`;
    if (reload) {
      location.hash = hash;
      location.reload();
      return;
    }
    history.replaceState(null, '', hash);
    show(view);
    const frame = document.querySelector('.wf-device iframe');
    if (frame) {
      frame.src = `${location.pathname.split('/').pop()}?frame=1#v=${view}`;
    }
  }

  show(current);
})();
