/* Acabado visual: raíl de secciones, inclinación de tarjetas, foco de luz. Sin librerías. */
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches;
  // raíl
  var S = [['inicio', 'Inicio'], ['servicios', 'Servicios'], ['proceso', 'Proceso'], ['terreno', 'Terreno'], ['medios', 'Equipos'], ['giro', 'Equipo 3D'], ['proyectos', 'Proyectos'], ['cobertura', 'Cobertura'], ['por-que', 'Por qué'], ['nosotros', 'Nosotros'], ['contacto', 'Contacto']];
  var rail = document.createElement('nav'); rail.className = 'rail'; rail.setAttribute('aria-label', 'Secciones');
  S.forEach(function (s) { if (!document.getElementById(s[0])) return; var a = document.createElement('a'); a.href = '#' + s[0]; a.setAttribute('aria-label', s[1]); a.innerHTML = '<span>' + s[1] + '</span>'; a.dataset.id = s[0]; rail.appendChild(a); });
  document.body.appendChild(rail);
  if ('IntersectionObserver' in window) {
    var on = {}, io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) on[e.target.id] = e.intersectionRatio; else delete on[e.target.id]; });
      var best = '', bv = -1; for (var k in on) if (on[k] > bv) { bv = on[k]; best = k; }
      [].forEach.call(rail.children, function (a) { a.classList.toggle('is-on', a.dataset.id === best); });
    }, { rootMargin: '-40% 0px -40% 0px', threshold: [0, .25, .6, 1] });
    [].forEach.call(rail.children, function (a) { io.observe(document.getElementById(a.dataset.id)); });
  }

  // partículas que viajan por las rutas del mapa
  (function () {
    var map = document.getElementById('map'); if (!map || reduce) return;
    var svg = map.querySelector('svg'), routes = svg ? [].slice.call(svg.querySelectorAll('.map__r')) : []; if (!routes.length) return;
    var NS = 'http://www.w3.org/2000/svg', dots = routes.map(function (r, i) { var c = document.createElementNS(NS, 'circle'); c.setAttribute('r', '2.4'); c.setAttribute('class', 'map__dot'); c.style.opacity = 0; svg.appendChild(c); return { c: c, r: r, len: r.getTotalLength ? r.getTotalLength() : 0, off: i * .13 }; });
    var live = false, t0 = performance.now();
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { live = es[0].isIntersecting && map.classList.contains('is-in'); }, { threshold: .3 }).observe(map);
    (function loop(now) {
      if (live || map.classList.contains('is-in')) dots.forEach(function (d) {
        if (!d.len) return; var k = (((now - t0) / 3800 + d.off) % 1), p = d.r.getPointAtLength(d.len * k);
        d.c.setAttribute('cx', p.x); d.c.setAttribute('cy', p.y); d.c.style.opacity = (Math.sin(k * Math.PI) * .95).toFixed(2);
      });
      requestAnimationFrame(loop);
    })(t0);
  })();
  if (reduce || !fine) return;
  // inclinación 3D de tarjetas
  var sel = '.card, .sector, .stat, .ct__card, .fleet__item, .pstep';
  [].forEach.call(document.querySelectorAll(sel), function (el) {
    el.classList.add('tilt');
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.classList.add('is-tilting'); el.style.setProperty('--mx', x * 100 + '%'); el.style.setProperty('--my', y * 100 + '%');
      el.style.transform = 'perspective(900px) rotateX(' + ((.5 - y) * 5).toFixed(2) + 'deg) rotateY(' + ((x - .5) * 6).toFixed(2) + 'deg) translateZ(0)';
    });
    el.addEventListener('pointerleave', function () { el.classList.remove('is-tilting'); el.style.transform = ''; });
  });
  // foco de luz en secciones oscuras
  [].forEach.call(document.querySelectorAll('.section--dark'), function (sec) {
    var sp = document.createElement('div'); sp.className = 'spot'; sec.insertBefore(sp, sec.firstChild);
    sec.addEventListener('pointermove', function (e) { var r = sec.getBoundingClientRect(); sp.style.setProperty('--sx', (e.clientX - r.left) + 'px'); sp.style.setProperty('--sy', (e.clientY - r.top) + 'px'); });
  });
  // botones magnéticos
  [].forEach.call(document.querySelectorAll('.btn--primary'), function (b) {
    b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .12).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * .18).toFixed(1) + 'px)'; });
    b.addEventListener('pointerleave', function () { b.style.transform = ''; });
  });
})();
