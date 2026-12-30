
import { THEMES, LIVE, SYSTEMS } from './content.js';
import { xylarblox, sober } from './frames.js';

const $ = (id) => document.getElementById(id);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const compact = matchMedia('(max-width: 980px)').matches || still || navigator.connection?.saveData;
document.documentElement.classList.toggle('compact', Boolean(compact));
/* ---------- Performance ---------- */

{
  const box = $('traces'), reads = box.querySelectorAll('[data-read]'), cursor = box.querySelector('.cursor');
  const rest = () => {
    box.classList.remove('on');
    [xylarblox, sober].forEach((f, i) => (reads[i].innerHTML = `Slowest frame <em>${Math.round(Math.max(...f))} ms</em>`));
  };
  rest();
  box.addEventListener('pointermove', (e) => {
    const r = box.getBoundingClientRect(), x = clamp((e.clientX - r.left) / r.width);
    box.classList.add('on');
    cursor.style.left = `${x * 100}%`;
    [xylarblox, sober].forEach((f, i) => (reads[i].innerHTML = `At ${(x * 8).toFixed(1)} s <em>${f[Math.round(x * (f.length - 1))].toFixed(1)} ms</em>`));
  });
  box.addEventListener('pointerleave', rest);
}
/* ---------- Privacy ---------- */

$('ledger').addEventListener('click', (e) => {
  const rule = e.target.closest('.rule');
  if (rule) rule.setAttribute('aria-checked', rule.getAttribute('aria-checked') !== 'true');
});

/* ---------- Install ---------- */

// Arrow keys for the two lists that behave as a single control
const arrows = (list, pick) => list.addEventListener('keydown', (e) => {
  const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
  if (!step) return;
  e.preventDefault();
  const items = [...list.children], next = (items.indexOf(document.activeElement) + step + items.length) % items.length;
  pick(next);
  items[next].focus({ preventScroll: true });
});

const chooseSystem = (n) => {
  const [, text, command, label, href] = SYSTEMS[n];
  [...$('systems').children].forEach((b, i) => { b.setAttribute('aria-selected', i === n); b.tabIndex = i === n ? 0 : -1; });
  $('panel').setAttribute('aria-labelledby', `sys-${n}`);
  $('panel-text').textContent = text;
  $('command').textContent = command;
  $('download').textContent = label;
  $('download').href = href;
  $('copy').textContent = 'Copy';
};
$('systems').addEventListener('click', (e) => { const i = [...$('systems').children].indexOf(e.target.closest('button')); if (i >= 0) chooseSystem(i); });
arrows($('systems'), chooseSystem);
chooseSystem(0);
$('copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText($('command').textContent);
    $('copy').textContent = 'Copied';
  } catch {
    getSelection().selectAllChildren($('command'));
    $('copy').textContent = 'Press Ctrl+C';
  }
  setTimeout(() => ($('copy').textContent = 'Copy'), 1800);
});

/* ---------- Themes ---------- */

let stage = null;
const ui = $('themes-ui');
let theme = 0;
const chooseTheme = (n) => {
  theme = n;
  const [id, , about] = THEMES[n];
  ui.dataset.theme = id;
  [...$('names').children].forEach((b, i) => { b.setAttribute('aria-checked', i === n); b.tabIndex = i === n ? 0 : -1; });
  $('about').textContent = about + (LIVE.has(id) ? ' It pauses while you play.' : '');
  const list = $('names'), b = list.children[n];
  if (list.scrollWidth > list.clientWidth) list.scrollTo({ left: b.offsetLeft - 20, behavior: still ? 'auto' : 'smooth' });
  stage?.setTheme(id === 'mono' ? 'monochrome' : id);
};
$('names').addEventListener('click', (e) => { const i = [...$('names').children].indexOf(e.target.closest('button')); if (i >= 0) chooseTheme(i); });
arrows($('names'), chooseTheme);
chooseTheme(0);

const page = (studio) => {
  ui.classList.toggle('studio-on', studio);
  $('tab-studio').setAttribute('aria-pressed', studio);
  $('tab-roblox').setAttribute('aria-pressed', !studio);
  $('app-name').textContent = studio ? 'XylarBlox Studio' : 'XylarBlox';
  $('app-state').textContent = studio ? 'Studio isn’t on this computer yet' : 'Roblox isn’t on this computer yet';
  $('app-action').textContent = studio ? 'Get Studio' : 'Get Roblox';
};
$('tab-studio').onclick = () => page(true);
$('tab-roblox').onclick = () => page(false);

/* ---------- Scroll and drawing ---------- */

