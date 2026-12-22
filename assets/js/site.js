// Mejoras opcionales: sin este archivo la web se ve entera (todas las tarjetas visibles, tema del sistema).
(() => {
  const root = document.documentElement;
  const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* sin almacenamiento */ } } };

  // Tema claro/oscuro
  const btn = document.querySelector('.theme-btn');
  if (btn) {
    const current = () => root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const sync = () => btn.setAttribute('aria-pressed', String(current() === 'dark'));
    sync();
    btn.addEventListener('click', () => {
      const next = current() === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      store.set('theme', next);
      sync();
    });
  }

  // Filtro de proyectos
  const bar = document.querySelector('.filters');
  if (bar) {
    const cards = [...document.querySelectorAll('.cards .card')];
    bar.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-filter]');
      if (!b) return;
      const f = b.dataset.filter;
      bar.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      cards.forEach((c) => { c.hidden = f !== 'all' && c.dataset.cat !== f; });
    });
  }

  // Visor de imágenes de la galería: <dialog> nativo; sin JS, el enlace abre la imagen.
  const zooms = document.querySelectorAll('a.zoom');
  if (zooms.length && 'HTMLDialogElement' in window) {
    const es = root.lang.startsWith('es');
    const dlg = document.createElement('dialog');
    dlg.className = 'lightbox';
    dlg.innerHTML = `<div class="lightbox-bar"><span></span><button type="button">${es ? 'Cerrar' : 'Close'}</button></div><img alt="">`;
    document.body.append(dlg);
    const [cap, img] = [dlg.querySelector('span'), dlg.querySelector('img')];
    dlg.querySelector('button').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    zooms.forEach((z) => z.addEventListener('click', (e) => {
      e.preventDefault();
      img.src = z.getAttribute('href');
      img.alt = z.dataset.caption || '';
      cap.textContent = z.dataset.caption || '';
      dlg.showModal();
    }));
  }

  // Copiar el correo al portapapeles (el botón solo aparece si hay API de portapapeles)
  const copy = document.querySelector('.copy-mail');
  if (copy && navigator.clipboard) {
    copy.hidden = false;
    const label = copy.textContent;
    copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(copy.dataset.mail); copy.textContent = copy.dataset.done; setTimeout(() => { copy.textContent = label; }, 1800); } catch { /* sin permiso */ }
    });
  }

  // Líneas de corriente: se animan después de cargar y solo mientras el hero está a la vista.
  const flow = document.querySelector('.flow');
  if (flow && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const start = () => {
      if (!('IntersectionObserver' in window)) { flow.classList.add('on'); return; }
      new IntersectionObserver(([e]) => flow.classList.toggle('on', e.isIntersecting)).observe(flow.closest('.hero') || flow);
    };
    const later = () => setTimeout(start, 600);
    document.readyState === 'complete' ? later() : addEventListener('load', later, { once: true });
  }

  const es = root.lang.startsWith('es');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── Simulación en vivo: partículas en flujo potencial alrededor del retrato + vórtice en el cursor ──
  // Campo: U∞ uniforme + doblete (cilindro de radio R) + vórtice puntual de circulación Γ con núcleo suavizado.
  const hero = document.querySelector('.hero');
  const canvas = document.querySelector('.sim');
  const ring = document.querySelector('.portrait-ring');
  if (hero && canvas && ring && !reduce && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    const label = document.querySelector('.sim-label');
    const svg = document.querySelector('.flow');
    let W = 0, H = 0, cx = 0, cy = 0, R = 0, dpr = 1, running = false, raf = 0;
    const U = 70; // px/s
    let mx = -1e4, my = -1e4, gamma = 0, gammaTarget = 0;
    const N = 260, P = [];
    const spawn = (p, anywhere) => { p.x = anywhere ? Math.random() * W : -10 - Math.random() * 60; p.y = Math.random() * H; p.life = 200 + Math.random() * 400; };
    const resize = () => {
      const r = hero.getBoundingClientRect(), q = ring.getBoundingClientRect();
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx = q.left - r.left + q.width / 2; cy = q.top - r.top + q.height / 2; R = q.width / 2 + 14;
      P.length = 0; for (let i = 0; i < N; i++) { const p = {}; spawn(p, true); P.push(p); }
    };
    const vel = (x, y) => {
      const dx = x - cx, dy = y - cy, r2 = dx * dx + dy * dy, r4 = r2 * r2 || 1, R2 = R * R;
      let u = U * (1 - R2 * (dx * dx - dy * dy) / r4), v = -U * 2 * R2 * dx * dy / r4;
      if (gamma) { const ex = x - mx, ey = y - my, d2 = ex * ex + ey * ey + 900; u += -gamma * ey / (2 * Math.PI * d2); v += gamma * ex / (2 * Math.PI * d2); }
      return [u, v];
    };
    let last = 0;
    const accent = getComputedStyle(root).getPropertyValue('--night-accent').trim() || '#8AB4FF';
    const frame = (t) => {
      const dt = Math.min((t - (last || t)) / 1000, 0.033); last = t;
      gamma += (gammaTarget - gamma) * 0.06;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,.09)'; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = accent; ctx.lineWidth = 1.3; ctx.globalAlpha = .75;
      ctx.beginPath();
      for (const p of P) {
        const [u, v] = vel(p.x, p.y);
        const nx = p.x + u * dt, ny = p.y + v * dt;
        ctx.moveTo(p.x, p.y); ctx.lineTo(nx, ny);
        p.x = nx; p.y = ny; p.life--;
        const dx = nx - cx, dy = ny - cy;
        if (nx > W + 10 || ny < -10 || ny > H + 10 || p.life < 0 || dx * dx + dy * dy < R * R * 0.98) spawn(p, false);
      }
      ctx.stroke(); ctx.globalAlpha = 1;
      if (running) raf = requestAnimationFrame(frame);
    };
    const setRun = (on) => { if (on === running) return; running = on; if (on) { last = 0; raf = requestAnimationFrame(frame); } else cancelAnimationFrame(raf); };
    hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; gammaTarget = 26000; });
    hero.addEventListener('pointerleave', () => { gammaTarget = 0; });
    addEventListener('resize', () => { clearTimeout(resize.t); resize.t = setTimeout(resize, 150); });
    const go = () => {
      resize();
      hero.classList.add('sim-on'); if (svg) svg.classList.remove('on');
      if (label) label.hidden = false;
      if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => setRun(e.isIntersecting)).observe(hero); else setRun(true);
      document.addEventListener('visibilitychange', () => setRun(!document.hidden));
    };
    document.readyState === 'complete' ? setTimeout(go, 300) : addEventListener('load', () => setTimeout(go, 300), { once: true });
  }

  // ── Hora local en Gijón ──
  const clock = document.querySelector('.clock');
  if (clock) {
    const fmt = new Intl.DateTimeFormat(es ? 'es-ES' : 'en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid', timeZoneName: 'short' });
    const tick = () => { clock.textContent = ` · ${fmt.format(new Date())} ${clock.dataset.label}`; };
    tick(); clock.hidden = false; setInterval(tick, 30000);
  }

  // ── Calculadora de potencia VAWT ──
  const calc = document.querySelector('.calc');
  if (calc) {
    calc.hidden = false;
    const nf = (n, d) => n.toLocaleString(es ? 'es-ES' : 'en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
    const upd = () => {
      const g = (n) => +calc.elements[n].value;
      const v = g('v'), r = g('r'), h = g('h'), cp = g('cp');
      calc.querySelectorAll('label').forEach((l) => { const i = l.querySelector('input'), o = l.querySelector('output'); o.textContent = `${nf(+i.value, i.step < 0.1 ? 2 : 1)}${o.dataset.unit ? ' ' + o.dataset.unit : ''}`; });
      const A = 2 * r * h, P = 0.5 * 1.225 * A * v ** 3 * cp;
      calc.querySelector('.calc-a').textContent = `${nf(A, 2)} m²`;
      calc.querySelector('.calc-p').textContent = P >= 1000 ? `${nf(P / 1000, 2)} kW` : `${nf(P, 0)} W`;
    };
    calc.addEventListener('input', upd); calc.addEventListener('submit', (e) => e.preventDefault()); upd();
  }

  // ── Generador de mensaje: arma un correo con lo que necesita la empresa ──
  const brief = document.querySelector('.brief');
  if (brief) {
    brief.hidden = false;
    brief.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = brief.elements, d = brief.dataset;
      const needs = [...brief.querySelectorAll('input[name=need]:checked')].map((x) => x.value);
      const when = (brief.querySelector('input[name=when]:checked') || {}).value || '';
      const what = f.what.value.trim();
      const subject = `${d.subject}: ${needs.join(', ') || '—'}`;
      const body = `${d.hello}\n\n${what}\n\n· ${needs.join('\n· ')}\n· ${d.when}: ${when}\n`;
      location.href = `mailto:${d.mail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  }

  // ── Menú rápido (⌘K / Ctrl+K) ──
  const pal = document.querySelector('.palette');
  const kbd = document.querySelector('.kbd-btn');
  if (pal && 'HTMLDialogElement' in window) {
    if (kbd) { kbd.hidden = false; if (!/Mac|iP/.test(navigator.platform)) kbd.querySelector('kbd').textContent = 'Ctrl K'; }
    const input = pal.querySelector('input'), items = [...pal.querySelectorAll('[role=option]')];
    let sel = 0;
    const visible = () => items.filter((i) => !i.hidden);
    const mark = () => { const v = visible(); v.forEach((i, k) => i.setAttribute('aria-selected', String(k === sel))); v[sel]?.scrollIntoView({ block: 'nearest' }); };
    const norm = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const filter = () => { const q = norm(input.value.trim()); items.forEach((i) => { i.hidden = q && !norm(i.textContent).includes(q); }); sel = 0; mark(); };
    const open = () => { input.value = ''; filter(); pal.showModal(); input.focus(); };
    const run = (i) => {
      if (!i) return; pal.close();
      if (i.dataset.act === 'copy') { navigator.clipboard?.writeText(document.querySelector('.copy-mail')?.dataset.mail || ''); return; }
      if (i.dataset.act === 'theme') { btn?.click(); return; }
      const h = i.dataset.href;
      if (/^https?:/.test(h)) window.open(h, '_blank', 'noopener'); else location.href = h;
    };
    kbd?.addEventListener('click', open);
    addEventListener('keydown', (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.open ? pal.close() : open(); } });
    input.addEventListener('input', filter);
    pal.addEventListener('keydown', (e) => {
      const v = visible();
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(sel + 1, v.length - 1); mark(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(sel - 1, 0); mark(); }
      else if (e.key === 'Enter') { e.preventDefault(); run(v[sel]); }
    });
    items.forEach((i) => { i.addEventListener('click', () => run(i)); i.addEventListener('mousemove', () => { sel = visible().indexOf(i); mark(); }); });
    pal.addEventListener('click', (e) => { if (e.target === pal) pal.close(); });
  }
})();
