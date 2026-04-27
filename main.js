/* ============================================================
   Victor de León — Terminal Portfolio
   ============================================================ */

const noMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── DOM ── */
let output, inputEl, promptEl, cursorEl, titleEl;

/* ── State ── */
const state = {
  cwd: '~',
  activeTab: 'home',
  history: [],
  historyIndex: -1,
  timers: [],
};

/* ── Tabs → commands ── */
const TAB_CMD = {
  home:     'home',
  about:    'whoami',
  projects: 'ls projects/',
  contact:  'contact',
};

/* ── Content ── */

function getHome() {
  return [
    { type: 'ascii', text: ' ██╗   ██╗██╗ ██████╗████████╗ ██████╗ ██████╗ ' },
    { type: 'ascii', text: ' ██║   ██║██║██╔════╝╚══██╔══╝██╔═══██╗██╔══██╗' },
    { type: 'ascii', text: ' ██║   ██║██║██║        ██║   ██║   ██║██████╔╝ ' },
    { type: 'ascii', text: ' ╚██╗ ██╔╝██║██║        ██║   ██║   ██║██╔══██╗ ' },
    { type: 'ascii', text: '  ╚████╔╝ ██║╚██████╗   ██║   ╚██████╔╝██║  ██║ ' },
    { type: 'ascii', text: '   ╚═══╝  ╚═╝ ╚═════╝   ╚═╝    ╚═════╝ ╚═╝  ╚═╝ ' },
    { type: 'default', text: '' },
    { type: 'mid',  text: '  full-stack developer  ·  guatemala  ·  available' },
    { type: 'default', text: '' },
    { type: 'stats', stats: [
      { num: '3+',         label: 'years exp.' },
      { num: '5',          label: 'projects shipped' },
      { num: 'available',  label: 'for freelance' },
    ]},
    { type: 'default', text: '' },
    { type: 'dim',  text: '  python  ·  fastapi  ·  react  ·  next.js  ·  typescript  ·  tailwind' },
    { type: 'default', text: '' },
    { type: 'separator', text: '  ─────────────────────────────────────────────────────' },
    { type: 'default', text: '' },
    { type: 'links', text: '  navigate →  ', links: [
      { label: '[about]',    tab: 'about',    cmd: 'whoami' },
      { label: '[projects]', tab: 'projects', cmd: 'ls projects/' },
      { label: '[contact]',  tab: 'contact',  cmd: 'contact' },
    ]},
    { type: 'default', text: '' },
    { type: 'dim', text: '  click a tab above  ·  or type a command  ·  try "help"' },
    { type: 'default', text: '' },
  ];
}

function getAbout() {
  return [
    { type: 'default', text: '' },
    { type: 'accent', text: '  victor josé de león garrido' },
    { type: 'mid',    text: '  full-stack developer  ·  guatemala, GT' },
    { type: 'default', text: '' },
    { type: 'separator', text: '  ───────────────────────────────────────────────────' },
    { type: 'default', text: '' },
    { type: 'default', text: '  3+ years building full-stack web applications.' },
    { type: 'default', text: '  i care about clean code, real architecture,' },
    { type: 'default', text: '  and products that actually work in production.' },
    { type: 'default', text: '' },
    { type: 'separator', text: '  ── experience ──────────────────────────────────────' },
    { type: 'default', text: '' },
    { type: 'accent',  text: '  BSCI · Proyecto Draco                  Jan 2025 – now' },
    { type: 'default', text: '  Banco G&T Continental · internal reporting and systems' },
    { type: 'default', text: '' },
    { type: 'accent',  text: '  Dislogos — Dev + Support               Dec 2022 – Jun 2024' },
    { type: 'default', text: '  full-stack platform: FastAPI, JWT, PDF generation, emails' },
    { type: 'default', text: '' },
    { type: 'accent',  text: '  Just Marketing — Dev + Community Mgr   Jan 2022 – Nov 2022' },
    { type: 'default', text: '  client websites, inbound marketing strategy' },
    { type: 'default', text: '' },
    { type: 'separator', text: '  ── stack ───────────────────────────────────────────' },
    { type: 'default', text: '' },
    { type: 'default', text: '  languages   python  javascript  typescript  html  css' },
    { type: 'default', text: '  frontend    react  next.js  tailwind  shadcn/ui' },
    { type: 'default', text: '  backend     fastapi  sqlalchemy  jwt  rest apis' },
    { type: 'default', text: '  databases   sqlite  supabase (postgresql)' },
    { type: 'default', text: '  tools       git  railway  n8n  lazyvim' },
    { type: 'default', text: '' },
    { type: 'separator', text: '  ── education ────────────────────────────────────────' },
    { type: 'default', text: '' },
    { type: 'default', text: '  Universidad Mariano Gálvez — Systems Engineering  2021–now' },
    { type: 'default', text: '  7th semester in progress.' },
    { type: 'default', text: '' },
  ];
}

