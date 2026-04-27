/* ================================================
   Victor de León — OS Portfolio
   ================================================ */

const isMobile = () => window.innerWidth < 768;
const noMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── Window Manager ── */
const WM = {
  z: 100,
  open: new Set(),

  show(id) {
    const win = document.getElementById(`win-${id}`);
    if (!win) return;
    win.classList.add('open');
    win.classList.remove('minimized');
    this.focus(id);
    this.open.add(id);
    this.setDock(id, true);
    document.getElementById('desktop-hint')?.classList.add('hidden');
    if (id === 'terminal') { termInit(); setTimeout(() => document.getElementById('term-in')?.focus(), 120); }
    this.restorePosition(id, win);
  },

  savePosition(id, win) {
    if (isMobile()) return;
    sessionStorage.setItem(`win-pos-${id}`, JSON.stringify({
      left: win.style.left,
      top:  win.style.top,
    }));
  },

  restorePosition(id, win) {
    if (isMobile()) return;
    const saved = sessionStorage.getItem(`win-pos-${id}`);
    if (!saved) return;
    const { left, top } = JSON.parse(saved);
    if (left) win.style.left = left;
    if (top)  win.style.top  = top;
  },

  hide(id) {
    const win = document.getElementById(`win-${id}`);
    if (!win) return;
    win.classList.remove('open', 'minimized', 'focused');
    this.open.delete(id);
    this.setDock(id, false);
  },

  minimize(id) {
    const win = document.getElementById(`win-${id}`);
    if (!win) return;
    win.classList.remove('open', 'focused');
    win.classList.add('minimized');
  },

  fullscreen(id) {
    const win = document.getElementById(`win-${id}`);
    if (!win) return;
    if (win.dataset.fs === '1') {
      win.style.cssText = win.dataset.prev || '';
      delete win.dataset.fs;
    } else {
      win.dataset.prev = win.style.cssText;
      win.style.cssText = 'top:0!important;left:0!important;width:100%!important;height:100%!important;border-radius:0!important;z-index:' + (++this.z);
      win.dataset.fs = '1';
    }
  },

  focus(id) {
    document.querySelectorAll('.window').forEach(w => w.classList.remove('focused'));
    const win = document.getElementById(`win-${id}`);
    if (win) { win.style.zIndex = ++this.z; win.classList.add('focused'); }
    if (id === 'terminal') setTimeout(() => document.getElementById('term-in')?.focus(), 120);
  },

  setDock(id, active) {
    document.querySelector(`.dock-btn[data-win="${id}"]`)?.classList.toggle('active', active);
  },

  toggle(id) {
    const win = document.getElementById(`win-${id}`);
    if (!win) return;
    if (win.classList.contains('open')) this.focus(id);
    else this.show(id);
  },
};

/* ── Drag ── */
function enableDrag(win) {
  const chrome = win.querySelector('.window__chrome');
  if (!chrome) return;
  let active = false, ox = 0, oy = 0;

  chrome.addEventListener('mousedown', e => {
    if (e.target.classList.contains('dot') || isMobile()) return;
    active = true;
    const r = win.getBoundingClientRect();
    ox = e.clientX - r.left;
    oy = e.clientY - r.top;
    WM.focus(win.id.replace('win-', ''));
    e.preventDefault();
  });

  document.addEventListener('mousemove', e => {
    if (!active) return;
    const d = document.getElementById('desktop').getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - d.left - ox, d.width - win.offsetWidth));
    const y = Math.max(0, Math.min(e.clientY - d.top - oy, d.height - 38));
    win.style.left = x + 'px';
    win.style.top  = y + 'px';
  });

  document.addEventListener('mouseup', () => {
    if (active) WM.savePosition(win.id.replace('win-', ''), win);
    active = false;
  });
}

