(() => {
  const WA_NUMBER = '905452618640';
  const WA_TEXT = 'Merhaba, Senart Yapı web sitesinden ulaşıyorum. Ücretsiz keşif almak istiyorum.';
  const waHref = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(WA_TEXT)}`;
  document.querySelectorAll('[data-wa]').forEach(a => { a.href = waHref; a.target = '_blank'; a.rel = 'noopener'; });
  document.querySelectorAll('[data-year]').forEach(s => s.textContent = new Date().getFullYear());

  /* ---------- önce / sonra kaydırıcı (GSAP olmasa da çalışır) ---------- */
  document.querySelectorAll('[data-ba]').forEach(card => {
    let dragging = false;
    const set = clientX => {
      const r = card.getBoundingClientRect();
      const p = Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100));
      card.style.setProperty('--x', p + '%');
    };
    card.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || dragging) set(e.clientX); });
    card.addEventListener('pointerdown', e => { dragging = true; set(e.clientX); });
    window.addEventListener('pointerup', () => dragging = false);
    card.addEventListener('touchmove', e => { if (e.touches[0]) set(e.touches[0].clientX); }, { passive: true });
  });

  const head = document.querySelector('.site-head');
  const onScrollHead = () => head.classList.toggle('is-solid', window.scrollY > window.innerHeight * 0.6);
  window.addEventListener('scroll', onScrollHead, { passive: true }); onScrollHead();

  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => innerWidth < 760;

  /* ---------- yumuşak kaydırma ---------- */
  if (window.Lenis && !reduce) {
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.9 });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href'); if (id.length < 2) return;
      const el = document.querySelector(id); if (!el) return;
      e.preventDefault(); lenis.scrollTo(el, { offset: 0 });
    }));
  }

  /* ---------- 1. HERO: ortadaki bilgiler kaydırdıkça değişir ---------- */
  {
    const slides = gsap.utils.toArray('.hero-slide');
    const dots = gsap.utils.toArray('.hero-dots i');
    gsap.set(slides, { autoAlpha: 0, y: 40 }); gsap.set(slides[0], { autoAlpha: 1, y: 0 });
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '.hero', start: 'top top', end: '+=180%', scrub: 0.6, pin: true,
        onUpdate: s => { const i = Math.min(slides.length - 1, Math.floor(s.progress * slides.length * 0.999)); dots.forEach((d, k) => d.classList.toggle('is-on', k === i)); }
      }
    });
    tl.to('.hero-bg img', { scale: 1, ease: 'none', duration: 3 }, 0)
      .to('.scroll-hint', { autoAlpha: 0, duration: 0.3 }, 0)
      .to(slides[0], { autoAlpha: 0, y: -40, duration: 0.35 }, 0.75)
      .to(slides[1], { autoAlpha: 1, y: 0, duration: 0.35 }, 1.0)
      .to(slides[1], { autoAlpha: 0, y: -40, duration: 0.35 }, 1.75)
      .to(slides[2], { autoAlpha: 1, y: 0, duration: 0.35 }, 2.0)
      .to({}, { duration: 0.65 }, 2.35);
  }

  /* ---------- 2. EVE GİRİŞ: kapı → salon → mutfak → banyo ---------- */
  {
    const hole = document.querySelector('.door-hole');
    const passScale = () => {
      const r = hole.getBoundingClientRect(); const w = r.width / (gsap.getProperty(hole, 'scale') || 1), h = r.height / (gsap.getProperty(hole, 'scale') || 1);
      return Math.max(innerWidth / w, innerHeight / h) * 1.35;
    };
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: '.tour', start: 'top top', end: () => '+=' + innerHeight * 7, scrub: 0.8, pin: '.tour-stage', invalidateOnRefresh: true,
        onUpdate: s => gsap.set('.tour-progress i', { scaleY: s.progress })
      }
    });
    gsap.set('.room-salon img', { scale: 1.32 });
    gsap.set('.room-mutfak img', { scale: 1.3 });
    gsap.set('.room-banyo img', { scale: 1.45 });
    // kapı açılır
    tl.to('.door-leaf', { rotationY: -108, duration: 1, ease: 'power1.inOut' }, 0)
      .to('.tour-intro', { autoAlpha: 0, x: -40, duration: 0.6 }, 0.55)
      .to('.door-plate', { autoAlpha: 0, duration: 0.3 }, 0.5)
    // içeri girilir
      .to(hole, { scale: passScale, duration: 1.4, ease: 'power2.in' }, 1)
      .to('.sconce', { autoAlpha: 0, duration: 0.4 }, 1.2)
      .to('.room-salon img', { scale: 1.06, duration: 1.6, ease: 'power1.out' }, 1)
      .set('.door-wall', { autoAlpha: 0 }, 2.4)
      .to('.room-shade', { opacity: 1, duration: 0.5 }, 2.1)
      .fromTo('.t-salon', { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 2.3)
      .to('.room-salon img', { scale: 1.0, xPercent: -1.5, duration: 1.2 }, 2.6)
    // mutfağa geçiş
      .to('.t-salon', { autoAlpha: 0, y: -40, duration: 0.4 }, 3.6)
      .to('.room-salon img', { scale: 1.6, xPercent: -8, duration: 1.1, ease: 'power2.in' }, 3.7)
      .to('.room-mutfak', { opacity: 1, duration: 0.6 }, 4.2)
      .to('.room-mutfak img', { scale: 1.05, duration: 1.3, ease: 'power2.out' }, 4.2)
      .fromTo('.t-mutfak', { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 4.8)
      .to('.room-mutfak img', { scale: 1.0, xPercent: 1.5, duration: 1 }, 5.3)
    // mutfaktan çıkıp banyoya
      .to('.t-mutfak', { autoAlpha: 0, y: -40, duration: 0.4 }, 6.1)
      .to('.room-mutfak img', { scale: 1.55, xPercent: 8, duration: 1.1, ease: 'power2.in' }, 6.2)
      .to('.room-banyo', { opacity: 1, duration: 0.6 }, 6.7)
      .to('.room-banyo img', { scale: 1.04, duration: 1.4, ease: 'power2.out' }, 6.7)
      .fromTo('.t-banyo', { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 7.3)
      .to('.room-banyo img', { scale: 1.0, duration: 0.9 }, 7.8)
      .to({}, { duration: 0.3 }, 8.7);
  }

  /* ---------- 3. KROKİ çizilir ---------- */
  {
    const paths = gsap.utils.toArray('.blueprint .d path, .blueprint .d rect, .blueprint .d circle, .blueprint .d ellipse');
    paths.forEach(p => { const L = p.getTotalLength ? p.getTotalLength() : 600; p.style.strokeDasharray = L + ' ' + L; p.style.strokeDashoffset = L; });
    const steps = gsap.utils.toArray('.plan-steps li');
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: '.plan', start: 'top top', end: '+=170%', scrub: 0.6, pin: '.plan-stage',
        onUpdate: s => steps.forEach((li, i) => li.classList.toggle('is-on', s.progress >= i / steps.length * 0.9))
      }
    });
    tl.from('.plan-copy > *', { autoAlpha: 0, y: 30, stagger: 0.1, duration: 0.4 }, 0)
      .to('.blueprint .walls path', { strokeDashoffset: 0, duration: 1 }, 0.1)
      .to('.blueprint .inner path', { strokeDashoffset: 0, duration: 0.9, stagger: 0.08 }, 0.8)
      .to('.blueprint .win path', { strokeDashoffset: 0, duration: 0.5, stagger: 0.05 }, 1.4)
      .to('.blueprint .doors path', { strokeDashoffset: 0, duration: 0.6, stagger: 0.05 }, 1.6)
      .to('.blueprint .furn *', { strokeDashoffset: 0, duration: 0.8, stagger: 0.03 }, 2.0)
      .to('.blueprint .dims path', { strokeDashoffset: 0, duration: 0.5 }, 2.6)
      .to('.blueprint .lbl', { opacity: 1, duration: 0.5 }, 2.8)
      .to('.blueprint .stamp', { opacity: 1, duration: 0.4 }, 3.1)
      .to({}, { duration: 0.4 }, 3.5);
  }

  /* ---------- 4. ÖNCE/SONRA: görünce kendini tanıtan kaydırıcı ---------- */
  gsap.utils.toArray('[data-ba]').forEach((card, i) => {
    const o = { x: 50 };
    ScrollTrigger.create({
      trigger: card, start: 'top 80%', once: true,
      onEnter: () => gsap.timeline({ delay: i % 2 * 0.15 })
        .to(o, { x: 82, duration: 0.7, ease: 'power2.out', onUpdate: () => card.style.setProperty('--x', o.x + '%') })
        .to(o, { x: 22, duration: 0.9, ease: 'power2.inOut', onUpdate: () => card.style.setProperty('--x', o.x + '%') })
        .to(o, { x: 50, duration: 0.6, ease: 'power2.out', onUpdate: () => card.style.setProperty('--x', o.x + '%') })
    });
    gsap.from(card, { y: 60, autoAlpha: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: card, start: 'top 90%' } });
  });

  /* ---------- 5. EV: soyularak yenilenir, bahçe yeşerir ---------- */
  {
    const stage = document.querySelector('.house-stage');
    const stripsBox = document.querySelector('.h-strips');
    const garden = document.querySelector('.h-garden-cover');
    const IMG_RATIO = 1920 / 1280;
    let strips = [];
    const build = () => {
      const n = isMobile() ? 8 : 14;
      if (strips.length !== n) {
        stripsBox.innerHTML = '';
        strips = Array.from({ length: n }, () => { const d = document.createElement('div'); d.className = 'h-strip'; stripsBox.appendChild(d); return d; });
      }
      const W = stage.clientWidth, H = stage.clientHeight;
      let bw, bh; if (W / H > IMG_RATIO) { bw = W; bh = W / IMG_RATIO; } else { bh = H; bw = H * IMG_RATIO; }
      const ox = (W - bw) / 2, oy = (H - bh) / 2, sw = W / n;
      strips.forEach((s, i) => { const L = Math.floor(i * sw); s.style.left = L + 'px'; s.style.width = (Math.ceil(sw) + 2) + 'px'; s.style.backgroundSize = `${bw}px ${bh}px`; s.style.backgroundPosition = `${ox - L}px ${oy}px`; });
      return strips;
    };
    build();
    stripsBox.style.perspective = '1600px';
    const gv = { g: -15 };
    garden.style.setProperty('--g', gv.g);
    const order = () => { const n = strips.length, c = (n - 1) / 2; return strips.map((s, i) => ({ s, d: Math.abs(i - c) })).sort((a, b) => a.d - b.d).map(o => o.s); };
    let tl;
    const make = () => {
      if (tl) { tl.scrollTrigger.kill(); tl.kill(); }
      build();
      gsap.set(strips, { rotationX: 0, yPercent: 0, filter: 'brightness(1)', autoAlpha: 1 });
      gsap.set('.h-new img, .h-garden-cover img', { scale: 1.08 });
      tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: '.house', start: 'top top', end: () => '+=' + innerHeight * 3.6, scrub: 0.8, pin: '.house-stage', invalidateOnRefresh: true }
      });
      tl.fromTo('.house-copy.c1', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.4 }, 0.1)
        .fromTo(stripsBox, { scale: 1.06 }, { scale: 1, duration: 0.9 }, 0)
        .to('.house-copy.c1', { autoAlpha: 0, y: -30, duration: 0.3 }, 0.9)
        .fromTo('.house-copy.c2', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.35 }, 1.1)
        .to(order(), { rotationX: -92, yPercent: -6, filter: 'brightness(.35)', duration: 0.9, stagger: 0.09, ease: 'power2.in' }, 1.15)
        .set(strips, { autoAlpha: 0 }, 2.95)
        .to('.h-new img, .h-garden-cover img', { scale: 1.0, duration: 1.6 }, 1.4)
        .to('.house-copy.c2', { autoAlpha: 0, y: -30, duration: 0.3 }, 2.95)
        .fromTo('.house-copy.c3', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.35 }, 3.15)
        .to(gv, { g: 100, duration: 1.3, ease: 'power1.inOut', onUpdate: () => garden.style.setProperty('--g', gv.g.toFixed(2)) }, 3.1)
        .to({}, { duration: 0.5 }, 4.4);
    };
    make();
    let lastMobile = isMobile();
    ScrollTrigger.addEventListener('refreshInit', () => { build(); });
    addEventListener('resize', () => { if (isMobile() !== lastMobile) { lastMobile = isMobile(); make(); ScrollTrigger.refresh(); } });
  }

  /* ---------- 6. 3D DÖNEN HİZMET YAZILARI ---------- */
  {
    const list = document.querySelector('.ring-list');
    const items = gsap.utils.toArray('.ring-list li');
    const N = items.length, step = 360 / N;
    const layout = () => {
      const h = parseFloat(getComputedStyle(items[0]).fontSize) * 1.25;
      const r = (h * N) / (2 * Math.PI) * 1.05;
      items.forEach((li, i) => li.style.transform = `rotateX(${-i * step}deg) translateZ(${r}px)`);
    };
    layout(); addEventListener('resize', layout);
    const state = { a: 0 };
    const paint = () => {
      list.style.transform = `rotateX(${state.a}deg)`;
      const front = ((Math.round(state.a / step) % N) + N) % N;
      items.forEach((li, i) => {
        li.classList.toggle('is-front', i === front);
        let diff = Math.abs(((i * step - state.a) % 360 + 540) % 360 - 180);
        li.style.opacity = Math.max(0.08, 1 - diff / 120).toFixed(3);
      });
    };
    paint();
    gsap.to(state, {
      a: 360 * 1 + step * 0, ease: 'none', onUpdate: paint,
      scrollTrigger: { trigger: '.ring', start: 'top top', end: '+=260%', scrub: 0.7, pin: '.ring-stage' }
    });
  }

  /* ---------- diğer girişler ---------- */
  gsap.utils.toArray('.sec-head, .svc, .steps li, .proj-list li, .cta-inner > *').forEach(el => {
    gsap.from(el, { y: 40, autoAlpha: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  const stepsEl = document.querySelector('.steps');
  ScrollTrigger.create({ trigger: stepsEl, start: 'top 75%', end: 'bottom 55%', scrub: true, onUpdate: s => stepsEl.style.setProperty('--p', s.progress.toFixed(3)) });
  gsap.fromTo('.cta-bg img', { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.cta', start: 'top bottom', end: 'bottom bottom', scrub: true } });

  addEventListener('load', () => ScrollTrigger.refresh());
})();