function getProjects() {
  return [
    { type: 'default', text: '' },
    { type: 'mid',  text: '  projects/  — 5 entries' },
    { type: 'default', text: '' },

    { type: 'project-start', text: '  dislogos-web', badge: 'live' },
    { type: 'project-body',  text: '  full-stack platform for a lithographic printing company.' },
    { type: 'project-dim',   text: '  python · fastapi · sqlalchemy · sqlite · jwt · vanilla js' },
    { type: 'project-body',  text: '  rest api · dual auth · dynamic pricing · pdf quotes · emails' },
    { type: 'project-link',  text: '  → ', href: 'https://dislogosgt.com', label: 'dislogosgt.com' },
    { type: 'project-end',   text: '' },

    { type: 'project-start', text: '  imprenta-network', badge: 'live' },
    { type: 'project-body',  text: '  modern web app for a printing network platform.' },
    { type: 'project-dim',   text: '  next.js 16 · react 19 · typescript · supabase · tailwind v4' },
    { type: 'project-body',  text: '  ssr · supabase auth · dark mode · shadcn/ui components' },
    { type: 'project-dim',   text: '  → [private repo]' },
    { type: 'project-end',   text: '' },

    { type: 'project-start', text: '  hustlelook', badge: 'soon' },
    { type: 'project-body',  text: '  brutalist streetwear brand landing page.' },
    { type: 'project-dim',   text: '  html · css · vanilla js — zero dependencies' },
    { type: 'project-body',  text: '  custom cursor · entrance animations · parallax · brutalist typo' },
    { type: 'project-dim',   text: '  → [coming soon]' },
    { type: 'project-end',   text: '' },

    { type: 'project-start', text: '  victorweb', badge: 'live' },
    { type: 'project-body',  text: '  this portfolio — terminal-style personal site.' },
    { type: 'project-dim',   text: '  html · css · vanilla js — zero dependencies' },
    { type: 'project-body',  text: '  tab navigation · ascii art · grain effect · zero deps' },
    { type: 'project-link',  text: '  → ', href: 'https://github.com/Victordeleon11/VictorWeb', label: 'github.com/Victordeleon11/VictorWeb' },
    { type: 'project-end',   text: '' },

    { type: 'project-start', text: '  proball', badge: 'dim' },
    { type: 'project-body',  text: '  visual proposal for a sports brand landing page.' },
    { type: 'project-dim',   text: '  html · css — two palette variants for client presentation' },
    { type: 'project-dim',   text: '  → [concept only]' },
    { type: 'project-end',   text: '' },
  ];
}

function getContact() {
  return [
    { type: 'default', text: '' },
    { type: 'accent', text: '  ── contact ──────────────────────────────────────────' },
    { type: 'default', text: '' },
    { type: 'success', text: '  ● available for freelance projects' },
    { type: 'default', text: '' },
    { type: 'default', text: '  email       deleonvictorjose06@gmail.com' },
    { type: 'default', text: '  phone       +502 4635-3800' },
    { type: 'default', text: '  location    Guatemala, GT' },
    { type: 'default', text: '' },
    { type: 'link', text: '  portfolio → ', href: 'https://victordeleon11.github.io/VictorWeb/', label: 'victordeleon11.github.io/VictorWeb' },
    { type: 'link', text: '  github    → ', href: 'https://github.com/Victordeleon11',           label: 'github.com/Victordeleon11' },
    { type: 'link', text: '  linkedin  → ', href: 'https://www.linkedin.com/in/victordeleon16/', label: 'linkedin.com/in/victordeleon16' },
    { type: 'default', text: '' },
    { type: 'dim',  text: '  reply within 24h.' },
    { type: 'default', text: '' },
  ];
}