/* ── Position windows on load ── */
function positionWindows() {
  if (isMobile()) return;
  const d = document.getElementById('desktop');
  const dw = d.offsetWidth;
  const dh = d.offsetHeight;

  const positions = {
    about:    { x: Math.max(20, dw * 0.05),        y: 20 },
    projects: { x: Math.max(60, dw * 0.5 - 320),   y: 40 },
    contact:  { x: Math.max(40, dw * 0.5 - 200),   y: 60 },
    terminal: { x: Math.max(80, dw * 0.55),         y: 30 },
    cv:       { x: Math.max(100, dw * 0.65),        y: 50 },
  };

  Object.entries(positions).forEach(([id, pos]) => {
    const win = document.getElementById(`win-${id}`);
    if (!win) return;
    const ww = win.offsetWidth || parseInt(win.style.width) || 500;
    const wh = win.offsetHeight || parseInt(win.style.height) || 400;
    win.style.left = Math.min(pos.x, dw - ww - 20) + 'px';
    win.style.top  = Math.min(pos.y, dh - wh - 20) + 'px';
  });
}

/* ── Clock ── */
function clock() {
  const el = document.getElementById('clock');
  if (!el) return;
  const n = new Date();
  const days   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const h = String(n.getHours()).padStart(2,'0');
  const m = String(n.getMinutes()).padStart(2,'0');
  el.textContent = `${days[n.getDay()]} ${months[n.getMonth()]} ${n.getDate()}  ${h}:${m}`;
}

/* ── Terminal ── */
let termBooted = false;

