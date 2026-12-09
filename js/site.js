/* Senart Yapı — v2 */
(() => {
  'use strict';

  /* WhatsApp */
  const WA = 'https://wa.me/905452618640?text=' + encodeURIComponent('Merhaba, Senart Yapı web sitesinden ulaşıyorum. Ücretsiz keşif almak istiyorum.');
  document.querySelectorAll('[data-wa]').forEach(a => { a.href = WA; a.target = '_blank'; a.rel = 'noopener'; });

  const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobil = matchMedia('(max-width: 640px)').matches;

  /* ---------- Kare dizisi (canvas) ---------- */
  class Dizi {
    constructor(canvas, klasor, adet, odak = 0.5, minAdim = 1) {
      this.minAdim = minAdim; this.c = canvas; this.x = canvas.getContext('2d'); this.klasor = klasor; this.adet = adet; this.odak = odak;
      this.kareler = new Array(adet); this.simdi = 0; this.son = -1;
      this.boyutla(); addEventListener('resize', () => { this.boyutla(); this.ciz(this.simdi, true); });
    }
    yol(i) { return `${this.klasor}/${String(i + 1).padStart(3, '0')}.webp`; }
    boyutla() {
      const r = this.c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      this.c.width = Math.max(1, Math.round(r.width * d)); this.c.height = Math.max(1, Math.round(r.height * d));
    }
    yukle(i) {
      if (this.kareler[i]) return this.kareler[i].p;
      const im = new Image(); im.decoding = 'async';
      const p = new Promise(res => { im.onload = () => { im.hazir = true; res(); if (i === Math.round(this.simdi)) this.ciz(this.simdi, true); }; im.onerror = res; });
      im.src = this.yol(i); this.kareler[i] = { im, p }; return p;
    }
    /* önce seyrek, sonra sık: kaydırma erken başlasa da kare bulunur */
    async hepsi() {
      const sira = [];
      for (const adim of [16, 8, 4, 2, 1].filter(a => a >= this.minAdim)) for (let i = 0; i < this.adet; i += adim) if (!sira.includes(i)) sira.push(i);
      if (!sira.includes(this.adet - 1)) sira.splice(1, 0, this.adet - 1);
      for (let k = 0; k < sira.length; k += 6) await Promise.all(sira.slice(k, k + 6).map(i => this.yukle(i)));
    }
    enYakin(i) {
      for (let d = 0; d < this.adet; d++) {
        const a = this.kareler[i - d], b = this.kareler[i + d];
        if (a && a.im.hazir) return a.im; if (b && b.im.hazir) return b.im;
      }
      return null;
    }
    ciz(f, zorla) {
      this.simdi = f; const i = Math.max(0, Math.min(this.adet - 1, Math.round(f)));
      const im = this.enYakin(i); if (!im || (!zorla && im === this.son)) return; this.son = im;
      const cw = this.c.width, ch = this.c.height, iw = im.naturalWidth, ih = im.naturalHeight;
      const s = Math.max(cw / iw, ch / ih), w = iw * s, h = ih * s;
      this.x.drawImage(im, (cw - w) * this.odak, (ch - h) / 2, w, h);
    }
  }

  const seyrek = mobil ? 2 : 1;
  const ucus = new Dizi(document.getElementById('ucusCanvas'), 'seq/ucus', 96, 0.5, seyrek);
  const donusum = new Dizi(document.getElementById('donusumCanvas'), 'seq/donusum', 192, mobil ? 0.62 : 0.5, seyrek);
  const D_SON = 191, D_SOKUM = 50;
  const uIlk = azHareket ? 95 : 0; ucus.simdi = uIlk;
  ucus.yukle(uIlk).then(() => ucus.ciz(uIlk, true));
  const dIlk = azHareket ? D_SON : 0;
  donusum.simdi = dIlk;
  donusum.yukle(dIlk).then(() => donusum.ciz(donusum.simdi, true));

  /* menü */
  const menuBtn = document.querySelector('.pill-menu'), menu = document.getElementById('menu');
  const menuKapat = (odakla) => { if (menu.hidden) return; menu.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); if (odakla) menuBtn.focus(); };
  menuBtn.addEventListener('click', () => {
    const a = menu.hidden; menu.hidden = !a; menuBtn.setAttribute('aria-expanded', String(a));
    if (a) { const ilk = menu.querySelector('a'); ilk && ilk.focus(); }
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') menuKapat(true); });

  const asamalar = Array.from(document.querySelectorAll('.asamalar li'));
  const asamaSec = f => { const k = f < 24 ? 0 : f < 84 ? 1 : f < 150 ? 2 : 3; asamalar.forEach((li, i) => li.classList.toggle('on', i === k)); };
  asamaSec(dIlk);

  if (!window.gsap || !window.ScrollTrigger) { ucus.hepsi(); donusum.hepsi(); return; }
  gsap.registerPlugin(ScrollTrigger);

  /* Lenis yumuşak kaydırma */
  let lenis = null;
  if (window.Lenis && !azHareket) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    window.__lenis = lenis;
  }
  const git = (hedef, sure = 1.6) => {
    if (lenis) return lenis.scrollTo(hedef, { duration: sure });
    const y = typeof hedef === 'number' ? hedef : hedef.getBoundingClientRect().top + scrollY;
    scrollTo({ top: y, behavior: azHareket ? 'auto' : 'smooth' });
  };
  const ozelHedef = {};
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    if (a.hasAttribute('data-wa')) return;
    a.addEventListener('click', e => {
      const id = a.getAttribute('href'), h = document.querySelector(id); if (!h) return;
      e.preventDefault(); menuKapat(false); git(ozelHedef[id] ? ozelHedef[id]() : h, 1.8);
    });
  });


  /* tambur çizimi (her iki modda) */
  const lis = gsap.utils.toArray('.tambur-liste li');
  const n = lis.length, adim = 360 / n;
  const yaricap = () => (lis[0].offsetHeight * n) / (2 * Math.PI) * 1.02;
  const tamburCiz = aci => {
    const r = yaricap();
    let enIyi = null, enKucuk = 999;
    lis.forEach((li, i) => {
      let a = ((i * adim - aci) % 360 + 540) % 360 - 180;         // -180..180
      const m = Math.abs(a);
      li.style.transform = `rotateX(${-a}deg) translateZ(${r}px)`;
      li.style.opacity = m > 95 ? 0 : (1 - m / 110).toFixed(3);
      li.style.filter = `blur(${Math.min(10, m / 7).toFixed(1)}px)`;
      if (m < enKucuk) { enKucuk = m; enIyi = li; }
    });
    lis.forEach(li => li.classList.toggle('on', li === enIyi && enKucuk < adim / 2));
  };
  const t = { a: 0 };
  tamburCiz(0);
  addEventListener('resize', () => tamburCiz(t.a));

  const video = document.querySelector('.yildiz video');
  const sekil = document.querySelector('.yildiz-sekil');
  const yz = { s: 0.02, r: -90 };
  const yildizCiz = () => {
    sekil.style.transform = `scale(${yz.s}) rotate(${yz.r}deg)`;
    video.style.transform = `translate(-50%,-50%) rotate(${-yz.r}deg) scale(${(1 / yz.s) * (1 + (5 - yz.s) * 0.04)})`;
  };

  if (azHareket) {
    /* ---------- AZALTILMIŞ HAREKET: pin yok, scrub yok, her şey sabit ---------- */
    document.documentElement.classList.add('az-hareket');
    gsap.set('.buzlu', { autoAlpha: 1, xPercent: -50, yPercent: -50 });
    gsap.set('.kk, .ucus-not, .ucus-etiket', { autoAlpha: 0 });
    document.querySelectorAll('[data-say]').forEach(b => b.textContent = b.dataset.say);
    yz.s = 5; yz.r = 0; yildizCiz();
    gsap.set('.yildiz-yazi', { autoAlpha: 1 }); gsap.set('.yildiz-golge', { opacity: 1 });
    document.querySelectorAll('[data-git]').forEach(b => b.addEventListener('click', () => {
      const f = b.dataset.git === '1' ? D_SON : D_SOKUM;
      donusum.simdi = f; donusum.yukle(f).then(() => donusum.ciz(f, true)); asamaSec(f);
    }));
  } else {
    /* ---------- 1. UÇUŞ ---------- */
    ucus.hepsi();
    const u = { f: 0 };
    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: '.ucus', start: 'top top', end: () => '+=' + innerHeight * 4, pin: '.ucus-sahne', scrub: 0.6, anticipatePin: 1 }
    })
      .to(u, { f: 95, duration: 10, onUpdate: () => ucus.ciz(u.f) }, 0)
      .to('.ilerleme i', { scaleX: 1, duration: 12 }, 0)
      .to('.kaydir, .ucus-etiket', { autoAlpha: 0, duration: 0.8 }, 0)
      .to('.kk-1', { xPercent: -18, yPercent: -40, autoAlpha: 0, duration: 4 }, 1.5)
      .to('.kk-2', { xPercent: 22, autoAlpha: 0, duration: 4 }, 2)
      .to('.kk-3', { xPercent: -14, yPercent: 40, autoAlpha: 0, duration: 4 }, 2.5)
      .to('.ucus-not', { autoAlpha: 0, y: 20, duration: 2 }, 2)
      .fromTo('.buzlu', { autoAlpha: 0, xPercent: -50, yPercent: -50, y: () => innerHeight * 0.45 }, { autoAlpha: 1, xPercent: -50, yPercent: -50, y: 0, duration: 2, ease: 'power2.out' }, 10)
      .to({}, { duration: 1 }, 12);

    /* ---------- 2. TAMBUR ---------- */
    gsap.to(t, {
      a: adim * (n - 1), ease: 'none', onUpdate: () => tamburCiz(t.a),
      scrollTrigger: { trigger: '.tambur', start: 'top top', end: () => '+=' + innerHeight * 2.6, pin: '.tambur-sahne', scrub: 0.8 }
    });
    ScrollTrigger.create({
      trigger: '.tambur', start: 'top 60%', once: true,
      onEnter: () => document.querySelectorAll('[data-say]').forEach(b => {
        const o = { v: 0 };
        gsap.to(o, { v: +b.dataset.say, duration: 1.6, ease: 'power2.out', snap: { v: 1 }, onUpdate: () => b.textContent = o.v });
      })
    });
    gsap.from('.tambur-sol > *', { y: 40, autoAlpha: 0, stagger: 0.12, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.tambur', start: 'top 65%' } });

    /* ---------- 3. DÖNÜŞÜM ---------- */
    const d = { f: 0 };
    const donusumST = ScrollTrigger.create({
      trigger: '.donusum', start: 'top top', end: () => '+=' + innerHeight * 4, pin: '.donusum-sahne', scrub: 0.6,
      animation: gsap.to(d, { f: D_SON, ease: 'none', onUpdate: () => { donusum.ciz(d.f); asamaSec(d.f); } })
    });
    document.querySelectorAll('[data-git]').forEach(b => b.addEventListener('click', () => {
      const oran = b.dataset.git === '1' ? 1 : D_SOKUM / D_SON;
      const hedef = Math.min(donusumST.end - 2, donusumST.start + (donusumST.end - donusumST.start) * oran);
      const mesafe = Math.abs(scrollY - hedef) / innerHeight;
      git(hedef, Math.min(6, Math.max(1.2, mesafe * 1.4)));
    }));
    /* dönüşüm karelerini bölüme yaklaşınca indir (pin boşlukları hesaplandıktan sonra) */
    ScrollTrigger.create({ trigger: '.donusum', start: () => 'top bottom+=' + innerHeight * 2, once: true, refreshPriority: -1, onEnter: () => donusum.hepsi() });
    gsap.from('.donusum-baslik > *', { y: 40, autoAlpha: 0, stagger: 0.12, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.donusum', start: 'top 60%' } });

    /* ---------- 4. SÜREÇ ---------- */
    gsap.from('.surec h2, .surec .ust-yazi', { y: 40, autoAlpha: 0, stagger: 0.1, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.surec', start: 'top 70%' } });
    gsap.from('.adimlar li', { y: 50, autoAlpha: 0, stagger: 0.12, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.adimlar', start: 'top 80%' } });

    /* ---------- 5. YILDIZ ---------- */
    yildizCiz();
    const yildizTl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: '.yildiz', start: 'top top', end: () => '+=' + innerHeight * 2.2, pin: '.yildiz-sahne', scrub: 0.6 }
    })
      .fromTo(yz, { s: 0.02, r: -90 }, { s: 5, r: 0, duration: 5, ease: 'power3.in', onUpdate: yildizCiz }, 0)
      .fromTo('.yildiz-yazi', { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 1.4, ease: 'power2.out' }, 3.6)
      .to('.yildiz-golge', { opacity: 1, duration: 1.4 }, 3.4)
      .to({}, { duration: 1.5 }, 5);
    const yildizST = yildizTl.scrollTrigger;
    ozelHedef['#iletisim'] = () => yildizST.end - 2;
    /* video: pin dahil bölüm ekrandayken oynar (pin'den sonra hesaplanır) */
    ScrollTrigger.create({
      trigger: '.yildiz', start: 'top bottom', end: () => yildizST.end + innerHeight, refreshPriority: -1,
      onToggle: st => { if (st.isActive) { video.preload = 'auto'; video.play().catch(() => {}); } else video.pause(); }
    });
  }

  /* ---------- PERDE ---------- */
  const gizlenen = document.querySelectorAll('.ust, .pill');
  ScrollTrigger.create({ trigger: '.sayfa', start: 'bottom 85%', refreshPriority: -1,
    onEnter: () => { gizlenen.forEach(e => e.classList.add('gizli')); menuKapat(false); },
    onLeaveBack: () => gizlenen.forEach(e => e.classList.remove('gizli')) });
  if (azHareket) gsap.set('.dev-yazi span', { yPercent: 0 });
  else gsap.fromTo('.dev-yazi span', { yPercent: 105 }, {
    yPercent: 0, stagger: 0.07, duration: 1.1, ease: 'power4.out',
    scrollTrigger: { trigger: '.sayfa', start: 'bottom 55%', toggleActions: 'play none none reverse', refreshPriority: -1 }
  });

  /* menüdeki bölüm adı */
  const pillAd = document.querySelector('[data-pill]');
  document.querySelectorAll('[data-ad]').forEach(s => ScrollTrigger.create({ refreshPriority: -1,
    trigger: s, start: 'top 50%', end: 'bottom 50%',
    onToggle: st => { if (st.isActive) pillAd.textContent = s.dataset.ad; }
  }));

  ScrollTrigger.sort();
  addEventListener('load', () => ScrollTrigger.refresh());
})();
