// Genera las páginas estáticas a partir de data/*.json.
// Uso: node scripts/render.mjs   (sin dependencias; GitHub Pages sirve el resultado tal cual)
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const load = (f) => JSON.parse(readFileSync(join(ROOT, 'data', f), 'utf8'));
const profile = load('profile.json');
const exp = load('experience.json');
const proj = load('projects.json');
const press = load('press.json');
const stack = load('stack.json');
const testi = load('testimonials.json');

const SITE = profile.site;
const YEAR = new Date().getFullYear();

const ver = (rel) => createHash('sha256').update(readFileSync(join(ROOT, rel))).digest('hex').slice(0, 10);
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ext = (href) => /^https?:/.test(href) && !href.startsWith(SITE);
const a = (href, label, cls = '', extra = '') =>
  `<a href="${esc(href)}"${cls ? ` class="${cls}"` : ''}${ext(href) ? ' rel="noopener"' : ''}${extra}>${label}</a>`;

const UI = {
  es: {
    nav: [['servicios', 'Servicios'], ['trabajo', 'Trabajo'], ['trayectoria', 'Trayectoria'], ['contacto', 'Contacto']],
    skip: 'Saltar al contenido', menu: 'Secciones', theme: 'Cambiar tema claro/oscuro', langSwitch: 'Idioma',
    ctaWork: 'Ver trabajo', ctaCv: 'Descargar CV', ctaContact: 'Hablemos', ctaProject: 'Hablemos de tu proyecto',
    sec: { services: 'Cómo puedo ayudarte', work: 'Trabajo seleccionado', lab: 'I+D propia', exp: 'Experiencia', edu: 'Formación', career: 'Trayectoria', press: 'Prensa y reconocimientos', stack: 'Herramientas', contact: 'Contacto' },
    lead: {
      services: 'Cuatro áreas en las que ya he trabajado con problemas reales y en las que puedo aportar desde el primer día.',
      work: 'Investigación, prototipos y producto: qué problema había, qué hice y con qué herramientas.',
      lab: 'Líneas en las que trabajo por mi cuenta. El código, por ahora, es privado.',
      career: 'Dónde he trabajado y dónde me he formado.',
      stack: 'Lo que uso para calcular, programar y construir.'
    },
    research: 'Investigación', ongoing: 'En curso', report: 'Informe técnico (PDF)', privateCode: 'Código privado',
    team: 'Equipo', context: 'Contexto',
    contactKicker: '¿Tienes un proyecto?', contactTitle: 'Cuéntame qué quieres construir.',
    contactText: 'Ingeniería, simulación, prototipos o automatización con IA. Escríbeme con el problema y te respondo personalmente.',
    writeMe: 'Escríbeme', copy: 'Copiar correo', copied: 'Copiado', photoAlt: 'Retrato de Omar Quiles García', top: 'Volver arriba',
    made: 'Web estática, sin rastreo ni cookies.', diagram: 'Esquema de doble disco actuador (DMST)',
    readOn: 'Leer en', cvPage: 'CV imprimible', vcard: 'Guardar contacto', testi: 'Lo que dicen', print: 'Descargar PDF', backHome: 'Volver a la web', sim: 'Simulación en vivo · flujo potencial + vórtice en tu cursor', localTime: 'hora local',
    calc: { title: 'Pruébalo: potencia de un aerogenerador de eje vertical', wind: 'Viento', radius: 'Radio del rotor', height: 'Altura de pala', cp: 'Coeficiente de potencia (Cp)', area: 'Área barrida', power: 'Potencia', note: 'P = ½ · ρ · A · v³ · Cp, con ρ = 1,225 kg/m³ y A = 2·R·H. En mi investigación estudio cuánto Cp se pierde por la resistencia de los struts.' },
    brief: { title: 'Prepara tu mensaje en 20 segundos', need: '¿Qué necesitas?', needs: ['Simulación y cálculo', 'Instalaciones', 'Prototipo electrónico', 'Software o IA', 'Otra cosa'], when: 'Plazo', whens: ['Lo antes posible', 'En 1-3 meses', 'Más adelante, explorando'], what: 'Cuéntame el problema en una frase', placeholder: 'Ej.: queremos estimar la producción de una turbina pequeña para una nave industrial', send: 'Preparar correo', subject: 'Proyecto', hello: 'Hola, Omar:' },
    palette: { open: 'Abrir menú rápido', title: 'Menú rápido', search: 'Escribe un comando o una sección…', empty: 'Sin resultados', go: 'Ir a', copy: 'Copiar correo', mail: 'Escribir un correo', theme: 'Cambiar tema', lang: 'Read in English', hint: 'Navega con ↑ ↓ y pulsa Intro' }
  },
  en: {
    nav: [['services', 'Services'], ['work', 'Work'], ['career', 'Career'], ['contact', 'Contact']],
    skip: 'Skip to content', menu: 'Sections', theme: 'Toggle light/dark theme', langSwitch: 'Language',
    ctaWork: 'See work', ctaCv: 'Download CV', ctaContact: "Let's talk", ctaProject: 'Tell me about your project',
    sec: { services: 'How I can help', work: 'Selected work', lab: 'Own R&D', exp: 'Experience', edu: 'Education', career: 'Career', press: 'Press & awards', stack: 'Tools', contact: 'Contact' },
    lead: {
      services: 'Four areas where I have already worked on real problems and where I can contribute from day one.',
      work: 'Research, prototypes and product: the problem, what I did and the tools I used.',
      lab: 'Lines I work on independently. The code is private for now.',
      career: 'Where I have worked and studied.',
      stack: 'What I use to calculate, code and build.'
    },
    research: 'Research', ongoing: 'Ongoing', report: 'Technical report (PDF)', privateCode: 'Private code',
    team: 'Team', context: 'Context',
    contactKicker: 'Have a project?', contactTitle: 'Tell me what you want to build.',
    contactText: 'Engineering, simulation, prototypes or AI automation. Email me the problem and I will reply personally.',
    writeMe: 'Email me', copy: 'Copy email', copied: 'Copied', photoAlt: 'Portrait of Omar Quiles García', top: 'Back to top',
    made: 'Static site, no tracking or cookies.', diagram: 'Double actuator disc scheme (DMST)',
    readOn: 'Read on', cvPage: 'Printable CV', vcard: 'Save contact', testi: 'What people say', print: 'Download PDF', backHome: 'Back to the site', sim: 'Live simulation · potential flow + a vortex at your cursor', localTime: 'local time',
    calc: { title: 'Try it: power of a vertical axis wind turbine', wind: 'Wind', radius: 'Rotor radius', height: 'Blade height', cp: 'Power coefficient (Cp)', area: 'Swept area', power: 'Power', note: 'P = ½ · ρ · A · v³ · Cp, with ρ = 1.225 kg/m³ and A = 2·R·H. In my research I study how much Cp is lost to strut drag.' },
    brief: { title: 'Draft your message in 20 seconds', need: 'What do you need?', needs: ['Simulation and calculation', 'Building services', 'Electronics prototype', 'Software or AI', 'Something else'], when: 'Timeline', whens: ['As soon as possible', 'In 1-3 months', 'Later, exploring'], what: 'Describe the problem in one sentence', placeholder: 'e.g. we want to estimate the output of a small turbine for an industrial building', send: 'Draft email', subject: 'Project', hello: 'Hi Omar,' },
    palette: { open: 'Open quick menu', title: 'Quick menu', search: 'Type a command or a section…', empty: 'No results', go: 'Go to', copy: 'Copy email', mail: 'Write an email', theme: 'Toggle theme', lang: 'Leer en español', hint: 'Use ↑ ↓ and press Enter' }
  }
};
const IDS = {
  es: { services: 'servicios', work: 'trabajo', lab: 'id-propia', exp: 'trayectoria', press: 'prensa', stack: 'herramientas', contact: 'contacto' },
  en: { services: 'services', work: 'work', lab: 'rnd', exp: 'career', press: 'press', stack: 'tools', contact: 'contact' }
};

