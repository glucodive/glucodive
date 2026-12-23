/**
 * GLUCODIVE CORE ENGINE
 * Routing, state, backgrounds, shared UI.
 */

const Store = {
  KEY: 'glucodive.v1',
  cache: null,

  defaults() {
    return {
      habits: [],
      checks: {},          // { "habitId": ["2026-12-23", ...] }
      profile: null,       // { age, sex, height, weight, region, level, days, goal }
      nutrition: null,     // { ...profile, activity, objective }
      favorites: []
    };
  },

  load() {
    if (this.cache) return this.cache;
    try {
      const raw = localStorage.getItem(this.KEY);
      this.cache = raw ? { ...this.defaults(), ...JSON.parse(raw) } : this.defaults();
    } catch (e) {
      this.cache = this.defaults();
    }
    return this.cache;
  },

  save() {
    try { localStorage.setItem(this.KEY, JSON.stringify(this.cache)); } catch (e) {}
  },

  reset() {
    this.cache = this.defaults();
    this.save();
  }
};

const Util = {
  today() { return this.key(new Date()); },

  key(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  },

  monthKey(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; },

  daysInMonth(d) {
    return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  },

  uid() { return 'h' + Math.random().toString(36).slice(2, 9); },

  clamp(v, min, max) { return Math.min(max, Math.max(min, v)); },

  $(sel, ctx = document) { return ctx.querySelector(sel); },
  $$(sel, ctx = document) { return Array.from(ctx.querySelectorAll(sel)); },

  toast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(this._t);
    this._t = setTimeout(() => el.classList.remove('show'), 2200);
  },

  haptic() {
    if (navigator.vibrate) navigator.vibrate(8);
  }
};