const lenis = null;
document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href^="#"]');
  if (!link || !lenis) return;
  const to = document.querySelector(link.getAttribute('href'));
  if (!to) return;
  e.preventDefault();
  history.replaceState(null, '', link.getAttribute('href'));
  lenis.scrollTo(to, { duration: 1.6, onComplete: () => { to.tabIndex = -1; to.focus({ preventScroll: true }); } });
});

const bar = $('bar'), journey = $('journey'), hero = $('hero');
const word = document.querySelector('.stage .wordmark');
const studio = document.querySelector('.studio'), giant = studio.querySelector('.giant');
const footWord = document.querySelector('footer .wordmark span');
let lastY = 0;
const sections = [...document.querySelectorAll('[data-ink]:not(.bar)')];

function layout() {
  if (compact) return false;
  const vh = innerHeight, box = journey.getBoundingClientRect();
  const s = -box.top / vh;                                  // screens scrolled into the journey
  const total = box.height / vh - 1;
  const fly = clamp(s / (total * 0.68));
  if (stage) stage.progress = fly;

  const leave = clamp(fly / 0.24);
  hero.style.opacity = 1 - leave;
  hero.style.transform = still ? '' : `translateY(${-leave * 60}px)`;
  hero.style.visibility = leave >= 1 ? 'hidden' : '';
  const slide = still ? 0 : fly * fly * 190;
  word.style.transform = `translate3d(${-slide}vw,0,0)`;
  if (still || !stage) word.style.opacity = 1 - leave;

  const arrive = stage ? clamp((fly - 0.78) / 0.1) : clamp((fly - 0.4) / 0.2);
  ui.style.opacity = arrive;
  ui.style.visibility = arrive > 0 ? 'visible' : 'hidden';

  const under = sections.findLast((el) => el.getBoundingClientRect().top <= 40) ?? journey;
  bar.dataset.ink = under !== journey ? under.dataset.ink : (stage?.inside ?? fly > 0.5) && THEMES[theme][0] !== 'tahoe' ? 'light' : 'dark';

  // On the pinned stage the header floats. Below it, it hides on the way down and is solid on the way up.
  const y = scrollY, below = under !== journey;
  if (Math.abs(y - lastY) > 4 || !below) {
    bar.classList.toggle('away', below && y > lastY);
    lastY = y;
  }
  bar.style.background = below ? getComputedStyle(under).backgroundColor : '';

  if (!still) {
    const r = studio.getBoundingClientRect(), t = (r.top + r.height / 2 - vh / 2) / vh;
    if (Math.abs(t) < 1.5) {
      giant.style.setProperty('--shift', `${t * -70}px`);
      giant.style.setProperty('--roll', `${t * 16}deg`);
    }
    const f = footWord.parentElement.getBoundingClientRect();
    footWord.style.setProperty('--rise', `${clamp((f.bottom - vh) / f.height) * 60}%`);
  }
  return box.bottom > 0;
}

let last = 0, drawn = '', scheduled = false;
function schedule() {
  if (!scheduled && !document.hidden) { scheduled = true; requestAnimationFrame(frame); }
}
function frame(now) {
  scheduled = false;
  if (document.hidden) return;
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  lenis?.raf(now);
  const visible = layout();
  // With reduced motion, only redraw when something changed
  const key = `${stage?.progress}|${theme}|${innerWidth}x${innerHeight}`;
  if (stage && visible && (!still || key !== drawn)) {
    stage.render(dt);
    drawn = key;
  }
  if (stage && visible && !still) schedule();
}

async function start() {
  try {
    const { Stage } = await import('./stage.js');
    stage = new Stage($('canvas'), { still });
    chooseTheme(theme);
    addEventListener('resize', () => { stage.resize(); drawn = ''; });
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'touch') stage.aim.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
    }, { passive: true });
  } catch (error) {
    console.warn('3D view unavailable, showing the flat version.', error);
    stage = null;
    document.documentElement.classList.add('no-gl');
  }
}
addEventListener('scroll', schedule, { passive: true });
addEventListener('resize', schedule);
document.addEventListener('visibilitychange', schedule);
schedule();
if (!compact) start().then(schedule);
if (import.meta.env.DEV) window.__x = { get stage() { return stage; }, lenis };

const menu = document.getElementById('menu-toggle');
const navigation = document.getElementById('navigation');
function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
  navigation.classList.remove('open');
}
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('open', open);
});
navigation.addEventListener('click', (event) => {
  if (event.target.closest('a')) closeMenu();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menu.focus();
  }
});
