(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const { WORKS, UI, SHOWS, ABOUT, CONTACT, SIZES } = window;
const main = $('#main'), head = $('#top'), box = $('#box');
const bySlug = Object.fromEntries(WORKS.map(w => [w.slug, w]));
const top = WORKS.filter(w => !w.series);

/* links from the previous version of the site keep working */
const OLD = { projects: 'work', collabs: 'work', contacts: 'contact', 'series/cyprus_flora': 'cyprus-flora', 'project/mycy': 'my-cyprus-walk',
  'project/water': 'thin-layer', 'project/trace': 'trace-x-kolla', 'project/tri': 'trinitron-connect-ii', 'project/flora': 'anemone-coronaria',
  'project/flora_dianthus': 'dianthus-cyprius', 'project/flora_gladiolus': 'gladiolus-triphyllus', 'project/flora_delonix': 'delonix-regia', 'project/flora_tulip': 'tulipa-cypria' };

let lang = 'en';
try { lang = localStorage.getItem('lang') || ((navigator.language || '').startsWith('ru') ? 'ru' : 'en'); } catch (e) {}
const t = o => (o && typeof o === 'object' && 'en' in o) ? o[lang] : o;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const prose = s => t(s).trim().split(/\n\s*\n/).map(p => `<p>${esc(p)}</p>`).join('');
const ratio = n => (SIZES[n][0] / SIZES[n][1]).toFixed(4);
const img = (n, alt = '', eager) => `<img src="assets/img/${n}.webp" width="${SIZES[n][0]}" height="${SIZES[n][1]}" alt="${esc(alt)}"${eager ? '' : ' loading="lazy"'} decoding="async">`;
const link = l => `<a class="go" href="${l.href}" target="_blank" rel="noopener">${esc(t(l.label))}</a>`;
const small = () => innerWidth <= 760;

let shots = [];                       // pictures of the open page, for the lightbox
const shot = (n, alt) => { shots.push([n, alt]); return `<button type="button" data-shot="${shots.length - 1}">${img(n, alt)}</button>`; };

/* split a gallery into full-width rows without cropping anything */
function rows(names, alt, wide = 3.1, phone = 1.5, caps) {
  const goal = small() ? phone : wide, out = [];
  let cur = [], sum = 0;
  names.forEach((n, i) => {
    const r = +ratio(n);
    if (cur.length && Math.abs(sum + r - goal) > Math.abs(sum - goal)) { out.push([cur, sum]); cur = []; sum = 0; }
    cur.push(n); sum += r;
    if (i === names.length - 1) out.push([cur, sum]);
  });
  return `<div class="rows">${out.map(([c, s]) => `<div class="row">${c.map(n => `<div style="--r:${ratio(n)}">${shot(n, caps ? t(caps[names.indexOf(n)]) : alt)}${caps ? `<span class="tag">${esc(t(caps[names.indexOf(n)]))}</span>` : ''}</div>`).join('')}${goal < 9 && !small() && s < goal * .58 ? `<div class="rest" style="--r:${(goal - s).toFixed(3)}"></div>` : ''}</div>`).join('')}</div>`;
}

function home() {
  return `<section class="intro"><h1>${esc(t(UI.h1))}</h1><p>${esc(t(UI.intro))}</p></section>
  <section id="work" aria-label="${esc(t(UI.work))}">${top.map((w, i) => `
    <a class="work" href="#${w.slug}">
      <div class="row home">${w.row.map(n => `<div class="${ratio(n) > 1.3 ? 'wide' : ''}" style="--r:${ratio(n)}">${img(n, t(w.title), !i)}</div>`).join('')}</div>
      <div class="cap"><h2>${esc(t(w.title))}</h2><p>${esc(t(w.line))}</p><p class="where">${esc(w.year)}</p></div>
    </a>`).join('')}</section>
  <section class="list"><h2>${esc(t(UI.shows))}</h2><ul>${SHOWS.map(([y, where, what, slug, href]) =>
    `<li><span>${esc(t(y))}</span><span>${href ? `<a href="${href}" target="_blank" rel="noopener">${esc(t(where))}</a>` : esc(t(where))}</span><span>${slug ? `<a href="#${slug}">${esc(t(what))}</a>` : esc(t(what))}</span></li>`).join('')}</ul></section>`;
}

/* Kolla is a link wherever it appears as a collaborator or a venue */
const fact = (k, x) => ['collab', 'shown'].includes(k) ? esc(t(x)).replace(/Kolla( Market)?/, '<a href="https://www.instagram.com/kolla.cy/" target="_blank" rel="noopener">$&</a>') : esc(t(x));

function work(w) {
  const name = t(w.title), facts = Object.entries(UI.f).filter(([k]) => w[k]);
  const list = w.series ? bySlug[w.series].chapters.map(s => bySlug[s]) : top;
  const next = list[(list.indexOf(w) + 1) % list.length];
  let h = `<section class="title"><h1>${esc(name)}</h1>${w.series ? `<p><a href="#${w.series}">${esc(t(UI.series))}</a></p>` : ''}</section>`;
  if (w.lamps) h += `<div class="lead lamps">${img(w.lamps[0], name, 1)}${img(w.lamps[1], '', 1).replace('<img', '<img class="night"')}<button type="button" data-lamps aria-pressed="false">${esc(t(UI.lampsOn))}</button></div>`;
  else if (w.lead) h += rows(w.lead, name, w.leadGoal, 1.7);
  else if (w.vimeo) h += `<div class="video" style="aspect-ratio:${Math.max(1.6, ratio(w.cover))}"><button class="watch" type="button" data-vimeo="${w.vimeo}">${img(w.cover, name, 1)}<span>${esc(t(UI.play))}</span></button></div>`;
  else h += `<div class="lead">${img(w.cover, name, 1)}</div>`;
  h += `<section class="body"><dl class="facts">${facts.map(([k, l]) => `<div><dt>${esc(t(l))}</dt><dd>${Array.isArray(w[k]) && w[k].length > 1 ? `<ul>${w[k].map(x => `<li>${fact(k, x)}</li>`).join('')}</ul>` : fact(k, [].concat(w[k])[0])}</dd></div>`).join('')}</dl><div class="prose">${prose(w.text)}${w.link ? link(w.link) : ''}</div></section>`;
  if (w.chapters) h += `<section><h2 class="h2">${esc(t(UI.chapters))}</h2><div class="chapters">${w.chapters.map(s => bySlug[s]).map(c =>
    `<a href="#${c.slug}">${img(c.cover, t(c.title))}<h3>${esc(t(c.title))}</h3><p>${esc(t(c.place))}</p></a>`).join('')}</div></section>`;
  (w.sections || []).forEach(s => {
    h += `<section class="part split"><div><h2 class="h2">${esc(t(s.title))}</h2><div class="prose">${prose(s.text)}${s.link ? link(s.link) : ''}</div></div>${rows(s.imgs, t(s.title), 9, 1.1, s.caps)}</section>`;
  });
  if (w.video) {
    const [v, poster, beside] = w.video;
    h += `<section class="part"><div class="duo"><video controls playsinline preload="none" poster="assets/img/${poster}.webp" style="aspect-ratio:${ratio(poster)}"><source src="assets/video/${v}.mp4" type="video/mp4"></video><div>${shot(beside, name)}</div></div><div style="height:var(--gap)"></div>${rows(w.gallery.filter(n => n !== beside && n !== poster), name)}</section>`;
  } else if (w.gallery.length) h += `<section class="part">${rows(w.gallery, name)}</section>`;
  return h + `<a class="next" href="#${next.slug}"><span>${esc(t(UI.next))}</span><strong>${esc(t(next.title))}</strong></a>`;
}

const about = () => `<section class="about"><h1 hidden>${esc(t(UI.about))}</h1><div class="prose">${prose(ABOUT.text)}</div></section>
  <section class="people">${ABOUT.people.map(p => `<div><h2>${esc(t(p.name))}</h2><p class="role">${esc(t(p.role))}</p><p class="bio">${esc(t(p.text))}</p><a href="${p.href}" target="_blank" rel="noopener">${p.site}</a></div>`).join('')}</section>`;
const contact = () => `<section class="contact"><h1>${esc(t(CONTACT.lead))}</h1><p><a href="mailto:hello.frame.899@gmail.com">hello.frame.899@gmail.com</a></p><p>${esc(t(CONTACT.note))}</p></section>`;

let page = null;
function render(keep) {
  let id = decodeURIComponent(location.hash.slice(1));
  if (id === 'main') return;
  id = OLD[id] || id;
  const w = bySlug[id], name = w ? id : ['about', 'contact'].includes(id) ? id : 'home', y = scrollY;
  if (name !== page || keep) {
    page = name; shots = [];
    if (box.open) box.close();
    main.innerHTML = w ? work(w) : name === 'about' ? about() : name === 'contact' ? contact() : home();
  }
  document.documentElement.lang = lang;
  document.title = w ? `${t(w.title)}, frame.899` : name === 'home' ? 'frame.899, art collective in Cyprus' : `${t(UI[name])}, frame.899`;
  $$('[data-t]').forEach(e => { e.textContent = t(UI[e.dataset.t]); });
  $('[data-city]').textContent = lang === 'ru' ? 'Лимассол, Кипр' : 'Limassol, Cyprus';
  $$('nav a').forEach(a => { const k = a.hash.slice(1); (k === name || (k === 'work' && w)) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  [['.x', UI.close], ['.p', UI.prev], ['.n', UI.nextImg]].forEach(([s, l]) => $(s, box).setAttribute('aria-label', t(l)));
  if (keep) scrollTo(0, y);
  else if (id === 'work') $('#work').scrollIntoView();
  else { scrollTo(0, 0); if (document.activeElement !== document.body) main.focus({ preventScroll: true }); }
}

/* lightbox */
let at = 0;
function show(i) { at = (i + shots.length) % shots.length; $('.stage', box).innerHTML = img(shots[at][0], shots[at][1], 1); if (!box.open) box.showModal(); }
box.addEventListener('click', e => {
  if (e.target.closest('.p')) show(at - 1); else if (e.target.closest('.n')) show(at + 1); else if (!e.target.closest('img')) box.close();
});
box.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); });
let sx = null;
box.addEventListener('touchstart', e => { sx = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
box.addEventListener('touchend', e => { if (sx === null) return; const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 44) show(at + (d < 0 ? 1 : -1)); });

document.addEventListener('click', e => {
  const s = e.target.closest('[data-shot]'), l = e.target.closest('[data-lang]'), v = e.target.closest('[data-vimeo]'), n = e.target.closest('[data-lamps]');
  if (s) show(+s.dataset.shot);
  if (l) { lang = l.dataset.lang; try { localStorage.setItem('lang', lang); } catch (x) {} render(true); }
  if (v) v.outerHTML = `<iframe src="https://player.vimeo.com/video/${v.dataset.vimeo}?autoplay=1&title=0&byline=0&portrait=0" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen title="${esc(document.title)}"></iframe>`;
  if (n) { const on = n.parentNode.classList.toggle('on'); n.setAttribute('aria-pressed', on); n.textContent = t(on ? UI.lampsOff : UI.lampsOn); }
});

let last = 0, wasSmall = small();
addEventListener('scroll', () => { const y = scrollY; head.classList.toggle('over', y > 20); head.classList.toggle('away', y > last && y > 160); last = y; }, { passive: true });
addEventListener('resize', () => { if (small() !== wasSmall) { wasSmall = small(); render(true); } });
addEventListener('hashchange', () => render());
render();
})();
