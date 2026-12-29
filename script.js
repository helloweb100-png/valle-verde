/* =========================================================
   Valle Verde · "El valle que se abre"
   Un solo bucle de scroll/animación, revelados a prueba de fallos.
   ========================================================= */
(function () {
  'use strict';

  /* Número de WhatsApp (10 dígitos, sin lada país). Si queda vacío, se ocultan botón flotante y envío. */
  const WHATSAPP = "5655071367";

  const root = document.documentElement;
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HOVER = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b === undefined ? 1 : b, Math.max(a === undefined ? 0 : a, v));
  const safe = (fn) => { try { fn(); } catch (e) { if (window.console) console.warn('[valle]', e); } };
  const smooth = (x) => x * x * (3 - 2 * x);

  root.classList.add('fq');
  if (!RM) { root.classList.add('anim'); root.classList.add('lock'); }

  /* ---------------------------------------------------------
     WhatsApp
     --------------------------------------------------------- */
  const waURL = (m) => 'https://wa.me/52' + WHATSAPP + '?text=' + encodeURIComponent(m);
  safe(function () {
    $$('[data-wa]').forEach(function (a) {
      if (!WHATSAPP) { a.hidden = true; return; }
      a.href = waURL(a.getAttribute('data-wa'));
      a.target = '_blank';
      a.rel = 'noopener';
    });
    if (!WHATSAPP) {
      const f = $('#wa-float'); if (f) f.hidden = true;
      const b = $('#enviar'); if (b) b.hidden = true;
    } else {
      const t = $('#tel-pie');
      if (t) t.textContent = '+52 ' + WHATSAPP.replace(/(\d{2})(\d{4})(\d{4})/, '$1 $2 $3');
    }
  });

  /* ---------------------------------------------------------
     Cargador "Abriendo el valle"
     --------------------------------------------------------- */
  const loader = $('#cargador');
  let loaderDone = false;
  function endLoader() {
    if (loaderDone) return; loaderDone = true;
    if (loader) loader.hidden = true;
    root.classList.add('is-ready');
    root.classList.remove('lock');
    safe(heroIntro);
  }
  safe(function () {
    const num = $('#cg-n');
    const dur = RM ? 300 : 1600;
    const t0 = performance.now();
    (function tick(now) {
      const p = clamp((now - t0) / dur);
      if (num) num.textContent = String(Math.round(p * 100)).padStart(3, '0');
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
    setTimeout(function () { if (loader) loader.classList.add('iris'); }, dur);
    setTimeout(endLoader, RM ? 400 : 2300);
  });
  setTimeout(endLoader, 2800); /* respaldo */

  function heroIntro() {
    if (RM || !window.anime) return;
    window.anime({ targets: '.fchip', opacity: [0, 1], duration: 900, delay: window.anime.stagger(160, { start: 900 }), easing: 'easeOutQuad' });
  }

  /* ---------------------------------------------------------
     Revelados con respaldo por geometría
     --------------------------------------------------------- */
  const pieEl = $('#pie'); if (pieEl) pieEl.classList.add('ob');
  let pend = $$('.rv, .ob');
  function count(card) {
    const n = $('.num', card); if (!n || RM) return;
    const to = parseInt(n.getAttribute('data-to'), 10) || 28000;
    const out = (v) => Math.round(v).toLocaleString('en-US');
    if (window.anime) {
      const o = { v: 200 };
      window.anime({ targets: o, v: to, duration: 2200, easing: 'easeOutExpo', update: function () { n.textContent = out(o.v); } });
    } else {
      const t0 = performance.now();
      (function step(now) {
        const p = clamp((now - t0) / 2200); const e = 1 - Math.pow(1 - p, 4);
        n.textContent = out(200 + (to - 200) * e);
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    }
  }
  function reveal(el) {
    if (el.classList.contains('in')) return;
    el.classList.add('in');
    if (el.hasAttribute('data-cnt')) safe(function () { count(el); });
    if (el.style.transitionDelay) setTimeout(function () { el.style.transitionDelay = ''; }, 2200);
  }
  let io = null;
  safe(function () {
    if (!RM) {
      const cn = $('.num'); if (cn) cn.textContent = '200';
    }
    pend.forEach(function (el) {
      const d = el.getAttribute('data-d');
      if (d) el.style.transitionDelay = d + 'ms';
    });
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });
      pend.forEach(function (el) { io.observe(el); });
    }
  });
  function geo() {
    if (!pend.length) return;
    const vh = window.innerHeight;
    pend = pend.filter(function (el) {
      if (el.classList.contains('in')) return false;
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.94 && r.bottom > 0) { reveal(el); return false; }
      return true;
    });
  }
  window.addEventListener('load', function () { setTimeout(function () { safe(geo); }, 2000); });
  setTimeout(function () {
    /* último respaldo: si el héroe sigue sin revelarse, se muestra todo */
    const h = $('.hero .rv');
    if (h && !h.classList.contains('in')) $$('.rv, .ob').forEach(reveal);
    if (!root.classList.contains('is-ready')) endLoader();
  }, 4000);

  /* ---------------------------------------------------------
     Texto rotativo del héroe
     --------------------------------------------------------- */
  safe(function () {
    const ws = $$('.rot-w span'); if (ws.length < 2 || RM) return;
    let i = 0;
    setInterval(function () {
      const cur = ws[i]; i = (i + 1) % ws.length; const nx = ws[i];
      cur.classList.remove('on'); cur.classList.add('out');
      nx.classList.remove('out'); nx.classList.add('on');
      setTimeout(function () { cur.classList.remove('out'); }, 800);
    }, 2800);
  });

  /* ---------------------------------------------------------
     Menú móvil
     --------------------------------------------------------- */
  const hd = $('#hd'), menu = $('#menu'), burger = $('#burger');
  function toggleMenu(open) {
    const o = open === undefined ? !menu.classList.contains('abierto') : open;
    menu.classList.toggle('abierto', o);
    hd.classList.toggle('abierto', o);
    burger.setAttribute('aria-expanded', String(o));
    burger.setAttribute('aria-label', o ? 'Cerrar menú' : 'Abrir menú');
    menu.setAttribute('aria-hidden', String(!o));
    root.classList.toggle('lock', o);
  }
  safe(function () {
    burger.addEventListener('click', function () { toggleMenu(); });
    $$('#menu a').forEach(function (a) { a.addEventListener('click', function () { toggleMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('abierto')) toggleMenu(false); });
  });

  /* ---------------------------------------------------------
     Rutas "río" (riel y proceso) con medidas reales
     --------------------------------------------------------- */
  function riverD(w, h, periods, amp) {
    let d = ''; const n = 90;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      d += (i ? 'L' : 'M') + (w / 2 + Math.sin(t * periods * Math.PI * 2) * amp).toFixed(1) + ' ' + (t * h).toFixed(1);
    }
    return d;
  }
  const riel = $('#riel'), rielFill = $('#riel-fill'), rielGota = $('#riel-gota');
  const prFill = $('#pr-fill'), prl = $('#prl');
  function buildRivers() {
    if (riel && riel.offsetHeight) {
      const h = riel.offsetHeight, svg = $('svg', riel), d = riverD(24, h, 5, 6);
      svg.setAttribute('viewBox', '0 0 24 ' + h); svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
      $('.riel-pista', riel).setAttribute('d', d); rielFill.setAttribute('d', d);
      rielFill.style.strokeDasharray = '1';
    }
    if (prl && prFill) {
      const h = prl.offsetHeight, svg = $('.pr-rio', prl), d = riverD(22, h, 4, 5);
      svg.setAttribute('viewBox', '0 0 22 ' + h); svg.setAttribute('preserveAspectRatio', 'xMinYMin meet');
      $$('path', svg)[0].setAttribute('d', d); prFill.setAttribute('d', d);
      prFill.style.strokeDasharray = '1';
      if (!RM) prFill.style.strokeDashoffset = '1';
    }
  }

  /* ---------------------------------------------------------
     Lienzos: terreno topográfico y polen
     --------------------------------------------------------- */
  function makeTerrain(cv, o) {
    const ctx = cv.getContext('2d'); let W = 0, H = 0;
    const rows = 24, cols = 70;
    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const r = cv.getBoundingClientRect(); W = r.width; H = r.height;
      cv.width = Math.max(1, Math.round(W * dpr)); cv.height = Math.max(1, Math.round(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function draw(time) {
      if (!W || !H) return;
      ctx.clearRect(0, 0, W, H);
      const T = time * 0.35, base = Math.floor(T), off = T - base;
      ctx.lineWidth = 1;
      for (let i = 0; i < rows; i++) {
        const zf = (i + off) / rows, wi = i - base;
        const yb = H * (0.06 + 0.9 * Math.pow(zf, 1.5));
        const spread = W * (0.55 + 1.5 * zf);
        const amp = H * 0.16 * (0.25 + zf * 0.9);
        const crest = (((wi % 6) + 6) % 6) === 0;
        ctx.beginPath();
        for (let c = 0; c <= cols; c++) {
          const u = c / cols;
          const h = Math.sin(u * 6.2 + wi * 0.33 + time * 0.4) + 0.6 * Math.sin(u * 13.1 - wi * 0.47 + time * 0.3) + 0.4 * Math.sin(u * 3.3 + wi * 0.21);
          const x = W / 2 + (u - 0.5) * spread;
          const y = yb - (h + 1.6) * amp * 0.5;
          if (c) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        }
        ctx.strokeStyle = crest ? o.crest : o.line;
        ctx.globalAlpha = clamp(0.15 + 0.85 * zf) * (crest ? 1 : 0.9);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    size();
    return { size: size, draw: draw };
  }
  function makePollen(cv) {
    const ctx = cv.getContext('2d'); let W = 0, H = 0, ps = [];
    const px = { x: 0, y: 0, tx: 0, ty: 0 };
    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const r = cv.getBoundingClientRect(); W = r.width; H = r.height;
      cv.width = Math.max(1, Math.round(W * dpr)); cv.height = Math.max(1, Math.round(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = window.innerWidth < 768 ? 34 : 80;
      ps = [];
      for (let i = 0; i < n; i++) {
        ps.push({
          x: Math.random() * W, y: Math.random() * H, r: 1.6 + Math.random() * 3.2,
          vx: 4 + Math.random() * 10, vy: -(6 + Math.random() * 14), ph: Math.random() * 6.28,
          leaf: Math.random() < 0.3, rot: Math.random() * 6.28, d: 0.4 + Math.random() * 0.9,
          col: Math.random() < 0.5 ? '227,168,43' : '140,203,74', a: 0.35 + Math.random() * 0.5
        });
      }
    }
    function draw(time, dt) {
      if (!W) return;
      px.x += (px.tx - px.x) * 0.06; px.y += (px.ty - px.y) * 0.06;
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i];
        p.x += (p.vx + Math.sin(time * 0.8 + p.ph) * 8) * dt;
        p.y += p.vy * dt;
        if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
        if (p.x > W + 10) p.x = -10;
        const x = p.x + px.x * 12 * p.d, y = p.y + px.y * 12 * p.d;
        ctx.fillStyle = 'rgba(' + p.col + ',' + p.a + ')';
        ctx.beginPath();
        if (p.leaf) { ctx.ellipse(x, y, p.r * 2.1, p.r * 0.9, p.rot + time * 0.5, 0, 6.283); }
        else { ctx.arc(x, y, p.r, 0, 6.283); }
        ctx.fill();
      }
    }
    size();
    return { size: size, draw: draw, px: px };
  }

  let terr1 = null, terr2 = null, pollen = null;
  let heroVis = true, ctVis = false;
  safe(function () {
    const c1 = $('#terreno'), c2 = $('#terreno2'), c3 = $('#polen');
    if (c1) terr1 = makeTerrain(c1, { line: 'rgba(20,83,45,.28)', crest: 'rgba(227,168,43,.55)' });
    if (c2) terr2 = makeTerrain(c2, { line: 'rgba(140,203,74,.32)', crest: 'rgba(227,168,43,.6)' });
    if (c3) pollen = makePollen(c3);
    if (RM) { if (terr1) terr1.draw(3); if (terr2) terr2.draw(3); if (pollen) pollen.draw(3, 0); }
    if ('IntersectionObserver' in window) {
      const vo = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.target.id === 'inicio') heroVis = e.isIntersecting;
          if (e.target.id === 'contacto') ctVis = e.isIntersecting;
        });
      });
      const h = $('#inicio'), c = $('#contacto');
      if (h) vo.observe(h); if (c) vo.observe(c);
    }
  });

  /* ---------------------------------------------------------
     Héroe: inclinación 3D con el puntero
     --------------------------------------------------------- */
  safe(function () {
    const hero = $('#inicio'), arco = $('#arco'), kb = $('#kb'), art = $('#art');
    if (!hero || RM) return;
    hero.addEventListener('pointermove', function (e) {
      const hr = hero.getBoundingClientRect();
      const nx = ((e.clientX - hr.left) / hr.width - 0.5) * 2, ny = ((e.clientY - hr.top) / hr.height - 0.5) * 2;
      if (pollen) { pollen.px.tx = nx; pollen.px.ty = ny; }
      if (HOVER && window.innerWidth >= 1024) {
        const r = art.getBoundingClientRect();
        const ax = clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1, 1), ay = clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1, 1);
        arco.style.transform = 'rotateY(' + (ax * 6).toFixed(2) + 'deg) rotateX(' + (-ay * 6).toFixed(2) + 'deg)';
        kb.style.translate = (-ax * 14).toFixed(1) + 'px ' + (-ay * 14).toFixed(1) + 'px';
      }
    });
    hero.addEventListener('pointerleave', function () {
      arco.style.transform = ''; kb.style.translate = '';
      if (pollen) { pollen.px.tx = 0; pollen.px.ty = 0; }
    });
  });

  /* ---------------------------------------------------------
     Portal "Despierta en el valle"
     --------------------------------------------------------- */
  const portal = $('#portal'), pword = $('#pword'), pcta = $('#pcta'), pcont = $('#pcont');
  const phs = $$('.ph');
  const phRanges = [[0.30, 0.55], [0.55, 0.78], [0.78, 1.0]];
  safe(function () {
    if (RM) return;
    phs.forEach(function (p) {
      const txt = p.textContent.trim(); p.setAttribute('aria-label', txt);
      p.innerHTML = '';
      txt.split(' ').forEach(function (w) {
        const s = document.createElement('span'); s.className = 'w'; s.textContent = w; s.setAttribute('aria-hidden', 'true');
        p.appendChild(s);
      });
    });
  });
  function portalUpdate() {
    if (RM || !portal) return;
    const r = portal.getBoundingClientRect();
    const t = clamp(-r.top / Math.max(1, r.height - window.innerHeight));
    portal.style.setProperty('--p', smooth(clamp(t / 0.4)).toFixed(4));
    if (pword) pword.style.setProperty('--wx', ((0.5 - t) * 40).toFixed(2) + 'vw');
    if (pcont) pcont.textContent = String(Math.round(t * 100)).padStart(2, '0');
    phs.forEach(function (p, i) {
      const a = phRanges[i][0], b = phRanges[i][1], last = i === phs.length - 1;
      const u = (t - a) / (b - a);
      let op = 0;
      if (u >= 0 && (u <= 1 || last)) {
        const fin = clamp(u / 0.18), fout = last ? 1 : clamp((1 - u) / 0.14);
        op = Math.min(fin, fout);
        p.style.transform = 'translateY(' + ((1 - fin) * 28).toFixed(1) + 'px)';
        const ws = p.children, n = ws.length;
        for (let k = 0; k < n; k++) ws[k].style.setProperty('--f', clamp(clamp(u * 1.35) * n - k).toFixed(3));
      }
      p.style.opacity = op.toFixed(3);
    });
    if (pcta) pcta.classList.toggle('show', t > 0.9);
  }

  /* ---------------------------------------------------------
     La medida: 200 → 28,000 m²
     --------------------------------------------------------- */
  const medida = $('#medida'), cifra = $('#cifra'), etqs = $$('#etqs li'), mcta = $('#mcta');
  const pts = [];
  let ptsOn = -1;
  safe(function () {
    const box = $('#pts'); if (!box) return;
    let s = 7;
    const rnd = function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    for (let i = 0; i < 90; i++) {
      const d = document.createElement('i'); d.className = 'pt' + (RM ? ' on' : '');
      d.style.left = (6 + rnd() * 88).toFixed(1) + '%'; d.style.top = (6 + rnd() * 88).toFixed(1) + '%';
      box.appendChild(d); pts.push(d);
    }
  });
  function medidaUpdate() {
    if (RM || !medida) return;
    const r = medida.getBoundingClientRect();
    const t = clamp(-r.top / Math.max(1, r.height - window.innerHeight));
    medida.style.setProperty('--p', t.toFixed(4));
    if (cifra) cifra.textContent = Math.round(200 * Math.pow(28000 / 200, t)).toLocaleString('en-US');
    const idx = t < 0.33 ? 0 : t < 0.66 ? 1 : 2;
    etqs.forEach(function (li, i) { li.classList.toggle('on', i <= idx); });
    const n = Math.floor(clamp(t * 1.05) * pts.length);
    if (n !== ptsOn) { pts.forEach(function (d, i) { d.classList.toggle('on', i < n); }); ptsOn = n; }
    if (mcta) mcta.classList.toggle('show', t > 0.85);
  }

  /* ---------------------------------------------------------
     Cinta (marquee) reactiva al scroll
     --------------------------------------------------------- */
  const tracks = $$('.mq-track').map(function (el) {
    return { el: el, dir: parseFloat(el.getAttribute('data-dir')) || -1, w: 0, pos: 0, hover: false, copies: el.closest('.mq2') ? 3 : 2 };
  });
  function measureMq() { tracks.forEach(function (t) { t.w = t.el.scrollWidth / t.copies; }); }
  safe(function () {
    tracks.forEach(function (t) {
      t.el.parentElement.addEventListener('pointerenter', function () { t.hover = true; });
      t.el.parentElement.addEventListener('pointerleave', function () { t.hover = false; });
    });
  });
  let skew = 0, lastNow = 0;
  function marquee(now, vy) {
    if (RM) return;
    const dt = Math.min(0.05, (now - lastNow) / 1000 || 0.016);
    skew += (clamp(vy * 0.25, -8, 8) - skew) * 0.1;
    tracks.forEach(function (t) {
      if (!t.w) return;
      const r = t.el.parentElement.getBoundingClientRect();
      if (r.bottom < -50 || r.top > window.innerHeight + 50) return;
      const speed = t.hover ? 0 : 70 + Math.abs(vy) * 14;
      t.pos = (t.pos + speed * dt) % t.w;
      const x = t.dir < 0 ? -t.pos : -(t.w - t.pos);
      t.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0) skewX(' + (skew * (t.dir < 0 ? 1 : -1)).toFixed(2) + 'deg)';
    });
  }

  /* ---------------------------------------------------------
     Destinos: acordeón + parallax
     --------------------------------------------------------- */
  const dests = $$('.dest');
  safe(function () {
    function act(d) { dests.forEach(function (x) { x.classList.toggle('on', x === d); }); }
    dests.forEach(function (d) {
      d.addEventListener('pointerenter', function () { if (HOVER) act(d); });
      d.addEventListener('focusin', function () { act(d); });
      d.addEventListener('click', function () { act(d); });
    });
  });

  /* ---------------------------------------------------------
     Bento: foco de luz + inclinación 3D
     --------------------------------------------------------- */
  safe(function () {
    if (RM || !HOVER) return;
    $$('.bx-i').forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); c.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        c.style.transform = 'rotateX(' + ((0.5 - y) * 10).toFixed(2) + 'deg) rotateY(' + ((x - 0.5) * 10).toFixed(2) + 'deg)';
      });
      c.addEventListener('pointerleave', function () { c.style.transform = ''; });
    });
  });

  /* ---------------------------------------------------------
     Botones magnéticos
     --------------------------------------------------------- */
  safe(function () {
    if (RM || !HOVER) return;
    $$('[data-mag]').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        const r = b.getBoundingClientRect();
        const dx = ((e.clientX - r.left) / r.width - 0.5) * 16, dy = ((e.clientY - r.top) / r.height - 0.5) * 16;
        b.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  });

  /* ---------------------------------------------------------
     Puntos calientes del plano
     --------------------------------------------------------- */
  safe(function () {
    $$('.hot').forEach(function (h) {
      h.addEventListener('click', function () {
        const was = h.classList.contains('abre');
        $$('.hot').forEach(function (x) { x.classList.remove('abre'); });
        if (!was) h.classList.add('abre');
      });
    });
  });

  /* ---------------------------------------------------------
     Plano de La Huasteca y proceso
     --------------------------------------------------------- */
  const hu = $('#hu'), huPoly = $('#hu-poly'), vxs = $$('.vx');
  const pcs = $$('.pc');
  let pcAct = -1;
  function huUpdate() {
    if (RM || !hu || !huPoly) return;
    const r = hu.getBoundingClientRect(), vh = window.innerHeight;
    const d = clamp((vh * 0.95 - r.top) / (vh * 0.65));
    huPoly.style.setProperty('--d', d.toFixed(3));
    vxs.forEach(function (v, i) { v.classList.toggle('on', d >= (i + 1) / 10 - 0.001); });
  }
  function procesoUpdate() {
    if (RM || !pcs.length || !prl) return;
    const vh = window.innerHeight, mid = vh * 0.5;
    let best = 0, bd = 1e9;
    pcs.forEach(function (c, i) {
      const r = c.getBoundingClientRect(), dd = Math.abs(r.top + r.height / 2 - mid);
      if (dd < bd) { bd = dd; best = i; }
    });
    if (best !== pcAct) {
      pcAct = best;
      pcs.forEach(function (c, i) { c.classList.toggle('act', i === best); c.classList.toggle('done', i < best); });
    }
    const lr = prl.getBoundingClientRect();
    const p = clamp((mid - lr.top) / Math.max(1, lr.height));
    if (prFill) prFill.style.strokeDashoffset = (1 - p).toFixed(4);
  }

  /* ---------------------------------------------------------
     Riel del río + navegación activa
     --------------------------------------------------------- */
  const secIds = ['inicio', 'portal', 'destinos', 'ventajas', 'medida', 'galeria', 'planos', 'proceso', 'ubicacion', 'preguntas', 'contacto'];
  const secEls = secIds.map(function (id) { return document.getElementById(id); });
  const rielLinks = $$('#riel a'), navLinks = $$('.hd-nav a');
  let secAct = -1;
  function railUpdate(y) {
    const vh = window.innerHeight;
    const maxS = Math.max(1, document.documentElement.scrollHeight - vh);
    const p = clamp(y / maxS);
    if (rielFill && riel && riel.offsetHeight) rielFill.style.strokeDashoffset = (1 - p).toFixed(4);
    if (rielGota) rielGota.style.top = (p * 100).toFixed(2) + '%';
    let a = 0;
    secEls.forEach(function (el, i) { if (el && el.getBoundingClientRect().top <= vh * 0.45) a = i; });
    if (a !== secAct) {
      secAct = a;
      rielLinks.forEach(function (l) { l.classList.toggle('act', l.getAttribute('data-s') === secIds[a]); });
      navLinks.forEach(function (l) { l.classList.toggle('act', l.getAttribute('href') === '#' + secIds[a]); });
    }
  }

  /* ---------------------------------------------------------
     Galería: parallax por columnas
     --------------------------------------------------------- */
  const galEl = $('.gal'), gcols = $$('.gcol');
  function galUpdate() {
    if (!galEl) return;
    if (RM || window.innerWidth < 760) { gcols.forEach(function (c) { if (c.style.transform) c.style.transform = ''; }); return; }
    const r = galEl.getBoundingClientRect(), vh = window.innerHeight;
    if (r.bottom < -200 || r.top > vh + 200) return;
    const c = r.top + r.height / 2 - vh / 2;
    gcols.forEach(function (col) {
      const s = parseFloat(col.getAttribute('data-speed')) || 0;
      col.style.transform = 'translate3d(0,' + clamp(-c * s, -70, 70).toFixed(1) + 'px,0)';
    });
  }
  const destImgs = dests.map(function (d) { return { d: d, bg: $('.dest-bg img', d) }; });
  function destUpdate() {
    if (RM) return;
    const vh = window.innerHeight;
    destImgs.forEach(function (o) {
      const r = o.d.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const c = r.top + r.height / 2 - vh / 2;
      o.bg.style.setProperty('--py', clamp(-c * 0.05, -30, 30).toFixed(1) + 'px');
    });
  }
  const hojas = $$('.hoja[data-par]');
  function hojasUpdate() {
    if (RM || !hojas.length) return;
    const vh = window.innerHeight;
    hojas.forEach(function (h) {
      const r = h.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      h.style.translate = '0 ' + ((r.top + r.height / 2 - vh / 2) * parseFloat(h.getAttribute('data-par'))).toFixed(1) + 'px';
    });
  }

  /* ---------------------------------------------------------
     Lightbox accesible con FLIP
     --------------------------------------------------------- */
  safe(function () {
    const lb = $('#lb'), img = $('#lb-img'), cap = $('#lb-cap'), cnt = $('#lb-cnt');
    const bx = $('#lb-x'), bp = $('#lb-prev'), bn = $('#lb-next'), bg = $('#lb-bg');
    const gbs = $$('.gb');
    const items = gbs.map(function (b) { const im = $('img', b); return { src: im.getAttribute('src'), alt: im.alt, cap: b.getAttribute('data-cap'), el: im }; });
    let cur = -1, last = null;
    function flip(from) {
      if (RM || !img.animate) return;
      const to = img.getBoundingClientRect(); if (!to.width || !from) return;
      img.animate([{ transform: 'translate(' + (from.left - to.left) + 'px,' + (from.top - to.top) + 'px) scale(' + (from.width / to.width) + ',' + (from.height / to.height) + ')' }, { transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.16,1,.3,1)' });
    }
    function fade() {
      if (RM || !img.animate) return;
      img.animate([{ opacity: 0, transform: 'scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.16,1,.3,1)' });
    }
    function show(i, from) {
      cur = (i + items.length) % items.length;
      const it = items[cur];
      img.onload = function () { img.onload = null; if (from) flip(from); else fade(); };
      img.src = it.src; img.alt = it.alt;
      cap.textContent = it.cap; cnt.textContent = (cur + 1) + ' / ' + items.length;
      if (img.complete && img.naturalWidth) { const f = img.onload; if (f) f(); }
    }
    function open(i) {
      last = document.activeElement;
      const from = items[i].el.getBoundingClientRect();
      lb.hidden = false; root.classList.add('lock');
      show(i, from); bx.focus();
    }
    function close() {
      lb.hidden = true; root.classList.remove('lock');
      if (last && last.focus) last.focus();
    }
    gbs.forEach(function (b, i) { b.addEventListener('click', function () { open(i); }); });
    bx.addEventListener('click', close); bg.addEventListener('click', close);
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    bp.addEventListener('click', function () { show(cur - 1); });
    bn.addEventListener('click', function () { show(cur + 1); });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(cur - 1);
      else if (e.key === 'ArrowRight') show(cur + 1);
      else if (e.key === 'Tab') {
        const f = [bx, bp, bn], i = f.indexOf(document.activeElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    });
  });

  /* ---------------------------------------------------------
     Preguntas frecuentes
     --------------------------------------------------------- */
  safe(function () {
    const items = $$('.fi');
    items.forEach(function (it) {
      const b = $('button', it);
      b.addEventListener('click', function () {
        const open = !it.classList.contains('open');
        items.forEach(function (o) { o.classList.remove('open'); $('button', o).setAttribute('aria-expanded', 'false'); });
        if (open) { it.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
      });
    });
  });

  /* ---------------------------------------------------------
     Formulario → WhatsApp
     --------------------------------------------------------- */
  safe(function () {
    const form = $('#form'), nombre = $('#f-nombre'), err = $('#e-nombre'), note = $('#form-n'), btn = $('#enviar');
    if (!form) return;
    function valida() {
      const ok = nombre.value.trim().length >= 2;
      nombre.parentElement.classList.toggle('malo', !ok);
      nombre.setAttribute('aria-invalid', String(!ok));
      err.textContent = ok ? '' : 'Escribe tu nombre para saber cómo llamarte.';
      return ok;
    }
    nombre.addEventListener('blur', function () { if (nombre.value) valida(); });
    nombre.addEventListener('input', function () { if (nombre.parentElement.classList.contains('malo')) valida(); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!valida()) { nombre.focus(); return; }
      if (!WHATSAPP) { note.textContent = 'El WhatsApp aún no está disponible.'; return; }
      const zona = (form.elements.zona.value || '').trim();
      const uso = (form.elements.uso.value || '').trim();
      const msg = form.elements.mensaje.value.trim();
      let m = 'Hola, soy ' + nombre.value.trim() + '. Me interesa un terreno' + (zona ? ' en ' + zona : '') + (uso ? ' para ' + uso : '') + '.' + (msg ? ' ' + msg : '');
      window.open(waURL(m), '_blank', 'noopener');
      btn.classList.add('sent');
      note.textContent = '¡Listo! Se abrió WhatsApp con tu mensaje.';
      setTimeout(function () { btn.classList.remove('sent'); }, 3500);
    });
  });

  /* ---------------------------------------------------------
     Botón flotante de WhatsApp
     --------------------------------------------------------- */
  safe(function () {
    const b = $('#wa-b'), x = $('#wa-x');
    if (!b || !WHATSAPP) return;
    let cerrado = false;
    try { cerrado = sessionStorage.getItem('vv-wa') === '1'; } catch (e) { /* sin almacenamiento */ }
    if (x) x.addEventListener('click', function () { cerrado = true; b.classList.remove('vis'); try { sessionStorage.setItem('vv-wa', '1'); } catch (e) { /* nada */ } });
    setTimeout(function () { if (!cerrado) b.classList.add('vis'); }, 6000);
  });

  /* ---------------------------------------------------------
     Bucle principal
     --------------------------------------------------------- */
  const bar = $('#barra');
  let lastY = -1, vy = 0, dirty = true, hdAcc = 0, tH = 0, tC = 0, tPrev = 0;
  function onScroll(y, dy) {
    const vh = window.innerHeight;
    const maxS = Math.max(1, document.documentElement.scrollHeight - vh);
    if (bar) bar.style.transform = 'scaleX(' + clamp(y / maxS).toFixed(4) + ')';
    hd.classList.toggle('sc', y > 20);
    if (!menu.classList.contains('abierto')) {
      hdAcc = (dy > 0) === (hdAcc > 0) ? hdAcc + dy : dy;
      if (y < 300 || hdAcc < -4) hd.classList.remove('oculto');
      else if (hdAcc > 12) hd.classList.add('oculto');
    }
    safe(portalUpdate); safe(medidaUpdate); safe(galUpdate); safe(destUpdate);
    safe(hojasUpdate); safe(huUpdate); safe(procesoUpdate); safe(function () { railUpdate(y); });
    safe(geo);
  }
  function frame(now) {
    requestAnimationFrame(frame);
    if (document.hidden) return;
    const y = window.pageYOffset || 0;
    const dy = lastY < 0 ? 0 : y - lastY;
    vy += (dy - vy) * 0.15;
    if (y !== lastY || dirty) { onScroll(y, dy); lastY = y; dirty = false; }
    safe(function () { marquee(now, vy); });
    lastNow = now;
    if (!RM) {
      const dt = Math.min(0.05, (now - tPrev) / 1000 || 0.016);
      if (heroVis && now - tH > 33) {
        tH = now;
        if (terr1) terr1.draw(now / 1000);
        if (pollen) pollen.draw(now / 1000, dt);
        tPrev = now;
      }
      if (ctVis && now - tC > 33) { tC = now; if (terr2) terr2.draw(now / 1000 + 4); }
    }
  }
  function onResize() {
    safe(function () { if (terr1) terr1.size(); if (terr2) terr2.size(); if (pollen) pollen.size(); });
    safe(buildRivers); safe(measureMq);
    if (RM) { if (terr1) terr1.draw(3); if (terr2) terr2.draw(3); if (pollen) pollen.draw(3, 0); }
    dirty = true;
  }
  let rzT = 0;
  window.addEventListener('resize', function () { clearTimeout(rzT); rzT = setTimeout(onResize, 120); });
  window.addEventListener('load', function () { safe(buildRivers); safe(measureMq); dirty = true; });
  safe(buildRivers); safe(measureMq);
  requestAnimationFrame(frame);
})();
