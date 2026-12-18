/* Efectos visuales extra. Sin librerías. */
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var fine = window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches;

  /* 1. Indicador de profundidad */
  var prog = document.querySelector('.progress');
  if (prog) {
    var d = document.createElement('div'); d.id = 'depth'; d.setAttribute('aria-hidden', 'true');
    d.innerHTML = '<div class="d__tag"><small>Prof.</small><b id="depthN">0,0</b> m</div>';
    document.body.appendChild(d);
    var n = d.querySelector('#depthN'), MAXD = 42, tk = false;
    var upd = function () {
      tk = false; var h = document.documentElement.scrollHeight - innerHeight, p = h > 0 ? Math.min(1, Math.max(0, scrollY / h)) : 0;
      d.style.setProperty('--pg', p); n.textContent = (p * MAXD).toFixed(1).replace('.', ',');
    };
    addEventListener('scroll', function () { if (!tk) { tk = true; requestAnimationFrame(upd); } }, { passive: true }); addEventListener('resize', upd); upd();
  }

  /* 2. Tarjetas: brillo + relieve */
  var cards = $$('.card, .sector, .pstep, .fleet__item, .stat, .why > li, .photo');
  cards.forEach(function (c) {
    c.classList.add('fx-card');
    if (!fine) return;
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty('--mx', (x * 100) + '%'); c.style.setProperty('--my', (y * 100) + '%');
      if (!reduce) { c.style.setProperty('--ry', ((x - .5) * 6).toFixed(2) + 'deg'); c.style.setProperty('--rx', ((.5 - y) * 5).toFixed(2) + 'deg'); }
    });
    c.addEventListener('pointerleave', function () { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
  });
  /* escalonado en rejillas */
  $$('.why, .sectors, .cards, .gallery, .fleet').forEach(function (g) { g.classList.add('fx-stag'); Array.prototype.forEach.call(g.children, function (ch, i) { ch.style.setProperty('--i', i); }); });

  /* 3. Botones magnéticos */
  if (fine && !reduce) $$('.btn--primary, .nav__cta').forEach(function (b) {
    b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .12).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * .22).toFixed(1) + 'px)'; });
    b.addEventListener('pointerleave', function () { b.style.transform = ''; });
  });

  /* 4. Cabecera que se oculta al bajar + menú con sección activa */
  var hd = document.querySelector('.header'), lastY = scrollY;
  if (hd) addEventListener('scroll', function () {
    var y = scrollY; if (document.body.classList.contains('menu-open')) return;
    hd.classList.toggle('is-away', y > lastY + 4 && y > 500); if (y < lastY - 4 || y < 500) hd.classList.remove('is-away'); lastY = y;
  }, { passive: true });
  var links = $$('.nav a[href^="#"]'), map = {};
  links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { links.forEach(function (a) { a.classList.remove('is-active'); }); var a = map[e.target.id]; if (a) a.classList.add('is-active'); } }); }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }

  /* 5. Logo 3D que sigue al ratón */
  var lv = document.getElementById('logoVideo'), hero = document.getElementById('inicio');
  if (lv && hero && fine && !reduce) {
    var box = lv.parentElement; box.classList.add('fx-par');
    hero.addEventListener('pointermove', function (e) { var r = hero.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; box.style.setProperty('--px', (x * 22).toFixed(1) + 'px'); box.style.setProperty('--py', (y * 16).toFixed(1) + 'px'); box.style.setProperty('--pr', (x * 3).toFixed(2) + 'deg'); });
    hero.addEventListener('pointerleave', function () { box.style.setProperty('--px', '0px'); box.style.setProperty('--py', '0px'); box.style.setProperty('--pr', '0deg'); });
  }

  /* 6. Polvo ámbar en la portada */
  if (hero && !reduce) {
    var cv = document.createElement('canvas'); cv.id = 'fxDust'; cv.setAttribute('aria-hidden', 'true'); hero.appendChild(cv);
    var cx = cv.getContext('2d'), W = 0, H = 0, P = [], vis = true, dpr = Math.min(devicePixelRatio || 1, 2);
    var size = function () { W = hero.clientWidth; H = hero.clientHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    var mk = function (init) { return { x: Math.random() * W, y: init ? Math.random() * H : H + 10, r: .6 + Math.random() * 1.8, v: .12 + Math.random() * .4, s: Math.random() * 6.28, a: .15 + Math.random() * .5 }; };
    size(); for (var i = 0; i < (innerWidth < 700 ? 22 : 46); i++) P.push(mk(true));
    addEventListener('resize', size);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis) requestAnimationFrame(tick); }).observe(hero);
    var tt = 0;
    function tick(t) {
      if (!vis) return; tt = t; cx.clearRect(0, 0, W, H);
      for (var k = 0; k < P.length; k++) { var p = P[k]; p.y -= p.v; p.x += Math.sin(t / 1800 + p.s) * .25; if (p.y < -10) P[k] = mk(false);
        cx.beginPath(); cx.fillStyle = 'rgba(242,161,0,' + p.a + ')'; cx.arc(p.x, p.y, p.r, 0, 6.283); cx.fill(); }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
})();
