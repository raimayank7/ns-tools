(function () {
  var root = document.documentElement;
  var tb = document.querySelector('[data-theme-btn]');
  if (tb) tb.addEventListener('click', function () {
    var dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = dark ? 'light' : 'dark';
    try { localStorage.setItem('nsit-theme', root.dataset.theme); } catch (e) {}
  });
  var mb = document.querySelector('[data-menu]'), nav = document.querySelector('.nav');
  if (mb && nav) {
    mb.addEventListener('click', function () {
      var o = nav.classList.toggle('open'); mb.setAttribute('aria-expanded', o ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { nav.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); mb.focus(); }
    });
  }
  // One sponsor card on guide, how-to and help pages (never on legal pages).
  var slot = document.querySelector('[data-sponsor]');
  if (slot) {
    var india = false;
    try { india = /Asia\/(Kolkata|Calcutta)/.test(Intl.DateTimeFormat().resolvedOptions().timeZone); } catch (e) {}
    fetch('https://share.groupchaton.com/promos.json').then(function (r) { return r.json(); }).then(function (d) {
      var list = (d.promos || d).filter(function (p) {
        if (p.own && p.family !== 'designs') return false;
        if (p.india && !india) return false;
        return p.href && p.imgs && p.imgs.length;
      });
      if (!list.length) return;
      var p = list[Math.floor(Math.random() * list.length)];
      var own = p.family === 'designs';
      var a = document.createElement('a');
      a.className = 'pk'; a.href = p.href; a.target = '_blank';
      a.rel = own ? 'noopener' : 'sponsored noopener';
      var img = document.createElement('img');
      img.src = p.imgs[Math.floor(Math.random() * p.imgs.length)]; img.alt = ''; img.loading = 'lazy';
      img.onerror = function () { img.remove(); };
      var t = document.createElement('div');
      var em = document.createElement('em'); em.textContent = own ? (p.tag || 'From Nivesh Sahayak') : 'Sponsored';
      var b = document.createElement('b'); b.textContent = p.title;
      var s = document.createElement('span'); s.textContent = p.line || '';
      var u = document.createElement('u'); u.textContent = (p.cta || 'Learn more') + ' \u2192';
      t.appendChild(em); t.appendChild(b); t.appendChild(s); t.appendChild(u);
      a.appendChild(img); a.appendChild(t);
      slot.appendChild(a); slot.hidden = false;
    }).catch(function () {});
  }
})();
