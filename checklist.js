/**
 * CHECKLIST PAGE — habit creation, daily ticking, month matrix
 */

(function () {
  let activeCat = 'Body';

  const Check = {
    init() {
      const s = Store.load();
      const now = new Date();
      document.getElementById('todayDate').textContent = now.toLocaleString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
      document.getElementById('matrixTitle').textContent = now.toLocaleString('en-US', { month: 'long', year: 'numeric' });

      this.renderList();
      this.renderMatrix();
      this.renderStats();
      this.bindForm();
      this.bindChips();
    },

    bindChips() {
      const chips = document.getElementById('catChips');
      if (!chips) return;
      chips.querySelectorAll('.chip').forEach(c => {
        c.addEventListener('click', () => {
          chips.querySelectorAll('.chip').forEach(x => x.classList.remove('active'));
          c.classList.add('active');
          activeCat = c.dataset.cat;
        });
      });
    },

    bindForm() {
      const form = document.getElementById('habitForm');
      if (!form) return;
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = document.getElementById('habitName');
        const name = input.value.trim();
        if (!name) return;
        const s = Store.load();
        if (s.habits.some(h => h.name.toLowerCase() === name.toLowerCase())) {
          Util.toast('That habit already exists');
          return;
        }
        s.habits.push({ id: Util.uid(), name, cat: activeCat, created: Util.today() });
        Store.save();
        input.value = '';
        this.renderList();
        this.renderMatrix();
        this.renderStats();
        this.refreshHome();
        Util.toast('Habit added to the contract');
        Util.haptic();
      });

      const reset = document.getElementById('resetToday');
      if (reset) reset.addEventListener('click', () => {
        const s = Store.load();
        const t = Util.today();
        Object.keys(s.checks).forEach(k => {
          s.checks[k] = (s.checks[k] || []).filter(d => d !== t);
        });
        Store.save();
        this.renderList(); this.renderMatrix(); this.renderStats(); this.refreshHome();
        Util.toast('Today reset');
      });
    },

    toggle(habitId) {
      const s = Store.load();
      const t = Util.today();
      if (!s.checks[habitId]) s.checks[habitId] = [];
      const arr = s.checks[habitId];
      const i = arr.indexOf(t);
      if (i >= 0) arr.splice(i, 1); else arr.push(t);
      Store.save();
      this.renderList();
      this.renderMatrix();
      this.renderStats();
      this.refreshHome();
      Util.haptic();
      if (arr.includes(t)) {
        const pct = Stats.todayPercent();
        if (pct === 100) Util.toast('Perfect day. Every promise kept.');
      }
    },

    deleteHabit(id) {
      const s = Store.load();
      s.habits = s.habits.filter(h => h.id !== id);
      delete s.checks[id];
      Store.save();
      this.renderList(); this.renderMatrix(); this.renderStats(); this.refreshHome();
      Util.toast('Habit removed');
    },

    renderList() {
      const s = Store.load();
      const list = document.getElementById('habitList');
      const empty = document.getElementById('habitEmpty');
      const t = Util.today();
      list.innerHTML = '';

      if (!s.habits.length) { empty.hidden = false; return; }
      empty.hidden = true;

      s.habits.forEach(h => {
        const done = (s.checks[h.id] || []).includes(t);
        const el = document.createElement('div');
        el.className = 'habit-item' + (done ? ' done' : '');
        el.innerHTML = `
          <div class="check-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5"><path d="M20 6 9 17l-5-5"/></svg></div>
          <div class="habit-info">
            <div class="habit-name">${this.esc(h.name)}</div>
            <div class="habit-cat">${this.esc(h.cat)}</div>
          </div>
          <button class="habit-del" title="Delete habit" aria-label="Delete ${this.esc(h.name)}">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>
          </button>`;
        el.addEventListener('click', (e) => {
          if (e.target.closest('.habit-del')) return;
          this.toggle(h.id);
        });
        el.querySelector('.habit-del').addEventListener('click', (e) => {
          e.stopPropagation();
          if (confirm(`Remove "${h.name}" and its history?`)) this.deleteHabit(h.id);
        });
        list.appendChild(el);
      });

      const pct = Stats.todayPercent();
      const ring = document.getElementById('todayRing');
      const C = 2 * Math.PI * 25;
      ring.style.strokeDasharray = C;
      ring.style.strokeDashoffset = C - (C * pct) / 100;
      document.getElementById('todayPct').textContent = pct + '%';
    },

    renderMatrix() {
      const el = document.getElementById('matrix');
      if (!el) return;
      const now = new Date();
      const days = Util.daysInMonth(now);
      const total = Stats.habitCount();
      el.innerHTML = '';
      for (let d = 1; d <= days; d++) {
        const date = new Date(now.getFullYear(), now.getMonth(), d);
        const k = Util.key(date);
        const doneCount = Stats.checksOn(k);
        const ratio = total ? doneCount / total : 0;
        const cell = document.createElement('div');
        cell.className = 'matrix-cell' + (k === Util.today() ? ' today' : '');
        if (doneCount > 0) {
          cell.classList.add('done');
          cell.style.opacity = 0.25 + ratio * 0.75;
        }
        if (date > new Date()) cell.style.opacity = 0.15;
        cell.title = `${k} · ${doneCount}/${total}`;
        el.appendChild(cell);
      }
    },

    renderStats() {
      document.getElementById('clStreak').textContent = Stats.streak() + ' days';
      document.getElementById('clBest').textContent = Stats.bestStreak() + ' days';
      document.getElementById('clMonth').textContent = Stats.monthlyCompletion().pct + '%';
      document.getElementById('clTotal').textContent = Stats.totalChecks();
    },

    refreshHome() {
      if (window.HomePage) window.HomePage.init();
    },

    esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  };

  window.PAGE_HOOKS.checklist = () => Check.init();
})();
