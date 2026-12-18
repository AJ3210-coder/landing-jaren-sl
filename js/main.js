/* Sondeos y Perforaciones Jarén — comportamiento de la landing (JS mínimo, sin dependencias) */
(function () {
  'use strict';

  /* ===== CONFIGURACIÓN (editar aquí) ===== */
  var CONFIG = {
    EMAIL: 'sondeos@jarensl.com',
    FORM_ENDPOINT: '',        // Si tiene un servicio de formularios (Formspree, Getform…), pegue aquí su URL.
                              // Vacío = al enviar se abre el correo del usuario con el mensaje preparado.
    GA_ID: '',                // ID de Google Analytics 4 (G-XXXXXXXXXX). Solo se carga con consentimiento.
    MAP_QUERY: 'Calle Valle de Zuriza 9 Zaragoza' // [CONFIRMAR localidad]
  };

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* ===== Año del pie ===== */
  var y = $('#year'); if (y) y.textContent = new Date().getFullYear();

  /* ===== Menú móvil ===== */
  var burger = $('.burger'), menu = $('#menu');
  function closeMenu() { menu.classList.remove('is-open'); document.body.classList.remove('menu-open'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Abrir menú'); }
  burger.addEventListener('click', function () {
    var open = menu.classList.toggle('is-open'); document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', closeMenu); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  /* ===== Aparición al hacer scroll ===== */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else { reveals.forEach(function (el) { el.classList.add('is-in'); }); }

  /* ===== Contadores ===== */
  function count(el) {
    var end = parseInt(el.getAttribute('data-count'), 10), plain = el.getAttribute('data-plain');
    if (reduce || plain) { el.textContent = end; return; }
    var t0 = null, dur = 1400;
    function step(t) { if (!t0) t0 = t; var p = Math.min((t - t0) / dur, 1); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }
  var counters = $$('[data-count]');
  if ('IntersectionObserver' in window) {
    var io2 = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { count(e.target); io2.unobserve(e.target); } }); }, { threshold: .6 });
    counters.forEach(function (c) { io2.observe(c); });
  } else { counters.forEach(count); }

  /* ===== Fotos que no cargan: se sustituyen por una recreación 3D (sin huecos) ===== */
  var FB = ['media/gal-1.jpg', 'media/gal-2.jpg', 'media/gal-3.jpg', 'media/gal-4.jpg', 'media/gal-5.jpg', 'media/gal-6.jpg', 'media/gal-7.jpg', 'media/gal-8.jpg'], fbi = 0;
  $$('img[data-ph]').forEach(function (img) {
    var used = false;
    function fail() {
      if (used) return; used = true;
      var fb = img.getAttribute('data-fb') || FB[fbi++ % FB.length];
      var holder = img.closest('button, figure');
      img.alt = 'Recreación 3D de un sondeo con equipo sobre camión';
      img.removeAttribute('referrerpolicy'); img.src = fb;
      if (holder) {
        holder.classList.add('photo--3d');
        if (holder.hasAttribute('data-cap')) holder.setAttribute('data-cap', 'Recreación 3D del sondeo');
        var c = $('.cap', holder); if (c) c.textContent = 'Recreación 3D del sondeo';
      }
    }
    img.addEventListener('error', fail);
    if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) fail();
  });

  /* ===== Diálogos (legales) ===== */
  $$('[data-open]').forEach(function (b) {
    b.addEventListener('click', function () { var d = document.getElementById(b.getAttribute('data-open')); if (d && d.showModal) d.showModal(); });
  });
  $$('dialog').forEach(function (d) {
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    $$('[data-close]', d).forEach(function (c) { c.addEventListener('click', function () { d.close(); }); });
  });

  /* ===== Lightbox con flechas y gesto de deslizar ===== */
  var lb = $('#lightbox'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
  var gbtns = $$('#galeria button'), cur = 0;
  function lbShow(i, dir) {
    var n = gbtns.length, tries = n;
    do { cur = (i + n) % n; var im = $('img', gbtns[cur]); if (im && im.style.display !== 'none') break; i += (dir || 1); } while (--tries);
    var im2 = $('img', gbtns[cur]);
    lbImg.style.opacity = 0;
    setTimeout(function () {
      lbImg.src = im2.currentSrc || im2.src; lbImg.alt = im2.alt; lbCap.textContent = gbtns[cur].getAttribute('data-cap') || im2.alt;
      lbImg.style.transform = ''; lbImg.style.opacity = 1;
    }, 140);
  }
  gbtns.forEach(function (b, i) {
    b.addEventListener('click', function () {
      var im = $('img', b); if (!im || im.style.display === 'none') return;
      cur = i; lbImg.src = im.currentSrc || im.src; lbImg.alt = im.alt; lbCap.textContent = b.getAttribute('data-cap') || im.alt;
      lbImg.style.opacity = 1; lb.showModal();
    });
  });
  $('.lb__prev').addEventListener('click', function () { lbShow(cur - 1, -1); });
  $('.lb__next').addEventListener('click', function () { lbShow(cur + 1, 1); });
  lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') lbShow(cur - 1, -1); if (e.key === 'ArrowRight') lbShow(cur + 1, 1); });
  (function () {
    var x0 = null;
    lbImg.addEventListener('pointerdown', function (e) { x0 = e.clientX; lbImg.setPointerCapture(e.pointerId); lbImg.style.transition = 'none'; });
    lbImg.addEventListener('pointermove', function (e) { if (x0 !== null) lbImg.style.transform = 'translateX(' + (e.clientX - x0) + 'px)'; });
    function end(e) {
      if (x0 === null) return; var dx = e.clientX - x0; x0 = null; lbImg.style.transition = '';
      if (Math.abs(dx) > 60) lbShow(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); else lbImg.style.transform = '';
    }
    lbImg.addEventListener('pointerup', end); lbImg.addEventListener('pointercancel', end);
  })();

  /* ===== Servicio preseleccionado desde las tarjetas ===== */
  $$('[data-service]').forEach(function (a) {
    a.addEventListener('click', function () {
      var s = $('#servicio'), v = a.getAttribute('data-service');
      Array.prototype.forEach.call(s.options, function (o) { if (o.text.indexOf(v) === 0) s.value = o.text; });
    });
  });

  /* ===== Cookies y consentimiento ===== */
  var banner = $('#cookies'), mapLoaded = false, gaLoaded = false;
  function track(name) { if (window.gtag && gaLoaded) gtag('event', name); }
  function loadGA() {
    if (gaLoaded || !CONFIG.GA_ID) return; gaLoaded = true;
    var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + CONFIG.GA_ID; document.head.appendChild(s);
    window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date()); gtag('config', CONFIG.GA_ID, { anonymize_ip: true });
  }
  function loadMap() {
    if (mapLoaded) return; mapLoaded = true;
    var box = $('#mapa'); box.innerHTML = '';
    var f = document.createElement('iframe');
    f.title = 'Mapa con la ubicación de Sondeos y Perforaciones Jarén'; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
    f.src = 'https://www.google.com/maps?q=' + encodeURIComponent(CONFIG.MAP_QUERY) + '&output=embed';
    box.appendChild(f);
  }
  function applyConsent(v) { if (v === 'yes') { loadGA(); loadMap(); } }
  var saved = store('jaren-cookies');
  if (!saved) { banner.classList.add('is-on'); } else { applyConsent(saved); }
  $('#cAccept').addEventListener('click', function () { store('jaren-cookies', 'yes'); banner.classList.remove('is-on'); applyConsent('yes'); });
  $('#cReject').addEventListener('click', function () { store('jaren-cookies', 'no'); banner.classList.remove('is-on'); });
  $('#cookieSettings').addEventListener('click', function () { banner.classList.add('is-on'); });
  $('#loadMap').addEventListener('click', loadMap);
  $$('[data-track]').forEach(function (a) { a.addEventListener('click', function () { track('click_' + a.getAttribute('data-track')); }); });

  /* ===== Formulario ===== */
  var form = $('#form'), msg = $('#formMsg');
  if (form) {
  function setErr(input, text) {
    var box = input.type === 'checkbox' ? $('#err-priv') : input.parentNode.querySelector('.err');
    if (box) box.textContent = text || '';
    if (text) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
  }
  function validate() {
    var ok = true, first = null;
    function bad(el, t) { setErr(el, t); ok = false; if (!first) first = el; }
    ['nombre', 'apellidos'].forEach(function (id) { var el = $('#' + id); if (!el.value.trim()) bad(el, 'Este campo es obligatorio.'); else setErr(el); });
    var em = $('#email');
    if (!em.value.trim()) bad(em, 'Indique su correo electrónico.');
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em.value.trim())) bad(em, 'Introduzca un correo válido.'); else setErr(em);
    var tel = $('#telefono');
    if (tel.value.trim() && !/^[+\d][\d\s().-]{7,}$/.test(tel.value.trim())) bad(tel, 'Introduzca un teléfono válido.'); else setErr(tel);
    var pr = $('#priv'); if (!pr.checked) bad(pr, 'Debe aceptar la política de privacidad.'); else setErr(pr);
    if (first) first.focus();
    return ok;
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault(); msg.className = 'form__msg';
    if (form.elements.web.value) return;                         // honeypot anti-spam
    if (!validate()) { msg.className = 'form__msg is-err'; msg.textContent = 'Revise los campos marcados.'; return; }
    var d = { nombre: form.nombre.value.trim(), apellidos: form.apellidos.value.trim(), email: form.email.value.trim(), telefono: form.telefono.value.trim(), servicio: form.servicio.value, mensaje: form.mensaje.value.trim(), comercial: form.comercial.checked ? 'Sí' : 'No' };
    var body = 'Nombre: ' + d.nombre + ' ' + d.apellidos + '\nEmail: ' + d.email + '\nTeléfono: ' + d.telefono + '\nServicio: ' + d.servicio + '\nInformación comercial: ' + d.comercial + '\n\nMensaje:\n' + d.mensaje;
    track('form_submit');
    if (CONFIG.FORM_ENDPOINT) {
      fetch(CONFIG.FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(d) })
        .then(function (r) { if (!r.ok) throw 0; msg.className = 'form__msg is-ok'; msg.textContent = '¡Gracias! Hemos recibido su mensaje y le responderemos lo antes posible.'; form.reset(); })
        .catch(function () { msg.className = 'form__msg is-err'; msg.textContent = 'No se pudo enviar. Escríbanos a ' + CONFIG.EMAIL + ' o llámenos al 976 51 84 21.'; });
    } else {
      window.location.href = 'mailto:' + CONFIG.EMAIL + '?subject=' + encodeURIComponent('Consulta desde la web') + '&body=' + encodeURIComponent(body);
      msg.className = 'form__msg is-ok'; msg.textContent = 'Se abrirá su programa de correo con el mensaje preparado. Pulse «Enviar» para completar el envío.';
    }
  });
  $$('input, textarea, select', form).forEach(function (el) { el.addEventListener('input', function () { if (el.getAttribute('aria-invalid')) setErr(el); }); });
  }
})();
