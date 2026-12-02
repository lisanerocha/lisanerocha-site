/* lisane rocha — navegação, menu, vídeos e carrossel */
(function () {
  var root = document.documentElement, body = document.body;
  var REDUCE = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* aberto direto do computador (file://): pastas não abrem o index.html sozinhas */
  if (location.protocol === 'file:') {
    [].forEach.call(document.querySelectorAll('a[href]'), function (a) {
      var h = a.getAttribute('href');
      if (/^[a-z]+:/i.test(h) || h.charAt(0) === '#') return;
      var parts = h.split('#');
      if (parts[0] === '' || /\/$/.test(parts[0]) || /(^|\/)\.\.$/.test(parts[0])) {
        parts[0] = parts[0].replace(/\.\.$/, '../') + 'index.html';
        a.setAttribute('href', parts.join('#'));
      }
    });
  }

  /* ---------------------------------------------------------- cabeçalho: some ao descer, volta ao subir */
  var lastY = scrollY, hero = document.querySelector('.hero');
  function onScroll() {
    var y = scrollY;
    body.classList.toggle('scrolled', y > 8);
    if (!body.classList.contains('menu-open')) body.classList.toggle('hd-hide', y > 240 && y > lastY + 2);
    if (y < lastY - 2) body.classList.remove('hd-hide');
    if (hero) body.classList.toggle('past-hero', y > hero.offsetHeight * 0.45);
    lastY = y;
  }
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });

  /* ---------------------------------------------------------- menu */
  var menu = document.getElementById('menu');
  var openers = [].slice.call(document.querySelectorAll('.hd-work, .hd-menu'));
  var lastFocus = null;
  [].forEach.call(document.querySelectorAll('.mn-list li'), function (li, i) { li.style.setProperty('--i', i); });
  function setMenu(open) {
    body.classList.toggle('menu-open', open);
    openers.forEach(function (b) { b.setAttribute('aria-expanded', open); });
    if (open) {
      menu.hidden = false;
      lastFocus = document.activeElement;
      root.style.overflow = 'hidden';
      setTimeout(function () { (menu.querySelector('[aria-current]') || menu.querySelector('.mn-x')).focus({ preventScroll: true }); }, 60);
    } else {
      root.style.overflow = '';
      setTimeout(function () { if (!body.classList.contains('menu-open')) menu.hidden = true; }, 620);
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }
  }
  openers.forEach(function (b) { b.addEventListener('click', function () { setMenu(true); }); });
  menu.querySelector('.mn-x').addEventListener('click', function () { setMenu(false); });
  menu.addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (a && a.hash && a.pathname === location.pathname) setMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (!body.classList.contains('menu-open')) return;
    if (e.key === 'Escape') setMenu(false);
    if (e.key === 'Tab') {
      var f = [].slice.call(menu.querySelectorAll('a, button'));
      var i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------------------------------------------------------- revelar ao rolar */
  if ('IntersectionObserver' in window && !REDUCE) {
    root.classList.add('rv-on');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    [].forEach.call(document.querySelectorAll('.rv'), function (el) { io.observe(el); });
  }

  /* ---------------------------------------------------------- vídeos: o player do Vimeo só carrega no clique */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.vid');
    if (!b) return;
    var f = document.createElement('iframe');
    f.src = 'https://player.vimeo.com/video/' + b.dataset.vimeo + '?autoplay=1&dnt=1&title=0&byline=0&portrait=0';
    f.allow = 'autoplay; fullscreen; picture-in-picture';
    f.allowFullscreen = true;
    f.title = b.getAttribute('aria-label');
    b.replaceWith(f);
  });

  /* ---------------------------------------------------------- carrossel "lisane-wheel"
     mesmo código e parâmetros do site original da Lis. Como no Readymag, ele roda nas
     medidas originais (desktop 850, tablet 837, celular 270 px) e é escalado para a tela. */
  [].forEach.call(document.querySelectorAll('.lisane-wheel'), function (wheel) {
    var cards = [].slice.call(wheel.querySelectorAll('.lisane-wheel__card'));
    if (!cards.length) return;
    var wrap = wheel.parentElement;
    var base = { angleStep: 360 / cards.length, autoSpeed: 0.0095, dragSensitivity: 0.15, releaseBoost: 1.1, friction: 0.948,
      resumeDelay: 1000, autoReturn: 0.025, invertedTrapezoid: 10, crownRotation: 3.5, backScale: 0.84, frontScale: 1 };
    function ext(o) { var r = {}, k; for (k in base) r[k] = base[k]; for (k in o) r[k] = o[k]; return r; }
    var CFG = {
      d: ext({ radiusX: 305, radiusZ: 190, centerY: 175 }),
      t: ext({ radiusX: 285, radiusZ: 180, centerY: 170 }),
      m: ext({ radiusX: 87, radiusZ: 63, centerY: 63, dragSensitivity: 0.17, invertedTrapezoid: 8, crownRotation: 3, backScale: 0.82 })
    };
    var NATIVE = { d: [856, 350, 2.1], t: [837, 340, 1.4], m: [270, 126, 2.2] };
    var mode = 'd', scale = 1;
    function layout() {
      var w = wrap.clientWidth;
      var m = w < 600 ? 'm' : w < 850 ? 't' : 'd';
      if (m !== mode) { wheel.classList.remove('is-' + mode); }
      mode = m; wheel.classList.add('is-' + mode);
      var n = NATIVE[mode];
      /* ocupa a largura da tela (no celular, passa um pouco das bordas: as cartas de trás saem de quadro),
         limitado pela altura para o nome e o "brazilian copywriter" continuarem visíveis */
      var fill = mode === 'm' ? 1.4 : mode === 't' ? 1.25 : 1;
      scale = Math.min(w * fill / n[0], n[2], Math.max(innerHeight * (mode === 'm' ? 0.42 : 0.6), 200) / n[1]);
      wheel.style.setProperty('--ws', scale.toFixed(4));
      /* o palco tem sobra em cima e embaixo: corta a sobra para o carrossel encostar no nome */
      var cutT = 0.09, cutB = 0.04;
      wheel.style.top = Math.round(-n[1] * cutT * scale) + 'px';
      wrap.style.height = Math.round(n[1] * (1 - cutT - cutB) * scale) + 'px';
    }
    layout();
    addEventListener('resize', layout);
    function getConfig() { return CFG[mode]; }

    var rotation = 0, velocity = getConfig().autoSpeed, isDragging = false, moved = 0;
    var previousPointerX = 0, previousPointerTime = performance.now();
    var previousFrameTime = performance.now(), lastInteractionTime = performance.now();
    function rad(d) { return d * Math.PI / 180; }
    function norm(a) { return (((a + 180) % 360 + 360) % 360) - 180; }

    function render() {
      var config = getConfig(), centerX = wheel.clientWidth / 2;
      cards.forEach(function (card, index) {
        var angle = norm(index * config.angleStep + rotation), r = rad(angle);
        var x = centerX + Math.sin(r) * config.radiusX;
        var depth = Math.cos(r), z = depth * config.radiusZ;
        var rotationZ = -Math.sin(r) * config.crownRotation;
        var s = config.backScale + (depth + 1) / 2 * (config.frontScale - config.backScale);
        card.style.transform = 'translate3d(' + (x - card.offsetWidth / 2) + 'px,' + (config.centerY - card.offsetHeight / 2) + 'px,' + z + 'px) rotateY(' + angle +
          'deg) rotateX(' + config.invertedTrapezoid + 'deg) rotateZ(' + rotationZ + 'deg) scale(' + s + ')';
        card.style.zIndex = String(Math.round((depth + 1) * 1000));
        card.style.visibility = 'visible';
      });
    }
    var inView = true;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { inView = es[0].isIntersecting; }).observe(wrap);
    function animate(t) {
      var config = getConfig(), dt = Math.min(t - previousFrameTime, 32);
      previousFrameTime = t;
      if (inView) {
        if (!isDragging) {
          rotation += velocity * dt;
          velocity *= Math.pow(config.friction, dt / 16.67);
          if (t - lastInteractionTime > config.resumeDelay) velocity += (config.autoSpeed - velocity) * config.autoReturn;
        }
        render();
      }
      requestAnimationFrame(animate);
    }
    wheel.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      isDragging = true; moved = 0;
      previousPointerX = e.clientX; previousPointerTime = lastInteractionTime = performance.now();
      velocity = 0;
      wheel.classList.add('is-dragging');
      try { wheel.setPointerCapture(e.pointerId); } catch (err) {}
    });
    wheel.addEventListener('pointermove', function (e) {
      if (!isDragging) return;
      var config = getConfig(), now = performance.now();
      var dx = (e.clientX - previousPointerX) / scale, dt = Math.max(now - previousPointerTime, 1);
      moved += Math.abs(dx);
      var a = dx * config.dragSensitivity;
      rotation += a;
      velocity = a / dt * config.releaseBoost;
      previousPointerX = e.clientX; previousPointerTime = lastInteractionTime = now;
    });
    function up(e) {
      if (!isDragging) return;
      isDragging = false; lastInteractionTime = performance.now();
      wheel.classList.remove('is-dragging');
      try { wheel.releasePointerCapture(e.pointerId); } catch (err) {}
    }
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { wheel.addEventListener(ev, up); });
    wheel.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    wheel.addEventListener('click', function (e) { if (moved > 6) e.preventDefault(); }, true);
    wheel.addEventListener('dragstart', function (e) { e.preventDefault(); });
    render();
    requestAnimationFrame(animate);
  });
})();