function getHelp() {
  return [
    { type: 'default', text: '' },
    { type: 'accent',  text: '  commands' },
    { type: 'default', text: '' },
    { type: 'default', text: '  home              landing page' },
    { type: 'default', text: '  whoami            about me' },
    { type: 'default', text: '  ls projects/      list projects' },
    { type: 'default', text: '  contact           contact info' },
    { type: 'default', text: '  cv                open curriculum vitae' },
    { type: 'default', text: '  open <url>        open a URL' },
    { type: 'default', text: '  clear             clear screen' },
    { type: 'default', text: '  neofetch          system info' },
    { type: 'default', text: '' },
    { type: 'dim',     text: '  ↑↓  command history   tab  autocomplete' },
    { type: 'default', text: '' },
  ];
}

function getNeofetch() {
  return [
    { type: 'default', text: '' },
    { type: 'ascii', text: '       ██████╗ ███████╗██╗   ██╗' },
    { type: 'ascii', text: '       ██╔══██╗██╔════╝██║   ██║' },
    { type: 'ascii', text: '       ██║  ██║█████╗  ██║   ██║' },
    { type: 'ascii', text: '       ██║  ██║██╔══╝  ╚██╗ ██╔╝' },
    { type: 'ascii', text: '       ██████╔╝███████╗ ╚████╔╝ ' },
    { type: 'ascii', text: '       ╚═════╝ ╚══════╝  ╚═══╝  ' },
    { type: 'default', text: '' },
    { type: 'default', text: '  OS         VictorOS 1.0 (Guatemala Linux)' },
    { type: 'default', text: '  shell      victor-shell v2026' },
    { type: 'default', text: '  stack      python · fastapi · react · next.js' },
    { type: 'success', text: '  status     ● available for freelance' },
    { type: 'default', text: '  coffee     always' },
    { type: 'default', text: '' },
  ];
}

/* ── Command registry ── */
const COMMANDS = {
  home()      { return getHome(); },
  whoami()    { return getAbout(); },
  about()     { return getAbout(); },
  contact()   { return getContact(); },
  help()      { return getHelp(); },
  neofetch()  { return getNeofetch(); },
  cv() {
    window.open('./cv.html', '_blank', 'noopener');
    return [{ type: 'dim', text: '  opening cv...' }];
  },

  ls(args) {
    const arg = (args[0] || '').replace(/\/$/, '').toLowerCase();
    if (!arg || arg === '~') {
      return [
        { type: 'default', text: '' },
        { type: 'accent',  text: '  about.md    contact.md    projects/' },
        { type: 'default', text: '' },
      ];
    }
    if (arg === 'projects' || arg === '~/projects') {
      return getProjects();
    }
    return [{ type: 'error', text: `  ls: ${args[0]}: no such directory` }];
  },

  open(args) {
    if (!args[0]) return [{ type: 'error', text: '  usage: open <url>' }];
    const url = args[0].startsWith('http') ? args[0] : 'https://' + args[0];
    window.open(url, '_blank', 'noopener');
    return [{ type: 'dim', text: `  opening ${url}...` }];
  },

  clear() {
    cancelTimers();
    output.innerHTML = '';
    return null;
  },
};

