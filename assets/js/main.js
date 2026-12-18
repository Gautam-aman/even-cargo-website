/* Even Cargo — shared behaviour (both pages) */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- header: solid after scrolling, tucks away when scrolling down ---------- */
  var header = $('.site-header');
  var lastY = 0;
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 20);
    var menuOpen = document.body.classList.contains('menu-open');
    header.classList.toggle('is-hidden', !menuOpen && y > 400 && y > lastY + 4);
    if (y < lastY - 4 || y < 400) header.classList.remove('is-hidden');
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- mobile menu ---------- */
  var toggle = $('.menu-toggle');
  function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  toggle.addEventListener('click', function () { setMenu(!document.body.classList.contains('menu-open')); });
  $$('.nav a, .nav button').forEach(function (el) { el.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  /* ---------- count-up numbers ---------- */
  function countUp(el) {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    var target = parseFloat(el.dataset.count);
    if (reduceMotion) { el.textContent = target.toLocaleString('en-IN'); return; }
    var dur = target > 1000 ? 1800 : 1200;
    var start = performance.now();
    (function tick(now) {
      var p = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(target * eased).toLocaleString('en-IN');
      if (p < 1) requestAnimationFrame(tick);
    })(start);
  }
  // start counters at zero so the motion is visible
  $$('[data-count]').forEach(function (el) { if (!reduceMotion) el.textContent = '0'; });

  /* ---------- reveal on scroll ---------- */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      $$('[data-count]', e.target).forEach(countUp);
      if (e.target.hasAttribute('data-count')) countUp(e.target);
      io.unobserve(e.target);
      document.dispatchEvent(new CustomEvent('reveal', { detail: e.target }));
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -40px 0px' });
  $$('[data-reveal], .strip__num, [data-count]').forEach(function (el) { io.observe(el); });
  window.EC = { io: io, countUp: countUp, reduceMotion: reduceMotion, $: $, $$: $$ };

  /* ---------- contact / partner drawer ---------- */
  var dlg = $('#contact');
  var form = dlg && $('form', dlg);
  var lastFocus = null;

  function openContact(kind) {
    if (!dlg) return;
    lastFocus = document.activeElement;
    dlg.classList.remove('is-sent');
    form.reset();
    $$('.field', form).forEach(function (f) { f.classList.remove('has-error'); });
    var radio = $('input[name="interest"][value="' + (kind === 'contact' ? 'contact' : 'partner') + '"]', form);
    if (radio) radio.checked = true;
    $('#contact-title').textContent = kind === 'contact' ? 'Get in touch.' : "Let's work together.";
    dlg.showModal();
    document.documentElement.style.overflow = 'hidden';
    setTimeout(function () { $('#f-name').focus(); }, 60);
  }
  function closeContact() { dlg.close(); }

  if (dlg) {
    dlg.addEventListener('close', function () {
      document.documentElement.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    });
    // click on backdrop closes
    dlg.addEventListener('click', function (e) { if (e.target === dlg) closeContact(); });
    $$('[data-close]', dlg).forEach(function (b) { b.addEventListener('click', closeContact); });

    var emailOk = function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); };
    function validate(input) {
      var f = input.closest('.field');
      var ok = input.type === 'email' ? emailOk(input.value.trim()) : input.value.trim().length > 1;
      f.classList.toggle('has-error', !ok);
      input.setAttribute('aria-invalid', String(!ok));
      return ok;
    }
    $$('[required]', form).forEach(function (i) {
      i.addEventListener('blur', function () { if (i.value) validate(i); });
      i.addEventListener('input', function () { if (i.closest('.field').classList.contains('has-error')) validate(i); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = $$('[required]', form).filter(function (i) { return !validate(i); });
      if (bad.length) { bad[0].focus(); return; }
      // No backend in this build: hand off to the CMS / form endpoint here.
      $('[data-name]', dlg).textContent = form.name.value.trim().split(' ')[0];
      dlg.classList.add('is-sent');
      $('.success .btn', dlg).focus();
    });
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-contact]');
    if (t) { e.preventDefault(); openContact(t.dataset.contact); }
  });

  /* ---------- partner filter tabs ---------- */
  $$('.tabs [data-filter]').forEach(function (tab, i, all) {
    tab.addEventListener('click', function () {
      all.forEach(function (t) { t.setAttribute('aria-selected', String(t === tab)); });
      var f = tab.dataset.filter;
      $$('#logos .logo-tile').forEach(function (tile) {
        var type = tile.dataset.type;
        tile.classList.toggle('is-dim', f !== 'all' && type !== f && type !== 'cta');
      });
    });
  });

  /* ---------- services: image follows the cursor ---------- */
  var hover = $('.hover-img');
  if (hover && window.matchMedia('(hover: hover)').matches) {
    var img = $('img', hover);
    var x = 0, y = 0, cx = 0, cy = 0, raf;
    function loop() {
      cx += (x - cx) * 0.18; cy += (y - cy) * 0.18;
      hover.style.left = cx + 'px'; hover.style.top = cy + 'px';
      raf = requestAnimationFrame(loop);
    }
    $$('.service[data-img]').forEach(function (row) {
      var pre = new Image(); pre.src = row.dataset.img;
      row.addEventListener('mouseenter', function (e) {
        img.src = row.dataset.img; x = cx = e.clientX + 160; y = cy = e.clientY;
        hover.classList.add('on'); cancelAnimationFrame(raf); loop();
      });
      row.addEventListener('mousemove', function (e) { x = e.clientX + 160; y = e.clientY; });
      row.addEventListener('mouseleave', function () { hover.classList.remove('on'); setTimeout(function () { cancelAnimationFrame(raf); }, 300); });
    });
  }

  /* ---------- journey: scooter rides the timeline as you scroll ---------- */
  var road = $('[data-journey]');
  var parallax = $('[data-parallax]');
  function onFrame() {
    if (road) {
      var r = road.getBoundingClientRect();
      var vh = window.innerHeight;
      var p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (vh * 0.6)));
      $('.journey__scooter', road).style.left = (p * 100) + '%';
      $('.journey__progress', road).style.width = (p * 100) + '%';
    }
    if (parallax && !reduceMotion) {
      var pr = parallax.parentElement.getBoundingClientRect();
      if (pr.bottom > 0 && pr.top < window.innerHeight) {
        parallax.style.transform = 'translateY(' + (pr.top * -0.08).toFixed(1) + 'px)';
      }
    }
  }
  if (road || parallax) {
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (!ticking) { requestAnimationFrame(function () { onFrame(); ticking = false; }); ticking = true; }
    }, { passive: true });
    onFrame();
  }

  /* ---------- footer year ---------- */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
