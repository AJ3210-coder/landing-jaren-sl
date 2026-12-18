/* Animaciones guiadas por scroll — sin librerías. Solo transform/opacity vía variables CSS. */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var smooth = function (x) { return x * x * (3 - 2 * x); };

  /* ---- Títulos: aparición palabra a palabra ---- */
  var heads = $$('#h1, .section-head h2, #h-con, #h-med');
  heads.forEach(function (h) { h.classList.add('wsplit'); });
  function splitNode(node, state) {
    Array.prototype.slice.call(node.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function (t) {
          if (!t) return;
          if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(' ')); return; }
          var w = document.createElement('span'), i = document.createElement('span');
          w.className = 'w'; w.setAttribute('aria-hidden', 'true'); i.textContent = t; i.style.setProperty('--wi', state.i++); w.appendChild(i); frag.appendChild(w);
        });
        n.parentNode.replaceChild(frag, n);
      } else if (n.nodeType === 1) { splitNode(n, state); }
    });
  }
  $$('.wsplit').forEach(function (h) {
    var label = h.textContent.replace(/\s+/g, ' ').trim();
    h.setAttribute('aria-label', label);
    splitNode(h, { i: 0 });
  });
  if (reduce || !('IntersectionObserver' in window)) {
    $$('.wsplit').forEach(function (h) { h.classList.add('is-in'); });
  } else {
    var sio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); sio.unobserve(e.target); } }); }, { threshold: .3 });
    $$('.wsplit').forEach(function (h) { if (h.id === 'h1') { requestAnimationFrame(function () { h.classList.add('is-in'); }); } else sio.observe(h); });
  }

  /* ---- Cascada de tarjetas ---- */
  if (!reduce) {
    var groups = new Map();
    $$('.reveal').forEach(function (el) { var k = el.parentElement; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(el); });
    groups.forEach(function (list) {
      if (list.length < 2) return;
      list.forEach(function (el, i) {
        el.style.transitionDelay = Math.min(i, 8) * 90 + 'ms';
        el.addEventListener('transitionend', function f(e) { if (e.propertyName === 'opacity') { el.style.transitionDelay = ''; el.removeEventListener('transitionend', f); } });
      });
    });
  }

  if (reduce) { $$('.tl').forEach(function (t) { t.classList.add('is-on'); }); }
  var root = document.documentElement;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  /* ---- Vídeos: carga diferida y pausa fuera de pantalla ---- */
  var saveData = navigator.connection && navigator.connection.saveData;
  function loadVideo(v) {
    if (!v || v.dataset.loaded) return;
    v.dataset.loaded = '1';
    $$('source[data-src]', v).forEach(function (s) { s.src = s.getAttribute('data-src'); });
    v.load();
  }

  var heroV = $('#heroVideo');
  if (heroV && !reduce && !saveData) {
    loadVideo(heroV);
    heroV.addEventListener('playing', function () { heroV.classList.add('is-ready'); }, { once: true });
    var hp = heroV.play(); if (hp && hp.catch) hp.catch(function () {});
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { var p = heroV.play(); if (p && p.catch) p.catch(function () {}); } else heroV.pause(); }); }, { threshold: .05 }).observe($('#inicio'));
    }
  }

  /* ---- Logotipo 3D: respaldo si el navegador no admite WebM con transparencia ---- */
  var logoV = $('#logoVideo');
  if (logoV) {
    var ok = !!(logoV.canPlayType && logoV.canPlayType('video/webm; codecs="vp9"'));
    function logoFallback() {
      var img = new Image(); img.src = 'media/logo3d.png'; img.alt = logoV.getAttribute('aria-label') || '';
      logoV.replaceWith(img);
    }
    if (!ok) logoFallback(); else { logoV.addEventListener('error', logoFallback, true); if (reduce) { logoV.removeAttribute('autoplay'); logoV.pause(); } }
  }

  /* ---- Logotipo: inclinación suave con el puntero ---- */
  var lg = $('#logo3d');
  if (lg && !reduce && matchMedia('(hover:hover)').matches) {
    var hero = $('#inicio');
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      lg.style.transform = 'translate3d(' + (x * -22) + 'px,' + (y * -16) + 'px,0)';
    });
    hero.addEventListener('pointerleave', function () { lg.style.transform = ''; });
    lg.style.transition = 'transform .5s cubic-bezier(.2,.7,.2,1)';
  }

  /* ---- Simulación de sondeo ---- */
  var player = $('#simPlayer'), sv = $('#simVideo');
  if (player && sv) {
    var CH = [
      { t: 0, n: 'Llegada al emplazamiento', s: 0 }, { t: 5, n: 'Equipo de sondeo sobre camión', s: 1 }, { t: 10, n: 'Perforación a rotación', s: 0 },
      { t: 15, n: 'Control y mandos de la perforación', s: 2 }, { t: 20, n: 'Vista general del emplazamiento', s: 3 }
    ];
    var play = $('#simPlay'), tog = $('#simToggle'), bar = $('#simBar'), barW = $('#simBarWrap'), chap = $('#simChap'), stepBtns = $$('.pstep', $('#simSteps')), cur = -1;
    var ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 4.5v15l13-7.5z"/></svg>', ICON_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';
    function setPlaying(on) { player.classList.toggle('is-playing', on); tog.innerHTML = on ? ICON_PAUSE : ICON_PLAY; tog.setAttribute('aria-label', on ? 'Pausar' : 'Reproducir'); }
    function start() { loadVideo(sv); var p = sv.play(); if (p && p.catch) p.catch(function () {}); }
    function seek(t) { loadVideo(sv); var go = function () { sv.currentTime = t; start(); }; if (sv.readyState > 0) go(); else sv.addEventListener('loadedmetadata', go, { once: true }); }
    play.addEventListener('click', start);
    tog.addEventListener('click', function () { if (sv.paused) start(); else sv.pause(); });
    sv.addEventListener('click', function () { if (sv.paused) start(); else sv.pause(); });
    sv.addEventListener('play', function () { setPlaying(true); });
    sv.addEventListener('pause', function () { setPlaying(false); });
    sv.addEventListener('ended', function () { setPlaying(false); });
    barW.addEventListener('click', function (e) { var r = barW.getBoundingClientRect(); if (sv.duration) { sv.currentTime = clamp((e.clientX - r.left) / r.width, 0, 1) * sv.duration; } });
    barW.addEventListener('keydown', function (e) { if (!sv.duration) return; if (e.key === 'ArrowRight') sv.currentTime = Math.min(sv.duration, sv.currentTime + 3); if (e.key === 'ArrowLeft') sv.currentTime = Math.max(0, sv.currentTime - 3); });
    stepBtns.forEach(function (b) { b.addEventListener('click', function () { seek(parseFloat(b.getAttribute('data-t'))); player.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); }); });
    sv.addEventListener('timeupdate', function () {
      var t = sv.currentTime, d = sv.duration || 25, i = 0;
      for (var k = 0; k < CH.length; k++) if (t >= CH[k].t) i = k;
      bar.style.transform = 'scaleX(' + clamp(t / d, 0, 1) + ')';
      if (i !== cur) {
        cur = i; chap.textContent = CH[i].n;
        stepBtns.forEach(function (b, k) { b.classList.toggle('is-active', k === CH[i].s); });
      }
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { loadVideo(sv); if (!reduce && !sv.dataset.auto) { sv.dataset.auto = '1'; start(); } }
          else if (!sv.paused) sv.pause();
        });
      }, { threshold: .45 }).observe(player);
    }
  }

  /* ---- Parallax suave ---- */
  var par = $$('[data-parallax]');
  /* ---- Línea de tiempo + barra de progreso ---- */
  var tline = $('.timeline'), tls = $$('.tl'), vh = innerHeight, desk = false;
  function setVar(el, k, v) { v = Math.round(v * 1000) / 1000; if (el.__v !== undefined && el.__v[k] === v) return; (el.__v = el.__v || {})[k] = v; el.style.setProperty(k, v); }
  function update() {
    vh = innerHeight; desk = matchMedia('(min-width:900px)').matches;
    var max = root.scrollHeight - vh;
    setVar(root, '--pg', max > 0 ? clamp(scrollY / max, 0, 1) : 0);
    if (tline) {
      var tr = tline.getBoundingClientRect();
      var tp = desk ? clamp((vh * .85 - tr.top) / (vh * .4), 0, 1) : clamp((vh * .75 - tr.top) / tr.height, 0, 1);
      setVar(tline, '--tp', tp);
      tls.forEach(function (t) { t.classList.toggle('is-on', t.getBoundingClientRect().top < vh * .8); });
    }
    par.forEach(function (el) { var r = el.parentElement.getBoundingClientRect(); if (r.bottom > 0 && r.top < vh) el.style.transform = 'translate3d(0,' + ((r.top + r.height / 2 - vh / 2) * -.12).toFixed(1) + 'px,0) scale(1.12)'; });
  }
  var ticking = false;
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; update(); }); } }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  update();
})();
