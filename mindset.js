/**
 * MINDSET PAGE — quote library, filters, favorites
 */

(function () {
  let filter = 'All';
  let showFavs = false;
  let spotlightIdx = 0;

  const Mindset = {
    init() {
      this.bind();
      this.renderFilters();
      this.renderGrid();
      this.renderSpotlight();
    },

    allQuotes() { return DATA.quotes; },

    bind() {
      const next = document.getElementById('spotNext');
      if (next && !next.dataset.bound) {
        next.dataset.bound = '1';
        next.addEventListener('click', () => this.cycleSpotlight());
      }

      const copy = document.getElementById('copyQuote');
      if (copy && !copy.dataset.bound) {
        copy.dataset.bound = '1';
        copy.addEventListener('click', () => {
          const q = this.allQuotes()[spotlightIdx];
          navigator.clipboard.writeText(`"${q.text}" — ${q.author}`).then(
            () => Util.toast('Quote copied'),
            () => Util.toast('Could not copy')
          );
        });
      }

      const favBtn = document.getElementById('favFilter');
      if (favBtn && !favBtn.dataset.bound) {
        favBtn.dataset.bound = '1';
        favBtn.addEventListener('click', () => {
          showFavs = !showFavs;
          favBtn.classList.toggle('active', showFavs);
          this.renderGrid();
        });
      }
    },

    renderFilters() {
      const wrap = document.getElementById('quoteFilters');
      if (!wrap) return;
      const cats = ['All', ...new Set(this.allQuotes().map(q => q.cat))];
      wrap.innerHTML = '';
      cats.forEach(cat => {
        const b = document.createElement('button');
        b.className = 'chip' + (cat === filter ? ' active' : '');
        b.textContent = cat;
        b.addEventListener('click', () => {
          filter = cat;
          wrap.querySelectorAll('.chip').forEach(x => x.classList.remove('active'));
          b.classList.add('active');
          this.renderGrid();
        });
        wrap.appendChild(b);
      });
    },

    favorites() { return Store.load().favorites || []; },

    toggleFav(idx) {
      const s = Store.load();
      const i = s.favorites.indexOf(idx);
      if (i >= 0) s.favorites.splice(i, 1); else s.favorites.push(idx);
      Store.save();
      this.renderGrid();
    },

    renderGrid() {
      const grid = document.getElementById('quoteGrid');
      const empty = document.getElementById('quoteEmpty');
      if (!grid) return;
      const favs = this.favorites();

      let list = this.allQuotes()
        .map((q, i) => ({ ...q, i }))
        .filter(q => filter === 'All' || q.cat === filter)
        .filter(q => !showFavs || favs.includes(q.i));

      grid.innerHTML = '';
      if (!list.length) { empty.hidden = false; return; }
      empty.hidden = true;

      list.forEach(q => {
        const card = document.createElement('div');
        card.className = 'glass quote-card';
        card.innerHTML = `
          <div class="q-text">"${this.esc(q.text)}"</div>
          <div class="q-foot">
            <span class="tag amber" style="margin:0">${this.esc(q.cat)}</span>
            <button class="q-fav ${favs.includes(q.i) ? 'active' : ''}" title="Save quote">
              <svg viewBox="0 0 24 24"><path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/></svg>
            </button>
          </div>`;
        card.querySelector('.q-fav').addEventListener('click', (e) => {
          e.stopPropagation();
          this.toggleFav(q.i);
        });
        grid.appendChild(card);
      });
    },

    renderSpotlight() {
      const q = this.allQuotes()[spotlightIdx];
      document.getElementById('spotText').textContent = q.text;
      document.getElementById('spotTag').textContent = q.cat;
    },

    cycleSpotlight() {
      const el = document.getElementById('spotText');
      const cards = document.getElementById('spotlight');
      cards.style.opacity = '0.3';
      cards.style.transform = 'translateY(8px)';
      cards.style.transition = 'all 0.4s ease';
      spotlightIdx = (spotlightIdx + 1) % this.allQuotes().length;
      setTimeout(() => {
        this.renderSpotlight();
        cards.style.opacity = '1';
        cards.style.transform = 'translateY(0)';
      }, 300);
    },

    esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  };

  window.PAGE_HOOKS.mindset = () => Mindset.init();
})();
