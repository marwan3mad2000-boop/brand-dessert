/* ============ TOHFA · front end ============ */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const tw = (p, a, b) => clamp((p - a) / (b - a));
  const lerp = (a, b, t) => a + (b - a) * t;
  const outCubic = t => 1 - Math.pow(1 - t, 3);
  const money = n => new Intl.NumberFormat('en-EG').format(n) + ' ج';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => window.innerWidth < 700;

  /* ---------------- HERO SCROLL ENGINE ---------------- */
  const hero = $('.hero');
  const disc = $('[data-disc]');
  const product = $('[data-product]');
  const PIECES = {
    cone:  { from: { x: 4, y: -78, r: -42 }, rest: { x: 0, y: 0, r: 8 },   drift: { x: -3, y: -6, r: 14 } },
    cherry:{ from: { x: -8, y: -96, r: 36 },  rest: { x: 0, y: 0, r: -12 }, drift: { x: 4, y: -9, r: -20 } },
    pist:  { from: { x: 10, y: -88, r: -26 }, rest: { x: 0, y: 0, r: 6 },  drift: { x: -5, y: 7, r: 12 } },
    spoon: { from: { x: -12, y: -70, r: 56 }, rest: { x: 0, y: 0, r: -16 }, drift: { x: 5, y: -10, r: -18 } },
    mint:  { from: { x: 7, y: -104, r: -34 }, rest: { x: 0, y: 0, r: 10 }, drift: { x: -6, y: 6, r: 22 } },
    mac:   { from: { x: -5, y: -82, r: 48 },  rest: { x: 0, y: 0, r: -8 }, drift: { x: 4, y: -7, r: -24 } }
  };
  const pieceEls = $$('[data-piece]').map(el => ({ el, cfg: PIECES[el.dataset.piece] }));
  const copyEls = {
    eyebrow: $('[data-copy="eyebrow"]'),
    l1: $('[data-copy="l1"]'),
    l2: $('[data-copy="l2"]'),
    sub: $('[data-copy="sub"]'),
    cta: $('[data-copy="cta"]'),
    hint: $('.hero__hint')
  };

  const ghost = $('.hero__ghost');
  let ticking = false;
  function heroFrame() {
    ticking = false;
    const total = hero.offsetHeight - window.innerHeight;
    const p = reduce ? 1 : clamp(-hero.getBoundingClientRect().top / Math.max(total, 1));
    const tDisc = outCubic(tw(p, 0, 0.55));
    const tProd = outCubic(tw(p, 0, 0.42));
    const tProd2 = tw(p, 0.4, 1);
    const mx = isMobile() ? 0.55 : 1;

    disc.style.transform = `scale(${lerp(0.72, 1.06, tDisc)})`;
    product.style.transform =
      `translate(-50%,-50%) translateY(${lerp(9, 0, tProd) - 5 * tProd2}vh) ` +
      `scale(${lerp(0.88, 1, tProd) + 0.05 * tProd2}) rotate(${lerp(-6, 0, tProd) + 2 * tProd2}deg)`;

    const tFall = outCubic(tw(p, 0, 0.42));
    const tDrift = tw(p, 0.38, 1);
    for (const { el, cfg } of pieceEls) {
      const x = lerp(cfg.from.x * mx, cfg.rest.x, tFall) + cfg.drift.x * tDrift * mx;
      const y = lerp(cfg.from.y, cfg.rest.y, tFall) + cfg.drift.y * tDrift;
      const r = lerp(cfg.from.r, cfg.rest.r, tFall) + cfg.drift.r * tDrift;
      el.style.transform = `translate3d(${x}vw,${y}vh,0) rotate(${r}deg)`;
      el.style.opacity = String(tw(p, 0, 0.06));
    }

    copyEls.eyebrow.style.opacity = '1';
    copyEls.l1.style.transform = `translateY(${lerp(112, 0, outCubic(tw(p, 0.32, 0.6)))}%)`;
    copyEls.l2.style.transform = `translateY(${lerp(112, 0, outCubic(tw(p, 0.4, 0.68)))}%)`;
    if (ghost) ghost.style.opacity = String(1 - tw(p, 0.28, 0.56));
    const tTail = outCubic(tw(p, 0.58, 0.82));
    copyEls.sub.style.opacity = String(tTail);
    copyEls.sub.style.transform = `translateY(${lerp(20, 0, tTail)}px)`;
    copyEls.cta.style.opacity = String(outCubic(tw(p, 0.66, 0.9)));
    copyEls.cta.style.transform = `translateY(${lerp(20, 0, outCubic(tw(p, 0.66, 0.9)))}px)`;
    if (copyEls.hint) copyEls.hint.style.opacity = String(0.55 * (1 - tw(p, 0, 0.1)));
  }
  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(heroFrame); }
  }
  if (hero) {
    heroFrame();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
  }

  /* ---------------- TOPBAR ---------------- */
  const topbar = $('#topbar');
  const onTop = () => topbar.classList.toggle('is-stuck', window.scrollY > 40);
  onTop();
  addEventListener('scroll', onTop, { passive: true });

  /* ---------------- REVEAL ---------------- */
  const io = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
  $$('.reveal').forEach(el => io.observe(el));

  /* ---------------- FLAVOURS ---------------- */
  const flavItems = $$('.flav__item');
  const flavImgs = $$('[data-flav-img]');
  const flavName = $('[data-flav-name]');
  const flavPrice = $('[data-flav-price]');
  const flavDisc = $('.flav__disc');
  const DISCS = { pistachio: '#FFA9C6', rose: '#DFF0C2', mango: '#FFD3E1', choco: '#DFF0C2', konafa: '#FFD3E1' };
  flavItems.forEach(btn => btn.addEventListener('click', () => {
    const key = btn.dataset.flav;
    flavItems.forEach(b => { const on = b === btn; b.classList.toggle('is-active', on); b.setAttribute('aria-selected', on); });
    flavImgs.forEach(img => img.classList.toggle('is-active', img.dataset.flavImg === key));
    flavName.textContent = btn.querySelector('b').textContent;
    flavPrice.textContent = btn.querySelector('.flav__price').textContent;
    flavDisc.style.background = DISCS[key] || '#FFA9C6';
    flavDisc.style.transform = 'scale(1.06)';
    setTimeout(() => { flavDisc.style.transform = 'scale(1)'; }, 260);
  }));

  /* ---------------- MENU + CART ---------------- */
  const grid = $('#menuGrid');
  const chips = $('#chips');
  const menuCount = $('#menuCount');
  let MENU = [];
  let activeCat = 'all';
  const cart = new Map(); // slug -> qty
  const STORE = 'tohfa_cart_v1';

  function loadCart() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORE) || '[]');
      raw.forEach(([slug, qty]) => cart.set(slug, qty));
    } catch (_) {}
  }
  function saveCart() {
    localStorage.setItem(STORE, JSON.stringify([...cart.entries()]));
  }

  function itemBySlug(slug) { return MENU.find(i => i.slug === slug); }

  function renderMenu() {
    const list = activeCat === 'all' ? MENU : MENU.filter(i => i.category === activeCat);
    grid.innerHTML = list.map((it, i) => `
      <article class="card" data-slug="${it.slug}">
        <div class="card__media card__media--${it.tint}">
          ${it.badge ? `<span class="card__badge">${it.badge}</span>` : ''}
          <img class="card__img" src="assets/img/${it.img}" alt="${it.name}" loading="lazy" width="560" height="560">
        </div>
        <div class="card__body">
          <h3 class="card__name">${it.name}</h3>
          <p class="card__desc">${it.desc}</p>
          <div class="card__foot">
            <span class="card__price">${money(it.price)}</span>
            <button class="card__add" data-add="${it.slug}">+ ضيفه</button>
          </div>
        </div>
      </article>`).join('');
  }

  function renderChips(cats) {
    const all = [{ key: 'all', label: 'الكل' }, ...cats];
    chips.innerHTML = all.map(c => `<button class="chip ${c.key === activeCat ? 'is-on' : ''}" data-cat="${c.key}" role="tab" aria-selected="${c.key === activeCat}">${c.label}</button>`).join('');
  }

  chips.addEventListener('click', e => {
    const b = e.target.closest('[data-cat]');
    if (!b) return;
    activeCat = b.dataset.cat;
    $$('.chip', chips).forEach(c => { const on = c === b; c.classList.toggle('is-on', on); c.setAttribute('aria-selected', on); });
    renderMenu();
  });

  grid.addEventListener('click', e => {
    const b = e.target.closest('[data-add]');
    if (!b) return;
    addToCart(b.dataset.add);
    b.textContent = '✓ اتضاف';
    setTimeout(() => { b.textContent = '+ ضيفه'; }, 1100);
  });

  function addToCart(slug) {
    cart.set(slug, Math.min(20, (cart.get(slug) || 0) + 1));
    saveCart(); renderCart(); toast(`اتضاف: ${itemBySlug(slug)?.name || slug}`);
  }

  const cartBody = $('#cartBody'), cartList = $('#cartList'), cartEmpty = $('#cartEmpty'),
        checkout = $('#checkout'), done = $('#done');
  const tSub = $('#tSub'), tDel = $('#tDel'), tTotal = $('#tTotal'), cartCount = $('#cartCount');

  function totals() {
    let sub = 0, n = 0;
    for (const [slug, qty] of cart) {
      const it = itemBySlug(slug);
      if (!it) continue;
      sub += it.price * qty; n += qty;
    }
    const del = sub === 0 || sub >= 150 ? 0 : 15;
    return { sub, del, total: sub + del, n };
  }

  function renderCart() {
    const { sub, del, total, n } = totals();
    cartCount.textContent = String(n);
    tSub.textContent = money(sub);
    tDel.textContent = del === 0 && sub > 0 ? 'مجاني' : money(del);
    tTotal.textContent = money(total);
    cartEmpty.hidden = n > 0 || !done.hidden;
    checkout.hidden = n === 0 || !done.hidden;

    cartList.innerHTML = [...cart.entries()].map(([slug, qty]) => {
      const it = itemBySlug(slug); if (!it) return '';
      return `<li class="cart-item">
        <img class="cart-item__img" src="assets/img/${it.img}" alt="" width="64" height="64">
        <div>
          <div class="cart-item__name">${it.name}</div>
          <div class="cart-item__price">${money(it.price)} × ${qty} = ${money(it.price * qty)}</div>
        </div>
        <div class="qty">
          <button data-qty="${slug}" data-d="-1" aria-label="قلل ${it.name}">−</button>
          <span>${qty}</span>
          <button data-qty="${slug}" data-d="1" aria-label="زود ${it.name}">+</button>
        </div>
      </li>`;
    }).join('');
  }

  cartList.addEventListener('click', e => {
    const b = e.target.closest('[data-qty]');
    if (!b) return;
    const slug = b.dataset.qty;
    const next = (cart.get(slug) || 0) + Number(b.dataset.d);
    if (next <= 0) cart.delete(slug); else cart.set(slug, Math.min(20, next));
    saveCart(); renderCart();
  });

  /* drawer */
  const drawer = $('#drawer'), scrim = $('#scrim'), cartOpen = $('#cartOpen'), cartClose = $('#cartClose');
  function openCart() {
    drawer.classList.add('is-open'); drawer.setAttribute('aria-hidden', 'false');
    scrim.hidden = false; requestAnimationFrame(() => scrim.classList.add('is-on'));
    cartOpen.setAttribute('aria-expanded', 'true');
    document.body.classList.add('is-locked');
    setTimeout(() => cartClose.focus(), 200);
  }
  function closeCart() {
    drawer.classList.remove('is-open'); drawer.setAttribute('aria-hidden', 'true');
    scrim.classList.remove('is-on'); setTimeout(() => { scrim.hidden = true; }, 300);
    cartOpen.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('is-locked');
    cartOpen.focus();
  }
  cartOpen.addEventListener('click', openCart);
  cartClose.addEventListener('click', closeCart);
  scrim.addEventListener('click', closeCart);
  $$('[data-close-cart]').forEach(b => b.addEventListener('click', () => {
    closeCart();
    if (done.hidden === false) { done.hidden = true; checkout.hidden = false; }
  }));
  addEventListener('keydown', e => { if (e.key === 'Escape' && drawer.classList.contains('is-open')) closeCart(); });

  /* toast */
  const toastEl = $('#toast');
  let toastT;
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add('is-on');
    clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('is-on'), 1900);
  }

  /* checkout */
  const formErr = $('#formErr'), submitBtn = $('#submitBtn');
  checkout.addEventListener('submit', async e => {
    e.preventDefault();
    formErr.hidden = true;
    const f = new FormData(checkout);
    const data = {
      name: (f.get('name') || '').toString().trim(),
      phone: (f.get('phone') || '').toString().trim(),
      area: (f.get('area') || '').toString().trim(),
      address: (f.get('address') || '').toString().trim(),
      note: (f.get('note') || '').toString().trim(),
      items: [...cart.entries()].map(([slug, qty]) => ({ slug, qty }))
    };
    const bad = [];
    if (data.name.length < 3) bad.push('name');
    if (!/^01[0125]\d{8}$/.test(data.phone.replace(/\s|-/g, ''))) bad.push('phone');
    if (data.area.length < 2) bad.push('area');
    if (data.address.length < 8) bad.push('address');
    $$('input', checkout).forEach(i => i.classList.toggle('is-bad', bad.includes(i.name)));
    if (bad.length) {
      formErr.textContent = bad.includes('phone') ? 'رقم الموبايل لازم يكون 11 رقم ويبدأ بـ 010 أو 011 أو 012 أو 015.'
        : bad.includes('address') ? 'اكتب العنوان بالتفصيل شوية (شارع ورقم عمارة).'
        : 'لسه فيه خانة ناقصة.';
      formErr.hidden = false;
      $('input[name="' + bad[0] + '"]', checkout)?.focus();
      return;
    }
    if (totals().sub < 60) {
      formErr.textContent = 'أقل أوردر للتوصيل 60 ج. ضيف حاجة كمان.';
      formErr.hidden = false;
      return;
    }
    submitBtn.disabled = true; submitBtn.textContent = 'بنجهز…';
    try {
      const res = await fetch('/api/orders', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
      });
      const out = await res.json();
      if (!res.ok) throw new Error(out.error || 'حصلت مشكلة');
      $('#orderCode').textContent = out.code;
      $('#doneEta').textContent = `الإجمالي ${money(out.total)}. التوصيل ${out.eta}.`;
      checkout.hidden = true; done.hidden = false;
      cart.clear(); saveCart(); renderCart();
      toast('الأوردر وصلنا');
    } catch (err) {
      formErr.textContent = err.message === 'MIN_ORDER' ? 'أقل أوردر للتوصيل 60 ج.' : 'مش عارفين نأكد الأوردر دلوقتي. جرب تاني.';
      formErr.hidden = false;
    } finally {
      submitBtn.disabled = false; submitBtn.textContent = 'أكد الأوردر';
    }
  });

  /* ---------------- BOOT ---------------- */
  loadCart();
  fetch('/api/menu')
    .then(r => r.json())
    .then(data => {
      MENU = data.items;
      menuCount.textContent = String(MENU.length).padStart(2, '0');
      renderChips(data.categories);
      renderMenu();
      renderCart();
    })
    .catch(() => {
      grid.innerHTML = '<p class="muted">المنيو مش راضي يحمّل. اعمل ريفريش.</p>';
    });
})();
