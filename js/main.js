(() => {
  /* Número de WhatsApp que recebe os leads (somente dígitos, com DDI+DDD). Vazio = desativado no protótipo. */
  const LEAD_WHATSAPP = '5544991594021';

  /* Cookies (LGPD): mapa do Google só carrega após aceite */
  const bar = document.getElementById('cookieBar');
  const applyConsent = ok => document.querySelectorAll('[data-consent-src]').forEach(f => {
    if (ok && !f.src) f.src = f.dataset.consentSrc;
    f.closest('.map') && f.closest('.map').classList.toggle('no-consent', !ok);
  });
  const choice = localStorage.getItem('cookies');
  applyConsent(choice === 'aceitar');
  if (!choice) bar.hidden = false;
  bar.addEventListener('click', e => {
    const b = e.target.closest('[data-cookie]'); if (!b) return;
    localStorage.setItem('cookies', b.dataset.cookie); bar.hidden = true; applyConsent(b.dataset.cookie === 'aceitar');
  });
  document.querySelectorAll('[data-open-cookies]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); bar.hidden = false; }));

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById('yr').textContent = new Date().getFullYear();

  document.querySelectorAll('[data-tabs]').forEach(list => {
    const tabs = [...list.querySelectorAll('[role=tab]')];
    const select = t => {
      tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
      window.ScrollTrigger && ScrollTrigger.refresh();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); select(n); } });
    });
  });

  const nav = document.getElementById('nav'), burger = nav.querySelector('.burger');
  burger.addEventListener('click', () => { const o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', o); document.body.style.overflow = o ? 'hidden' : ''; });

  /* WhatsApp: links diretos e formulários de lead */
  const wa = txt => `https://wa.me/${LEAD_WHATSAPP}?text=` + encodeURIComponent(txt);
  if (LEAD_WHATSAPP) document.querySelectorAll('[data-wa]').forEach(a => {
    a.href = wa(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener';
  });
  /* Formulários de lead → e-mail de contato (via FormSubmit) */
  const LEAD_EMAIL = 'contato@construtorajust.com.br';
  document.querySelectorAll('.js-lead').forEach(f => f.addEventListener('submit', async e => {
    e.preventDefault();
    const note = f.querySelector('.form-note'), btn = f.querySelector('[type=submit]');
    if (!f.nome.value.trim() || !f.tel.value.trim() || !f.email.checkValidity() || !f.email.value.trim()) { note.textContent = 'Preencha nome, WhatsApp e um e-mail válido para continuar.'; return; }
    const data = { _subject: 'Novo lead — Matera', _template: 'table', _captcha: 'false', Empreendimento: 'Matera', Nome: f.nome.value.trim(), WhatsApp: f.tel.value.trim() };
    data['E-mail'] = f.email.value.trim();
    if (f.int) data.Interesse = f.int.value;
    btn.disabled = true; note.textContent = 'Enviando…';
    try {
      const r = await fetch('https://formsubmit.co/ajax/' + LEAD_EMAIL, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
      if (!r.ok) throw 0;
      f.reset(); note.textContent = 'Recebemos seu contato! Um consultor fala com você em breve.';
    } catch {
      note.textContent = 'Não foi possível enviar agora. Fale com a gente pelo WhatsApp.';
    } finally { btn.disabled = false; }
  }));

  const fmt = v => Math.round(v).toLocaleString('pt-BR');

  if (!window.gsap || reduce) {
    document.querySelector('.hero').style.height = 'auto';
    const a = document.getElementById('arch'); a.style.clipPath = 'none'; Object.assign(a.querySelector('img').style, { left: '0', width: '100%' });
    document.getElementById('archShade').style.opacity = 1;
    document.getElementById('heroClaim').style.opacity = 1;
    return;
  }
  gsap.registerPlugin(ScrollTrigger);

  let lenis;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: .085 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const el = document.querySelector(id); if (!el) return;
    e.preventDefault(); if (nav.classList.contains('open')) burger.click();
    lenis ? lenis.scrollTo(el, { offset: -40, duration: 1.6 }) : el.scrollIntoView({ behavior: 'smooth' });
  }));

  let lastY = 0;
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => {
    const y = s.scroll();
    nav.classList.toggle('is-solid', y > innerHeight * 2.4);
    nav.classList.toggle('is-hidden', y > lastY && y > innerHeight * 2.6 && !nav.classList.contains('open'));
    lastY = y;
  }});
  ['conceito','localizacao','areas','apartamentos'].forEach(id => {
    const link = nav.querySelector(`a[href="#${id}"]`);
    ScrollTrigger.create({ trigger: '#' + id, start: 'top 50%', end: 'bottom 50%', onToggle: s => link.classList.toggle('active', s.isActive) });
  });

  /* HERO intro */
  const arch = document.getElementById('arch');
  /* Recorte da foto na proporção da capa do book, medido a partir do logo:
     a foto começa em 73% da largura do logo, o recorte vai até 105% dela,
     de 45% da largura acima do centro do logo até 34% abaixo. */
  const logoBox = () => {
    const r = document.querySelector('#wordmark h1').getBoundingClientRect(), W = r.width * .96, cy = (r.top + r.bottom) / 2;
    return { edge: r.left + W * .73, right: r.left + W * 1.05, top: cy - W * .45, bot: cy + W * .34, w: innerWidth, h: innerHeight };
  };
  const heroClip = () => { const b = logoBox(); return `polygon(${b.edge}px 0px,${b.w}px 0px,${b.w}px ${b.h}px,${b.edge}px ${b.h}px,${b.edge}px ${b.bot}px,${b.right}px ${b.bot}px,${b.right}px ${b.top}px,${b.edge}px ${b.top}px)`; };
  const heroOpen = () => { const b = logoBox(); return `polygon(0px 0px,${b.w}px 0px,${b.w}px ${b.h}px,0px ${b.h}px,0px ${b.bot}px,0px ${b.bot}px,0px ${b.top}px,0px ${b.top}px)`; };
  arch.style.clipPath = heroClip();
  gsap.timeline({ defaults: { ease: 'expo.out' } })
    .from('#heroBg', { scale: 1.3, duration: 2.4 })
    .from(arch, { opacity: 0, duration: 1.6, ease: 'power2.out' }, .1)
    .from('#wordmark h1 span', { yPercent: 60, opacity: 0, duration: 1.6, stagger: .08 }, .6)
    .from('#wordmark p', { opacity: 0, letterSpacing: '2em', duration: 1.6 }, 1)
    .from('#cue', { opacity: 0, duration: 1 }, 1.4);

  /* HERO scroll: a foto da torre abre até ocupar a tela, com zoom */
  gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom bottom', scrub: 1, invalidateOnRefresh: true, onRefresh: s => { if (s.progress === 0) arch.style.clipPath = heroClip(); } } })
    .fromTo('#cue', { opacity: 1 }, { opacity: 0, duration: .08, immediateRender: false }, 0)
    /* o logo inteiro some ao rolar; as letras ficam só com a animação de entrada, sem disputa entre as duas */
    .fromTo('#wordmark', { opacity: 1, scale: 1 }, { opacity: 0, scale: .96, duration: .3, immediateRender: false }, 0)
    .fromTo(arch, { clipPath: heroClip }, { clipPath: heroOpen, ease: 'power2.inOut', duration: .65, immediateRender: false }, .05)
    .to(arch.querySelector('img'), { scale: 1, left: '0%', width: '100%', ease: 'power2.inOut', duration: .8 }, .05)
    .to('#heroBg', { scale: 1.2, duration: .7 }, 0)
    .to('#archShade', { opacity: 1, duration: .3 }, .45)
    .fromTo('#heroClaim', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .25 }, .65)
    .fromTo('#heroSide', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .25 }, .7);

  /* Line reveals */
  gsap.utils.toArray('[data-lines]').forEach(h => {
    gsap.from(h.querySelectorAll('.line > span'), { yPercent: 110, duration: 1.4, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 80%' } });
  });

  gsap.utils.toArray('[data-reveal]:not([data-reveal="clip"])').forEach(el => {
    gsap.from(el, { y: 50, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  gsap.utils.toArray('[data-reveal="clip"]').forEach(el => {
    const arched = getComputedStyle(el).borderTopLeftRadius !== '0px';
    gsap.fromTo(el, { clipPath: arched ? 'inset(100% 0% 0% 0%)' : 'inset(0% 50% 0% 50%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.7, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 85%' } });
    const img = el.tagName === 'IMG' ? el : el.querySelector('img');
    if (img && !img.dataset.parallax) gsap.from(img, { scale: 1.3, duration: 2.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } });
  });
  gsap.utils.toArray('[data-stagger]').forEach(list => {
    gsap.from(list.children, { y: 30, opacity: 0, duration: 1.1, stagger: .07, ease: 'expo.out', scrollTrigger: { trigger: list, start: 'top 85%' } });
  });
  gsap.utils.toArray('[data-parallax]').forEach(img => {
    gsap.fromTo(img, { yPercent: 0 }, { yPercent: +img.dataset.parallax, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  gsap.utils.toArray('.topo').forEach(t => gsap.to(t, { yPercent: -12, ease: 'none', scrollTrigger: { trigger: t.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));

  /* Park: zoom-out + copy slide */
  gsap.timeline({ scrollTrigger: { trigger: '.park', start: 'top top', end: 'bottom bottom', scrub: 1 } })
    .fromTo('#parkImg', { scale: 1.35 }, { scale: 1, ease: 'none', duration: 1 }, 0)
    .fromTo('#parkCopy', { opacity: 0, x: -60 }, { opacity: 1, x: 0, duration: .35 }, .1)
    .to('#parkCopy', { opacity: 0, y: -40, duration: .2 }, .85);

  /* Counters */
  gsap.utils.toArray('[data-count]').forEach(el => {
    const end = +el.dataset.count, o = { v: 0 };
    el.textContent = '0';
    gsap.to(o, { v: end, duration: 2.4, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' }, onUpdate: () => el.textContent = fmt(o.v) });
  });
  gsap.fromTo('.nums', { backgroundPosition: '50% 0%' }, { backgroundPosition: '50% 100%', ease: 'none', scrollTrigger: { trigger: '.nums', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* Projetistas title drift */

  /* Horizontal common areas */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 801px)', () => {
    const track = document.getElementById('htrack');
    const dist = () => track.scrollWidth - innerWidth;
    gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '#hs', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, onUpdate: s => gsap.set('#hbar', { scaleX: s.progress }) } });
  });
  mm.add('(max-width: 800px)', () => {
    const hs = document.getElementById('hs');
    hs.style.overflowX = 'auto'; hs.style.scrollSnapType = 'x mandatory';
    document.querySelectorAll('.hc').forEach(c => c.style.scrollSnapAlign = 'center');
    const fn = () => gsap.set('#hbar', { scaleX: hs.scrollLeft / (hs.scrollWidth - hs.clientWidth) });
    hs.addEventListener('scroll', fn, { passive: true });
    return () => hs.removeEventListener('scroll', fn);
  });

  addEventListener('load', () => ScrollTrigger.refresh());
})();

/* Evolução da obra: parte da medição de 11/12/2026 (Sienge, medição 62) e avança
   em linha reta até 100% no término previsto de cada item do cronograma.
   Nova medição: troque MEDICAO e os percentuais medidos abaixo. Item: [valor planejado, % medido, término] */
(() => {
  const MEDICAO = '2026-12-11';
  const OBRA = {
    fund:  [[2251546.91, 100, '2025-07-04']],
    estr:  [[6939676.77, 99.7163, '2027-04-06']],
    alv:   [[1168627.62, 92.5517, '2027-05-13']],
    acab:  [[4249683.77, 3.0377, '2027-08-23'], [752576.45, 63.9094, '2027-05-17'], [1013954.74, 88.6422, '2027-05-28'],
            [842165.79, 74.2525, '2027-04-14'], [1547307.65, 41.1343, '2027-08-03'], [413126.09, 10.0869, '2027-06-11'],
            [1094232.75, 23.4366, '2027-08-20']],
    inst:  [[1610280.76, 70.3054, '2027-07-28'], [209674.14, 58.9152, '2027-08-31'], [65333.94, 51.3278, '2027-06-29'],
            [1855282.56, 35.2863, '2027-08-17'], [346081.10, 73.3123, '2027-06-22']],
    total: [[32845687.26, 63.5433, '2027-12-17']]
  };
  const t0 = Date.parse(MEDICAO), now = Date.now();
  const pct = ([, m, fim]) => {
    const t1 = Date.parse(fim);
    if (t1 <= t0) return m;
    return m + (100 - m) * Math.min(1, Math.max(0, (now - t0) / (t1 - t0)));
  };
  document.querySelectorAll('[data-obra]').forEach(el => {
    const itens = OBRA[el.dataset.obra]; if (!itens) return;
    const peso = itens.reduce((s, i) => s + i[0], 0);
    const v = Math.floor(itens.reduce((s, i) => s + i[0] * pct(i), 0) / peso);
    el.querySelector('.o-pct').textContent = v + '%';
    el.querySelector('.o-bar i').style.setProperty('--v', v / 100);
  });
})();

/* Botão do mapa: Google Maps ou mapa ilustrado do book */
document.querySelectorAll('.map-switch button').forEach(b => b.addEventListener('click', () => {
  const map = b.closest('.map'), art = b.dataset.map === 'art';
  map.classList.toggle('is-art', art);
  map.querySelectorAll('.map-switch button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
  if (window.ScrollTrigger) ScrollTrigger.refresh();
}));
