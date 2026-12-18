/* Avatar guía: camina por la página y explica cada sección. Sin librerías. */
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var base = 'media/avatar/';
  var CLIPS = ['carried', 'idle', 'walk', 'talk', 'think', 'wave', 'point', 'start', 'stop', 'run', 'cheer', 'lookup', 'lookdown'];
  var CV = '?v=10';
  var WALK_FACES_RIGHT = true;       // el clip "walk" mira hacia la derecha
  var TIPS = {
    inicio:    { clip: 'wave',  t: '¡Hola! Soy Roco, su guía en Sondeos y Perforaciones Jarén. Le acompaño por la web y le cuento lo que hacemos.' },
    servicios: { clip: 'talk',  t: 'Tres especialidades: geotecnia (desde 1987), medio ambiente (desde 1994) y cimentación y recalce. Los mismos equipos y el mismo equipo técnico en todas.' },
    proceso:   { clip: 'point', t: 'Aquí tiene un sondeo paso a paso en 3D. Pulse un paso y salto a esa escena del vídeo.' },
    terreno:   { clip: 'point', t: 'Baje despacio: la sonda desciende por las capas del terreno y le voy diciendo qué ensayo hacemos en cada una.' },
    giro:      { clip: 'point', t: 'Aquí tiene nuestro equipo en 3D. Arrástrelo para girarlo y pulse los puntos naranjas para ver cada pieza.' },
    cobertura: { clip: 'point', t: 'Nuestra base está en Zaragoza y los equipos llegan a cualquier punto de España y Portugal.' },
    medios:    { clip: 'think', t: 'Cinco equipos propios: cuatro sobre camión y uno sobre orugas de goma, para llegar a cualquier punto de España y Portugal.' },
    proyectos: { clip: 'talk',  t: 'Hemos trabajado en presas, canales, carreteras, edificación, la Alta Velocidad y estaciones de servicio. Mire la galería de trabajos.' },
    'por-que': { clip: 'think', t: 'Más de tres décadas de experiencia, equipo técnico cualificado y atención directa, sin compromiso.' },
    nosotros:  { clip: 'talk',  t: 'Nacimos en 1987 con sondeos geotécnicos; en 1994 nos especializamos en medio ambiente y en 2008 sumamos recalces y micropilotes.' },
    contacto:  { clip: 'cheer', t: '¿Hablamos de su obra? Llámenos al <a href="tel:+34976518421">976 51 84 21</a> o escríbanos por WhatsApp: respondemos sin compromiso.' }
  };
  var ORDER = ['inicio', 'servicios', 'proceso', 'terreno', 'medios', 'giro', 'proyectos', 'cobertura', 'por-que', 'nosotros', 'contacto'];
  var EXTRA = ['Un testigo continuo es una muestra cilíndrica del terreno que sacamos entera, capa a capa, para estudiarla.', 'Sondeos a testigo continuo y con el sistema SIN CAT.', 'Hacemos ensayos SPT, DPSH, Lugeon y Lefranc, en el propio terreno.', 'Instalamos piezómetros de 2", 3" y 4".', 'Ejecutamos micropilotes para recalzar y cimentar.'];

  var el = document.createElement('div');
  el.id = 'guia'; el.setAttribute('role', 'complementary'); el.setAttribute('aria-label', 'Roco, guía de la web');
  el.innerHTML = '<div class="guia__bubble" id="guiaBubble" role="status" aria-live="polite"><b>Roco · su guía<button class="guia__snd" id="guiaSnd" type="button" aria-pressed="false" aria-label="Activar voz" title="Activar voz">🔇</button></b><span id="guiaTxt"></span><div class="guia__acts" id="guiaActs"></div></div><span class="guia__shadow"></span>' +
    '<img class="guia__img" id="guiaImg" alt="Roco, la mascota guía de Sondeos y Perforaciones Jarén" width="480" height="560" draggable="false"><button class="guia__x" type="button" aria-label="Ocultar guía">×</button>';
  var tab = document.createElement('button');
  tab.id = 'guiaTab'; tab.type = 'button'; tab.hidden = true; tab.textContent = 'Mostrar guía';
  document.body.appendChild(el); document.body.appendChild(tab);
  var acts = el.querySelector('#guiaActs'), snd = el.querySelector('#guiaSnd'), img = el.querySelector('#guiaImg'), bub = el.querySelector('#guiaBubble'), txt = el.querySelector('#guiaTxt'), xb = el.querySelector('.guia__x');
  img.tabIndex = 0; img.setAttribute('role', 'button'); img.setAttribute('aria-label', 'Abrir el menú de preguntas del guía');
  var cache = {}; CLIPS.forEach(function (c) { var i = new Image(); i.src = base + c + '.webp' + CV; cache[c] = i; });
  var rst = 0;
  function setClip(c) { var s = base + c + '.webp' + CV; if (img.getAttribute('src') !== s) img.src = s; }

  var curX = 14, side = 'left', busy = false, cur = '', hideT = 0, hidden = false;
  try { hidden = sessionStorage.getItem('guiaOff') === '1'; } catch (e) {}
  function gw() { return el.getBoundingClientRect().width || 150; }
  function xFor(s) { return s === 'left' ? 8 : Math.max(14, innerWidth - gw() - (innerWidth > 700 ? 86 : 14)); }
  var STAY = true, tipSeen = {};   // se queda en su rincón: no cruza la pantalla
  function tx(id, s) {
    if (STAY) { el.style.removeProperty('--gw'); return xFor(s); }            // posición: junto a las tarjetas de contacto, o al borde
    if (id === 'contacto' && innerWidth > 900) {
      var L = document.querySelector('#contacto .ct__list'), M = document.querySelector('#contacto .ct__map'), w = gw();
      if (L) { var r = L.getBoundingClientRect(); if (r.left - w - 6 >= 6) return r.left - w - 6; if (r.left - 12 >= 100) { el.style.setProperty('--gw', (r.left - 12) + 'px'); return 6; } }
      if (M) { var q = M.getBoundingClientRect(); if (innerWidth - q.right - w - 6 >= 6) return q.right + 6; }
    } else el.style.removeProperty('--gw');
    return xFor(s);
  }
  var gy = 0, manual = false, dragging = false, justDragged = false;
  function place(x, y) { curX = x; if (y !== undefined) gy = y; el.style.setProperty('--gx', x + 'px'); el.style.setProperty('--gy', gy + 'px'); }
  var pinned = false, voiceOn = false, tour = null;
  try { voiceOn = sessionStorage.getItem('guiaVoz') === '1'; } catch (e) {}
  function paintSnd() { snd.textContent = voiceOn ? '🔊' : '🔇'; snd.setAttribute('aria-pressed', voiceOn); snd.title = snd.ariaLabel = voiceOn ? 'Desactivar voz' : 'Activar voz'; }
  paintSnd();
  snd.addEventListener('click', function () { voiceOn = !voiceOn; paintSnd(); try { sessionStorage.setItem('guiaVoz', voiceOn ? '1' : '0'); } catch (e) {} if (!voiceOn && window.speechSynthesis) { speechSynthesis.cancel(); speaking = false; } if (voiceOn) speak('Voz activada. Así sueno.'); });
  var voices = [], voice = null, speaking = false;
  function vscore(v) { var n = v.name, k = 0; if (/^es[-_]ES/i.test(v.lang)) k += 30; else if (/^es[-_](MX|US|AR|CO)/i.test(v.lang)) k += 12; if (/natural|neural/i.test(n)) k += 60; if (/online/i.test(n)) k += 25; if (/google/i.test(n)) k += 20; if (/helena|elvira|alvaro|álvaro|laura|pablo|jorge|monica|mónica|paulina|dalia|lucia|lucía/i.test(n)) k += 10; if (v.localService === false) k += 5; return k; }
  function pickVoices() {
    if (!window.speechSynthesis) return;
    voices = (speechSynthesis.getVoices() || []).filter(function (v) { return /^es/i.test(v.lang); }).sort(function (a, b) { return vscore(b) - vscore(a); });
    var saved = ''; try { saved = localStorage.getItem('guiaVoice') || ''; } catch (e) {}
    voice = voices.filter(function (v) { return v.name === saved; })[0] || voices[0] || null;
  }
  if (window.speechSynthesis) { pickVoices(); speechSynthesis.onvoiceschanged = pickVoices; }
  function say4voice(t) {      // texto que se lee bien en voz alta
    return t.replace(/<[^>]+>/g, '').replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F]/gu, '')
      .replace(/(\d)(\d)(\d) (\d)(\d) (\d)(\d) (\d)(\d)/g, '$1 $2 $3, $4$5, $6$7, $8$9')
      .replace(/\bSPT\b/g, 'ese pe té').replace(/\bDPSH\b/g, 'dé pe ese hache').replace(/Lugeon/g, 'lujón').replace(/Lefranc/g, 'lefrán')
      .replace(/\b3D\b/g, 'tres dé').replace(/WhatsApp/g, 'guasáp').replace(/SIN CAT/g, 'sin cat').replace(/Jarén/g, 'Jarén')
      .replace(/(\d)"/g, '$1 pulgadas').replace(/\s[—–-]\s/g, ', ').replace(/\s+/g, ' ').trim();
  }
  function speak(t) {
    if (!voiceOn || !window.speechSynthesis) return;
    try {
      speechSynthesis.cancel(); speaking = false;
      var parts = say4voice(t).replace(/([.!?:;])\s+/g, '$1|').split('|').filter(Boolean), nat = voice && /natural|neural|online/i.test(voice.name);
      parts.forEach(function (p, i) {
        var u = new SpeechSynthesisUtterance(p); u.lang = voice ? voice.lang : 'es-ES'; if (voice) u.voice = voice;
        u.rate = nat ? 1.0 : .93; u.pitch = nat ? 1 : 1.06;
        if (i === 0) u.onstart = function () { speaking = true; if (!busy && !pinned) setClip('talk'); };
        if (i === parts.length - 1) { u.onend = u.onerror = function () { speaking = false; }; }
        speechSynthesis.speak(u);
      });
    } catch (e) { speaking = false; }
  }
  function nextVoice() {
    if (voices.length < 2) return;
    voice = voices[(voices.indexOf(voice) + 1) % voices.length]; try { localStorage.setItem('guiaVoice', voice.name); } catch (e) {}
    say('Así suena ahora mi voz. Si prefiere otra, pulse de nuevo.', 0, [btn('Otra voz', nextVoice, 'guia__b--go'), btn('Preguntar', menu), btn('Cerrar', closeMenu, 'guia__b--ghost')], true);
  }
  function btn(label, fn, cls) { var b = document.createElement('button'); b.type = 'button'; b.className = 'guia__b' + (cls ? ' ' + cls : ''); b.textContent = label; b.addEventListener('click', fn); return b; }
  function link(label, href, cls, ext) { var a = document.createElement('a'); a.className = 'guia__b ' + (cls || ''); a.href = href; a.textContent = label; if (ext) { a.target = '_blank'; a.rel = 'noopener'; } return a; }
  var tw = 0;
  function fitBubble() {
    bub.style.setProperty('--bs', '0px'); bub.style.setProperty('--as', '0px');
    bub.style.transition = 'none'; el.classList.remove('is-below'); var r = bub.getBoundingClientRect(), sh = 0, m = 8; void bub.offsetWidth;
    if (r.top < m) { el.classList.add('is-below'); r = bub.getBoundingClientRect(); }
    if (r.right > innerWidth - m) sh = innerWidth - m - r.right; else if (r.left < m) sh = m - r.left;
    if (sh) { bub.style.setProperty('--bs', sh + 'px'); bub.style.setProperty('--as', (-sh) + 'px'); }
    setTimeout(function () { bub.style.transition = ''; }, 50);
  }
  function say(t, sec, actions, keep) {
    clearTimeout(hideT); clearInterval(tw); acts.innerHTML = '';
    var plain = t.replace(/<[^>]+>/g, ''), hasTag = t !== plain;
    bub.style.width = ''; txt.innerHTML = t; (actions || []).forEach(function (a) { a && acts.appendChild(a); });
    bub.style.width = bub.offsetWidth + 'px';
    acts.innerHTML = ''; fitBubble();
    bub.classList.add('is-on'); speak(t);
    if (hasTag || reduce) txt.innerHTML = t; else {          // efecto de escritura
      var n = 0; txt.textContent = '';
      tw = setInterval(function () { n += 2; txt.textContent = plain.slice(0, n); if (n >= plain.length) { clearInterval(tw); txt.textContent = plain; } }, 22);
    }
    (actions || []).forEach(function (a) { a && acts.appendChild(a); });
    if (keep || pinned) return;
    hideT = setTimeout(function () { bub.classList.remove('is-on'); if (!busy && !pinned) setClip('idle'); }, Math.max(7000, (sec || 0) * 1000, t.length * 75));
  }
  function scrollTo(id) { var e = document.getElementById(id); if (!e) return; e.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  var WA = 'https://wa.me/34608632122?text=Hola%2C%20quisiera%20informaci%C3%B3n%20sobre%20sus%20servicios.';
  var QA = [
    { q: '¿Qué servicios ofrecen?', clip: 'talk', a: 'Sondeos geotécnicos y a testigo continuo, ensayos en el terreno (SPT, DPSH, Lugeon, Lefranc), piezómetros, medio ambiente, y micropilotes para recalce y cimentación.', go: ['Ver servicios', 'servicios'] },
    { q: '¿Cómo es un sondeo?', clip: 'point', a: 'Llegamos con el equipo, perforamos a rotación, extraemos el testigo, hacemos ensayos y dejamos el piezómetro. Se lo enseño en 3D: elija un paso y salto a esa escena.', go: ['Ver la simulación', 'proceso'] },
    { q: '¿Dónde trabajan?', clip: 'point', a: 'Tenemos la base en Zaragoza y llegamos a cualquier punto de España y Portugal.', go: ['Ver el mapa', 'cobertura'] },
    { q: '¿Qué equipos tienen?', clip: 'think', a: 'Cinco equipos propios: cuatro sobre camión y uno sobre orugas de goma, para llegar a cualquier punto de España y Portugal.', go: ['Ver los equipos', 'medios'] },
    { q: '¿Qué obras han hecho?', clip: 'talk', a: 'Presas, canales, carreteras, edificación, Alta Velocidad y estaciones de servicio. Tiene una galería con trabajos reales.', go: ['Ver proyectos', 'proyectos'] },
    { q: '¿Desde cuándo trabajan?', clip: 'wave', a: 'Desde 1987. En 1994 nos especializamos en medio ambiente y en 2008 sumamos recalces y micropilotes.', go: ['Conózcanos', 'nosotros'] },
    { q: 'Quiero un presupuesto', clip: 'point', a: 'Sin compromiso. Llámenos al <a href="tel:+34976518421">976 51 84 21</a>, escríbanos por WhatsApp o rellene el formulario.', go: ['Ir al formulario', 'contacto'], contact: true }
  ];
  function menu() {
    pinned = true; stopTour(); setClip('talk');
    say('¿En qué puedo ayudarle? Elija una pregunta:', 0, QA.map(function (it) { return btn(it.q, function () { answer(it); }, 'guia__q'); }).concat([manual ? btn('📍 Volver a guiarle', returnToGuide, 'guia__b--go') : null, btn('💡 Dato curioso', fact, 'guia__b--alt'), voiceOn && voices.length > 1 ? btn('🗣 Cambiar voz', nextVoice, 'guia__b--alt') : null, btn('🧭 Visita guiada', startTour, 'guia__b--alt'), btn('Cerrar', closeMenu, 'guia__b--ghost')]), true);
  }
  function answer(it) {
    pinned = true; setClip(it.clip);
    var a = [btn(it.go[0], function () { scrollTo(it.go[1]); }, 'guia__b--go')];
    if (it.contact) { a.push(link('Llamar', 'tel:+34976518421', 'guia__b--alt')); a.push(link('WhatsApp', WA, 'guia__b--wa', true)); }
    a.push(btn('Otra pregunta', menu, 'guia__b--ghost'));
    say(it.a, 0, a, true);
  }
  function fact() { pinned = true; setClip('think', true); say('Dato curioso: ' + EXTRA[ei++ % EXTRA.length], 0, [btn('Otro dato', fact, 'guia__b--go'), btn('Preguntar', menu), btn('Cerrar', closeMenu, 'guia__b--ghost')], true); setTimeout(function () { if (pinned && !busy) setClip('talk'); }, 2400); }
  function closeMenu() { pinned = false; stopTour(); bub.classList.remove('is-on'); acts.innerHTML = ''; setClip('idle'); if (window.speechSynthesis) speechSynthesis.cancel(); }
  function stopTour() { if (tour) { clearTimeout(tour.t); tour = null; } }
  var ei = 0;
  var afterArrive = null;
  function startTour() {
    if (manual) { returnToGuide(); setTimeout(startTour, 1400); return; }
    stopTour(); pinned = false; var i = 0; tour = { t: 0 };
    (function next() {
      if (!tour) return;
      if (i >= ORDER.length) { tour = null; setClip('wave'); say('Eso es todo. ¿Quiere que le ayude con algo más?', 0, [btn('Preguntar', menu), btn('Cerrar', closeMenu, 'guia__b--ghost')]); return; }
      var id = ORDER[i++]; scrollTo(id);
      tour.t = setTimeout(function () {
        if (!tour) return; if (hidden) { stopTour(); return; }
        afterArrive = function () {
          if (!tour) return;
          tour.t = setTimeout(function wait() { if (!tour) return; if (voiceOn && speaking) { tour.t = setTimeout(wait, 300); return; } next(); },
            Math.max(voiceOn ? 3500 : 6500, TIPS[id].t.length * (voiceOn ? 45 : 70)));
        };
        cur = ''; goTo(id, true);
      }, 1300);
    })();
    acts.innerHTML = '';
  }
  function arrive(id) {
    busy = false; var tip = TIPS[id]; if (!tip) return;
    var aa = afterArrive; afterArrive = null; if (aa) setTimeout(aa, 0);
    if (pend && pend !== id && !tour) { var pp = pend; pend = ''; setTimeout(function () { goTo(pp); }, 900); } else pend = '';
    el.classList.toggle('is-right', side === 'right');
    el.classList.toggle('is-flip', side === 'right');   // mira hacia el centro de la página
    var ac = tour ? [btn('Detener visita', function () { stopTour(); closeMenu(); }, 'guia__b--ghost')] : [btn('💬 Preguntar', menu)];
    if (id === 'contacto') ac = [link('📞 Llamar', 'tel:+34976518421', 'guia__b--alt'), link('WhatsApp', WA, 'guia__b--wa', true)].concat(ac);
    if ((tipSeen[id] || (id !== 'inicio' && id !== 'contacto')) && !tour) {   // solo se presenta al inicio y en contacto; el resto, gestos discretos                      // ya se lo dijo: solo un gesto discreto, sin bocadillo
      setClip(tip.clip); setTimeout(function () { if (calm()) setClip('idle'); }, 1800); return;
    }
    tipSeen[id] = 1; setClip(tip.clip); say(tip.t, 0, ac);
    if (id === 'contacto' && !reduce) setTimeout(function () { if (cur === 'contacto' && !busy && !pinned) setClip('talk'); }, 2100);
  }
  var pend = '', wtok = 0;
  function goTo(id, force) {
    if (hidden || manual || dragging || !TIPS[id] || id === cur || (pinned && !force)) return;
    if (tour && !force) return;                                  // en la visita guiada solo manda la visita
    if (busy && !force) { pend = id; return; }                   // si está andando, espera a llegar
    cur = id; var tok = ++wtok;                                  // un nuevo trayecto anula cualquier anterior
    var want = STAY ? 'left' : ((ORDER.indexOf(id) % 2 === 0) ? 'left' : 'right');
    bub.classList.remove('is-on'); clearTimeout(hideT);
    if ((want === side && Math.abs(tx(id, want) - curX) < 40) || reduce) { side = want; place(tx(id, want)); arrive(id); return; }
    var from = curX, to = tx(id, want), dist = Math.abs(to - from);
    busy = true; side = want; el.classList.remove('is-right');
    var goingRight = to > from; el.classList.toggle('is-flip', WALK_FACES_RIGHT ? !goingRight : goingRight);
    var v = .385 / 336 * gw(), dur = Math.max(600, dist / v);    // la velocidad sigue al ciclo de pasos: sin patinar
    setClip('start');
    setTimeout(function () {
      if (tok !== wtok) return; if (hidden) { busy = false; return; }
      setClip('walk');
      var t0 = performance.now();
      (function step(now) {
        if (tok !== wtok) return;
        var k = Math.min(1, (now - t0) / dur);
        place(from + (to - from) * k);
        if (k < 1 && !hidden) requestAnimationFrame(step);
        else { setClip('stop'); setTimeout(function () { if (tok === wtok) arrive(id); }, 470); }
      })(t0);
    }, 380);
  }
  var seen = {};
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) seen[e.target.id] = e.intersectionRatio; else delete seen[e.target.id]; });
      var best = null, bv = 0; for (var k in seen) if (seen[k] >= bv) { bv = seen[k]; best = k; }
      if (best) goTo(best);
    }, { rootMargin: '-35% 0px -35% 0px', threshold: [0, .1, .5] });
    ORDER.forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }
  img.addEventListener('click', function () { if (justDragged) return; if (!busy) menu(); });
  img.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!busy) menu(); } });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && (pinned || tour)) closeMenu(); });
  // ---- arrastrar a Roco por la página ----
  (function () {
    var sx, sy, offX, offY, base, down = false, pid = null;
    function clampX(x) { return Math.max(4, Math.min(innerWidth - gw() - 4, x)); }
    function savePos() { try { sessionStorage.setItem('guiaPos', JSON.stringify({ x: curX, y: gy })); } catch (e) {} }
    img.addEventListener('pointerdown', function (e) {
      if (e.button > 0) return; var r = el.getBoundingClientRect();
      sx = e.clientX; sy = e.clientY; offX = e.clientX - r.left; offY = e.clientY - r.top; base = r.top - gy; down = true; pid = e.pointerId;
      if (e.pointerType === 'touch') { el.classList.add('is-touch'); clearTimeout(el._tt); el._tt = setTimeout(function () { el.classList.remove('is-touch'); }, 3500); }
    });
    img.addEventListener('pointermove', function (e) {
      if (!down) return;
      if (!dragging) {
        if (Math.hypot(e.clientX - sx, e.clientY - sy) < 7) return;
        dragging = true; manual = true; wtok++; busy = false; afterArrive = null; stopTour(); pinned = false; clearTimeout(hideT);
        bub.classList.remove('is-on'); el.classList.remove('is-right'); el.classList.add('is-drag'); setClip('carried');
        try { img.setPointerCapture(pid); } catch (er) {}
      }
      var h = el.getBoundingClientRect().height, ny = Math.max(4, Math.min(innerHeight - h - 4, e.clientY - offY));
      place(clampX(e.clientX - offX), ny - base);
    });
    function up() {
      if (!down) return; down = false;
      if (!dragging) return; dragging = false; justDragged = true; setTimeout(function () { justDragged = false; }, 120);
      el.classList.remove('is-drag'); el.classList.add('is-land'); setTimeout(function () { el.classList.remove('is-land'); }, 520);
      savePos(); setClip('wave');
      say('¡Aquí me quedo! Puede moverme donde quiera.', 0, [btn('📍 Volver a guiarle', returnToGuide, 'guia__b--go'), btn('💬 Preguntar', menu)]);
      setTimeout(function () { if (manual && !dragging && !pinned) setClip('idle'); }, 2200);
    }
    img.addEventListener('pointerup', up); img.addEventListener('pointercancel', up);
    img.addEventListener('keydown', function (e) {       // con teclado: flechas para moverlo
      var d = { ArrowLeft: [-28, 0], ArrowRight: [28, 0], ArrowUp: [0, -28], ArrowDown: [0, 28] }[e.key]; if (!d) return;
      e.preventDefault(); manual = true; wtok++; busy = false; var h = el.getBoundingClientRect().height, r = el.getBoundingClientRect();
      place(clampX(curX + d[0]), Math.max(4 - (r.top - gy), Math.min(0, gy + d[1]))); savePos();
    });
    addEventListener('resize', function () { if (manual) place(clampX(curX), Math.min(0, gy)); });
    var sp = null; try { sp = JSON.parse(sessionStorage.getItem('guiaPos') || 'null'); } catch (e) {}
    if (sp && typeof sp.x === 'number') { manual = true; setTimeout(function () { place(clampX(sp.x), Math.min(0, sp.y || 0)); }, 0); }
  })();
  function returnToGuide() {
    manual = false; try { sessionStorage.removeItem('guiaPos'); } catch (e) {}
    var x0 = curX, y0 = gy, t0 = performance.now(), tx0 = xFor(side); setClip('carried'); bub.classList.remove('is-on');
    (function f(now) {
      var k = Math.min(1, (now - t0) / 520), e = k * k * (3 - 2 * k); place(x0 + (tx0 - x0) * e, y0 * (1 - e));
      if (k < 1) requestAnimationFrame(f); else { el.classList.add('is-land'); setTimeout(function () { el.classList.remove('is-land'); }, 520); var id = cur || 'inicio'; cur = ''; goTo(id, true); }
    })(t0);
  }
  function hide() { closeMenu(); hidden = true; el.hidden = true; tab.hidden = false; try { sessionStorage.setItem('guiaOff', '1'); } catch (e) {} }
  function show() { hidden = false; el.hidden = false; tab.hidden = true; cur = ''; try { sessionStorage.removeItem('guiaOff'); } catch (e) {} place(xFor(side)); var id = ORDER.filter(function (k) { var s = document.getElementById(k); if (!s) return false; var r = s.getBoundingClientRect(); return r.top < innerHeight * .6 && r.bottom > innerHeight * .4; })[0] || 'inicio'; goTo(id); }
  xb.addEventListener('click', hide); tab.addEventListener('click', show);
  addEventListener('resize', function () { if (!busy) place(tx(cur, side)); });
  // vida propia: de vez en cuando hace un gesto si no pasa nada
  setInterval(function () {
    if (document.hidden || !calm() || el.classList.contains('is-away')) return;
    var c = ['wave', 'think', 'cheer'][Math.floor(Math.random() * 3)]; setClip(c, true);
    setTimeout(function () { if (calm()) setClip('idle'); }, c === 'cheer' ? 1900 : 2400);
  }, 18000);
  // reacciones al scroll: mira hacia donde se desplaza la página
  var lastY = scrollY, lookT = 0, looking = false;
  function calm() { return !busy && !pinned && !tour && !hidden && !bub.classList.contains('is-on'); }
  addEventListener('scroll', function () {
    var y = scrollY, d = y - lastY; lastY = y; if (Math.abs(d) < 4 || !calm()) return;
    setClip(d > 0 ? 'lookdown' : 'lookup'); looking = true; clearTimeout(lookT);
    lookT = setTimeout(function () { if (looking && calm()) { looking = false; setClip('idle'); } }, 750);
  }, { passive: true });
  // discreción: se aparta con formularios, ventanas y sobre los puntos del visor 3D
  function overlap(a, b, k) { var dx = a.width * k, dy = a.height * k; return a.left + dx < b.right && a.right - dx > b.left && a.top + dy < b.bottom && a.bottom - dy > b.top; }
  function checkAway() {
    if (hidden || document.hidden) return;
    var off = !!document.querySelector('dialog[open], .cookie.is-open, #cookieBanner:not([hidden])'), a = document.activeElement;
    if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) off = true;
    var g = img.getBoundingClientRect(), dim = false, i, n;
    if (!off) { n = document.querySelectorAll('form, input:not([type=hidden]), textarea'); for (i = 0; i < n.length; i++) if (overlap(g, n[i].getBoundingClientRect(), .15)) { off = true; break; } }
    if (!off) { n = document.querySelectorAll('.eq3d__pin, .eq3d__ctl'); for (i = 0; i < n.length; i++) if (overlap(g, n[i].getBoundingClientRect(), .1)) { dim = true; break; } }
    el.classList.toggle('is-away', off); el.classList.toggle('is-dim', dim && !off);
  }
  setInterval(checkAway, 300); addEventListener('focusin', checkAway); addEventListener('focusout', checkAway);
  // arranque: aparece caminando desde fuera de la pantalla tras cargar
  setClip('idle'); place(14);
  if (hidden) { el.hidden = true; tab.hidden = false; return; }
  setTimeout(function () { if (!manual) goTo('inicio'); }, reduce ? 300 : 900);
})();
