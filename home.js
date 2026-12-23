/**
 * HOME PAGE — dashboard, donut chart, motivation
 */

(function () {
  const Home = {
    init() {
      const now = new Date();
      const monthName = now.toLocaleString('en-US', { month: 'long', year: 'numeric' });
      const heroDate = document.getElementById('heroDate');
      if (heroDate) heroDate.textContent = now.toLocaleString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
      const monthLabel = document.getElementById('monthLabel');
      if (monthLabel) monthLabel.textContent = monthName;

      this.renderStats();
      this.renderDonut();
      this.renderWeek();
      this.renderModules();
      this.renderQuote();

      const shuffler = document.getElementById('shuffleQuote');
      if (shuffler) shuffler.addEventListener('click', () => this.renderQuote(true));
    },

    renderStats() {
      document.getElementById('statStreak').textContent = Stats.streak();
      document.getElementById('statToday').textContent = Stats.todayPercent() + '%';
      document.getElementById('statXP').textContent = Stats.xp();
      document.getElementById('statRank').textContent = Stats.rank();
    },

    renderDonut() {
      const svg = document.getElementById('donutSegs');
      const center = document.getElementById('donutPct');
      const legend = document.getElementById('donutLegend');
      if (!svg) return;

      const habits = Store.load().habits;
      const perHabit = Stats.perHabitMonth();
      const month = Stats.monthlyCompletion();

      // Colors: amber gradient family
      const palette = ['#FFB020', '#FFC94D', '#E8951A', '#FFD87A', '#C97A12', '#FFAE00', '#FFCF5C', '#B36B0E'];

      svg.innerHTML = '';
      legend.innerHTML = '';

      if (!habits.length) {
        // Empty state ring
        const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        c.setAttribute('cx', 120); c.setAttribute('cy', 120); c.setAttribute('r', 92);
        c.setAttribute('fill', 'none'); c.setAttribute('stroke', '#1a1a1a');
        c.setAttribute('stroke-width', 14); c.setAttribute('stroke-dasharray', '2 8');
        svg.appendChild(c);
        center.innerHTML = '0<span>%</span>';
        legend.innerHTML = '<span class="muted">Add habits to begin</span>';
        document.getElementById('dashChecks').textContent = '0 / 0';
        document.getElementById('dashBest').textContent = '—';
        document.getElementById('dashWorst').textContent = '—';
        return;
      }

      const R = 92;
      const C = 2 * Math.PI * R;
      const gap = 4;
      const totalHabits = habits.length;
      // Each habit contributes an equal arc; fill proportional to its completion within that arc
      const arc = C / totalHabits;

      let startOffset = 0;
      perHabit.forEach((row, i) => {
        const color = palette[i % palette.length];
        const filled = (row.pct / 100) * (arc - gap);

        // Track (unfilled) arc
        const track = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        track.setAttribute('cx', 120); track.setAttribute('cy', 120); track.setAttribute('r', R);
        track.setAttribute('fill', 'none');
        track.setAttribute('stroke', 'rgba(255,255,255,0.06)');
        track.setAttribute('stroke-width', 14);
        track.setAttribute('stroke-dasharray', `${Math.max(arc - gap, 0)} ${C}`);
        track.setAttribute('stroke-dashoffset', -startOffset);
        svg.appendChild(track);

        // Filled arc
        if (filled > 0) {
          const seg = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
          seg.setAttribute('cx', 120); seg.setAttribute('cy', 120); seg.setAttribute('r', R);
          seg.setAttribute('fill', 'none');
          seg.setAttribute('stroke', color);
          seg.setAttribute('stroke-width', 14);
          seg.setAttribute('stroke-linecap', 'round');
          seg.setAttribute('stroke-dasharray', `0 ${C}`);
          seg.setAttribute('stroke-dashoffset', -startOffset);
          seg.style.filter = `drop-shadow(0 0 6px ${color}88)`;
          seg.style.transition = 'stroke-dasharray 1.1s cubic-bezier(0.2,0,0.2,1)';
          svg.appendChild(seg);
          requestAnimationFrame(() => {
            seg.setAttribute('stroke-dasharray', `${filled} ${C}`);
          });
        }

        startOffset += arc;

        // Legend
        const li = document.createElement('div');
        li.className = 'legend-item';
        li.innerHTML = `<i style="background:${color}"></i><span>${this.esc(row.habit.name)}</span><b>${row.pct}%</b>`;
        legend.appendChild(li);
      });

      // Animate center percent
      this.animateNumber(center, month.pct);

      document.getElementById('dashChecks').textContent = `${month.checked} / ${month.total}`;

      const sorted = [...perHabit].sort((a, b) => b.pct - a.pct);
      document.getElementById('dashBest').textContent = sorted[0] ? `${sorted[0].habit.name} · ${sorted[0].pct}%` : '—';
      document.getElementById('dashWorst').textContent = sorted[sorted.length - 1] ? `${sorted[sorted.length - 1].habit.name} · ${sorted[sorted.length - 1].pct}%` : '—';
    },

    animateNumber(el, target) {
      const dur = 1100;
      const start = performance.now();
      const suffix = '<span>%</span>';
      const step = (t) => {
        const p = Math.min((t - start) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.innerHTML = Math.round(eased * target) + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    },

    renderWeek() {
      const wrap = document.getElementById('weekBars');
      if (!wrap) return;
      const days = Stats.last7Days();
      wrap.innerHTML = '';
      days.forEach(d => {
        const bar = document.createElement('div');
        bar.className = 'weekline-bar' + (d.pct > 0 ? ' active' : '');
        bar.dataset.day = d.label;
        bar.style.height = Math.max(d.pct, 4) + '%';
        bar.title = `${d.key} · ${d.pct}%`;
        wrap.appendChild(bar);
      });
      const total = Stats.habitCount();
      document.getElementById('weekCaption').textContent = total ? `${Stats.bestStreak()} day best streak` : 'consistency map';
    },

    renderModules() {
      const s = Store.load();
      const hp = Stats.todayPercent();
      document.getElementById('modHabits').textContent = s.habits.length
        ? `${Stats.checksOn(Util.today())} of ${s.habits.length} done today · ${hp}%`
        : 'No habits yet — add your first.';
      document.getElementById('modHabitsBar').style.width = hp + '%';

      const p = s.profile;
      if (p) {
        document.getElementById('modTrainTitle').textContent = `${this.cap(p.level)} protocol`;
        document.getElementById('modTrain').textContent = `${p.days} days / week · ${p.goal} focus`;
        document.getElementById('modTrainBar').style.width = '100%';
      } else {
        document.getElementById('modTrainTitle').textContent = 'Build your protocol';
        document.getElementById('modTrain').textContent = 'Complete the assessment to unlock your plan.';
      }

      const n = s.nutrition;
      if (n && n.result) {
        document.getElementById('modFuelTitle').textContent = `${n.result.target} kcal / day`;
        document.getElementById('modFuel').textContent = `BMI ${n.result.bmi} · ${n.result.bmiCat} · ${n.region}`;
        document.getElementById('modFuelBar').style.width = '100%';
      } else {
        document.getElementById('modFuelTitle').textContent = 'Nutrition target';
        document.getElementById('modFuel').textContent = 'Calculate your BMR & daily intake.';
      }
    },

    renderQuote(force) {
      const q = document.getElementById('homeQuote');
      const by = document.getElementById('homeQuoteBy');
      if (!q) return;
      const pool = DATA.quotes;
      let pick = pool[Math.floor(Math.random() * pool.length)];
      if (!force && q.dataset.idx !== undefined) {
        pick = pool[Number(q.dataset.idx) % pool.length];
      }
      const idx = pool.indexOf(pick);
      q.dataset.idx = idx;
      q.style.opacity = 0;
      q.style.transform = 'translateY(6px)';
      setTimeout(() => {
        q.textContent = pick.text;
        by.textContent = '— ' + pick.author;
        q.style.transition = 'all 0.5s cubic-bezier(0.2,0,0.2,1)';
        q.style.opacity = 1;
        q.style.transform = 'translateY(0)';
      }, force ? 180 : 0);
    },

    cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; },
    esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  };

  window.PAGE_HOOKS.home = () => Home.init();
  window.HomePage = Home;
})();