/* ── Execute ── */
function execute(raw, echo = true) {
  const trimmed = raw.trim();
  if (!trimmed) return;

  if (echo) {
    const label = 'victor@dev:~$';
    appendLine(`${label} ${trimmed}`, 'prompt');
    state.history.unshift(trimmed);
    state.historyIndex = -1;
  }

  cancelTimers();

  const parts   = trimmed.toLowerCase().split(/\s+/);
  const cmd     = parts[0];
  const args    = parts.slice(1);

  if (cmd === 'clear') { COMMANDS.clear(); return; }

  const handler = COMMANDS[cmd];
  const lines   = handler
    ? handler(args)
    : [
        { type: 'error', text: `  command not found: ${cmd}` },
        { type: 'dim',   text: "  type 'help' for available commands." },
      ];

  if (!lines || !lines.length) { scrollBottom(); return; }

  printLines(lines);
}

/* ── Render ── */
function printLines(lines) {
  const delay = noMotion ? 0 : 20;

  if (!delay) {
    lines.forEach(renderLine);
    scrollBottom();
    return;
  }

  let t = 0;
  lines.forEach((line, i) => {
    const id = setTimeout(() => {
      renderLine(line);
      if (i === lines.length - 1) scrollBottom();
      else if (i % 3 === 2) scrollBottom();
    }, t);
    state.timers.push(id);
    t += delay;
  });
}

function renderLine(line) {
  const div = document.createElement('div');
  div.className = `line line--${line.type || 'default'}`;

  if (line.type === 'stats' && line.stats) {
    const row = document.createElement('div');
    row.className = 'stats-row';
    line.stats.forEach(s => {
      const box = document.createElement('div');
      box.className = 'stat-box';
      box.innerHTML = `<span class="stat-num">${s.num}</span><span class="stat-label">${s.label}</span>`;
      row.appendChild(box);
    });
    div.appendChild(row);
    output.appendChild(div);
    return;
  }

  if (line.type === 'links' && line.links) {
    div.className = 'line line--default';
    if (line.text) div.appendChild(document.createTextNode(line.text));
    line.links.forEach((lk, i) => {
      if (i > 0) div.appendChild(document.createTextNode('  '));
      const span = makeTabLink(lk.label, lk.tab, lk.cmd);
      div.appendChild(span);
    });
    output.appendChild(div);
    return;
  }

  if (line.type === 'link' && line.href) {
    div.className = 'line line--default';
    if (line.text) div.appendChild(document.createTextNode(line.text));
    const a = document.createElement('a');
    a.className = 'ext-link';
    a.href = line.href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = line.label || line.href;
    div.appendChild(a);
    output.appendChild(div);
    return;
  }

  if (line.type === 'project-start') {
    div.className = 'line project-card project-card--start';
    div.appendChild(document.createTextNode(line.text || ''));
    if (line.badge) {
      const b  = document.createElement('span');
      const cl = line.badge === 'live' ? 'badge-live' : line.badge === 'wip' ? 'badge-wip' : line.badge === 'soon' ? 'badge-wip' : 'badge-dim';
      b.className = cl;
      const labels = { live: '[live]', wip: '[wip]', soon: '[coming soon]', dim: '[——]' };
      b.textContent = labels[line.badge] || line.badge;
      div.appendChild(b);
    }
    output.appendChild(div);
    return;
  }

  if (line.type === 'project-end') {
    div.className = 'line project-card project-card--end';
    output.appendChild(div);
    return;
  }

  if (line.type === 'project-body' || line.type === 'project-dim') {
    div.className = `line project-card ${line.type === 'project-dim' ? 'line--dim' : 'line--default'}`;
    div.textContent = line.text || '';
    output.appendChild(div);
    return;
  }

  if (line.type === 'project-link') {
    div.className = 'line project-card line--default';
    if (line.text) div.appendChild(document.createTextNode(line.text));
    const a = document.createElement('a');
    a.className = 'ext-link';
    a.href = line.href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = line.label || line.href;
    div.appendChild(a);
    output.appendChild(div);
    return;
  }

  if (line.badge) {
    div.appendChild(document.createTextNode(line.text || ''));
    const b  = document.createElement('span');
    const cl = line.badge === 'live' ? 'badge-live' : line.badge === 'wip' ? 'badge-wip' : 'badge-dim';
    b.className = cl;
    const labels = { live: '[live]', wip: '[wip]', soon: '[coming soon]', dim: '[——]' };
    b.textContent = labels[line.badge] || line.badge;
    div.appendChild(b);
    output.appendChild(div);
    return;
  }

  div.textContent = line.text || '';
  output.appendChild(div);
}

