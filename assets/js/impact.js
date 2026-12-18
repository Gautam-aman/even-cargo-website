/* Even Cargo — Impact page interactions */
(function () {
  'use strict';
  var EC = window.EC, $ = EC.$, $$ = EC.$$;
  var SVGNS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, attrs) {
    var el = document.createElementNS(SVGNS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ======================================================================
     1. India dot map
     A simplified outline of India (lon, lat), filled with a dot grid.
     ====================================================================== */
  var OUTLINE = [[73.7,36.9],[75.0,37.0],[76.0,36.6],[77.8,35.6],[78.5,35.8],[80.2,35.4],[80.3,34.6],[79.0,34.3],[78.7,33.0],[79.4,32.5],[78.7,31.9],[79.0,31.1],[79.8,30.8],[80.9,30.2],[80.6,29.6],[80.1,28.8],[81.1,28.4],[81.9,27.9],[83.3,27.4],[84.1,27.5],[84.7,27.0],[85.6,26.8],[86.7,26.4],[88.1,26.4],[88.1,27.2],[88.6,28.0],[88.9,27.3],[89.8,26.7],[91.0,26.8],[92.1,26.9],[91.7,27.7],[92.5,27.9],[93.8,28.7],[95.4,29.3],[96.6,29.4],[97.4,28.3],[97.2,27.5],[96.2,27.3],[95.4,26.6],[94.9,25.8],[94.6,25.1],[94.2,23.9],[93.4,23.9],[93.3,23.0],[93.0,22.0],[92.6,21.95],[92.3,22.7],[92.0,23.6],[91.7,23.0],[91.2,23.5],[91.4,24.1],[92.2,24.3],[92.0,25.1],[90.8,25.2],[89.9,25.3],[89.85,25.95],[89.1,26.3],[88.5,26.5],[88.3,26.2],[88.1,25.7],[88.6,25.2],[88.0,24.6],[88.7,24.2],[88.6,23.6],[88.9,23.0],[89.0,22.0],[88.9,21.6],[87.8,21.5],[87.0,21.2],[86.5,20.4],[85.4,19.6],[84.6,19.0],[84.1,18.3],[83.2,17.6],[82.3,16.6],[81.2,16.3],[80.9,15.6],[80.1,14.5],[80.2,13.2],[79.9,12.0],[79.8,10.6],[79.3,10.3],[78.9,9.2],[78.2,8.8],[77.5,8.1],[76.6,8.9],[76.2,10.2],[75.8,11.4],[75.2,12.3],[74.7,13.4],[74.4,14.6],[73.8,15.8],[73.4,17.0],[73.0,18.2],[72.8,19.2],[72.7,20.4],[72.8,21.1],[72.5,21.9],[72.3,21.2],[71.3,20.8],[70.4,21.0],[69.2,22.0],[69.0,22.6],[70.4,22.9],[69.9,23.3],[68.6,23.6],[68.3,24.0],[68.9,24.3],[70.0,24.2],[71.0,24.4],[70.9,25.6],[70.2,26.5],[69.6,27.0],[70.4,28.0],[71.9,27.9],[72.9,28.9],[73.4,29.9],[74.5,30.9],[74.6,31.9],[75.3,32.3],[74.6,32.8],[74.0,33.3],[73.7,34.2],[73.4,34.9],[72.6,35.6],[73.1,36.4]];
  var ISLANDS = [[92.9,13.4],[92.8,12.8],[92.7,12.2],[92.6,11.6],[92.6,11.0],[92.5,10.5],[93.4,9.2],[93.5,8.2],[93.8,7.2],[72.6,11.2],[72.8,10.5],[73.0,10.0]];

  function inside(pt, poly) {
    var x = pt[0], y = pt[1], c = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c;
    }
    return c;
  }

  var mapWrap = $('#india-map');
  if (mapWrap) {
    var svg = $('svg', mapWrap);
    var LON0 = 67.6, LAT1 = 37.6, K = 14, KX = K * 0.93;
    var W = (98.2 - LON0) * KX, H = (LAT1 - 6.4) * K;
    var proj = function (lon, lat) { return [(lon - LON0) * KX, (LAT1 - lat) * K]; };
    svg.setAttribute('viewBox', '0 0 ' + W.toFixed(0) + ' ' + H.toFixed(0));

    var dots = svgEl('g', { 'aria-hidden': 'true' });
    var STEP = 0.56;
    for (var lat = LAT1; lat > 6.4; lat -= STEP) {
      for (var lon = LON0; lon < 98.2; lon += STEP / 0.93) {
        if (inside([lon, lat], OUTLINE)) {
          var p = proj(lon, lat);
          dots.appendChild(svgEl('circle', { class: 'dot', cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: 2.5 }));
        }
      }
    }
    ISLANDS.forEach(function (d) { var p = proj(d[0], d[1]); dots.appendChild(svgEl('circle', { class: 'dot', cx: p[0], cy: p[1], r: 2.1 })); });
    svg.appendChild(dots);

    var legend = $('.map__legend', mapWrap);
    var cities = svgEl('g', {});
    (window.EC_CITIES || []).forEach(function (c, i) {
      var p = proj(c[1], c[2]);
      var g = svgEl('g', { class: 'city', tabindex: '0', role: 'img', 'aria-label': c[0] });
      g.style.setProperty('--d', (i * 0.17).toFixed(2) + 's');
      g.appendChild(svgEl('circle', { class: 'ring', cx: p[0], cy: p[1], r: 6 }));
      g.appendChild(svgEl('circle', { class: 'core', cx: p[0], cy: p[1], r: 4.6 }));
      var east = c[1] > 84;
      var t = svgEl('text', { x: p[0] + (east ? -10 : 10), y: p[1] + 4, 'text-anchor': east ? 'end' : 'start' });
      t.textContent = c[0];
      g.appendChild(t);
      cities.appendChild(g);

      var b = document.createElement('button');
      b.type = 'button'; b.textContent = c[0];
      var on = function () { g.classList.add('is-active'); b.classList.add('is-active'); };
      var off = function () { g.classList.remove('is-active'); b.classList.remove('is-active'); };
      b.addEventListener('mouseenter', on); b.addEventListener('mouseleave', off);
      b.addEventListener('focus', on); b.addEventListener('blur', off);
      g.addEventListener('mouseenter', on); g.addEventListener('mouseleave', off);
      g.addEventListener('focus', on); g.addEventListener('blur', off);
      legend.appendChild(b);
    });
    svg.appendChild(cities);
  }

  /* ======================================================================
     2. Mobility waffle
     ====================================================================== */
  var waffle = $('[data-waffle]');
  if (waffle) {
    for (var i = 0; i < 100; i++) waffle.appendChild(document.createElement('i'));
    var cells = $$('i', waffle);
    var shown = 0;
    function setWaffle(v, animate) {
      cells.forEach(function (c, idx) {
        c.style.transitionDelay = animate && !EC.reduceMotion ? (Math.abs(idx - shown) * 6) + 'ms' : '0ms';
        c.classList.toggle('on', idx < v);
      });
      shown = v;
    }
    var tabs = $$('.stat-tab');
    function select(tab, focus) {
      tabs.forEach(function (t) { t.setAttribute('aria-selected', String(t === tab)); t.tabIndex = t === tab ? 0 : -1; });
      $('[data-waffle-v]').textContent = tab.dataset.v;
      $('[data-waffle-k]').textContent = tab.dataset.k;
      $('[data-waffle-cap]').textContent = tab.dataset.cap;
      setWaffle(+tab.dataset.v, true);
      if (focus) tab.focus();
    }
    tabs.forEach(function (t, idx) {
      t.tabIndex = idx === 0 ? 0 : -1;
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var n = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
        if (n) { e.preventDefault(); select(tabs[(idx + n + tabs.length) % tabs.length], true); }
      });
    });
    // fill the grid when it first scrolls into view
    var wio = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { setWaffle(88, true); wio.disconnect(); }
    }, { threshold: 0.4 });
    wio.observe(waffle);
  }

  /* ======================================================================
     3. 9 in 10 customers
     ====================================================================== */
  var people = $('[data-people]');
  if (people) {
    for (var p = 0; p < 10; p++) {
      people.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 20 40" class="off"><circle cx="10" cy="7" r="5.5" fill="currentColor"/><path d="M2 40V23c0-5 3.6-8 8-8s8 3 8 8v17z" fill="currentColor"/></svg>');
    }
    var pio = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      $$('svg', people).forEach(function (s, idx) {
        if (idx < 9) setTimeout(function () { s.classList.remove('off'); }, EC.reduceMotion ? 0 : 120 * idx);
      });
      pio.disconnect();
    }, { threshold: 0.5 });
    pio.observe(people);
  }

  /* ======================================================================
     4. Employment model route
     ====================================================================== */
  var STEPS = [
    { short: 'Identify & mobilise', title: 'Identification and mobilisation', text: 'Identification and mobilisation of women from resource-poor communities.',
      icon: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16.5 14.2c2.6.5 4.5 2.8 4.5 5.8"/>' },
    { short: 'Needs & skill mapping', title: 'Needs assessment and skill mapping', text: 'Needs assessment and skill mapping, so training starts from where each woman is.',
      icon: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/>' },
    { short: 'Mobility & driving', title: 'Mobility and driving training', text: 'Mobility and driving training — the first step before a woman can take up delivery work.',
      icon: '<circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M9 17h6l3-7h-4M15 10l3 7M4 13h6l2 4"/>' },
    { short: 'Logistics training', title: 'Logistics and industry-specific training', text: 'Logistics and industry-specific training that matches what employers actually need on the ground.',
      icon: '<path d="M3 7.5l9-4.5 9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5l9 4.5 9-4.5M12 12v9"/>' },
    { short: 'Soft skills & self-defence', title: 'Soft skills and self-defence training', text: 'Soft skills and self-defence training to build confidence on the job and on the road.',
      icon: '<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>' },
    { short: 'Match, onboard, support', title: 'Employer matching, onboarding and post-placement support', text: 'Employer matching, onboarding and post-placement support — so a job becomes a livelihood.',
      icon: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2M3 13h18"/>' }
  ];
  var route = $('[data-route]');
  if (route) {
    var list = $('.route__stops', route);
    var fill = $('.route__fill', route);
    var cur = 0;
    STEPS.forEach(function (s, idx) {
      var li = document.createElement('li');
      li.className = 'stop';
      li.innerHTML = '<button type="button" aria-label="Step ' + (idx + 1) + ': ' + esc(s.title) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + s.icon + '</svg></button>' +
        '<span class="stop__n">0' + (idx + 1) + '</span><span class="stop__label">' + esc(s.short) + '</span>';
      li.querySelector('button').addEventListener('click', function () { go(idx); stopAuto(); });
      list.appendChild(li);
    });
    var stops = $$('.stop', list);
    var body = $('.route__panel-body', route);
    function go(idx) {
      cur = (idx + STEPS.length) % STEPS.length;
      stops.forEach(function (s, k) {
        s.classList.toggle('is-active', k === cur);
        s.classList.toggle('is-done', k < cur);
        s.querySelector('button').setAttribute('aria-current', k === cur ? 'step' : 'false');
      });
      var first = stops[0].getBoundingClientRect(), here = stops[cur].getBoundingClientRect();
      var listBox = list.getBoundingClientRect();
      fill.style.width = (here.left + here.width / 2 - listBox.left) + 'px';
      fill.style.left = '0';
      body.classList.add('swap');
      setTimeout(function () {
        $('[data-route-n]', route).textContent = '0' + (cur + 1);
        $('[data-route-title]', route).textContent = STEPS[cur].title;
        $('[data-route-text]', route).textContent = STEPS[cur].text;
        body.classList.remove('swap');
      }, EC.reduceMotion ? 0 : 180);
    }
    $('[data-route-prev]', route).addEventListener('click', function () { go(cur - 1); stopAuto(); });
    $('[data-route-next]', route).addEventListener('click', function () { go(cur + 1); stopAuto(); });
    window.addEventListener('resize', function () { go(cur); });

    // Gentle auto-advance while the section is on screen, until the user takes over.
    var timer = null, userTook = false;
    function stopAuto() { userTook = true; clearInterval(timer); }
    route.addEventListener('mouseenter', function () { clearInterval(timer); });
    var rio = new IntersectionObserver(function (es) {
      clearInterval(timer);
      if (es[0].isIntersecting && !userTook && !EC.reduceMotion) {
        timer = setInterval(function () { if (cur < STEPS.length - 1) go(cur + 1); else clearInterval(timer); }, 3200);
      }
    }, { threshold: 0.5 });
    rio.observe(route);
    go(0);
  }

  /* ======================================================================
     5. Women's stories
     ====================================================================== */
  var STORIES = window.EC_STORIES || [];
  var grid = $('[data-stories]');
  var ROUTES = [
    'M-5 100 C 30 80, 20 40, 60 50 S 90 10, 110 20',
    'M-5 30 C 20 60, 50 20, 60 70 S 100 110, 110 90',
    'M10 130 C 20 90, 70 100, 55 60 S 80 0, 105 -5',
    'M-5 70 C 25 70, 30 100, 60 95 S 85 40, 110 55'
  ];
  function portrait(s, i) {
    if (s.photo) return '<img src="' + esc(s.photo) + '" alt="Portrait of ' + esc(s.name) + '" loading="lazy">';
    return '<svg class="portrait__route" viewBox="0 0 100 125" preserveAspectRatio="none" aria-hidden="true"><path d="' + ROUTES[i % ROUTES.length] + '" stroke="currentColor" stroke-width="1.1" stroke-dasharray="3 3" fill="none" vector-effect="non-scaling-stroke"/></svg>' +
      '<span class="portrait__initial" aria-hidden="true">' + esc(s.name.charAt(0)) + '</span>';
  }
  if (grid) {
    STORIES.forEach(function (s, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'story-card';
      b.dataset.city = s.city;
      b.dataset.i = i;
      b.setAttribute('data-reveal', '');
      b.innerHTML = '<div class="portrait t-' + s.tone + '">' + portrait(s, i) + '<span class="portrait__city">' + esc(s.city) + '</span></div>' +
        '<span class="story-card__name">' + esc(s.name) + '</span>' +
        '<span class="story-card__quote">“' + esc(s.quote) + '”</span>' +
        '<span class="story-card__more">Read her story <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>';
      b.addEventListener('click', function () { openStory(i); });
      grid.appendChild(b);
      EC.io.observe(b);
    });

    // city filters
    var filterWrap = $('.story-filters');
    var cities = ['All'].concat(STORIES.map(function (s) { return s.city; }).filter(function (c, i, a) { return a.indexOf(c) === i; }));
    cities.forEach(function (c) {
      var count = c === 'All' ? STORIES.length : STORIES.filter(function (s) { return s.city === c; }).length;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip';
      btn.style.cssText = 'border:0;background:none;padding:0;cursor:pointer';
      btn.setAttribute('aria-pressed', String(c === 'All'));
      btn.innerHTML = '<span>' + esc(c) + ' <small style="opacity:.55">' + count + '</small></span>';
      btn.addEventListener('click', function () {
        $$('button', filterWrap).forEach(function (x) { x.setAttribute('aria-pressed', String(x === btn)); paint(x); });
        $$('.story-card', grid).forEach(function (card) {
          card.classList.toggle('is-hidden', c !== 'All' && card.dataset.city !== c);
        });
      });
      filterWrap.appendChild(btn);
      paint(btn);
    });
    function paint(btn) {
      var on = btn.getAttribute('aria-pressed') === 'true';
      var s = btn.firstChild.style;
      s.background = on ? 'var(--ink)' : 'transparent';
      s.color = on ? 'var(--paper)' : 'inherit';
      s.borderColor = on ? 'var(--ink)' : '';
    }
  }

  var dlg = $('#story');
  var current = 0, opener = null;
  function visibleIdx() {
    return $$('.story-card', grid).filter(function (c) { return !c.classList.contains('is-hidden'); }).map(function (c) { return +c.dataset.i; });
  }
  function fillStory(i) {
    var s = STORIES[i];
    current = i;
    var vis = visibleIdx();
    $('[data-s-portrait]', dlg).className = 'portrait t-' + s.tone;
    $('[data-s-portrait]', dlg).innerHTML = portrait(s, i);
    $('[data-s-name]', dlg).textContent = s.name;
    $('[data-s-city]', dlg).textContent = s.city;
    $('[data-s-quote]', dlg).textContent = s.quote;
    $('[data-s-text]', dlg).innerHTML = s.story.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
    $('[data-s-count]', dlg).textContent = String(vis.indexOf(i) + 1).padStart(2, '0') + ' / ' + String(vis.length).padStart(2, '0');
  }
  function step(n) {
    var vis = visibleIdx();
    var pos = vis.indexOf(current);
    fillStory(vis[(pos + n + vis.length) % vis.length]);
  }
  function openStory(i) {
    opener = document.activeElement;
    fillStory(i);
    dlg.showModal();
    document.documentElement.style.overflow = 'hidden';
  }
  if (dlg) {
    $('[data-s-prev]', dlg).addEventListener('click', function () { step(-1); });
    $('[data-s-next]', dlg).addEventListener('click', function () { step(1); });
    $$('[data-close]', dlg).forEach(function (b) { b.addEventListener('click', function () { dlg.close(); }); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    });
    dlg.addEventListener('close', function () {
      document.documentElement.style.overflow = '';
      if (opener) opener.focus();
    });
  }
})();