function termInit() {
  if (termBooted) return;
  termBooted = true;

  const out    = document.getElementById('term-out');
  const input  = document.getElementById('term-in');
  const cursor = document.getElementById('term-cur');
  if (!out || !input) return;

  const hist = [];
  let hi = -1;
  const timers = [];

  const CMDS = {
    help: () => [
      { t:'default', s:'' },
      { t:'accent',  s:'  commands' },
      { t:'default', s:'' },
      { t:'default', s:'  whoami          about me' },
      { t:'default', s:'  ls projects/    list projects' },
      { t:'default', s:'  contact         contact info' },
      { t:'default', s:'  neofetch        system info' },
      { t:'default', s:'  open <url>      open a URL' },
      { t:'default', s:'  clear           clear screen' },
      { t:'default', s:'' },
      { t:'dim',     s:'  ↑↓ history   tab autocomplete' },
      { t:'default', s:'' },
    ],
    whoami: () => [
      { t:'default', s:'' },
      { t:'accent',  s:'  victor josé de león garrido' },
      { t:'mid',     s:'  full-stack developer · guatemala, GT' },
      { t:'default', s:'' },
      { t:'default', s:'  3+ years building full-stack web applications.' },
      { t:'default', s:'  clean code, real architecture, products that work.' },
      { t:'default', s:'' },
      { t:'dim',     s:'  python · fastapi · react · next.js · typescript' },
      { t:'default', s:'' },
    ],
    neofetch: () => [
      { t:'default', s:'' },
      { t:'accent',  s:'       ██████╗ ███████╗██╗   ██╗' },
      { t:'accent',  s:'       ██╔══██╗██╔════╝██║   ██║' },
      { t:'accent',  s:'       ██║  ██║█████╗  ██║   ██║' },
      { t:'accent',  s:'       ██║  ██║██╔══╝  ╚██╗ ██╔╝' },
      { t:'accent',  s:'       ██████╔╝███████╗ ╚████╔╝ ' },
      { t:'accent',  s:'       ╚═════╝ ╚══════╝  ╚═══╝  ' },
      { t:'default', s:'' },
      { t:'default', s:'  OS        VictorOS 2.0' },
      { t:'default', s:'  shell     victor-shell v2026' },
      { t:'default', s:'  stack     python · fastapi · react · next.js' },
      { t:'success', s:'  status    ● available for freelance' },
      { t:'default', s:'  coffee    always' },
      { t:'default', s:'' },
    ],
    contact: () => [
      { t:'default', s:'' },
      { t:'accent',  s:'  ── contact ─────────────────────────' },
      { t:'default', s:'' },
      { t:'success', s:'  ● available for freelance' },
      { t:'default', s:'' },
      { t:'default', s:'  email     deleonvictorjose06@gmail.com' },
      { t:'default', s:'  linkedin  linkedin.com/in/victordeleon16' },
      { t:'default', s:'  github    github.com/Victordeleon11' },
      { t:'default', s:'  location  Guatemala City, GT' },
      { t:'default', s:'' },
    ],
    ls: (args) => {
      const a = (args[0] || '').replace(/\/$/, '').toLowerCase();
      if (!a || a === '~') return [
        { t:'default', s:'' },
        { t:'accent',  s:'  about.md   projects/   contact.md   cv.html' },
        { t:'default', s:'' },
      ];
      if (a === 'projects' || a === '~/projects') return [
        { t:'default', s:'' },
        { t:'mid',     s:'  projects/ — 5 entries' },
        { t:'default', s:'' },
        { t:'success', s:'  dislogos-web       [live]  → dislogosgt.com' },
        { t:'success', s:'  imprenta-network   [live]  → private repo' },
        { t:'success', s:'  victorweb          [live]  → github.com/Victordeleon11/VictorWeb' },
        { t:'dim',     s:'  hustlelook         [soon]' },
        { t:'dim',     s:'  proball            [——]' },
        { t:'default', s:'' },
      ];
      return [{ t:'error', s:`  ls: ${args[0]}: no such directory` }];
    },
    open: (args) => {
      if (!args[0]) return [{ t:'error', s:'  usage: open <url>' }];
      const url = args[0].startsWith('http') ? args[0] : 'https://' + args[0];
      window.open(url, '_blank', 'noopener');
      return [{ t:'dim', s:`  opening ${url}...` }];
    },
    clear: () => {
      timers.forEach(clearTimeout);
      timers.length = 0;
      out.innerHTML = '';
      return null;
    },
  };

  CMDS.about = CMDS.whoami;

  function line(text, type = 'default') {
    const d = document.createElement('div');
    d.className = `term-line term-line--${type}`;
    d.textContent = text;
    out.appendChild(d);
    out.scrollTop = out.scrollHeight;
  }

  function print(lines) {
    if (!lines) return;
    const delay = noMotion ? 0 : 16;
    let t = 0;
    lines.forEach((l, i) => {
      const id = setTimeout(() => {
        line(l.s, l.t);
        if (i === lines.length - 1) out.scrollTop = out.scrollHeight;
      }, t);
      timers.push(id);
      t += delay;
    });
  }

  function run(raw) {
    const cmd = raw.trim();
    if (!cmd) return;
    line(`victor@dev:~$ ${cmd}`, 'prompt');
    hist.unshift(cmd);
    hi = -1;
    const parts = cmd.toLowerCase().split(/\s+/);
    const fn = CMDS[parts[0]];
    if (parts[0] === 'clear') { CMDS.clear(); return; }
    print(fn ? fn(parts.slice(1)) : [
      { t:'error', s:`  command not found: ${parts[0]}` },
      { t:'dim',   s:"  type 'help' for available commands." },
    ]);
  }

  function moveCursor(val) {
    const g = document.createElement('span');
    g.style.cssText = 'position:fixed;visibility:hidden;white-space:pre;font:13px "JetBrains Mono",monospace;';
    g.textContent = val;
    document.body.appendChild(g);
    cursor.style.transform = `translateX(${g.offsetWidth}px)`;
    document.body.removeChild(g);
  }

  print([
    { t:'default', s:'' },
    { t:'accent',  s:'  victor@dev — v2.0' },
    { t:'dim',     s:"  type 'help' to see commands." },
    { t:'default', s:'' },
  ]);

  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const v = input.value.trim();
      input.value = '';
      moveCursor('');
      if (v) run(v);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (hi < hist.length - 1) { hi++; input.value = hist[hi] || ''; moveCursor(input.value); }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (hi > 0) { hi--; input.value = hist[hi] || ''; }
      else { hi = -1; input.value = ''; }
      moveCursor(input.value);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const v = input.value;
      const opts = [...Object.keys(CMDS), 'ls projects/', 'ls ~', 'open dislogosgt.com', 'open github.com/Victordeleon11'];
      const match = opts.find(o => o !== v && o.startsWith(v));
      if (match) { input.value = match; moveCursor(match); }
    }
  });

  input.addEventListener('input', () => moveCursor(input.value));
  document.getElementById('term-body')?.addEventListener('click', () => input.focus());
}

