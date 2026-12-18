/* Excavación por capas, giro 360° fluido y mapa. Sin librerías. */
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var NS = 'http://www.w3.org/2000/svg';

  /* =====================================================================
     1. EXCAVACIÓN POR CAPAS
     ===================================================================== */
  var track = $('#digTrack'), svg = $('#digSvg');
  if (track && svg) {
    var Y0 = 92, PX = 11.4, MAXD = 42, X0 = 76, X1 = 336, HX = 206, CX = 398, CW = 54;
    var LAY = [
      { a: 0, b: 2, n: 'Relleno y suelo vegetal', s: 'Relleno', c: '#a98c5e', p: 'pRel',
        t: 'Rellenos y suelo vegetal', d: 'Empezamos atravesando la capa superficial. <b>Medimos su espesor</b> y recogemos la primera muestra: un relleno mal compactado puede asentar.', chips: ['Perforación a rotación', 'Primera muestra'] },
      { a: 2, b: 8, n: 'Arcillas', s: 'Arcillas', c: '#9a6a43', p: 'pArc',
        t: 'Arcillas', d: 'Con el <b>ensayo SPT</b> medimos la resistencia golpeando un tomamuestras, y sacamos <b>muestras inalteradas (M.I.)</b> para el laboratorio. Dicen cuánto puede asentar el terreno.', chips: ['SPT', 'Muestra inalterada (M.I.)', 'Ensayos de laboratorio'] },
      { a: 8, b: 18, n: 'Arenas y gravas', s: 'Arenas y gravas', c: '#c8ab74', p: 'pAre',
        t: 'Arenas y gravas', d: 'Aquí aparece el <b>nivel freático</b>: el agua condiciona la excavación y la cimentación. Se anota su profundidad y se toman muestras para clasificar el terreno.', chips: ['Nivel freático', 'Muestras', 'Granulometría'] },
      { a: 18, b: 30, n: 'Margas', s: 'Margas', c: '#7d8087', p: 'pMar',
        t: 'Margas', d: 'Pasamos a <b>testigo continuo</b>: una corona extrae el terreno en cilindros que se ordenan en cajas, se describen y se pueden ensayar.', chips: ['Testigo continuo', 'Caja de testigos', 'Descripción geológica'] },
      { a: 30, b: 42, n: 'Roca caliza', s: 'Roca caliza', c: '#555b63', p: 'pCal',
        t: 'Roca caliza', d: 'En roca medimos la permeabilidad con el <b>ensayo Lugeon</b>. Al terminar, instalamos el <b>piezómetro</b> para vigilar el agua del terreno en el tiempo.', chips: ['Ensayo Lugeon', 'Permeabilidad', 'Piezómetro'] }
    ];
    var EV = [[1, 'Muestra', 'Muestra'], [3, 'SPT', 'SPT'], [5.5, 'M.I.', 'Muestra inalterada'], [7.5, 'SPT', 'SPT'], [10.5, 'Muestra', 'Muestra'], [14, 'SPT', 'SPT'], [18.5, 'Testigo', 'Testigo continuo'], [24, 'Testigo', 'Testigo continuo'], [29, 'Testigo', 'Testigo continuo'], [33, 'Lugeon', 'Ensayo Lugeon'], [38, 'Lugeon', 'Ensayo Lugeon'], [41.2, 'Piezómetro', 'Piezómetro']];
    var WT = 9.4, TS = PX * 3;
    function y(d) { return Y0 + d * PX; }
    function layerOf(d) { var i = 0; for (var k = 0; k < LAY.length; k++) if (d >= LAY[k].a) i = k; return i; }

    /* ---- construir el SVG ---- */
    var h = '';
    h += '<defs>' +
      '<pattern id="pRel" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#a98c5e"/><rect x="2" y="3" width="4" height="3" fill="#7d6540"/><rect x="10" y="9" width="3" height="3" fill="#cdb98f"/><circle cx="12" cy="3" r="1.3" fill="#6f5a38"/><circle cx="4" cy="12" r="1.2" fill="#d8c79f"/></pattern>' +
      '<pattern id="pArc" width="24" height="10" patternUnits="userSpaceOnUse"><rect width="24" height="10" fill="#9a6a43"/><path d="M0 3q6 -2 12 0t12 0M0 8q6 -2 12 0t12 0" stroke="#7d5232" stroke-width="1" fill="none" opacity=".7"/><circle cx="7" cy="6" r=".8" fill="#b88458"/></pattern>' +
      '<pattern id="pAre" width="26" height="22" patternUnits="userSpaceOnUse"><rect width="26" height="22" fill="#c8ab74"/><circle cx="4" cy="4" r="1.1" fill="#e6d3a3"/><circle cx="15" cy="8" r="1.4" fill="#e9d9b0"/><circle cx="22" cy="3" r="1" fill="#b99857"/><circle cx="9" cy="16" r="1.2" fill="#b99857"/><ellipse cx="19" cy="17" rx="3" ry="2" fill="#9c9a94"/><ellipse cx="6" cy="10" rx="2.4" ry="1.7" fill="#aaa79f"/></pattern>' +
      '<pattern id="pMar" width="48" height="16" patternUnits="userSpaceOnUse"><rect width="48" height="16" fill="#7d8087"/><rect y="0" width="48" height="3" fill="#8e9197"/><rect y="9" width="48" height="2" fill="#6b6e75"/><path d="M0 14l10 -1 12 1 14 -1 12 1" stroke="#5d6066" fill="none"/></pattern>' +
      '<pattern id="pCal" width="64" height="40" patternUnits="userSpaceOnUse"><rect width="64" height="40" fill="#555b63"/><path d="M0 12l30 -2 34 3M0 29l22 2 42 -3M30 10l-3 19M50 13l3 15" stroke="#3c4248" stroke-width="1.4" fill="none"/><path d="M8 4l10 3M40 22l12 -2M14 35l9 -3" stroke="#6b727b" stroke-width="1" fill="none"/></pattern>' +
      '<linearGradient id="gCore" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".35" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>' +
      '<radialGradient id="gGlow"><stop offset="0" stop-color="#ffd37a" stop-opacity=".95"/><stop offset="1" stop-color="#f2a100" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2a38"/><stop offset="1" stop-color="#3a5368"/></linearGradient>' +
      '<clipPath id="dgClip"><rect x="' + X0 + '" y="' + Y0 + '" width="' + (X1 - X0) + '" height="' + (MAXD * PX) + '"/></clipPath></defs>';
    h += '<rect x="0" y="0" width="560" height="' + Y0 + '" fill="url(#gSky)" opacity=".55" rx="14"/>';
    h += '<g clip-path="url(#dgClip)">';
    LAY.forEach(function (L, i) { h += '<rect x="' + X0 + '" y="' + y(L.a).toFixed(1) + '" width="' + (X1 - X0) + '" height="' + ((L.b - L.a) * PX).toFixed(1) + '" fill="url(#' + L.p + ')"/><rect x="' + X0 + '" y="' + (y(L.b) - 1.5).toFixed(1) + '" width="' + (X1 - X0) + '" height="2" fill="#000" opacity=".25"/>'; });
    h += '<g id="dgWater" class="dg-water" opacity="0"><rect x="' + X0 + '" y="' + y(WT).toFixed(1) + '" width="' + (X1 - X0) + '" height="' + ((MAXD - WT) * PX).toFixed(1) + '" fill="#3b82c4" opacity=".2"/></g>';
    h += '<rect id="dgDim" x="' + X0 + '" y="' + Y0 + '" width="' + (X1 - X0) + '" height="' + (MAXD * PX) + '" fill="#0b0e10" opacity=".8"/>';
    h += '<rect id="dgFront" x="' + X0 + '" y="' + Y0 + '" width="' + (X1 - X0) + '" height="2" fill="#f2a100" opacity=".9"/>';
    h += '</g>';
    // nivel freático
    h += '<g id="dgWT" class="dg-water" opacity="0"><line x1="' + X0 + '" x2="' + X1 + '" y1="' + y(WT) + '" y2="' + y(WT) + '" stroke="#7fb8ee" stroke-width="1.4" stroke-dasharray="5 4"/><g clip-path="url(#dgClip)"><path class="dg-wave" d="M' + (X0 - 24) + ' ' + (y(WT) + 3) + 'q6 -4 12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0" stroke="#7fb8ee" stroke-width="1.2" fill="none" opacity=".8"/></g><text x="' + (X0 + 6) + '" y="' + (y(WT) - 5) + '" font-size="10" font-weight="700" fill="#9fd0ff" font-family="Inter,sans-serif" paint-order="stroke" stroke="#0b0e10" stroke-width="3">Nivel freático</text></g>';
    // regla de profundidad
    for (var t = 0; t <= MAXD; t += 5) h += '<g><line x1="' + (X0 - 9) + '" x2="' + X0 + '" y1="' + y(t) + '" y2="' + y(t) + '" stroke="#8d979e"/><text x="' + (X0 - 13) + '" y="' + (y(t) + 3.5) + '" text-anchor="end" class="dg-tk">' + t + ' m</text></g>';
    // nombres de capa
    LAY.forEach(function (L, i) { h += '<text class="dg-ln" data-i="' + i + '" x="' + (X0 + 8) + '" y="' + (y((L.a + L.b) / 2) + 4 + (i === 0 ? 2 : 0)).toFixed(1) + '">' + L.s + '</text>'; });
    // marco
    h += '<rect x="' + X0 + '" y="' + Y0 + '" width="' + (X1 - X0) + '" height="' + (MAXD * PX) + '" fill="none" stroke="#2c353d" stroke-width="1.5"/>';
    // columna de muestras / testigo
    h += '<text x="' + (CX + CW / 2) + '" y="' + (Y0 - 24) + '" text-anchor="middle" class="dg-ttl">Muestras</text><text x="' + (CX + CW / 2) + '" y="' + (Y0 - 12) + '" text-anchor="middle" class="dg-ttl">y testigo</text>';
    h += '<rect x="' + (CX - 6) + '" y="' + Y0 + '" width="' + (CW + 12) + '" height="' + (MAXD * PX) + '" rx="6" fill="#12181d" stroke="#2c353d"/>';
    for (var m = 0; m < MAXD; m++) {
      var L2 = LAY[layerOf(m + .5)], core = m >= 18, w = core ? CW : CW * .62, x = core ? CX : CX + (CW - w) / 2;
      h += '<g class="dg-seg" data-m="' + m + '"><rect x="' + x.toFixed(1) + '" y="' + (y(m) + .9).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + (PX - 1.8).toFixed(1) + '" rx="' + (core ? 3 : 5) + '" fill="' + L2.c + '"/>' + (core ? '<rect x="' + x + '" y="' + (y(m) + .9).toFixed(1) + '" width="' + w + '" height="' + (PX - 1.8).toFixed(1) + '" rx="3" fill="url(#gCore)"/><path d="M' + (x + 8) + ' ' + (y(m) + 3) + 'l9 ' + (PX - 6) + '" stroke="#000" stroke-opacity=".28"/>' : '<path d="M' + (x + 4) + ' ' + (y(m) + 4) + 'h' + (w - 8) + '" stroke="#fff" stroke-opacity=".25"/>') + '</g>';
    }
    // etiquetas de ensayo
    EV.forEach(function (E, k) {
      var yy = y(E[0]), w = E[1].length * 6.2 + 16;
      h += '<g class="dg-bd" data-k="' + k + '"><line x1="' + (HX + 6) + '" x2="' + (HX + 18) + '" y1="' + yy + '" y2="' + yy + '"/><rect x="' + (HX + 18) + '" y="' + (yy - 8) + '" rx="8" width="' + w.toFixed(0) + '" height="16"/><text x="' + (HX + 26) + '" y="' + (yy + 3.3) + '">' + E[1] + '</text></g>';
    });
    // pozo, varillaje y trépano
    h += '<rect id="dgHole" x="' + (HX - 6) + '" y="' + Y0 + '" width="12" height="0" fill="#07090b"/>';
    h += '<g id="dgRodG"><line id="dgRod" x1="' + HX + '" x2="' + HX + '" y1="62" y2="62" stroke="#dfe3e5" stroke-width="5.5"/><line id="dgJ" x1="' + HX + '" x2="' + HX + '" y1="62" y2="62" stroke="#5a636b" stroke-width="5.5" stroke-dasharray="1.6 ' + (TS - 1.6).toFixed(1) + '"/><line id="dgSpin" x1="' + (HX + 1.2) + '" x2="' + (HX + 1.2) + '" y1="62" y2="62" stroke="#ffffff" stroke-opacity=".7" stroke-width="1.2" stroke-dasharray="3 6"/>' +
      '<g id="dgBit"><circle r="16" fill="url(#gGlow)" opacity=".85"><animate attributeName="r" values="12;19;12" dur="1.1s" repeatCount="indefinite"/></circle><path d="M-7 0h14l-3.5 10h-7z" fill="#f2a100" stroke="#8f5d00"/><path d="M-4 3h8M-3 6.5h6" stroke="#fff" stroke-opacity=".6"/></g></g>';
    h += '<g id="dgChips"></g>';
    // montículo de detritus
    h += '<ellipse id="dgSpoil" cx="' + (HX + 26) + '" cy="' + (Y0 - 1) + '" rx="4" ry="2" fill="#a98c5e"/>';
    // equipo
    h += '<g id="dgRig"><rect x="0" y="' + (Y0 - 3) + '" width="560" height="3" fill="#35582a" opacity=".0"/>' +
      '<rect x="84" y="' + (Y0 - 15) + '" width="132" height="9" rx="2" fill="#e9eaea"/><rect x="84" y="' + (Y0 - 15) + '" width="132" height="2.5" fill="#f2a100"/>' +
      '<path d="M88 ' + (Y0 - 15) + 'v-14q0 -4 4 -4h18l8 11v7z" fill="#f4f4f2"/><path d="M96 ' + (Y0 - 28) + 'h11l5 8h-16z" fill="#456b8f"/>' +
      '<rect x="118" y="' + (Y0 - 31) + '" width="42" height="16" rx="2" fill="#f4f4f2"/><rect x="164" y="' + (Y0 - 26) + '" width="26" height="11" rx="2" fill="#2d5db8"/><rect x="118" y="' + (Y0 - 31) + '" width="42" height="3" fill="#2d5db8"/>' +
      '<g fill="#1a2026"><circle cx="102" cy="' + (Y0 - 5) + '" r="8"/><circle cx="148" cy="' + (Y0 - 5) + '" r="8"/><circle cx="170" cy="' + (Y0 - 5) + '" r="8"/></g><g fill="#9aa3a9"><circle cx="102" cy="' + (Y0 - 5) + '" r="3"/><circle cx="148" cy="' + (Y0 - 5) + '" r="3"/><circle cx="170" cy="' + (Y0 - 5) + '" r="3"/></g>' +
      '<g stroke="#cfd3d6" fill="none" stroke-width="2"><path d="M198 ' + (Y0 - 14) + 'V28M214 ' + (Y0 - 14) + 'V28"/><path d="M198 ' + (Y0 - 14) + 'L214 ' + (Y0 - 28) + 'L198 ' + (Y0 - 42) + 'L214 ' + (Y0 - 56) + 'L198 ' + (Y0 - 62) + '" stroke-width="1.3"/></g><rect x="195" y="22" width="22" height="7" rx="2" fill="#f2a100"/><rect x="199" y="54" width="14" height="16" rx="2" fill="#4a5560"/></g>';
    // piezómetro
    h += '<g id="dgPz" class="dg-pz"><rect x="' + (HX - 3) + '" y="' + (Y0 - 6) + '" width="6" height="' + (MAXD * PX + 6).toFixed(0) + '" rx="3" fill="none" stroke="#f2a100" stroke-width="1.6"/>' +
      Array.apply(null, Array(14)).map(function (_, q) { return '<path d="M' + (HX - 3) + ' ' + (y(35.5) + q * 5.2).toFixed(1) + 'h6" stroke="#f2a100" stroke-width="1.4"/>'; }).join('') +
      '<rect x="' + (HX - 6) + '" y="' + (Y0 - 10) + '" width="12" height="5" rx="1" fill="#f2a100"/><g><rect x="' + (HX + 18) + '" y="' + (Y0 - 34) + '" rx="8" width="112" height="17" fill="#f2a100"/><text x="' + (HX + 26) + '" y="' + (Y0 - 22.5) + '" font-size="10" font-weight="700" fill="#0b0e10" font-family="Inter,sans-serif">Piezómetro instalado</text></g></g>';
    svg.innerHTML = h;
    // detritos
    var cut = []; var cg = document.createElementNS(NS, 'g'); svg.appendChild(cg);
    for (var q = 0; q < 9; q++) { var ci = document.createElementNS(NS, 'circle'); ci.setAttribute('r', (1 + Math.random() * 1.6).toFixed(1)); ci.setAttribute('fill', '#a98c5e'); cg.appendChild(ci); cut.push({ el: ci, ph: Math.random() * 6.28, sp: .8 + Math.random() * 1.3, dx: 6 + Math.random() * 20 }); }

    /* ---- pasos (texto) ---- */
    var stepsEl = $('#digSteps'), steps = [];
    LAY.forEach(function (L, i) {
      var li = document.createElement('li'); li.className = 'dig__step';
      li.innerHTML = '<span class="dig__n">0' + (i + 1) + '</span><div class="dig__body"><h3>' + L.t + '<small>' + L.a + '–' + L.b + ' m</small></h3><div class="dig__more"><p>' + L.d + '</p><ul class="dig__chips">' + L.chips.map(function (c) { return '<li>' + c + '</li>'; }).join('') + '</ul></div><div class="dig__bar"><i></i></div></div>';
      stepsEl.appendChild(li); steps.push({ li: li, bar: li.querySelector('.dig__bar i') });
    });

    /* ---- referencias ---- */
    var el = function (id) { return document.getElementById(id); };
    var rod = el('dgRod'), jn = el('dgJ'), spin = el('dgSpin'), bit = el('dgBit'), hole = el('dgHole'), dim = el('dgDim'), front = el('dgFront'), spoil = el('dgSpoil'), wat = el('dgWater'), wt = el('dgWT'), pz = el('dgPz'), rodG = el('dgRodG');
    var tM = el('digM'), tL = el('digL'), tE = el('digE'), hint = el('digHint'), cta = el('digCta');
    var lns = svg.querySelectorAll('.dg-ln'), segs = svg.querySelectorAll('.dg-seg'), bds = svg.querySelectorAll('.dg-bd');
    var target = 0, cd = 0, li = -1, running = false, tt0 = 0;

    function readTarget() { var r = track.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight), 0, 1); target = clamp((p - .02) / .94, 0, 1) * MAXD; }
    function paint(d, time) {
      var yb = y(d), done = d >= 41.3;
      rod.setAttribute('y2', yb); jn.setAttribute('y2', yb); spin.setAttribute('y2', yb);
      spin.style.strokeDashoffset = -((time / 40) % 18);
      bit.setAttribute('transform', 'translate(' + HX + ' ' + yb + ')');
      rodG.style.opacity = done ? 0 : 1; rodG.style.transition = 'opacity .5s';
      hole.setAttribute('height', Math.max(0, yb - Y0));
      dim.setAttribute('y', yb); dim.setAttribute('height', Math.max(0, MAXD * PX - d * PX)); front.setAttribute('y', yb - 1);
      var L = layerOf(d), col = LAY[L].c;
      spoil.setAttribute('rx', (4 + d * .62).toFixed(1)); spoil.setAttribute('ry', (2 + d * .16).toFixed(1)); spoil.setAttribute('fill', col);
      cut.forEach(function (c) {
        var k = ((time / 1000) * c.sp + c.ph) % 1, a = d > .2 && !done;
        c.el.setAttribute('cx', HX + 8 + c.dx * k); c.el.setAttribute('cy', Y0 - 4 - Math.sin(k * Math.PI) * (16 + d * .3)); c.el.setAttribute('fill', col); c.el.style.opacity = a ? (1 - k) : 0;
      });
      wat.style.opacity = d >= WT ? 1 : 0; wt.style.opacity = d >= WT ? 1 : 0;
      pz.classList.toggle('is-on', done);
      for (var i = 0; i < segs.length; i++) segs[i].classList.toggle('is-on', d >= i + 1);
      var last = -1;
      for (var k = 0; k < bds.length; k++) { var on = d >= EV[k][0]; bds[k].classList.toggle('is-on', on); if (on) last = k; }
      tM.textContent = d.toFixed(1).replace('.', ',');
      if (L !== li) {
        li = L; tL.textContent = LAY[L].s;
        lns.forEach(function (n, j) { n.classList.toggle('is-on', j === L); });
        steps.forEach(function (s, j) { s.li.classList.toggle('is-on', j === L); s.li.classList.toggle('is-done', j < L); });
      }
      tE.textContent = last >= 0 ? EV[last][2] + ' · ' + EV[last][0].toString().replace('.', ',') + ' m' : '—';
      steps.forEach(function (s, j) { s.bar.style.width = (clamp((d - LAY[j].a) / (LAY[j].b - LAY[j].a), 0, 1) * 100).toFixed(0) + '%'; });
      hint.classList.toggle('is-off', d > .6); cta.classList.toggle('is-on', done);
    }
    function loop(now) {
      var diff = target - cd; cd += reduce ? diff : diff * .1; if (Math.abs(diff) < .004) cd = target;
      paint(cd, now); if (visible) requestAnimationFrame(loop);
    }
    var visible = false;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) { readTarget(); requestAnimationFrame(loop); } }, { rootMargin: '100px' }).observe(track); else { visible = true; requestAnimationFrame(loop); }
    addEventListener('scroll', readTarget, { passive: true }); addEventListener('resize', readTarget); readTarget(); cd = target; paint(cd, 0);
  }

  /* =====================================================================
     2. GIRO 360° (canvas con fundido entre vistas + inercia)
     ===================================================================== */
  var g = document.getElementById('g360');
  if (g) {
    var N = +g.getAttribute('data-n'), SRC = g.getAttribute('data-src'), cv = $('#g360cv'), cx = cv.getContext('2d'), stage = $('.g360__stage', g), rng = $('#g360r'), load = $('#g360load'), hint2 = $('#g360hint'), autoB = $('#g360a');
    var frames = [], loaded = 0, started = false, ang = 0, vel = 0, auto = !reduce, AUTO = 5.2, vis = false, drag = false, tween = null, lastT = 0, lastDraw = -1, W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, 2), ZOOM = 1.34;
    autoB.setAttribute('aria-pressed', auto);
    function url(i) { return SRC.replace('%n', ('00' + i).slice(-3)); }
    function size() { W = stage.clientWidth; H = stage.clientHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); lastDraw = -1; }
    function img(i) { var f = frames[i]; return f && f.complete && f.naturalWidth ? f : null; }
    function put(f, alpha) {
      var sw = f.naturalWidth, sh = f.naturalHeight, k = Math.max(W / sw, H / sh) * ZOOM;
      cx.globalAlpha = alpha; cx.drawImage(f, W / 2 - sw * k / 2, H * .64 - sh * k * .64, sw * k, sh * k);
    }
    function draw() {
      var a = ((ang % N) + N) % N, i0 = Math.floor(a), f = a - i0, i1 = (i0 + 1) % N;
      if (Math.abs(a - lastDraw) < .0005) return; lastDraw = a;
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
      var A = img(i0), B = img(i1);
      if (A) put(A, 1); else if (B) put(B, 1);
      if (A && B && f > .015) put(B, f);
      cx.globalAlpha = 1; rng.value = Math.round(a) % N;
    }
    function preload() {
      if (started) return; started = true; size();
      for (var i = 0; i < N; i++) { (function (i) { var im = new Image(); im.onload = im.onerror = function () { loaded++; lastDraw = -1; if (loaded >= N * .7) load.classList.add('is-off'); }; im.src = url(i); frames[i] = im; })(i); }
    }
    function frame(t) {
      if (!vis) return; var dt = Math.min(.05, (t - lastT) / 1000 || .016); lastT = t;
      if (tween) {
        var k = clamp((t - tween.t0) / tween.dur, 0, 1), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; ang = tween.a + tween.d * e; if (k >= 1) { tween = null; vel = 0; }
      } else if (!drag) {
        var tg = auto ? AUTO : 0; vel += (tg - vel) * (1 - Math.exp(-dt * (auto ? 2.2 : 3.2))); ang += vel * dt;
      }
      draw(); requestAnimationFrame(frame);
    }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis) { preload(); lastT = performance.now(); requestAnimationFrame(frame); } }, { rootMargin: '300px' }).observe(g); else { preload(); vis = true; requestAnimationFrame(frame); }
    addEventListener('resize', size);
    function off() { auto = false; autoB.setAttribute('aria-pressed', 'false'); hint2.classList.add('is-off'); }
    var px0 = 0, a0 = 0, lx = 0, lt = 0, v = 0;
    stage.addEventListener('pointerdown', function (e) { drag = true; tween = null; px0 = lx = e.clientX; a0 = ang; lt = performance.now(); v = 0; vel = 0; stage.setPointerCapture(e.pointerId); off(); });
    stage.addEventListener('pointermove', function (e) {
      if (!drag) return; var now = performance.now(), dx = e.clientX - lx; ang = a0 - (e.clientX - px0) / stage.clientWidth * N * 1.0;
      var dtm = Math.max(1, now - lt) / 1000; v = v * .6 + (-dx / stage.clientWidth * N / dtm) * .4; lx = e.clientX; lt = now;
    });
    function end() { if (!drag) return; drag = false; vel = clamp(v, -60, 60); }
    stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
    stage.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') { off(); vel = -14; } if (e.key === 'ArrowRight') { off(); vel = 14; } });
    rng.addEventListener('input', function () { off(); tween = null; vel = 0; ang = +rng.value; });
    function go(to) { off(); var d = ((to - ang) % N + N + N / 2) % N - N / 2; tween = { t0: performance.now(), dur: reduce ? 1 : 300 + Math.min(900, Math.abs(d) * 28), a: ang, d: d }; }
    Array.prototype.forEach.call(g.querySelectorAll('[data-go]'), function (b) { b.addEventListener('click', function () { go(ang + (+b.getAttribute('data-go'))); }); });
    autoB.addEventListener('click', function () { auto = !auto; autoB.setAttribute('aria-pressed', auto); if (auto) { hint2.classList.add('is-off'); tween = null; } });
    Array.prototype.forEach.call(g.querySelectorAll('[data-a]'), function (b) { b.addEventListener('click', function () { go(+b.getAttribute('data-a')); }); });
    size();
  }

  /* =====================================================================
     3. MAPA
     ===================================================================== */
  var map = document.getElementById('map');
  if (map) { if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { map.classList.add('is-in'); io.disconnect(); } }, { threshold: .3 }); io.observe(map); } else map.classList.add('is-in'); }
})();
