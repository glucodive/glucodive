/**
 * NUTRITION PAGE — BMI, BMR, macro targets, regional plates
 */

(function () {
  let objective = 'maintain';

  const REGIONAL_FALLBACK = {
    'Southeast Asia': {
      meals: [
        { name: 'Grilled Fish with Rice & Greens', macros: 'Lean Protein', foods: 'Mackerel, jasmine rice, pak choi' },
        { name: 'Chicken Pho', macros: 'Recovery', foods: 'Chicken broth, rice noodles, herbs' },
        { name: 'Tofu & Peanut Stir-fry', macros: 'Plant Protein', foods: 'Tofu, peanuts, vegetables' }
      ]
    },
    'Africa': {
      meals: [
        { name: 'Grilled Tilapia with Ugali & Greens', macros: 'Balanced', foods: 'Tilapia, maize ugali, kale' },
        { name: 'Lentil Stew with Sweet Potato', macros: 'Fiber', foods: 'Lentils, sweet potato, tomato' },
        { name: 'Grilled Chicken with Jollof Rice', macros: 'High Energy', foods: 'Chicken, rice, peppers, tomato' }
      ]
    },
    'Latin America': {
      meals: [
        { name: 'Black Beans with Rice & Avocado', macros: 'Plant Power', foods: 'Black beans, rice, avocado' },
        { name: 'Grilled Chicken with Quinoa', macros: 'Lean Protein', foods: 'Chicken, quinoa, peppers' },
        { name: 'Ceviche with Sweet Potato', macros: 'Lean / Fresh', foods: 'White fish, lime, sweet potato' }
      ]
    },
    'Oceania': {
      meals: [
        { name: 'Grilled Barramundi with Greens', macros: 'Lean Protein', foods: 'Barramundi, asparagus, lemon' },
        { name: 'Lamb & Vegetable Roast', macros: 'Iron', foods: 'Lamb, carrots, potatoes, rosemary' },
        { name: 'Egg & Avocado Breakfast Bowl', macros: 'Healthy Fats', foods: 'Eggs, avocado, spinach, tomato' }
      ]
    }
  };

  const Nutrition = {
    init() {
      const s = Store.load();
      const saved = s.nutrition;
      this.bind();
      if (saved) {
        this.fill(saved);
        objective = saved.objective || 'maintain';
        this.syncChips();
        this.compute(saved);
      } else if (s.profile) {
        // Pre-fill from training profile
        this.fill(s.profile);
      }
    },

    bind() {
      const form = document.getElementById('nutritionForm');
      if (!form || form.dataset.bound) return;
      form.dataset.bound = '1';

      document.querySelectorAll('#goalChips .chip').forEach(c => {
        c.addEventListener('click', () => {
          objective = c.dataset.goal;
          this.syncChips();
        });
      });

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const p = {
          age: +document.getElementById('nAge').value,
          sex: document.getElementById('nSex').value,
          height: +document.getElementById('nHeight').value,
          weight: +document.getElementById('nWeight').value,
          region: document.getElementById('nRegion').value,
          activity: +document.getElementById('nActivity').value,
          objective
        };
        if (!p.age || !p.height || !p.weight) return;
        this.compute(p);
        const s = Store.load();
        s.nutrition = { ...p, result: this._lastResult };
        Store.save();
        Util.toast('Targets calculated');
        if (window.HomePage) window.HomePage.init();
      });
    },

    syncChips() {
      document.querySelectorAll('#goalChips .chip').forEach(c => {
        c.classList.toggle('active', c.dataset.goal === objective);
      });
    },

    fill(p) {
      document.getElementById('nAge').value = p.age || '';
      document.getElementById('nSex').value = p.sex || 'male';
      document.getElementById('nHeight').value = p.height || '';
      document.getElementById('nWeight').value = p.weight || '';
      document.getElementById('nRegion').value = p.region || 'India';
      if (p.activity) document.getElementById('nActivity').value = p.activity;
    },

    compute(p) {
      // BMI
      const m = p.height / 100;
      const bmi = p.weight / (m * m);
      let bmiCat, bmiColor;
      if (bmi < 18.5) { bmiCat = 'Underweight'; bmiColor = '#4cc9f0'; }
      else if (bmi < 25) { bmiCat = 'Normal'; bmiColor = '#4caf50'; }
      else if (bmi < 30) { bmiCat = 'Overweight'; bmiColor = '#ff9800'; }
      else { bmiCat = 'Obese'; bmiColor = '#f44336'; }

      document.getElementById('nBmiVal').textContent = bmi.toFixed(1);
      const catEl = document.getElementById('nBmiCat');
      catEl.textContent = bmiCat;
      catEl.style.color = bmiColor;
      const pinPct = Util.clamp(((bmi - 15) / (40 - 15)) * 100, 2, 98);
      document.getElementById('nBmiPin').style.left = `calc(${pinPct}% - 2px)`;

      // BMR — Mifflin-St Jeor
      const s = p.sex === 'male' ? 5 : -161;
      const bmr = Math.round(10 * p.weight + 6.25 * p.height - 5 * p.age + s);
      const tdee = Math.round(bmr * (p.activity || 1.375));

      let target = tdee;
      if (p.objective === 'cut') target = Math.round(tdee * 0.82);
      if (p.objective === 'build') target = Math.round(tdee * 1.12);

      // Macros
      const proteinG = Math.round(p.weight * (p.objective === 'cut' ? 2.2 : p.objective === 'build' ? 2.0 : 1.8));
      const fatG = Math.round((target * 0.27) / 9);
      const carbG = Math.max(Math.round((target - proteinG * 4 - fatG * 9) / 4), 60);

      const water = +(p.weight * 0.035).toFixed(1);

      this._lastResult = { bmi: +bmi.toFixed(1), bmiCat, bmr, tdee, target, proteinG, fatG, carbG, water };

      // Header
      document.getElementById('calTitle').textContent = `${target} kcal / day`;
      document.getElementById('calBadge').textContent = p.objective.toUpperCase();
      document.getElementById('calBadge').classList.add('amber');

      document.getElementById('bmrVal').textContent = bmr;
      document.getElementById('tdeeVal').textContent = tdee;
      document.getElementById('targetVal').textContent = target;
      document.getElementById('waterVal').textContent = water;

      this.renderMacroRing(proteinG, fatG, carbG, target);
      this.renderPlate(p.region, { proteinG, fatG, carbG, target });
      this.renderDietNote(p, bmiCat, target);
    },

    renderMacroRing(protein, fat, carb, calories) {
      const pCal = protein * 4, fCal = fat * 9, cCal = carb * 4;
      const total = pCal + fCal + cCal;
      document.getElementById('macroKcal').textContent = calories;

      const segs = document.getElementById('macroSegs');
      segs.innerHTML = '';
      const R = 62, C = 2 * Math.PI * R;
      const parts = [
        { v: pCal / total, color: '#FFB020', label: 'Protein' },
        { v: fCal / total, color: '#E8951A', label: 'Fat' },
        { v: cCal / total, color: '#FFD87A', label: 'Carbs' }
      ];
      let offset = 0;
      parts.forEach(part => {
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', 80); circle.setAttribute('cy', 80); circle.setAttribute('r', R);
        circle.setAttribute('fill', 'none');
        circle.setAttribute('stroke', part.color);
        circle.setAttribute('stroke-width', 16);
        circle.setAttribute('stroke-dasharray', '0 ' + C);
        circle.setAttribute('stroke-dashoffset', -offset);
        circle.style.transition = 'stroke-dasharray 1s cubic-bezier(0.2,0,0.2,1)';
        circle.style.filter = `drop-shadow(0 0 5px ${part.color}88)`;
        segs.appendChild(circle);
        const len = part.v * C;
        requestAnimationFrame(() => circle.setAttribute('stroke-dasharray', `${len} ${C}`));
        offset += len;
      });

      const legend = document.getElementById('macroLegend');
      legend.innerHTML = `
        <div class="macro-item"><span class="macro-dot" style="background:#FFB020"></span>
          <div class="macro-detail"><b>${protein}g</b><span>Protein · ${Math.round(pCal/total*100)}%</span></div></div>
        <div class="macro-item"><span class="macro-dot" style="background:#E8951A"></span>
          <div class="macro-detail"><b>${fat}g</b><span>Fat · ${Math.round(fCal/total*100)}%</span></div></div>
        <div class="macro-item"><span class="macro-dot" style="background:#FFD87A"></span>
          <div class="macro-detail"><b>${carb}g</b><span>Carbs · ${Math.round(cCal/total*100)}%</span></div></div>`;
    },

    renderPlate(region, macros) {
      const plate = DATA.regionalPlates[region] || REGIONAL_FALLBACK[region] || DATA.regionalPlates['India'];
      document.getElementById('plateTitle').textContent = region + ' Plate';
      const pills = document.getElementById('platePills');
      pills.innerHTML = `<span class="badge amber sm">${macros.target} kcal</span>`;

      const grid = document.getElementById('mealGrid');
      grid.innerHTML = '';

      // Scale each meal's portion suggestion by calorie target
      const scale = macros.target / 2100;
      const mealSlots = ['Breakfast', 'Lunch', 'Dinner'];

      plate.meals.forEach((meal, i) => {
        const el = document.createElement('div');
        el.className = 'meal';
        const approx = Math.round((macros.target * [0.3, 0.4, 0.3][i]) / 10) * 10;
        el.innerHTML = `
          <h5>${mealSlots[i] || 'Snack'} · ~${approx} kcal</h5>
          <p>${meal.name}</p>
          <small>${meal.foods} — ${meal.macros}</small>`;
        grid.appendChild(el);
      });

      if (plate.staples) {
        const el = document.createElement('div');
        el.className = 'meal';
        el.innerHTML = `<h5>STAPLES</h5><p style="font-size:0.85rem;color:var(--muted)">${plate.staples}</p>`;
        grid.appendChild(el);
      }
    },

    renderDietNote(p, bmiCat, target) {
      const notes = {
        Underweight: 'You are eating to build. Prioritise protein at every meal, add calorie-dense foods like nuts, olive oil and full-fat dairy, and never train fasted.',
        Normal: 'Maintain and perform. Keep protein high, carbs around training, and let strength gains be your progress marker rather than the scale.',
        Overweight: 'A measured deficit — but not a starvation one. You should lose 0.5–0.8 kg per week. Walk daily, lift three times, and protect muscle with protein.',
        Obese: 'Slow, sustainable deficit. Aim for protein with every meal, drink water before you eat, and build from walking. Consistency will do the heavy lifting.'
      };
      const region = DATA.regionalPlates[p.region] ? `Your ${p.region} plate is built around what is actually available to you.` : '';
      document.getElementById('dietNote').innerHTML = `<span class="tag amber">GUIDANCE</span><p>${notes[bmiCat]} ${region}</p>`;
    }
  };

  window.PAGE_HOOKS.nutrition = () => Nutrition.init();
})();
