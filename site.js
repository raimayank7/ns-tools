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
  // One sponsor card on tool, guide and how-to pages and on the home page after the tool list (never on legal or contact pages).
  var slot = document.querySelector('[data-sponsor]');
  if (slot) {
    var india = false;
    try { india = /Asia\/(Kolkata|Calcutta)/.test(Intl.DateTimeFormat().resolvedOptions().timeZone); } catch (e) {}
    fetch('https://share.groupchaton.com/promos.json').then(function (r) { return r.json(); }).then(function (d) {
      var list = (d.promos || d).filter(function (p) {
        if (p.own && p.family !== 'designs') return false;
        if (p.family && p.family !== 'designs') return false;
        if (/billing|accounting|invoic|gst software|tally|vyapar|khatabook|mybillbook|zoho books|busy software/i.test((p.title || '') + ' ' + (p.line || '') + ' ' + p.href)) return false;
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
      img.src = p.imgs[Math.floor(Math.random() * p.imgs.length)]; img.alt = '';
      var t = document.createElement('div');
      var em = document.createElement('em'); em.textContent = own ? (p.tag || 'From Nivesh Sahayak') : 'Sponsored';
      var b = document.createElement('b'); b.textContent = p.title;
      var s = document.createElement('span'); s.textContent = p.line || '';
      var u = document.createElement('u'); u.textContent = (p.cta || 'Learn more') + ' \u2192';
      t.appendChild(em); t.appendChild(b); t.appendChild(s); t.appendChild(u);
      a.appendChild(img); a.appendChild(t);
      img.onerror = function () { slot.hidden = true; slot.textContent = ''; };
      img.onload = function () { slot.hidden = false; };
      var pr = document.createElement('p'); pr.className = 'pk-promo';
      pr.innerHTML = 'Want your business on this card? <a href="https://promo.niveshsahayak.in/" target="_blank" rel="noopener">Promote your business</a>';
      slot.appendChild(a); slot.appendChild(pr);
    }).catch(function () {});
  }
  // the tool's contents list starts closed on phones (the page comes first)
  var toc = document.querySelector('.toc details');
  if (toc && window.matchMedia('(max-width:960px)').matches) toc.open = false;
  // Tools menu: close when clicking elsewhere or pressing Escape
  var tm = document.querySelector('.tmenu');
  if (tm) {
    document.addEventListener('click', function (e) { if (tm.open && !tm.contains(e.target)) tm.open = false; });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && tm.open) { tm.open = false; tm.querySelector('summary').focus(); } });
  }
  function words(q) { return q.toLowerCase().split(/[^a-z0-9\u0900-\u0d7f]+/).filter(function (w) { return w.length > 1; }); }
  // letters and digits only, so "gstr2b" finds "GSTR-2B", "wifi" finds "Wi-Fi" and "nsclip" finds "NS Clip"
  function sq(s) { return s.toLowerCase().replace(/[^a-z0-9\u0900-\u0d7f]+/g, ''); }
  function has(t, tc, v) { return t.indexOf(v) >= 0 || (v.length > 2 && tc.indexOf(v) >= 0); }
  // "Which tool do I need?": hide rows that do not match what is typed
  var fq = document.querySelector('[data-finder]');
  if (fq) {
    var rows = fq.closest('section').querySelectorAll('tbody tr'), none = document.querySelector('[data-finder-none]');
    fq.addEventListener('input', function () {
      var w = words(fq.value), shown = 0;
      rows.forEach(function (r) {
        var t = r.textContent.toLowerCase(), tc = sq(t), ok = w.every(function (x) { return t.indexOf(x) >= 0 || t.indexOf(x.replace(/s$/, '')) >= 0 || has(t, tc, x); });
        r.classList.toggle('finder-hide', !ok); if (ok) shown++;
      });
      if (none) none.hidden = shown > 0;
    });
  }
  // search page: every tool page, guide and how-to (search.json made by build.py)
  var res = document.querySelector('[data-results]');
  if (res) {
    var q = new URLSearchParams(location.search).get('q') || '', box = document.getElementById('sq');
    if (box) box.value = q;
    var w = words(q), pop = document.querySelector('[data-popular]');
    if (pop) pop.hidden = w.length > 0;
    if (w.length) fetch('/search.json').then(function (r) { return r.json(); }).then(function (idx) {
      var hits = idx.map(function (p) {
        var t = p.t.toLowerCase(), d = p.d.toLowerCase(), x = p.x.toLowerCase(), k = p.k.toLowerCase(), sc = 0,
            tc = sq(t), dc = sq(d), xc = sq(x), kc = sq(k);
        for (var i = 0; i < w.length; i++) {
          var v = w[i], s = (has(t, tc, v) ? 6 : 0) + (has(k, kc, v) ? 3 : 0) + (has(d, dc, v) ? 3 : 0) + (has(x, xc, v) ? 1 : 0);
          if (!s) return null; sc += s;
        }
        return { p: p, s: sc };
      }).filter(Boolean).sort(function (a, b) { return b.s - a.s; }).slice(0, 40);
      hits.forEach(function (h) {
        var li = document.createElement('li'), a = document.createElement('a'), sm = document.createElement('small'), pp = document.createElement('p');
        a.href = h.p.u; a.textContent = h.p.t; sm.textContent = h.p.k || 'Nivesh Sahayak Tools'; pp.textContent = h.p.d.replace(/^[^:]+: /, '');
        li.appendChild(a); li.appendChild(sm); li.appendChild(pp); res.appendChild(li);
      });
      var n = document.querySelector('[data-none]'); if (n) n.hidden = hits.length > 0;
    }).catch(function () {});
  }
  // catalog: category tabs and the header search filter the tool cards on the home page.
  // Filtered = the featured banner hides, so the results sit right under the tabs (owner: no scrolling to see them).
  var grid = document.querySelector('[data-grid]');
  if (grid) {
    var cards = [].slice.call(grid.querySelectorAll('.card')), rowsEl = [].slice.call(grid.querySelectorAll('[data-row]')), tabs = [].slice.call(document.querySelectorAll('.pills [data-cat]')),
        hs = document.querySelector('[data-hsearch]'), cnt = document.querySelector('[data-count]'), cname = document.querySelector('[data-cat-name]'),
        feat = document.querySelector('[data-slides]'), noneC = document.querySelector('[data-none-cards]'), kinds = document.getElementById('kinds'), cat = '';
    var names = {}; tabs.forEach(function (t) { names[t.dataset.cat] = t.textContent; });
    var reveal = function () {  // keep the tabs and the first results on screen
      // the filtered list is short and starts right under the heading: go to the top, so the category bar is never under the header
      window.scrollTo(0, 0);
    };
    var apply = function () {
      var w = hs ? words(hs.value) : [], n = 0, filtered = !!cat || w.length > 0;
      cards.forEach(function (c) {
        var ok = (!cat || c.dataset.g === cat) && w.every(function (x) { return c.dataset.s.indexOf(x) >= 0 || (x.length > 2 && sq(c.dataset.s).indexOf(x) >= 0); });
        c.hidden = !ok; if (ok) n++;
      });
      if (feat) feat.hidden = filtered;
      grid.classList.toggle('filtering', filtered); grid.classList.toggle('by-cat', !!cat);   // filtered: the rows become one grid of matching tools
      rowsEl.forEach(function (r) { r.hidden = filtered && !r.querySelector('.card:not([hidden])'); });
      var hc = document.getElementById('tools'); if (hc) hc.hidden = !filtered;
      if (cname) cname.textContent = cat ? names[cat] : (w.length ? 'Tools for "' + hs.value.trim() + '"' : 'All tools');
      if (cnt) cnt.textContent = filtered ? n + (n === 1 ? ' tool' : ' tools') : n;
      if (noneC) noneC.hidden = n > 0;
    };
    var pick = function (g) {
      cat = names.hasOwnProperty(g) ? g : '';
      tabs.forEach(function (t) { var on = t.dataset.cat === cat; t.classList.toggle('on', on); if (on) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current'); });
      apply();
    };
    var fromUrl = function () {
      var m = location.hash.match(/^#g-(\w+)/), q = new URLSearchParams(location.search).get('q');
      if (hs && q !== null && hs.value !== q) hs.value = q;
      pick(m ? m[1] : '');
      if (m || q) { reveal(); setTimeout(reveal, 0); }   // the rows' ids are row-..., so the browser does not jump by itself
    };
    tabs.forEach(function (t) {
      t.addEventListener('click', function (e) {
        e.preventDefault();
        if (t.dataset.cat === cat) return;
        history.pushState(null, '', location.pathname + location.search + (t.dataset.cat ? '#g-' + t.dataset.cat : ''));
        pick(t.dataset.cat);
        if (cat) { reveal(); return; }
        // back to All tools: the banner returns, so go to the start of the list
        var hd = document.querySelector('.hd'), top = hd ? hd.getBoundingClientRect().bottom : 0, hh = document.getElementById('tools');
        if (hh) window.scrollTo(0, window.pageYOffset + hh.getBoundingClientRect().top - top - 10);
      });
    });
    grid.querySelectorAll('[data-cat-link]').forEach(function (a) { a.addEventListener('click', function (e) { var p = document.querySelector('.pills [data-cat="' + a.dataset.catLink + '"]'); if (p) { e.preventDefault(); p.click(); } }); });
    if (hs) hs.addEventListener('input', function () {
      var q = hs.value.trim(), u = location.pathname + (q ? '?q=' + encodeURIComponent(q) : '') + location.hash;
      history.replaceState(null, '', u); apply(); if (q) reveal();
    });
    window.addEventListener('popstate', fromUrl);
    fromUrl();
  }
})();
// picture strip on tool pages: arrows, and it moves on by itself every 4 s (pauses while hovered, touched,
// in use by the keyboard, scrolled by hand, off screen or in a hidden tab; never with reduced motion)
(function(){
  document.querySelectorAll('.strip-wrap').forEach(function(w){
    var s=w.querySelector('.strip'),pv=w.querySelector('.strip-btn.prev'),nx=w.querySelector('.strip-btn.next');
    if(!s||!pv||!nx)return;
    var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    var hold=false,seen=true,until=0;
    function pics(){return Array.prototype.slice.call(s.querySelectorAll('img'))}
    function atEnd(){return s.scrollLeft+s.clientWidth>=s.scrollWidth-4}
    function mark(){var none=s.scrollWidth<=s.clientWidth+4;pv.disabled=none||s.scrollLeft<=4;nx.disabled=none;w.classList.toggle('one',none)}
    function go(dir){
      var L=s.getBoundingClientRect().left,x=s.scrollLeft,t=null;
      if(dir>0){if(atEnd()){s.scrollTo({left:0});return}
        pics().some(function(i){var o=i.getBoundingClientRect().left-L+x;if(o>x+4){t=o;return true}});}
      else{pics().forEach(function(i){var o=i.getBoundingClientRect().left-L+x;if(o<x-4)t=o});if(t===null)t=0}
      if(t!==null)s.scrollTo({left:Math.max(0,t-2)});
    }
    function rest(ms){until=Date.now()+(ms||8000)}
    pv.addEventListener('click',function(){rest();go(-1)});
    nx.addEventListener('click',function(){rest();go(1)});
    ['mouseenter','focusin','touchstart','pointerdown'].forEach(function(e){w.addEventListener(e,function(){hold=true},{passive:true})});
    ['mouseleave','focusout','touchend'].forEach(function(e){w.addEventListener(e,function(){hold=false;rest(4000)},{passive:true})});
    s.addEventListener('wheel',function(){rest()},{passive:true});
    s.addEventListener('scroll',mark,{passive:true});s.addEventListener('keydown',function(){rest()});
    if('IntersectionObserver' in window)new IntersectionObserver(function(es){seen=es[0].isIntersecting}).observe(s);
    window.addEventListener('resize',mark);s.querySelectorAll('img').forEach(function(i){i.addEventListener('load',mark)});
    mark();
    if(calm)return;
    setInterval(function(){
      if(hold||!seen||document.hidden||Date.now()<until||s.scrollWidth<=s.clientWidth+4)return;
      go(1);
    },4000);
  });
})();
// featured banner on the home page: changes every 6 s (pauses while hovered, focused, off screen or in a hidden tab; never with reduced motion); dots pick one
(function(){
  var w=document.querySelector('[data-slides]');if(!w)return;
  var sl=[].slice.call(w.querySelectorAll('[data-slide]')),dots=[].slice.call(w.querySelectorAll('[data-dot]')),i=0,hold=false,seen=true,until=0;
  if(sl.length<2)return;
  function show(n){i=(n+sl.length)%sl.length;sl.forEach(function(s,j){s.hidden=j!==i;s.classList.toggle('on',j===i)});dots.forEach(function(d,j){if(j===i)d.setAttribute('aria-current','true');else d.removeAttribute('aria-current')})}
  dots.forEach(function(d,j){d.addEventListener('click',function(){until=Date.now()+12000;show(j)})});
  ['mouseenter','focusin','touchstart'].forEach(function(e){w.addEventListener(e,function(){hold=true},{passive:true})});
  ['mouseleave','focusout','touchend'].forEach(function(e){w.addEventListener(e,function(){hold=false;until=Date.now()+3000},{passive:true})});
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){seen=es[0].isIntersecting}).observe(w);
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  setInterval(function(){if(hold||!seen||document.hidden||w.hidden||Date.now()<until)return;show(i+1)},6000);
})();