/* ── Boot screen ── */
function runBoot(onDone) {
  const boot     = document.getElementById('boot');
  const lines    = document.getElementById('boot-lines');
  const barWrap  = document.getElementById('boot-bar-wrap') || boot.querySelector('.boot__bar-wrap');
  const bar      = document.getElementById('boot-bar');

  if (!boot || noMotion) { boot?.classList.add('hidden'); onDone(); return; }

  const LINES = [
    { text: 'VictorOS 2.0 — booting...', cls: '' },
    { text: '► loading kernel modules       [ok]', cls: 'ok' },
    { text: '► mounting filesystem          [ok]', cls: 'ok' },
    { text: '► initializing window manager  [ok]', cls: 'ok' },
    { text: '► connecting to the internet   [ok]', cls: 'ok' },
    { text: '► loading portfolio assets     [ok]', cls: 'ok' },
    { text: '', cls: 'dim' },
    { text: 'welcome, victor@dev', cls: '' },
  ];

  let i = 0;
  let charDelay = 18;

  function addLine() {
    if (i >= LINES.length) {
      barWrap.classList.add('visible');
      animateBar();
      return;
    }
    const l = LINES[i++];
    const span = document.createElement('span');
    span.className = `boot__line${l.cls ? ' boot__line--' + l.cls : ''}`;
    span.textContent = l.text;
    const delay = l.text.length * charDelay;
    span.style.animationDuration = `${delay}ms`;
    lines.appendChild(span);
    setTimeout(addLine, delay + 80);
  }

  function animateBar() {
    let pct = 0;
    const iv = setInterval(() => {
      pct += 2;
      bar.style.width = pct + '%';
      if (pct >= 100) {
        clearInterval(iv);
        setTimeout(() => {
          boot.classList.add('fade-out');
          setTimeout(() => { boot.classList.add('hidden'); onDone(); }, 650);
        }, 300);
      }
    }, 18);
  }

  addLine();
}

/* ── Init ── */
document.addEventListener('DOMContentLoaded', () => {
  // enable drag on all windows
  document.querySelectorAll('.window').forEach(enableDrag);

  // position windows
  positionWindows();

  // dot controls
  document.querySelectorAll('.dot').forEach(dot => {
    dot.addEventListener('click', e => {
      e.stopPropagation();
      const { action, win } = dot.dataset;
      if (action === 'close')      WM.hide(win);
      if (action === 'minimize')   WM.minimize(win);
      if (action === 'fullscreen') WM.fullscreen(win);
    });
  });

  // dock — click to open/focus
  document.querySelectorAll('.dock-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      WM.toggle(btn.dataset.win);
      btn.blur();
    });
  });

  // clicking window brings it to front
  document.querySelectorAll('.window').forEach(win => {
    win.addEventListener('mousedown', () => WM.focus(win.id.replace('win-', '')));
  });

  // clock
  clock();
  setInterval(clock, 15000);

  // run boot → then open windows
  runBoot(() => {
    setTimeout(() => {
      WM.show('about');
      setTimeout(() => WM.show('projects'), 180);
    }, 200);
  });
});