/* ============ APP BOOT ============ */
const App = {
  currentRoute: 'home',

  init() {
    Store.load();
    this.bindNav();
    this.bindIntro();
    this.bindReveal();
    this.bindScroll();
    this.route();
    window.addEventListener('hashchange', () => this.route());
    this.updateStreakBadge();
    const yearEl = document.getElementById('footYear');
    if (yearEl) yearEl.textContent = '© ' + new Date().getFullYear() + ' Glucodive · Built for the disciplined.';
  },

  /* ---- INTRO ---- */
  bindIntro() {
    const intro = document.getElementById('intro');
    const bar = intro.querySelector('.intro-bar i');
    const btn = document.getElementById('enterBtn');
    if (!intro) return;

    setTimeout(() => { if (bar) bar.style.transform = 'scaleX(1)'; }, 100);
    setTimeout(() => intro.classList.add('ready'), 900);

    btn.addEventListener('click', () => {
      intro.classList.add('hide');
      document.body.classList.add('entered');
      this.setBackground('home', true);
      setTimeout(() => { intro.remove(); }, 900);
    });
    // auto-enter if previously visited this session
    if (sessionStorage.getItem('glucodive.entered')) {
      btn.click();
    }
  },

  /* ---- NAV ---- */
  bindNav() {
    const burger = document.getElementById('burger');
    const drawer = document.getElementById('drawer');
    if (burger) {
      burger.addEventListener('click', () => {
        const open = drawer.classList.toggle('open');
        burger.classList.toggle('open', open);
        document.body.style.overflow = open ? 'hidden' : '';
      });
    }
    document.querySelectorAll('[data-route]').forEach(a => {
      a.addEventListener('click', () => {
        if (drawer) drawer.classList.remove('open');
        if (burger) burger.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  },

  bindScroll() {
    const nav = document.getElementById('nav');
    window.addEventListener('scroll', () => {
      nav.classList.toggle('scrolled', window.scrollY > 40);
    }, { passive: true });
  },

  bindReveal() {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    this._io = io;
  },

  observeReveals(scope = document) {
    const els = Util.$$('.reveal:not(.visible)', scope);
    els.forEach((el, i) => {
      el.style.transitionDelay = (Math.min(i, 8) * 40) + 'ms';
      if (this._io) this._io.observe(el);
      else el.classList.add('visible');
    });
  },

  /* ---- ROUTING ---- */
  route() {
    const hash = location.hash.replace('#/', '').split('?')[0] || 'home';
    const valid = ['home', 'checklist', 'training', 'nutrition', 'mindset'];
    const route = valid.includes(hash) ? hash : 'home';
    this.currentRoute = route;

    document.querySelectorAll('.page').forEach(p => {
      p.classList.toggle('active', p.dataset.page === route);
    });
    document.querySelectorAll('.nav-links a, .drawer a').forEach(a => {
      a.classList.toggle('active', a.dataset.route === route);
    });

    this.setBackground(route);
    window.scrollTo({ top: 0, behavior: 'instant' });

    // Delegate to page initializers
    const PageHooks = window.PAGE_HOOKS || {};
    if (PageHooks[route]) PageHooks[route]();

    this.observeReveals(document.querySelector(`.page[data-page="${route}"]`) || document);
    this.updateStreakBadge();
    sessionStorage.setItem('glucodive.entered', '1');
  },

  /* ---- BACKGROUND ---- */
  setBackground(route, instant) {
    const bgImg = document.getElementById('bgImg');
    if (!bgImg) return;
    const map = {
      home: '3.webp',
      checklist: '1.webp',
      training: '2.webp',
      nutrition: '3.webp',
      mindset: '1.webp'
    };
    const file = map[route] || '1.webp';
    const url = `${file}`;
    if (bgImg.dataset.file === file) return;

    if (instant) {
      bgImg.style.opacity = '0';
      bgImg.style.backgroundImage = `url('${url}')`;
      bgImg.dataset.file = file;
      requestAnimationFrame(() => { bgImg.style.opacity = '1'; });
    } else {
      bgImg.style.opacity = '0.25';
      setTimeout(() => {
        bgImg.style.backgroundImage = `url('${url}')`;
        bgImg.dataset.file = file;
        bgImg.style.opacity = '1';
      }, 280);
    }
  },

  updateStreakBadge() {
    const st = Stats.streak();
    const n = document.getElementById('streakNum');
    if (n) n.textContent = st;
  }
};

/* ============ STATS ENGINE ============ */
const Stats = {
  habitCount() { return Store.load().habits.length; },

  checksOn(dateKey) {
    const s = Store.load();
    let n = 0;
    s.habits.forEach(h => {
      if ((s.checks[h.id] || []).includes(dateKey)) n++;
    });
    return n;
  },

  todayPercent() {
    const total = this.habitCount();
    if (!total) return 0;
    return Math.round((this.checksOn(Util.today()) / total) * 100);
  },

  monthlyCompletion() {
    const s = Store.load();
    const now = new Date();
    const days = Util.daysInMonth(now);
    const today = now.getDate();
    const total = s.habits.length * today;
    if (!total) return { pct: 0, checked: 0, total: 0 };

    let checked = 0;
    for (let d = 1; d <= today; d++) {
      const k = Util.key(new Date(now.getFullYear(), now.getMonth(), d));
      checked += this.checksOn(k);
    }
    return { pct: Math.round((checked / total) * 100), checked, total };
  },

  perHabitMonth() {
    const s = Store.load();
    const now = new Date();
    const today = now.getDate();
    return s.habits.map(h => {
      const list = s.checks[h.id] || [];
      const count = list.filter(d => {
        const [y, m] = d.split('-').map(Number);
        return y === now.getFullYear() && m === now.getMonth() + 1;
      }).length;
      return { habit: h, count, pct: Math.round((count / today) * 100) };
    });
  },

  streak() {
    const total = this.habitCount();
    if (!total) return 0;
    let streak = 0;
    const d = new Date();
    // Grace: if today has zero, start checking yesterday
    if (this.checksOn(Util.key(d)) === 0) d.setDate(d.getDate() - 1);
    while (true) {
      const k = Util.key(d);
      if (this.checksOn(k) > 0) {
        streak++;
        d.setDate(d.getDate() - 1);
      } else {
        break;
      }
      if (streak > 9999) break;
    }
    return streak;
  },

  bestStreak() {
    const s = Store.load();
    const all = new Set();
    s.habits.forEach(h => (s.checks[h.id] || []).forEach(d => all.add(d)));
    if (!all.size) return 0;
    const sorted = Array.from(all).sort();
    let best = 1, run = 1;
    for (let i = 1; i < sorted.length; i++) {
      const a = new Date(sorted[i - 1]);
      const b = new Date(sorted[i]);
      const diff = Math.round((b - a) / 86400000);
      if (diff === 1) { run++; best = Math.max(best, run); }
      else run = 1;
    }
    return best;
  },

  totalChecks() {
    const s = Store.load();
    return Object.values(s.checks).reduce((a, arr) => a + arr.length, 0);
  },

  xp() {
    return this.totalChecks() * 10;
  },

  rank() {
    const xp = this.xp();
    if (xp === 0) return 'Initiate';
    if (xp < 100) return 'Novice';
    if (xp < 300) return 'Apprentice';
    if (xp < 700) return 'Disciplined';
    if (xp < 1500) return 'Forged';
    if (xp < 3000) return 'Relentless';
    return 'Unbreakable';
  },

  last7Days() {
    const out = [];
    const names = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const k = Util.key(d);
      out.push({ key: k, pct: this.habitCount() ? Math.round((this.checksOn(k) / this.habitCount()) * 100) : 0, label: names[d.getDay()] });
    }
    return out;
  }
};

window.PAGE_HOOKS = window.PAGE_HOOKS || {};

document.addEventListener('DOMContentLoaded', () => App.init());