// Iconos de trazo (24×24). Los de marca van rellenos.
const stroke = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICON = {
  linkedin: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11H3v-11Zm6.5 0h3.8v1.5h.06c.53-.95 1.83-1.95 3.77-1.95 4.03 0 4.77 2.5 4.77 5.75v5.7h-4v-5.05c0-1.2-.02-2.75-1.7-2.75-1.7 0-1.95 1.3-1.95 2.65v5.15h-4v-11Z"/></svg>',
  github: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 1.5a10.5 10.5 0 0 0-3.32 20.46c.53.1.72-.23.72-.5v-1.86c-2.92.64-3.54-1.24-3.54-1.24-.48-1.21-1.17-1.54-1.17-1.54-.95-.65.08-.64.08-.64 1.05.08 1.6 1.08 1.6 1.08.94 1.6 2.46 1.14 3.06.87.1-.68.37-1.14.66-1.4-2.33-.27-4.78-1.17-4.78-5.18 0-1.15.41-2.08 1.08-2.82-.1-.27-.47-1.34.1-2.79 0 0 .88-.28 2.89 1.08a10 10 0 0 1 5.26 0c2-1.36 2.88-1.08 2.88-1.08.58 1.45.21 2.52.1 2.79.68.74 1.08 1.67 1.08 2.82 0 4.02-2.45 4.9-4.79 5.16.38.33.71.97.71 1.96v2.9c0 .28.19.61.73.5A10.5 10.5 0 0 0 12 1.5Z"/></svg>',
  mail: stroke('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>'),
  theme: stroke('<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor"/>'),
  arrow: stroke('<path d="M5 12h14m-5-5 5 5-5 5"/>'),
  ext: stroke('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
  pin: stroke('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  lock: stroke('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  trophy: stroke('<path d="M8 4h8v5a4 4 0 0 1-8 0V4ZM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M9 17h6"/>'),
  tv: stroke('<rect x="3" y="6" width="18" height="12" rx="2"/><path d="m9 2 3 4 3-4M8 21h8"/>'),
  radio: stroke('<rect x="3" y="8" width="18" height="12" rx="2"/><circle cx="15.5" cy="14" r="2.5"/><path d="M7 12h3M7 16h3M17 3 7 8"/>'),
  wind: stroke('<path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8"/>'),
  cpu: stroke('<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx=".5"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>'),
  spark: stroke('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/><circle cx="12" cy="12" r="2"/>'),
  code: stroke('<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>'),
  ruler: stroke('<path d="M3 17 17 3l4 4L7 21l-4-4ZM7 13l2 2M10 10l2 2M13 7l2 2"/>'),
  brief: stroke('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>'),
  cap: stroke('<path d="m2 9 10-5 10 5-10 5L2 9Z"/><path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5M22 9v6"/>'),
  download: stroke('<path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/>')
};
const STACK_ICONS = ['ruler', 'code', 'cpu', 'spark'];


// ── Líneas de corriente: flujo potencial alrededor de un cilindro ──────────
// ψ = U·y·(1 − R²/r²). Para cada valor de ψ se resuelve y(x) por bisección.
function streamlines() {
  const W = 1200, H = 600, cx = 600, cy = 300, R = 165;
  const ks = [0.12, 0.32, 0.6, 0.95, 1.4, 1.95, 2.6];
  const paths = [];
  for (const sign of [1, -1]) for (const k of ks) {
    const c = k * R;
    const pts = [];
    for (let x = -cx; x <= W - cx; x += 12) {
      let lo = Math.sqrt(Math.max(R * R - x * x, 0)) + 1e-6, hi = 900;
      const f = (y) => y * (1 - (R * R) / (x * x + y * y)) - c;
      for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; f(m) > 0 ? (hi = m) : (lo = m); }
      pts.push([cx + x, cy - sign * lo]);
    }
    paths.push('M' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L'));
  }
  const body = paths.map((d, i) => `<path class="sl" d="${d}"/>${i % 2 ? '' : `<path class="sp" style="animation-delay:-${((i * 0.83) % 6).toFixed(2)}s" d="${d}"/>`}`).join('');
  return `<svg class="flow" viewBox="0 0 ${W} ${H}" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      <g>${body}</g>
    </svg>`;
}

// ── Ilustraciones de las tarjetas sin foto (dibujos, no fotos) ─────────────
const ART = {
  buck: `<g class="ln"><path d="M30 60h50l14-12M110 60h20"/><circle cx="96" cy="60" r="2.5" class="dot"/><path d="M130 60c6-14 14-14 18 0s12 14 18 0 12-14 18 0 12 14 18 0"/><path d="M202 60h60v28M262 104v26M248 88h28M248 104h28"/><path d="M118 60v70M108 92l10-14 10 14ZM106 78h24"/><path d="M30 130h232M30 60v70"/></g>
    <g class="ac"><path d="M196 152h10v-12h12v12h10v-12h12v12h10v-12h12v12h10"/><path d="M40 150c10-18 20-18 30 0s20 18 30 0"/></g>
    <text x="30" y="44">V<tspan dy="3" font-size="9">in</tspan></text><text x="270" y="78">V<tspan dy="3" font-size="9">out</tspan></text><text x="146" y="44">L</text><text x="196" y="174">PWM · STM32</text>`,
  plan: `<g class="ln"><rect x="34" y="28" width="252" height="128" rx="2"/><path d="M34 92h96M130 28v58M130 104v52M210 28v128M210 92h76"/><path d="M146 92h48" stroke-dasharray="2 4"/></g>
    <g class="ac"><path d="M52 128h140v-70h70"/><circle cx="52" cy="128" r="6"/><circle cx="160" cy="58" r="5"/><circle cx="262" cy="58" r="5"/><rect x="248" y="118" width="22" height="22" rx="3"/><path d="M253 129h12M259 123v12"/></g>`,
  pipe: `<g class="ln"><path d="M40 120l70-40 70 40 70-40"/><path d="M40 136l70-40 70 40 70-40"/><path d="M110 80V40M110 96v0M126 88V48"/><path d="M180 120v36M196 128v28"/></g>
    <g class="ac"><path d="M100 86l20 0M170 126l20 0M240 86l20 0" stroke-width="5"/><circle cx="118" cy="34" r="14"/><path d="M118 34l7-6"/></g>`,
  agents: `<g class="ln"><path d="M160 92 80 50M160 92l80-42M160 92 80 134M160 92l80 42M80 50l160 0M80 134h160"/></g>
    <g class="ac"><circle cx="160" cy="92" r="20"/><circle cx="80" cy="50" r="12"/><circle cx="240" cy="50" r="12"/><circle cx="80" cy="134" r="12"/><circle cx="240" cy="134" r="12"/></g>`
};
const art = (k) => `<svg viewBox="0 0 320 184" class="art" aria-hidden="true">${ART[k]}</svg>`;

function dmstDiagram(L) {
  const t = L === 'es'
    ? { up: 'disco aguas arriba', down: 'disco aguas abajo', tube: 'tubo de corriente', strut: 'strut' }
    : { up: 'upwind disc', down: 'downwind disc', tube: 'streamtube', strut: 'strut' };
  return `
      <figure class="diagram">
        <svg viewBox="0 0 360 240" role="img" aria-labelledby="dg-t-${L}">
          <title id="dg-t-${L}">${UI[L].diagram}</title>
          <g class="d-flow"><path d="M10 70h340M10 120h340M10 170h340"/><path d="M24 64l8 6-8 6M24 114l8 6-8 6M24 164l8 6-8 6"/></g>
          <path class="d-tube" d="M10 100 C120 100 140 98 180 96 S260 90 350 88 M10 140 C120 140 140 142 180 144 S260 150 350 152"/>
          <circle class="d-rotor" cx="180" cy="120" r="72"/>
          <path class="d-disc" d="M150 48v144M210 48v144"/>
          <path class="d-strut" d="M180 120 L231 69"/>
          <circle class="d-hub" cx="180" cy="120" r="5"/>
          <rect class="d-blade" x="225" y="62" width="14" height="6" rx="3" transform="rotate(45 232 65)"/>
          <g class="d-label"><text x="150" y="40" text-anchor="middle">${t.up}</text><text x="210" y="212" text-anchor="middle">${t.down}</text><text x="350" y="80" text-anchor="end">${t.tube}</text><text x="246" y="60">${t.strut}</text><text x="14" y="58">U∞</text></g>
        </svg>
        <figcaption>${UI[L].diagram}</figcaption>
      </figure>`;
}

const secHead = (n, title, id, lead) => `
    <header class="sec-head">
      <p class="kicker"><span>${String(n).padStart(2, '0')}</span></p>
      <h2 id="${id}-t">${esc(title)}</h2>
      ${lead ? `<p class="lead">${esc(lead)}</p>` : ''}
    </header>`;

function head(L, { title, description, path, alt, ogImage }) {
  const other = L === 'es' ? 'en' : 'es';
  const jsonld = {
    '@context': 'https://schema.org', '@type': 'Person',
    name: profile.name, url: SITE + '/', email: `mailto:${profile.email}`,
    image: `${SITE}${profile.photo}-460.jpg`,
    jobTitle: L === 'es' ? 'Becario de investigación (IUTA, Universidad de Oviedo)' : 'Research Scholar (IUTA, University of Oviedo)',
    address: { '@type': 'PostalAddress', addressRegion: 'Asturias', addressCountry: 'ES' },
    alumniOf: [{ '@type': 'CollegeOrUniversity', name: 'Universidad de Oviedo' }, { '@type': 'CollegeOrUniversity', name: 'Gazi University' }],
    affiliation: { '@type': 'Organization', name: 'Instituto Universitario de Tecnología Industrial de Asturias (IUTA)' },
    award: 'Hackea Avilés 2026',
    knowsAbout: ['Vertical axis wind turbines', 'Fluid dynamics', 'MATLAB', 'Python', 'ESP32', 'Power electronics'],
    sameAs: [profile.linkedin, profile.github]
  };
  return `<!doctype html>
<html lang="${L}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="author" content="${esc(profile.name)}">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#0A0A0B">
<link rel="canonical" href="${SITE}${path}">
<link rel="alternate" hreflang="${L}" href="${SITE}${path}">
<link rel="alternate" hreflang="${other}" href="${SITE}${alt}">
<link rel="alternate" hreflang="x-default" href="${SITE}${L === 'es' ? path : alt}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/plex-sans-600.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/plex-sans-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/site.css?v=${ver('assets/css/site.css')}">
<meta property="og:type" content="profile">
<meta property="og:site_name" content="${esc(profile.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:image" content="${SITE}${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(profile.name)} · ${esc(profile.headline[L])}">
<meta property="og:locale" content="${L === 'es' ? 'es_ES' : 'en_GB'}">
<meta property="og:locale:alternate" content="${L === 'es' ? 'en_GB' : 'es_ES'}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${SITE}${ogImage}">
<script>try{var t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t}catch(e){}document.documentElement.classList.add('js')</script>
<script type="application/ld+json">${JSON.stringify(jsonld)}</script>
<script src="/assets/js/site.js?v=${ver('assets/js/site.js')}" defer></script>
</head>`;
}

function topbar(L, base, alt) {
  const u = UI[L];
  const langs = [['es', '/', 'Español'], ['en', '/en/', 'English']];
  return `
<a class="skip" href="#main">${u.skip}</a>
<header class="topbar">
  <div class="wrap topbar-in">
    <a class="brand" href="${base}"><span class="brand-mark" aria-hidden="true">OQ</span><span class="brand-name">Omar Quiles</span></a>
    <nav class="nav" aria-label="${u.menu}">
      <ul role="list">${u.nav.map(([id, t]) => `<li><a href="${base}#${id}">${t}</a></li>`).join('')}</ul>
    </nav>
    <div class="tools">
      ${a(`${base}#${IDS[L].contact}`, u.ctaContact, 'btn btn-primary btn-sm nav-cta')}
      <ul class="lang" role="list" aria-label="${u.langSwitch}">
        ${langs.map(([code, href, name]) => code === L
          ? `<li><span aria-current="true" lang="${code}">${code.toUpperCase()}<span class="sr"> · ${name}</span></span></li>`
          : `<li><a href="${href}" hreflang="${code}" lang="${code}">${code.toUpperCase()}<span class="sr"> · ${name}</span></a></li>`).join('')}
      </ul>
      <button class="kbd-btn" type="button" aria-label="${u.palette.open}" aria-keyshortcuts="Control+K Meta+K" hidden><kbd>⌘K</kbd></button>
      <button class="icon-btn theme-btn" type="button" aria-label="${u.theme}">${ICON.theme}</button>
    </div>
  </div>
</header>`;
}

function home(L) {
  const u = UI[L], id = IDS[L];
  const base = L === 'es' ? '/' : '/en/';
  const alt = L === 'es' ? '/en/' : '/';
  const r = proj.research;
  const cv = profile.cv.available
    ? a(profile.cv[L], `${ICON.download}${u.ctaCv}`, 'btn btn-ghost')
    : a(`${base}cv/`, `${ICON.download}${u.cvPage}`, 'btn btn-ghost');
  const eduId = L === 'es' ? 'formacion' : 'education';
  const projAnchor = (pid) => `${L === 'es' ? 'proyecto' : 'project'}-${pid}`;
  const tag = (t) => esc(typeof t === 'string' ? t : t[L]);
  const tools = (list) => `<p class="tools-line">${list.map(tag).join('<span aria-hidden="true"> · </span>')}</p>`;

  const thumb = (p) => p.thumb
    ? `<picture>
          <source type="image/avif" srcset="${p.thumb}.avif">
          <source type="image/webp" srcset="${p.thumb}.webp">
          <img src="${p.thumb}.jpg" width="720" height="405" loading="lazy" decoding="async" alt="${esc(p.thumbAlt[L])}">
        </picture>`
    : art(p.art);

  const gallery = (p) => {
    if (!p.gallery?.length) return '';
    const files = p.gallery.map((g) => ({ ...g, src: `/assets/img/projects/${p.id}-${g.file}` }));
    if (!files.every((g) => existsSync(join(ROOT, `${g.src.slice(1)}.webp`)))) return '';
    return `<ul class="gallery" role="list">${files.map((g) => `<li><figure>${a(`${g.src}-full.jpg`, `<picture><source type="image/avif" srcset="${g.src}.avif"><source type="image/webp" srcset="${g.src}.webp"><img src="${g.src}.jpg" width="320" height="240" loading="lazy" decoding="async" alt="${esc(g.alt[L])}"></picture>`, 'zoom', ` data-caption="${esc(g.alt[L])}"`)}<figcaption>${esc(g.caption[L])}</figcaption></figure></li>`).join('')}</ul>`;
  };

  // Caso de estudio: medio a un lado, ficha al otro. La investigación va primero.
  const researchCase = `
      <li class="card case" id="${L === 'es' ? 'investigacion' : 'research'}" data-cat="${r.category}">
        <div class="case-media case-diagram">${dmstDiagram(L)}</div>
        <div class="case-body">
          <p class="case-meta"><span>01</span><span>${u.research} · IUTA – FERES</span><span>${esc(r.year)}</span></p>
          <h3>${esc(r.title[L])}</h3>
          <p>${esc(r.summary[L])}</p>
          <dl class="case-facts"><div><dt>${u.context}</dt><dd>${esc(r.context[L])}</dd></div></dl>
          ${tools(r.tools)}
          <p class="case-status"><span class="dot" aria-hidden="true"></span>${u.ongoing}</p>
        </div>
        <form class="calc" hidden aria-labelledby="calc-t-${L}">
          <h4 id="calc-t-${L}">${u.calc.title}</h4>
          <div class="calc-grid">
            <label>${u.calc.wind}<input type="range" name="v" min="2" max="15" step="0.5" value="7"><output data-unit="m/s"></output></label>
            <label>${u.calc.radius}<input type="range" name="r" min="0.3" max="3" step="0.1" value="1"><output data-unit="m"></output></label>
            <label>${u.calc.height}<input type="range" name="h" min="0.5" max="6" step="0.1" value="2"><output data-unit="m"></output></label>
            <label>${u.calc.cp}<input type="range" name="cp" min="0.10" max="0.45" step="0.01" value="0.30"><output></output></label>
          </div>
          <div class="calc-out">
            <p><span>${u.calc.area}</span><strong class="calc-a">–</strong></p>
            <p><span>${u.calc.power}</span><strong class="calc-p">–</strong></p>
          </div>
          <p class="calc-note">${u.calc.note}</p>
        </form>
      </li>`;

  const card = (p, i) => `
      <li class="card case" id="${projAnchor(p.id)}" data-cat="${p.category}">
        ${[p._todo, p._todoGallery && !gallery(p) ? p._todoGallery : '', p._todoTeam && !p.team?.text ? p._todoTeam : '', p._todoReport && !p.reportAvailable ? p._todoReport : ''].filter(Boolean).map((x) => `<!-- ${esc(x)} -->`).join('')}
        <div class="case-media">${thumb(p)}${p.credit ? a(p.credit.href, esc(L === 'es' ? p.credit.text : p.credit.textEn), 'credit') : ''}</div>
        <div class="case-body">
          <p class="case-meta"><span>${String(i + 2).padStart(2, '0')}</span><span>${esc(proj.categories[p.category][L])}${p.badge ? ` · ${esc(p.badge[L])}` : ''}</span><span>${esc(p.year || '')}</span></p>
          <h3>${esc(p.title[L])}</h3>
          <p>${esc(p.text[L])}</p>
          ${p.team?.text?.[L] ? `<dl class="case-facts"><div><dt>${u.team}</dt><dd>${esc(p.team.text[L])}</dd></div></dl>` : ''}
          ${gallery(p)}
          ${p.tags?.length ? tools(p.tags) : ''}
          <div class="case-links">
            ${(p.links || []).map((l) => a(l.href, `${esc(l.label[L])}${ICON.ext}`, 'link-arrow')).join('')}
            ${p.reportAvailable && p.report?.href ? a(p.report.href, `${u.report}${ICON.ext}`, 'link-arrow', ' target="_blank" rel="noopener"') : ''}
            ${p.noRepo || p.links?.length ? '' : `<span class="meta">${ICON.lock}${u.privateCode}</span>`}
          </div>
        </div>
      </li>`;

  const row = (e, kind) => `
        <li class="row">
          <p class="row-when">${esc(e.when[L] || '')}</p>
          <div>
            <h4>${esc(e.title[L])}</h4>
            <p class="row-org">${esc(kind === 'exp' ? e.org : e.org[L])}${kind === 'exp' ? ` · ${esc(e.where[L])}` : ''}</p>
            ${kind === 'exp' ? `<ul>${e.points[L].map((p) => `<li>${esc(p)}</li>`).join('')}</ul>` : (e.note[L] ? `<p>${esc(e.note[L])}</p>` : '')}
          </div>
        </li>`;

  const fmtDate = (d) => {
    const [y, m, day] = d.split('-').map(Number);
    const dt = new Date(Date.UTC(y, (m || 1) - 1, day || 1));
    return dt.toLocaleDateString(L === 'es' ? 'es-ES' : 'en-GB', { ...(day ? { day: 'numeric' } : {}), month: 'short', year: 'numeric', timeZone: 'UTC' });
  };

  return `${head(L, {
    title: `${profile.name} · ${L === 'es' ? 'Ingeniería industrial, simulación y software' : 'Industrial engineering, simulation and software'}`,
    description: profile.metaDescription[L], path: base, alt, ogImage: `/assets/og/og-${L}.png`
  })}
<body>
${topbar(L, base, alt)}
<main id="main">
  <section class="hero" aria-labelledby="hero-t">
    <div class="wrap hero-in">
      <div class="hero-text">
        <p class="status"><span class="dot" aria-hidden="true"></span>${esc(profile.availability[L])}</p>
        <p class="kicker hero-kicker">${esc(profile.eyebrow[L])}</p>
        <h1 id="hero-t">${esc(profile.heroTitle[L])}</h1>
        <p class="hero-lead">${esc(profile.heroLead[L])}</p>
        <div class="cta">
          ${a(`${base}#${id.contact}`, `${u.ctaProject}${ICON.arrow}`, 'btn btn-primary')}
          ${a(`${base}#${id.work}`, u.ctaWork, 'btn btn-ghost')}
          ${cv}
        </div>
      </div>
      <figure class="portrait">
        ${streamlines()}
        <div class="portrait-ring">
        <picture>
          <source type="image/avif" srcset="${profile.photo}-320.avif 320w, ${profile.photo}-460.avif 460w" sizes="(min-width: 960px) 340px, 200px">
          <source type="image/webp" srcset="${profile.photo}-320.webp 320w, ${profile.photo}-460.webp 460w" sizes="(min-width: 960px) 340px, 200px">
          <img src="${profile.photo}-460.jpg" width="460" height="460" alt="${u.photoAlt}" fetchpriority="high">
        </picture>
        </div>
        <figcaption>
          <span><strong>${esc(profile.name)}</strong></span>
          <span>${ICON.pin}${esc(profile.place[L])}<span class="clock" data-label="${u.localTime}" hidden></span></span>
        </figcaption>
      </figure>
    </div>
    <canvas class="sim" aria-hidden="true"></canvas>
    <p class="formula" aria-hidden="true"><span class="sim-label" hidden>${u.sim} · </span>ψ = U<sub>∞</sub>·y·(1 − R²/r²)</p>
  </section>

  <section class="proof" aria-label="${esc(profile.proofLabel[L])}">
    <div class="wrap proof-in">
      <p class="proof-label">${esc(profile.proofLabel[L])}</p>
      <ul role="list">${profile.proof.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    </div>
  </section>

  <div class="wrap">
    <ul class="metrics" role="list">
      ${profile.metrics.map((m) => `<li><strong>${esc(m.value[L])}</strong><span>${esc(m.label[L])}</span></li>`).join('')}
    </ul>
  </div>

  <section class="glance-sec" aria-labelledby="glance-t">
    <div class="wrap glance">
      <div class="glance-head">
        <h2 id="glance-t" class="kicker">${esc(profile.glance.title[L])}</h2>
        <div class="glance-actions">
          ${a(`${base}cv/`, `${ICON.download}${u.cvPage}`, 'link-arrow')}
          ${a('/omar-quiles.vcf', `${ICON.brief}${u.vcard}`, 'link-arrow', ' download')}
        </div>
      </div>
      <dl class="glance-list">${profile.glance.rows.map((r) => `<div><dt>${esc(r.k[L])}</dt><dd>${esc(r.v[L])}</dd></div>`).join('')}</dl>
    </div>
  </section>

  <section id="${id.services}" class="sec" aria-labelledby="${id.services}-t">
    <div class="wrap">
      ${secHead(1, u.sec.services, id.services, u.lead.services)}
      <ol class="services" role="list">
        ${profile.services.map((s, i) => `<li><span class="svc-n">${String(i + 1).padStart(2, '0')}</span><h3>${esc(s.title[L])}</h3><p>${esc(s.text[L])}</p><p class="tools-line">${esc(s.tools)}</p></li>`).join('')}
      </ol>
      <div class="principles">
        <h3 class="col-title">${esc(profile.principles.title[L])}</h3>
        <ol role="list">${profile.principles.items.map((x) => `<li><strong>${esc(x.t[L])}</strong><span>${esc(x.d[L])}</span></li>`).join('')}</ol>
      </div>
    </div>
  </section>

  <section id="${id.work}" class="sec sec-alt" aria-labelledby="${id.work}-t">
    <div class="wrap">
      ${secHead(2, u.sec.work, id.work, u.lead.work)}
      <ol class="cards cases" role="list">${researchCase}${proj.projects.map(card).join('')}
      </ol>
    </div>
  </section>

  ${testi.items.length ? `<section class="sec testi-sec" aria-labelledby="testi-t">
    <div class="wrap">
      <h2 id="testi-t" class="kicker">${u.testi}</h2>
      <ul class="testi" role="list">${testi.items.map((t) => `<li><blockquote><p>“${esc(t.quote[L])}”</p></blockquote><p class="testi-who">${t.href ? a(t.href, esc(t.name)) : esc(t.name)}<span>${esc(t.role[L])}</span></p></li>`).join('')}</ul>
    </div>
  </section>` : '<!-- Recomendaciones: añade items en data/testimonials.json y la sección aparece aquí -->'}

  <section id="${id.lab}" class="sec" aria-labelledby="${id.lab}-t">
    <div class="wrap split">
      ${secHead(3, u.sec.lab, id.lab, u.lead.lab)}
      <ul class="list" role="list">
        ${proj.lab.map((x) => `<li><h3>${esc(x.title[L])}</h3><p>${esc(x.text[L])}</p></li>`).join('')}
      </ul>
    </div>
  </section>

  <section id="${id.exp}" class="sec sec-alt" aria-labelledby="${id.exp}-t">
    <div class="wrap">
      ${secHead(4, u.sec.career, id.exp, u.lead.career)}
      <div class="career">
        <div>
          <h3 class="col-title">${u.sec.exp}</h3>
          <ol class="rows" role="list">${exp.experience.map((e) => row(e, 'exp')).join('')}</ol>
        </div>
        <div>
          <h3 class="col-title" id="${eduId}">${u.sec.edu}</h3>
          <ol class="rows" role="list">${exp.education.map((e) => row(e, 'edu')).join('')}</ol>
        </div>
      </div>
    </div>
  </section>

  <section id="${id.press}" class="sec" aria-labelledby="${id.press}-t">
    <div class="wrap split">
      ${secHead(5, u.sec.press, id.press)}
      <ul class="list press" role="list">
        ${press.items.map((p) => `
        <li>
          <p class="row-when">${esc(p.kind[L])} · <time datetime="${p.date}">${fmtDate(p.date)}</time></p>
          <h3>${p.href ? a(p.href, `${esc(p.title[L])}${ICON.ext}`, 'link-arrow') : esc(p.title[L])}</h3>
          <p>${esc(p.text[L])}</p>
          ${p.links?.length ? `<p class="press-links">${u.readOn} ${p.links.map((l) => a(l.href, `${esc(l.label)}${ICON.ext}`, 'link-arrow')).join(' ')}</p>` : ''}
        </li>`).join('')}
      </ul>
    </div>
  </section>

  <section id="${id.stack}" class="sec sec-alt" aria-labelledby="${id.stack}-t">
    <div class="wrap">
      ${secHead(6, u.sec.stack, id.stack, u.lead.stack)}
      <dl class="stack">
        ${stack.groups.map((g) => `<div><dt>${esc(g.title[L])}</dt><dd>${g.items.map((it) => esc(L === 'en' ? stack.en_overrides[it] || it : it)).join('<span aria-hidden="true"> · </span>')}</dd></div>`).join('')}
      </dl>
    </div>
  </section>

  <section id="${id.contact}" class="contact" aria-labelledby="${id.contact}-t">
    <div class="wrap contact-in">
      <p class="kicker">${u.contactKicker}</p>
      <h2 id="${id.contact}-t">${u.contactTitle}</h2>
      <p class="contact-text">${u.contactText}</p>
      <div class="cta">
        ${a(`mailto:${profile.email}`, `${ICON.mail}${u.writeMe}`, 'btn btn-primary btn-lg')}
        <button class="btn btn-ghost btn-lg copy-mail" type="button" data-mail="${esc(profile.email)}" data-done="${u.copied}" hidden>${u.copy}</button>
        ${a(profile.linkedin, `${ICON.linkedin}LinkedIn`, 'btn btn-ghost btn-lg')}
      </div>
      <p class="contact-mail">${esc(profile.email)}</p>
      <form class="brief" hidden data-mail="${esc(profile.email)}" data-subject="${u.brief.subject}" data-hello="${u.brief.hello}" data-when="${u.brief.when}">
        <h3>${u.brief.title}</h3>
        <fieldset><legend>${u.brief.need}</legend>
          <div class="brief-chips">${u.brief.needs.map((n) => `<label><input type="checkbox" name="need" value="${esc(n)}"><span>${esc(n)}</span></label>`).join('')}</div>
        </fieldset>
        <fieldset><legend>${u.brief.when}</legend>
          <div class="brief-chips">${u.brief.whens.map((n, i) => `<label><input type="radio" name="when" value="${esc(n)}"${i === 1 ? ' checked' : ''}><span>${esc(n)}</span></label>`).join('')}</div>
        </fieldset>
        <label class="brief-what">${u.brief.what}<textarea name="what" rows="2" maxlength="400" placeholder="${esc(u.brief.placeholder)}"></textarea></label>
        <button class="btn btn-primary" type="submit">${ICON.mail}${u.brief.send}</button>
      </form>
    </div>
  </section>
</main>
<footer class="footer">
  <div class="wrap footer-in">
    <p>© ${YEAR} ${esc(profile.name)}</p>
    <ul class="footer-links" role="list">
      <li>${a(profile.linkedin, 'LinkedIn')}</li>
      <li>${a(profile.github, 'GitHub')}</li>
      <li>${a(`mailto:${profile.email}`, 'Email')}</li>
    </ul>
    <p class="muted">${u.made}</p>
  </div>
</footer>
<dialog class="palette" aria-label="${u.palette.title}" data-empty="${u.palette.empty}">
  <input type="search" placeholder="${u.palette.search}" aria-label="${u.palette.search}" autocomplete="off" spellcheck="false">
  <ul role="listbox">
    ${[[u.sec.services, `#${id.services}`], [u.sec.work, `#${id.work}`], [u.sec.lab, `#${id.lab}`], [u.sec.career, `#${id.exp}`], [u.sec.press, `#${id.press}`], [u.sec.stack, `#${id.stack}`], [u.sec.contact, `#${id.contact}`]].map(([t, h]) => `<li role="option" data-href="${h}"><span>${u.palette.go}</span>${esc(t)}</li>`).join('')}
    <li role="option" data-act="copy"><span>⌘</span>${u.palette.copy}</li>
    <li role="option" data-href="mailto:${esc(profile.email)}"><span>@</span>${u.palette.mail}</li>
    <li role="option" data-href="${esc(profile.linkedin)}"><span>↗</span>LinkedIn</li>
    <li role="option" data-href="${esc(profile.github)}"><span>↗</span>GitHub</li>
    <li role="option" data-act="theme"><span>◐</span>${u.palette.theme}</li>
    <li role="option" data-href="${alt}"><span>${L === 'es' ? 'EN' : 'ES'}</span>${u.palette.lang}</li>
  </ul>
  <p class="palette-hint">${u.palette.hint} · Esc</p>
</dialog>
</body>
</html>
`;
}


function cvPage(L) {
  const u = UI[L];
  const base = L === 'es' ? '/' : '/en/';
  const path = `${base}cv/`, alt = `${L === 'es' ? '/en/' : '/'}cv/`;
  const T = L === 'es'
    ? { title: 'CV', summary: 'Perfil', exp: 'Experiencia', edu: 'Formación', work: 'Proyectos', tools: 'Herramientas', press: 'Reconocimientos' }
    : { title: 'CV', summary: 'Profile', exp: 'Experience', edu: 'Education', work: 'Projects', tools: 'Tools', press: 'Recognition' };
  const handle = (url) => decodeURIComponent(url.replace(/\/$/, '').split('/').pop());
  return `${head(L, { title: `${profile.name} · CV`, description: profile.metaDescription[L], path, alt, ogImage: `/assets/og/og-${L}.png` })}
<body class="cv-body">
<div class="cv-bar"><a href="${base}">← ${u.backHome}</a><button type="button" class="btn btn-primary btn-sm cv-print" onclick="window.print()">${ICON.download}${u.print}</button></div>
<main class="cv" id="main">
  <header class="cv-head">
    <div>
      <h1>${esc(profile.name)}</h1>
      <p class="cv-role">${esc(profile.headline[L])}</p>
    </div>
    <ul class="cv-contact" role="list">
      <li>${a(`mailto:${profile.email}`, esc(profile.email))}</li>
      <li>${a(profile.site, profile.site.replace('https://', ''))}</li>
      <li>${a(profile.linkedin, 'linkedin.com/in/' + esc(handle(profile.linkedin)))}</li>
      <li>${esc(profile.place[L])}</li>
    </ul>
  </header>
  <section><h2>${T.summary}</h2><p>${esc(profile.heroLead[L])}</p></section>
  <section><h2>${T.exp}</h2>${exp.experience.map((e) => `
    <div class="cv-item"><p class="cv-when">${esc(e.when[L])}</p><div><h3>${esc(e.title[L])}</h3><p class="cv-org">${esc(e.org)} · ${esc(e.where[L])}</p><ul>${e.points[L].map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></div>`).join('')}
  </section>
  <section><h2>${T.work}</h2>
    <div class="cv-item"><p class="cv-when">${esc(proj.research.year)}</p><div><h3>${esc(proj.research.title[L])}</h3><p>${esc(proj.research.summary[L])}</p></div></div>
    ${proj.projects.map((p) => `<div class="cv-item"><p class="cv-when">${esc(p.year || '')}</p><div><h3>${esc(p.title[L])}${p.badge ? ` <small>· ${esc(p.badge[L])}</small>` : ''}</h3><p>${esc(p.text[L])}</p></div></div>`).join('')}
  </section>
  <section><h2>${T.edu}</h2>${exp.education.map((e) => `
    <div class="cv-item"><p class="cv-when">${esc(e.when[L] || '')}</p><div><h3>${esc(e.title[L])}</h3><p class="cv-org">${esc(e.org[L])}${e.note[L] ? ` · ${esc(e.note[L])}` : ''}</p></div></div>`).join('')}
  </section>
  <section><h2>${T.press}</h2><ul>${press.items.map((p) => `<li><strong>${esc(p.title[L])}</strong> · ${esc(p.kind[L])}, ${esc(p.date.slice(0, 7))}</li>`).join('')}</ul></section>
  <section><h2>${T.tools}</h2><dl class="cv-tools">${stack.groups.map((g) => `<div><dt>${esc(g.title[L])}</dt><dd>${g.items.map((it) => esc(L === 'en' ? stack.en_overrides[it] || it : it)).join(' · ')}</dd></div>`).join('')}</dl></section>
</main>
</body>
</html>
`;
}

const out = (rel, html) => {
  const f = join(ROOT, rel);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, html);
  console.log('✓', rel);
};
out('index.html', home('es'));
out('en/index.html', home('en'));
out('cv/index.html', cvPage('es'));
out('en/cv/index.html', cvPage('en'));
const [given, ...family] = profile.name.split(' ');
out('omar-quiles.vcf', ['BEGIN:VCARD', 'VERSION:3.0', `N:${family.join(' ')};${given};;;`, `FN:${profile.name}`,
  'TITLE:Research Scholar · IUTA (Universidad de Oviedo)', `EMAIL;TYPE=INTERNET:${profile.email}`, `URL:${SITE}/`,
  `X-SOCIALPROFILE;TYPE=linkedin:${profile.linkedin}`, 'ADR;TYPE=WORK:;;;Gijón;Asturias;;España', 'END:VCARD', ''].join('\r\n'));

const REV = new Date().toISOString().slice(0, 10);
const urls = ['/', '/en/', '/cv/', '/en/cv/'];
out('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${REV}</lastmod>
    <xhtml:link rel="alternate" hreflang="es" href="${SITE}${u.replace(/^\/en\//, '/')}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE}${u.startsWith('/en/') ? u : '/en' + u}"/>
  </url>`).join('\n')}
</urlset>
`);
