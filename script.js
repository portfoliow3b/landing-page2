(() => {
  'use strict';

  /* ---------- Configuração ---------- */
  const CONFIG = {
    whatsapp: ''             // Ex.: '5548999999999' (DDI+DDD+número). Vazio = ainda não informado.
  };

  const MENU = [
    { id: 'classic', cat: 'bovino', name: 'Schneider Classic', img: 'burger-classic.webp', price: 29.90,
      desc: 'Dois discos de carne bovina, cheddar derretido, cebola caramelizada, picles e molho especial.' },
    { id: 'bacon', cat: 'bovino', name: 'Bacon Supreme', img: 'burger-bacon.webp', price: 34.90,
      desc: 'Blend bovino, cheddar, bacon crocante, alface americana e molho defumado.' },
    { id: 'texas', cat: 'bovino', name: 'Texas Melt', img: 'burger-texas.webp', price: 36.90,
      desc: 'Carne bovina, queijo prato, onion rings, barbecue artesanal e maionese da casa.' },
    { id: 'chicken', cat: 'frango', name: 'Crispy Chicken', img: 'burger-chicken.webp', price: 31.90,
      desc: 'Frango empanado crocante, queijo, alface, picles e molho especial.' }
  ];

  const REASONS = [
    ['Blend bovino preparado diariamente', 'O blend é preparado no próprio dia, para chegar à chapa fresco.'],
    ['Molhos artesanais exclusivos', 'Molho especial, defumado, barbecue e maionese da casa: receitas só nossas.'],
    ['Pães brioche selecionados', 'Um pão macio que sustenta o hambúrguer até a última mordida.'],
    ['Ingredientes frescos', 'Alface, picles, cebola e queijos escolhidos pelo frescor e pelo sabor.'],
    ['Combinações autorais', 'Cada burger do cardápio é pensado como uma receita, não como uma lista de itens.'],
    ['Preparação cuidadosa', 'Sem pressa de fast-food: cada disco no ponto certo, cada etapa no seu tempo.'],
    ['Apresentação diferenciada', 'O burger chega à mesa, ou à porta, com a mesma atenção de quem o montou.']
  ];

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const brl = n => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const el = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    kids.forEach(k => n.append(k));
    return n;
  };

  /* ---------- Molduras de imagem: fotos embutidas no HTML (#images) + skeleton ---------- */
  const IMAGES = JSON.parse(document.getElementById('images').textContent);
  function initFrames(root = document) {
    $$('.frame[data-img]', root).forEach(f => {
      if (f.dataset.ready) return;
      f.dataset.ready = '1';
      f.append(el('span', { className: 'ph', textContent: f.dataset.label || '' }));
      f.classList.add('is-loading');
      const mq = f.dataset.imgMobile ? matchMedia('(max-width:760px)') : null;
      const pick = () => IMAGES[mq && mq.matches ? f.dataset.imgMobile : f.dataset.img];
      const url = pick();
      if (!url) { f.classList.remove('is-loading'); return; }
      const probe = new Image();
      probe.onload = () => {
        f.style.backgroundImage = `url("${url}")`;
        f.classList.replace('is-loading', 'is-loaded');
        if (mq) mq.addEventListener('change', () => { f.style.backgroundImage = `url("${pick()}")`; });
      };
      probe.onerror = () => f.classList.remove('is-loading');
      probe.src = url;
    });
  }

  /* ---------- Menu mobile ---------- */
  const menuBtn = $('.menu-btn'), nav = $('#nav');
  const setMenu = open => {
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    nav.classList.toggle('open', open);
  };
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- Cardápio ---------- */
  const track = $('#menuTrack');
  MENU.forEach((m, i) => {
    const card = el('article', { className: 'dish' });
    card.dataset.cat = m.cat;
    const fig = el('figure', { className: 'frame' });
    fig.dataset.img = m.img; fig.dataset.label = `Foto: ${m.name} · 1:1`;
    fig.setAttribute('role', 'img'); fig.setAttribute('aria-label', m.name);
    const add = el('button', { className: 'btn btn--amber btn--sm', type: 'button', textContent: 'Adicionar' });
    add.setAttribute('aria-label', `Adicionar ${m.name} ao pedido`);
    add.addEventListener('click', () => { cart.add(m.id); toast(`${m.name} no pedido`); });
    card.append(
      fig,
      el('span', { className: 'dish__n', textContent: `0${i + 1}` }),
      el('h3', { textContent: m.name }),
      el('p', { textContent: m.desc }),
      el('div', { className: 'dish__foot' }, el('span', { className: 'price', textContent: brl(m.price) }), add)
    );
    track.append(card);
  });

  const tabs = $$('.tabs [role="tab"]');
  let currentTab = 0, switching = false;
  tabs.forEach((t, idx) => t.addEventListener('click', () => switchCat(idx)));
  const wait = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));

  async function switchCat(idx) {
    if (idx === currentTab || switching) return;
    switching = true;
    const dir = idx > currentTab ? 1 : -1;
    const cat = tabs[idx].dataset.cat;
    tabs.forEach((t, i) => t.setAttribute('aria-selected', i === idx));
    currentTab = idx;
    const cards = $$('.dish', track);
    const leaving = cards.filter(c => !c.hidden);
    leaving.forEach((c, i) => { c.style.setProperty('--x', `${-36 * dir}px`); c.style.transitionDelay = `${i * 30}ms`; c.classList.add('out'); });
    await wait(180 + leaving.length * 30);
    const entering = [];
    cards.forEach(c => {
      c.classList.remove('out'); c.style.transitionDelay = '';
      c.hidden = !(cat === 'all' || c.dataset.cat === cat);
      if (!c.hidden) entering.push(c);
    });
    track.scrollLeft = 0;
    entering.forEach(c => { c.style.setProperty('--x', `${36 * dir}px`); c.classList.add('in-start'); });
    void track.offsetWidth;
    entering.forEach((c, i) => {
      c.style.transitionDelay = `${i * 40}ms`;
      c.classList.remove('in-start');
      c.style.transition = 'opacity .22s ease-out, transform .26s cubic-bezier(.23,1,.32,1)';
    });
    await wait(260 + entering.length * 40);
    entering.forEach(c => { c.style.transition = ''; c.style.transitionDelay = ''; });
    switching = false;
  }

  $$('[data-scroll]').forEach(b => b.addEventListener('click', () => {
    track.scrollBy({ left: +b.dataset.scroll * 340, behavior: reduce ? 'auto' : 'smooth' });
  }));

  /* ---------- Arrastar para deslizar (mouse; toque usa rolagem nativa) ---------- */
  $$('.track.drag').forEach(t => {
    let down = false, startX = 0, startLeft = 0, moved = false;
    t.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = false; startX = e.clientX; startLeft = t.scrollLeft;
    });
    addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 5) { moved = true; t.classList.add('dragging'); }
      if (moved) t.scrollLeft = startLeft - dx;
    });
    const end = () => { down = false; t.classList.remove('dragging'); };
    addEventListener('pointerup', end); addEventListener('pointercancel', end);
    t.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') t.scrollBy({ left: 320, behavior: 'smooth' });
      if (e.key === 'ArrowLeft') t.scrollBy({ left: -320, behavior: 'smooth' });
    });
  });

  /* ---------- Experiência: índice com acordeão ---------- */
  const xp = $('#xpList');
  REASONS.forEach(([title, text], i) => {
    const btn = el('button', { type: 'button' },
      el('span', { className: 'n', textContent: String(i + 1).padStart(2, '0') }),
      el('span', { textContent: title }),
      el('span', { className: 'pm', textContent: '+' }));
    btn.setAttribute('aria-expanded', 'false');
    const id = `xp-${i}`; btn.setAttribute('aria-controls', id);
    const panel = el('div', { className: 'more', id },
      el('div', {}, el('p', { textContent: text })));
    panel.setAttribute('role', 'region');
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      $$('#xpList button').forEach(b => b.setAttribute('aria-expanded', 'false'));
      btn.setAttribute('aria-expanded', String(!open));
    });
    xp.append(el('li', {}, btn, panel));
  });
  $('#xpList button').setAttribute('aria-expanded', 'true');

  /* ---------- Revelação ao rolar ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .15, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach(n => io.observe(n));

  /* ---------- Contadores ---------- */
  const counters = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    counters.unobserve(e.target);
    const end = +e.target.dataset.count;
    if (reduce) return;
    const t0 = performance.now(), dur = 1400;
    const tick = now => {
      const p = Math.min((now - t0) / dur, 1);
      e.target.textContent = Math.round(end * (1 - Math.pow(1 - p, 4)));
      if (p < 1) requestAnimationFrame(tick);
    };
    e.target.textContent = '0';
    requestAnimationFrame(tick);
  }), { threshold: .6 });
  $$('[data-count]').forEach(n => counters.observe(n));

  /* ---------- Texto que se preenche no scroll ---------- */
  const fill = $('[data-fill]');
  if (fill) {
    const words = fill.textContent.trim().split(/\s+/);
    fill.setAttribute('aria-label', words.join(' '));
    fill.textContent = '';
    const spans = words.map(w => {
      const s = el('span', { className: 'w', textContent: w + ' ' });
      s.setAttribute('aria-hidden', 'true');
      fill.append(s); return s;
    });
    let ticking = false;
    const update = () => {
      ticking = false;
      const r = fill.getBoundingClientRect(), vh = innerHeight;
      const p = Math.min(Math.max((vh * .85 - r.top) / (r.height + vh * .25), 0), 1);
      const n = Math.round(p * spans.length);
      spans.forEach((s, i) => s.classList.toggle('on', i < n));
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener('resize', update); update();
  }

  /* ---------- Pedido ---------- */
  const dlg = $('#order');
  const cart = {
    items: {},
    add(id) { this.items[id] = (this.items[id] || 0) + 1; this.render(); },
    change(id, d) { this.items[id] = (this.items[id] || 0) + d; if (this.items[id] <= 0) delete this.items[id]; this.render(); },
    total() { return MENU.reduce((s, m) => s + m.price * (this.items[m.id] || 0), 0); },
    count() { return Object.values(this.items).reduce((a, b) => a + b, 0); },
    text() {
      const mode = $('input[name="mode"]:checked', dlg).value;
      const lines = MENU.filter(m => this.items[m.id]).map(m => `${this.items[m.id]}x ${m.name} — ${brl(m.price * this.items[m.id])}`);
      const note = $('#orderNote').value.trim();
      return ["Olá, Schneider Burger's! Quero fazer um pedido:", ...lines, `Total: ${brl(this.total())}`, `Modalidade: ${mode}`, note && `Obs.: ${note}`].filter(Boolean).join('\n');
    },
    render() {
      $('#cartCount').textContent = this.count();
      const list = $('#orderList'); list.replaceChildren();
      MENU.filter(m => this.items[m.id]).forEach(m => {
        const minus = el('button', { type: 'button', textContent: '−' }); minus.setAttribute('aria-label', `Remover um ${m.name}`);
        const plus = el('button', { type: 'button', textContent: '+' }); plus.setAttribute('aria-label', `Adicionar mais um ${m.name}`);
        minus.onclick = () => this.change(m.id, -1); plus.onclick = () => this.change(m.id, 1);
        list.append(el('li', {}, el('span', { textContent: m.name }),
          el('span', { className: 'qty' }, minus, el('span', { textContent: this.items[m.id] }), plus),
          el('span', { textContent: brl(m.price * this.items[m.id]) })));
      });
      const empty = this.count() === 0;
      $('#orderEmpty').hidden = !empty;
      $('#orderTotal').textContent = brl(this.total());
      const send = $('#sendWa'), copy = $('#copyOrder');
      copy.disabled = empty;
      const ready = !empty && !!CONFIG.whatsapp;
      send.setAttribute('aria-disabled', String(!ready));
      send.href = ready ? `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(this.text())}` : '#';
      $('#waNotice').textContent = CONFIG.whatsapp ? '' : 'O número de WhatsApp da casa ainda não foi informado. Copie o pedido e envie quando o número estiver disponível.';
    }
  };
  $$('[data-open-order]').forEach(b => b.addEventListener('click', () => { cart.render(); dlg.showModal(); }));
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  ['change', 'input'].forEach(ev => dlg.addEventListener(ev, () => cart.render()));
  $('#sendWa').addEventListener('click', e => { if (e.currentTarget.getAttribute('aria-disabled') === 'true') e.preventDefault(); });
  $('#copyOrder').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(cart.text()); toast('Pedido copiado'); }
    catch { const t = el('textarea', { value: cart.text() }); document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); toast('Pedido copiado'); }
  });

  let toastTimer;
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 1800);
  }

  /* ---------- Aberto agora (horário de Santa Catarina) ---------- */
  (function status() {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
    const get = t => parts.find(p => p.type === t).value;
    const dayIdx = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
    const mins = (+get('hour') % 24) * 60 + +get('minute');
    const isOpenDay = d => d !== 1;
    const names = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
    let msg, open = false;
    if (isOpenDay(dayIdx) && mins >= 18 * 60 && mins < 23 * 60) { open = true; msg = 'Aberto agora, até 23h'; }
    else if (isOpenDay(dayIdx) && mins < 18 * 60) msg = 'Fechado. Abre hoje às 18h';
    else { let d = (dayIdx + 1) % 7; while (!isOpenDay(d)) d = (d + 1) % 7; msg = `Fechado. Abre ${d === (dayIdx + 1) % 7 ? 'amanhã' : names[d]} às 18h`; }
    $('#statusText').textContent = msg;
    $('#status').classList.toggle('open', open);
  })();

  initFrames();
  cart.render();
})();