function makeTabLink(label, tab, cmd) {
  const span = document.createElement('span');
  span.className = 'cmd-link';
  span.textContent = label;
  span.tabIndex = 0;
  span.setAttribute('role', 'button');
  span.addEventListener('click', () => { activateTab(tab); runSilent(cmd); focusInput(); });
  span.addEventListener('keydown', e => { if (e.key === 'Enter') { activateTab(tab); runSilent(cmd); focusInput(); } });
  return span;
}

function appendLine(text, type = 'default') {
  renderLine({ type, text });
}

function scrollBottom() {
  output.scrollTop = output.scrollHeight;
}

function cancelTimers() {
  state.timers.forEach(clearTimeout);
  state.timers = [];
}

function focusInput() {
  inputEl.focus();
}

/* run a command without echoing it (for tab clicks / auto-load) */
function runSilent(cmd) {
  cancelTimers();
  output.innerHTML = '';
  execute(cmd, false);
}

/* ── Tabs ── */
function activateTab(tabName) {
  state.activeTab = tabName;
  document.querySelectorAll('.tab').forEach(t => {
    t.classList.toggle('tab--active', t.dataset.tab === tabName);
  });
}

function setupTabs() {
  document.querySelectorAll('.tab').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      activateTab(tab);
      runSilent(TAB_CMD[tab]);
      focusInput();
    });
  });
}

/* ── Input ── */
function setupInput() {
  inputEl.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const val = inputEl.value.trim();
      inputEl.value = '';
      moveCursor('');
      if (val) {
        // detect which tab the command maps to
        const mapped = Object.entries(TAB_CMD).find(([, cmd]) => cmd === val || val === cmd.split(' ')[0]);
        if (mapped) activateTab(mapped[0]);
        execute(val, true);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (state.historyIndex < state.history.length - 1) {
        state.historyIndex++;
        inputEl.value = state.history[state.historyIndex] || '';
        moveCursor(inputEl.value);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (state.historyIndex > 0) {
        state.historyIndex--;
        inputEl.value = state.history[state.historyIndex] || '';
      } else {
        state.historyIndex = -1;
        inputEl.value = '';
      }
      moveCursor(inputEl.value);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      tabComplete();
    }
  });

  inputEl.addEventListener('input', () => moveCursor(inputEl.value));
}

function moveCursor(val) {
  const ghost = document.createElement('span');
  ghost.style.cssText = 'position:fixed;visibility:hidden;white-space:pre;font:14px "JetBrains Mono",monospace;';
  ghost.textContent = val;
  document.body.appendChild(ghost);
  cursorEl.style.transform = `translateX(${ghost.offsetWidth}px)`;
  document.body.removeChild(ghost);
}

function tabComplete() {
  const val = inputEl.value;
  if (!val) return;
  const candidates = [
    ...Object.keys(COMMANDS),
    'ls projects/', 'cat about.md', 'cat contact.md', 'cv',
  ];
  const last  = val.split(' ').pop();
  const match = candidates.find(c => c !== val && c.startsWith(last));
  if (match) {
    const parts = val.split(' ');
    parts[parts.length - 1] = match;
    inputEl.value = parts.join(' ');
    moveCursor(inputEl.value);
  }
}

/* click anywhere → focus input */
function setupClickFocus() {
  document.getElementById('terminal').addEventListener('click', e => {
    if (!e.target.closest('a') && !e.target.closest('.cmd-link') && !e.target.closest('.tab')) {
      focusInput();
    }
  });
}

/* ── Init ── */
document.addEventListener('DOMContentLoaded', () => {
  output   = document.getElementById('output');
  inputEl  = document.getElementById('cmd-input');
  promptEl = document.getElementById('prompt');
  cursorEl = document.getElementById('cursor');
  titleEl  = document.getElementById('title');

  setupTabs();
  setupInput();
  setupClickFocus();

  // show home immediately on load
  runSilent('home');
  focusInput();
});
