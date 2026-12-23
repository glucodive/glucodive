/**
 * TRAINING PAGE — assessment, weekly protocol, animated demos, BMI
 */

(function () {
  const TRAIN_KEY = 'glucodive.training.v1';
  let profile = null;
  let activeLevel = 'beginner';
  let activeDay = 0;

  const Train = {
    init() {
      const s = Store.load();
      profile = s.profile || null;
      if (profile) {
        this.fillForm(profile);
        activeLevel = profile.level || 'beginner';
        this.buildPlan();
      }
      this.bind();
      this.syncLevel();
      if (profile) this.renderBMI();
    },

    bind() {
      const form = document.getElementById('assessForm');
      if (!form || form.dataset.bound) return;
      form.dataset.bound = '1';

      document.querySelectorAll('#levelPick .lvl').forEach(b => {
        b.addEventListener('click', () => {
          activeLevel = b.dataset.lvl;
          this.syncLevel();
        });
      });

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const age = +document.getElementById('fAge').value;
        const height = +document.getElementById('fHeight').value;
        const weight = +document.getElementById('fWeight').value;
        if (!age || !height || !weight) return;

        profile = {
          age, height, weight,
          sex: document.getElementById('fSex').value,
          region: document.getElementById('fRegion').value,
          level: activeLevel,
          days: +document.getElementById('fDays').value,
          goal: document.getElementById('fGoal').value
        };
        const s = Store.load();
        s.profile = profile;
        Store.save();

        document.getElementById('assessBadge').textContent = 'set';
        document.getElementById('assessBadge').classList.add('amber');
        this.buildPlan();
        this.renderBMI();
        Util.toast('Protocol generated');
        if (window.HomePage) window.HomePage.init();
      });
    },

    syncLevel() {
      document.querySelectorAll('#levelPick .lvl').forEach(b => {
        b.classList.toggle('active', b.dataset.lvl === activeLevel);
      });
    },

    fillForm(p) {
      document.getElementById('fAge').value = p.age;
      document.getElementById('fHeight').value = p.height;
      document.getElementById('fWeight').value = p.weight;
      document.getElementById('fSex').value = p.sex;
      document.getElementById('fRegion').value = p.region;
      document.getElementById('fDays').value = p.days;
      document.getElementById('fGoal').value = p.goal;
      document.getElementById('assessBadge').textContent = 'set';
      document.getElementById('assessBadge').classList.add('amber');
    },

    /* ---------- SPLIT GENERATION ---------- */
    buildPlan() {
      if (!profile) return;
      const wrap = document.getElementById('planWrap');
      const empty = document.getElementById('planEmpty');
      empty.hidden = true;
      wrap.hidden = false;

      const days = this.weeklySplit(profile.days);
      document.getElementById('planTitle').textContent = `${days.length}-day ${this.splitName(profile.days)}`;
      document.getElementById('planLevel').textContent = profile.level.toUpperCase();

      const tabs = document.getElementById('dayTabs');
      tabs.innerHTML = '';
      days.forEach((d, i) => {
        const b = document.createElement('button');
        b.className = 'day-tab' + (i === activeDay ? ' active' : '');
        b.textContent = d.label;
        b.addEventListener('click', () => {
          activeDay = i;
          tabs.querySelectorAll('.day-tab').forEach(x => x.classList.remove('active'));
          b.classList.add('active');
          this.renderDay(days);
        });
        tabs.appendChild(b);
      });

      if (activeDay >= days.length) activeDay = 0;
      this.renderDay(days);
      this._days = days;
    },

    weeklySplit(n) {
      const sets = {
        3: [['Day 1', 'Push'], ['Day 3', 'Pull'], ['Day 5', 'Legs']],
        4: [['Day 1', 'Upper'], ['Day 2', 'Lower'], ['Day 4', 'Upper'], ['Day 5', 'Lower']],
        5: [['Day 1', 'Push'], ['Day 2', 'Pull'], ['Day 3', 'Legs'], ['Day 5', 'Upper'], ['Day 6', 'Lower']],
        6: [['Day 1', 'Push'], ['Day 2', 'Pull'], ['Day 3', 'Legs'], ['Day 4', 'Push'], ['Day 5', 'Pull'], ['Day 6', 'Legs']]
      };
      const plan = sets[n] || sets[5];
      return plan.map(([label, focus]) => ({ label, focus }));
    },

    splitName(n) {
      return { 3: 'Foundation Split', 4: 'Upper / Lower Split', 5: 'Push Pull Legs + Upper Lower', 6: 'Push Pull Legs ×2' }[n] || 'Weekly Split';
    },

    /* ---------- DAILY EXERCISE SELECTION ---------- */
    pickExercises(focus) {
      const allowed = profile.level === 'beginner' ? ['beginner']
        : profile.level === 'intermediate' ? ['beginner', 'intermediate']
        : ['beginner', 'intermediate', 'advanced'];

      const focusParts = {
        Push: ['Push', 'Shoulders'],
        Pull: ['Pull', 'Shoulders'],
        Legs: ['Legs', 'Core'],
        Upper: ['Push', 'Pull', 'Shoulders'],
        Lower: ['Legs', 'Core']
      }[focus] || ['Push'];

      let pool = DATA.exercises.filter(e => allowed.includes(e.level) && focusParts.includes(e.bodyPart));

      // Prefer harder variants for advanced level
      if (profile.level === 'advanced') pool = [...pool].sort((a, b) => (b.level === 'advanced') - (a.level === 'advanced'));
      if (profile.level === 'intermediate') pool = [...pool].sort((a, b) => (b.level === 'intermediate') - (a.level === 'intermediate'));

      const target = profile.level === 'advanced' ? 6 : profile.level === 'intermediate' ? 5 : 4;
      const out = [];
      for (const e of pool) { if (out.length >= target) break; out.push(e); }

      // Ensure core work on legs/lower days
      if ((focus === 'Legs' || focus === 'Lower') && !out.some(e => e.bodyPart === 'Core')) {
        const core = DATA.exercises.find(e => e.bodyPart === 'Core' && allowed.includes(e.level));
        if (core) out.push(core);
      }
      return out;
    },

    setsFor(ex) {
      const goal = profile.goal;
      let sets = ex.sets;
      let reps = ex.reps;
      if (profile.level === 'beginner') { sets = 3; reps = ex.reps.replace(/\d+/, m => Math.min(+m, 12)); }
      if (profile.level === 'intermediate') sets = 4;
      if (profile.level === 'advanced') sets = 5;

      if (goal === 'burn') { sets = Math.min(sets + 1, 5); reps = ex.reps.includes('s') ? ex.reps : ex.reps.replace(/\d+/, m => +m + 2); }
      if (goal === 'strong') { sets = Math.max(sets - 1, 3); reps = '5-6'; }
      return { sets, reps };
    },

    renderDay(days) {
      const day = days[activeDay];
      const grid = document.getElementById('exerciseGrid');
      const meta = document.getElementById('planMeta');
      grid.innerHTML = '';

      const list = this.pickExercises(day.focus);
      const done = this.doneFor(day.label);

      meta.innerHTML = `<span class="tag">${day.focus.toUpperCase()} DAY</span>
        <span class="muted">${list.length} movements · ${profile.level} · ${profile.goal} focus · ~${this.estTime(list)} min</span>
        <button class="btn btn-ghost sm" id="finishDay">${done.length === list.length && list.length ? 'Completed ✓' : 'Mark day done'}</button>`;

      list.forEach(ex => {
        const s = this.setsFor(ex);
        const isDone = done.includes(ex.id);
        const el = document.createElement('div');
        el.className = 'ex-card' + (isDone ? ' done' : '');
        el.innerHTML = `
          <div class="ex-viz">${this.demo(ex)}</div>
          <div class="ex-info">
            <h4>${ex.name}</h4>
            <p>${ex.target} · ${ex.level}</p>
          </div>
          <div class="ex-sets">
            <b>${s.sets} × ${s.reps}</b>
            <span>${ex.reps.includes('s') && ex.name === 'Plank' ? 'hold' : 'sets × reps'}</span>
          </div>`;
        el.addEventListener('click', () => this.toggleDone(day.label, ex.id));
        grid.appendChild(el);
      });

      document.getElementById('coachNote').innerHTML = this.coachNote(day.focus);

      const btn = document.getElementById('finishDay');
      if (btn) btn.addEventListener('click', () => {
        const cur = this.doneFor(day.label);
        list.forEach(ex => { if (!cur.includes(ex.id)) cur.push(ex.id); });
        this.saveDone(day.label, cur);
        this.renderDay(days);
        Util.toast('Day logged. Well earned.');
      });
    },

    estTime(list) {
      return Math.round(list.length * 7 + 8);
    },

    coachNote(focus) {
      const notes = {
        Push: 'Shoulders down, chest proud. Own the eccentric — three seconds down, explode up.',
        Pull: 'Pull with your elbows, not your hands. Squeeze the back at the top of every rep.',
        Legs: 'Depth before load. If your knees cave, the weight is lying to you.',
        Upper: 'Keep the rest tight — 75 seconds. This day is about quality volume.',
        Lower: 'Brace before you move. Your spine stays neutral from first rep to last.',
        Core: 'Breathe through the brace. Tension is the whole point.'
      };
      return `<span class="tag amber">COACH</span><p class="hint">${notes[focus] || notes.Upper}</p>`;
    },

    /* ---------- COMPLETION TRACKING ---------- */
    doneFor(dayLabel) {
      try {
        const raw = JSON.parse(localStorage.getItem(TRAIN_KEY) || '{}');
        return raw[Util.today() + ':' + dayLabel] || [];
      } catch (e) { return []; }
    },

    saveDone(dayLabel, arr) {
      let raw = {};
      try { raw = JSON.parse(localStorage.getItem(TRAIN_KEY) || '{}'); } catch (e) {}
      raw[Util.today() + ':' + dayLabel] = arr;
      localStorage.setItem(TRAIN_KEY, JSON.stringify(raw));
    },

    toggleDone(dayLabel, exId) {
      const cur = this.doneFor(dayLabel);
      const i = cur.indexOf(exId);
      if (i >= 0) cur.splice(i, 1); else cur.push(exId);
      this.saveDone(dayLabel, cur);
      Util.haptic();
      this.renderDay(this._days);
    },

    /* ---------- ANIMATED DEMOS ---------- */
    demo(ex) {
      const kind = this.kindFor(ex);
      return `<svg viewBox="0 0 120 120" class="demo demo-${kind}">
        <g class="pose p1">${this.pose(kind, 0)}</g>
        <g class="pose p2">${this.pose(kind, 1)}</g>
      </svg>`;
    },

    kindFor(ex) {
      const n = ex.name.toLowerCase();
      if (n.includes('squat') || n.includes('lunge')) return 'squat';
      if (n.includes('deadlift')) return 'hinge';
      if (n.includes('push-up')) return 'pushup';
      if (n.includes('bench')) return 'bench';
      if (n.includes('pull-up') || n.includes('pulldown')) return 'pull';
      if (n.includes('row')) return 'row';
      if (n.includes('press') && n.includes('overhead')) return 'press';
      if (n.includes('plank')) return 'plank';
      if (n.includes('leg raise')) return 'core';
      if (n.includes('face pull')) return 'pull';
      return 'press';
    },

    pose(kind, f) {
      const amber = '#FFB020';
      const faint = 'rgba(255,176,32,0.35)';
      const stroke = `stroke="${amber}" stroke-width="3.4" stroke-linecap="round" fill="none"`;
      const dim = `stroke="${faint}" stroke-width="2" stroke-linecap="round" fill="none"`;

      const head = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="6" stroke="${amber}" stroke-width="3" fill="none"/>`;

      if (kind === 'squat') {
        const d = f ? 10 : 0;
        return `
          ${head(60, 26 + d)}
          <path d="M60 33 L60 ${62 + d}" ${stroke}/>
          <path d="M60 ${62 + d} L44 ${88 + d} L48 ${104 + d}" ${stroke}/>
          <path d="M60 ${62 + d} L76 ${88 + d} L72 ${104 + d}" ${stroke}/>
          <path d="M60 40 L44 40 M60 40 L76 40" ${stroke}/>
          <path d="M28 40 L92 40" ${dim}/>
          <circle cx="30" cy="40" r="3" fill="${amber}"/><circle cx="90" cy="40" r="3" fill="${amber}"/>`;
      }
      if (kind === 'hinge') {
        const bend = f ? 26 : 0;
        return `
          ${head(52 + bend, 30 + (f ? 8 : 0))}
          <path d="M56 ${37 + (f ? 8 : 0)} L64 ${62 + (f ? 6 : 0)}" ${stroke}/>
          <path d="M64 ${62 + (f ? 6 : 0)} L58 ${90} L58 104" ${stroke}/>
          <path d="M64 ${62 + (f ? 6 : 0)} L72 ${90} L72 104" ${stroke}/>
          <path d="M58 ${46 + (f ? 8 : 0)} L50 ${70 + (f ? 6 : 0)}" ${stroke}/>
          <path d="M34 74 L86 74" ${dim}/>
          <circle cx="36" cy="74" r="4" fill="${amber}"/><circle cx="84" cy="74" r="4" fill="${amber}"/>`;
      }
      if (kind === 'pushup' || kind === 'plank') {
        const d = f && kind === 'pushup' ? 8 : 0;
        return `
          ${head(34, kind === 'plank' ? 66 : 64 + d)}
          <path d="M38 ${72 + d} L84 ${78 + d}" ${stroke}/>
          <path d="M84 ${78 + d} L98 ${96 + d}" ${stroke}/>
          <path d="M46 ${74 + d} L44 ${98 + d}" ${stroke}/>
          <path d="M50 100 L100 100" ${dim}/>`;
      }
      if (kind === 'bench') {
        const d = f ? 8 : 0;
        return `
          <path d="M26 96 L96 96" ${dim}/>
          <path d="M30 82 L92 82" stroke="${faint}" stroke-width="3"/>
          ${head(32, 74)}
          <path d="M38 76 L62 76" ${stroke}/>
          <path d="M62 76 L62 ${94}" ${stroke}/>
          <path d="M46 68 L46 ${52 + d}" ${stroke}/>
          <path d="M34 ${48 + d} L92 ${48 + d}" ${dim}/>
          <circle cx="36" cy="${48 + d}" r="3.5" fill="${amber}"/>
          <circle cx="90" cy="${48 + d}" r="3.5" fill="${amber}"/>`;
      }
      if (kind === 'pull') {
        const d = f ? 12 : 0;
        return `
          <path d="M20 22 L100 22" ${dim}/>
          ${head(60, 42 + d)}
          <path d="M58 30 L56 22 M62 30 L64 22" ${stroke}/>
          <path d="M60 ${49 + d} L60 ${78 + d}" ${stroke}/>
          <path d="M60 ${78 + d} L50 ${96 + d}" ${stroke}/>
          <path d="M60 ${78 + d} L70 ${96 + d}" ${stroke}/>`;
      }
      if (kind === 'row') {
        const d = f ? -8 : 0;
        return `
          ${head(30, 60)}
          <path d="M36 64 L76 72" ${stroke}/>
          <path d="M76 72 L84 ${96}" ${stroke}/>
          <path d="M46 ${68 + d} L64 ${66 + d}" ${stroke}/>
          <circle cx="70" cy="${66 + d}" r="4" fill="${amber}"/>
          <path d="M18 102 L104 102" ${dim}/>`;
      }
      if (kind === 'press') {
        const d = f ? -14 : 0;
        return `
          ${head(60, 40 + (d ? -4 : 0))}
          <path d="M60 47 L60 78" ${stroke}/>
          <path d="M60 78 L50 102 M60 78 L70 102" ${stroke}/>
          <path d="M60 54 L42 ${56 + d}" ${stroke}/>
          <path d="M60 54 L78 ${56 + d}" ${stroke}/>
          <path d="M26 ${48 + d} L94 ${48 + d}" ${dim}/>
          <circle cx="28" cy="${48 + d}" r="3.5" fill="${amber}"/>
          <circle cx="92" cy="${48 + d}" r="3.5" fill="${amber}"/>`;
      }
      if (kind === 'core') {
        const d = f ? 8 : 0;
        return `
          <path d="M22 22 L22 104" ${dim}/>
          ${head(60, 46 + d)}
          <path d="M60 ${53 + d} L60 ${82 + d}" ${stroke}/>
          <path d="M60 ${82 + d} L60 ${100 + d}" ${stroke}/>
          <path d="M52 ${58 + d} L84 ${70 + d}" ${stroke}/>
          <circle cx="88" cy="${70 + d}" r="4" fill="${amber}"/>`;
      }
      return '';
    },

    /* ---------- BMI ---------- */
    renderBMI() {
      if (!profile) return;
      const { bmi, cat } = this.bmi(profile.weight, profile.height);
      document.getElementById('bmiVal').textContent = bmi.toFixed(1);
      const catEl = document.getElementById('bmiCat');
      catEl.textContent = cat.label;
      catEl.style.color = cat.color;

      const pin = document.getElementById('bmiPin');
      const pct = Util.clamp(((bmi - 15) / (40 - 15)) * 100, 2, 98);
      pin.style.left = `calc(${pct}% - 2px)`;

      document.getElementById('bmiNote').textContent = cat.note;
    },

    bmi(weightKg, heightCm) {
      const m = heightCm / 100;
      const bmi = weightKg / (m * m);
      let cat;
      if (bmi < 18.5) cat = { label: 'Underweight', color: '#4cc9f0', note: 'Priority: build mass. Eat in surplus, prioritise protein and progressive overload.' };
      else if (bmi < 25) cat = { label: 'Normal', color: '#4caf50', note: 'Healthy range. Focus on performance and strength rather than weight change.' };
      else if (bmi < 30) cat = { label: 'Overweight', color: '#ff9800', note: 'A slight deficit plus daily movement will shift this. Strength training preserves muscle.' };
      else cat = { label: 'Obese', color: '#f44336', note: 'Start with walking, low-impact training and a measured deficit. Consistency beats intensity.' };
      return { bmi, cat };
    }
  };

  window.PAGE_HOOKS.training = () => Train.init();
  window.TrainPage = Train;
})();
