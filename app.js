{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');

/* ---------- Shop settings: change prices and rules here ---------- */
const SHOP = { freeAbove: 999, delivery: 60, coupons: { DHARTI10: 0.10 } };
const BOXES = [
  { size: 4, price: 899, name: 'Classic box' },
  { size: 6, price: 1299, name: 'Family box' },
  { size: 8, price: 1699, name: 'Grand box' }
];
const PRODUCTS = [
  { id:'bhujia', cat:'namkeen', name:'Bikaneri Bhujia', wt:'400g', price:140, rate:'4.9', tag:'Crispy Pour', img:'bhujia', img2:'bhujia-pour', desc:'Crisp moth bean sev with black pepper & cloves.', words:'crispy moth bean sev' },
  { id:'kaju-katli', cat:'sweets', name:'Royal Kaju Katli', wt:'500g', price:520, rate:'5.0', tag:'Pure Cashew', img:'kaju-katli', img2:'kaju-katli-open', desc:'Melt-in-mouth Goan cashew fudge with silver leaf.', words:'cashew mithai barfi' },
  { id:'masala-kaju', cat:'namkeen', name:'Roasted Masala Kaju', wt:'250g', price:340, rate:'4.8', tag:'Spiced Roast', img:'masala-kaju', img2:'masala-kaju-burst', desc:'Slow-roasted whole cashews tossed in chaat masala.', words:'spiced cashews dry fruit' },
  { id:'besan-laddoo', cat:'sweets', name:'Desi Ghee Besan Laddoo', wt:'500g', price:380, rate:'4.9', tag:'Pure Ghee', img:'laddoo', img2:'laddoo-open', desc:'Slow-roasted gram flour laddoo with cardamom & almonds.', words:'ladoo laddu mithai' },
  { id:'ratlami-sev', cat:'namkeen', name:'Spicy Ratlami Sev', wt:'400g', price:130, rate:'4.8', tag:'Bold Spice', img:'ratlami-sev', img2:'ratlami-sev-pour', desc:'Boldly spiced clove & ajwain gram-flour crunch.', words:'spicy clove namkeen' },
  { id:'motichoor', cat:'sweets', name:'Kesar Motichoor Laddoo', wt:'500g', price:420, rate:'4.9', tag:'Saffron Rich', img:'laddoo', img2:'laddoo-open', desc:'Fine boondi pearls infused with Kashmiri saffron.', words:'ladoo laddu saffron mithai' },
  { id:'festive-box', cat:'gifting', name:'Festive Celebration Box', wt:'1.2kg', price:1150, rate:'5.0', tag:'Gift Ready', img:'hamper', img2:'hamper-open', cover:true, desc:'Kaju Katli, Besan Laddoo, Bhujia & Masala Kaju.', words:'hamper gift diwali' }
];
const byId = id => PRODUCTS.find(p => p.id === id);
const FILL = PRODUCTS.filter(p => p.cat !== 'gifting');

/* ---------- Saved in this browser only ---------- */
const load = (k, d) => { try { return JSON.parse(localStorage.getItem('dn-' + k)) ?? d } catch { return d } };
const save = (k, v) => { try { localStorage.setItem('dn-' + k, JSON.stringify(v)) } catch {} };
let cart = load('cart', []), orders = load('orders', []), coupon = load('coupon', '');
let box = load('box', { size: 4, items: [], ribbon: 'Red', msg: '' });
let cat = 'all', query = '', current = null;

/* ---------- Shared bits ---------- */
const icon = (n, c = 'text-title-md') => `<span class="material-symbols-outlined ${c}" aria-hidden="true">${n}</span>`;
let toastT;
const toast = t => { $('toast').textContent = t; $('toast').hidden = false; clearTimeout(toastT); toastT = setTimeout(() => $('toast').hidden = true, 2600) };
let lastFocus = null;
const openLayer = id => { if (LAYERS.every(l => $(l).hidden)) lastFocus = document.activeElement; LAYERS.forEach(l => $(l).hidden = l !== id); document.body.style.overflow = 'hidden'; $(id).querySelector('[data-close]').focus() };
const closeLayers = () => { if (LAYERS.every(l => $(l).hidden)) return; LAYERS.forEach(l => $(l).hidden = true); document.body.style.overflow = ''; if (lastFocus?.isConnected) lastFocus.focus() };
const LAYERS = ['cart-drawer', 'bulk-modal', 'product-modal', 'dist-modal', 'story-modal'];
const stepper = (act, key, q) => `<div class="flex items-center gap-gutter-xs">
  <button type="button" data-act="${act}" data-key="${esc(key)}" data-d="-1" aria-label="Decrease quantity" class="step">${icon('remove')}</button>
  <span class="font-label text-label-lg tabular-nums w-6 text-center">${q}</span>
  <button type="button" data-act="${act}" data-key="${esc(key)}" data-d="1" aria-label="Increase quantity" class="step">${icon('add')}</button></div>`;

/* ---------- Catalogue ---------- */
const card = p => {
  const q = cart.find(i => i.key === p.id)?.qty || 0, fit = p.cover ? 'object-cover' : 'object-contain';
  return `<article class="product-card group h-full rounded-xl bg-light-surface-container-lowest p-gutter-md flex flex-col justify-between gap-gutter-sm transition-colors duration-state-change hover:bg-light-surface-container-low">
  <div class="flex flex-col gap-gutter-sm">
    <button type="button" data-act="view" data-key="${p.id}" aria-label="View ${esc(p.name)}" class="relative w-full h-48 rounded-lg flex items-center justify-center overflow-hidden">
      <img src="images/${p.img}.webp" alt="" class="w-full h-full ${fit} transition-[opacity,transform] duration-surface-enter ease-surface-enter group-hover:opacity-0 group-hover:scale-95">
      <img src="images/${p.img2}.webp" alt="" class="absolute inset-0 w-full h-full ${fit} opacity-0 scale-95 transition-[opacity,transform] duration-surface-enter ease-surface-enter group-hover:opacity-100 group-hover:scale-105">
      <span class="absolute top-2 left-2 px-gutter-sm py-gutter-xs rounded-full bg-saffron-gold text-on-saffron-gold font-label text-label-sm opacity-0 transition-opacity duration-state-change group-hover:opacity-100">${p.tag}</span>
    </button>
    <div class="flex items-center justify-between"><span class="font-label text-label-sm text-light-primary-container">★★★★★ ${p.rate}</span><span class="font-mono text-mono-sm text-light-on-surface-variant">${p.wt}</span></div>
    <header class="flex flex-col gap-gutter-xs"><h3 class="font-title text-title-md"><button type="button" data-act="view" data-key="${p.id}" class="text-left hover:underline">${esc(p.name)}</button></h3>
    <p class="font-body text-body-sm text-light-on-surface-variant">${esc(p.desc)}</p></header>
  </div>
  <div class="flex items-center justify-between pt-gutter-sm min-h-[44px]"><span class="font-title text-title-md tabular-nums">${inr(p.price)}</span>
  ${q ? stepper('qty', p.id, q) : `<button type="button" data-act="add" data-key="${p.id}" aria-label="Add ${esc(p.name)} to cart" class="add inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md transition-colors duration-state-change hover:bg-light-primary">Add ${icon('add', 'text-body-md')}</button>`}</div></article>`;
};
const promo = $('promo-template').innerHTML;
const renderGrid = () => {
  const q = query.trim().toLowerCase();
  const hit = (c, t) => (cat === 'all' || c === cat) && q.split(/\s+/).every(w => t.toLowerCase().includes(w));
  const out = PRODUCTS.filter(p => hit(p.cat, [p.name, p.desc, p.words, p.cat].join(' '))).map(card);
  if (hit('gifting', 'create your own custom gift box hamper')) out.splice(Math.min(3, out.length), 0, promo);
  $('product-grid').innerHTML = out.join('') || `<div class="col-span-full py-section text-center flex flex-col items-center gap-gutter-md"><p class="font-title text-title-md">Nothing matches “${esc(query)}”</p><button type="button" data-act="clear" class="btn-red">Show all varieties</button></div>`;
  document.querySelectorAll('.filter-chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.filter === cat));
};
const filter = c => { cat = c; query = ''; $('search-input').value = ''; renderGrid() };

/* ---------- Category pages ---------- */
const CATS = {
  namkeen: { cat: 'namkeen', title: 'Crispy Namkeen', text: 'Bhujia, sev and roasted masala kaju, made fresh for your evening chai.', img: 'tea-time', bg: '#5C3422' },
  sweets: { cat: 'sweets', title: 'Traditional Sweets', text: 'Kaju katli and laddoo made the old way, slow-cooked in pure desi ghee.', img: 'festive-family', bg: '#B3001B' },
  'gift-boxes': { cat: 'gifting', title: 'Gift Boxes', text: 'Pick a ready hamper, or build your own box with a ribbon and message.', img: 'hamper-open', bg: '#B54D1F' }
};
const drawCat = () => {
  const h = location.hash.slice(1), c = CATS[h]; if (!c) return;
  const list = PRODUCTS.filter(p => p.cat === c.cat);
  $('cat-banner').style.background = c.bg; $('cat-title').textContent = c.title; $('cat-text').textContent = c.text; $('cat-img').src = `images/${c.img}.webp`;
  $('cat-count').textContent = c.cat === 'gifting' ? 'Ready hampers and custom boxes' : `${list.length} varieties`;
  $('cat-grid').innerHTML = list.map(card).join('') + (c.cat === 'gifting' ? promo : '');
  $('cat-grid').classList.toggle('lg:grid-cols-3', c.cat !== 'gifting');
  $('cat-bulk').hidden = c.cat !== 'gifting';
  $('cat-links').innerHTML = Object.entries(CATS).filter(([k]) => k !== h).map(([k, x]) => `<a href="#${k}" class="flex items-center gap-gutter-md rounded-2xl overflow-hidden text-crisp-white" style="background:${x.bg}"><img src="images/${x.img}.webp" alt="" class="w-32 h-28 object-cover shrink-0"><span class="font-headline text-title-lg flex-1">${x.title}</span><span class="pr-gutter-lg">${icon('arrow_forward', 'text-title-lg')}</span></a>`).join('');
};

/* ---------- Product window ---------- */
const viewProduct = id => {
  current = { id, qty: 1 }; const p = byId(id);
  $('pm-main').src = `images/${p.img}.webp`; $('pm-main').alt = p.name;
  $('pm-thumbs').innerHTML = [p.img, p.img2].map((s, i) => `<button type="button" data-act="thumb" data-key="${s}" aria-label="Photo ${i + 1}" class="w-16 h-16 rounded-lg overflow-hidden border border-light-outline-variant"><img src="images/${s}.webp" alt="" class="w-full h-full object-cover"></button>`).join('');
  $('pm-name').textContent = p.name; $('pm-meta').textContent = `★ ${p.rate}  •  ${p.wt}  •  ${p.tag}`; $('pm-desc').textContent = p.desc;
  drawPm(); openLayer('product-modal');
};
const drawPm = () => { $('pm-step').innerHTML = stepper('pmqty', '', current.qty); $('pm-add').textContent = `Add to cart • ${inr(byId(current.id).price * current.qty)}` };

/* ---------- Cart ---------- */
const totals = () => {
  const sub = cart.reduce((s, i) => s + i.price * i.qty, 0), off = Math.round(sub * (SHOP.coupons[coupon] || 0));
  const del = !sub || sub - off >= SHOP.freeAbove ? 0 : SHOP.delivery;
  return { sub, off, del, total: sub - off + del, n: cart.reduce((s, i) => s + i.qty, 0) };
};
const addItem = (item, qty = 1) => { const e = cart.find(i => i.key === item.key); e ? e.qty += qty : cart.push({ ...item, qty }); drawCart(); toast(`${item.name} added to cart`) };
const addProduct = (id, qty) => { const p = byId(id); addItem({ key: p.id, name: p.name, note: p.wt, price: p.price, img: p.img }, qty) };
const setQty = (key, d) => { const i = cart.findIndex(x => x.key === key); if (i < 0) return; cart[i].qty += d; if (cart[i].qty < 1) cart.splice(i, 1); drawCart() };
const row = (l, v, c = '') => `<div class="flex justify-between gap-gutter-md ${c}"><span>${l}</span><span class="tabular-nums">${v}</span></div>`;
const bill = t => row('Subtotal', inr(t.sub)) + (t.off ? row(`Discount (${esc(t.code || coupon)})`, '−' + inr(t.off), 'text-success') : '') + row('Delivery', t.del ? inr(t.del) : 'Free') +
  row('Total', inr(t.total), 'font-headline text-title-lg pt-gutter-sm border-t border-light-outline-variant');
const drawCart = () => {
  save('cart', cart); const t = totals();
  $('cart-count').textContent = t.n;
  $('cart-items').innerHTML = cart.map(i => `<div class="flex items-center gap-gutter-md p-gutter-sm rounded-xl bg-light-surface-container-low">
    <img src="images/${i.img}.webp" alt="" class="w-16 h-16 rounded-lg object-cover shrink-0">
    <div class="flex-1 min-w-0"><p class="font-title text-label-lg">${esc(i.name)}</p><p class="text-body-sm text-light-on-surface-variant break-words">${esc(i.note)}</p><p class="font-label text-label-lg tabular-nums">${inr(i.price * i.qty)}</p></div>${stepper('qty', i.key, i.qty)}</div>`).join('')
    || `<div class="py-section text-center text-body-md text-light-on-surface-variant">Your cart is empty. Add some crispy namkeen or sweets!</div>`;
  const more = cart.length ? PRODUCTS.filter(p => !cart.some(i => i.key === p.id)).sort((a, b) => cart.some(i => byId(i.key)?.cat === a.cat) - cart.some(i => byId(i.key)?.cat === b.cat)).slice(0, 2) : [];
  if (more.length) $('cart-items').innerHTML += `<p class="font-title text-title-md pt-gutter-sm">Goes well with your order</p>` + more.map(p => `<div class="flex items-center gap-gutter-md"><img src="images/${p.img}.webp" alt="" class="w-14 h-14 rounded-lg object-cover shrink-0"><div class="flex-1 min-w-0"><p class="font-title text-label-lg">${esc(p.name)}</p><p class="text-body-md tabular-nums">${inr(p.price)}</p></div><button type="button" data-act="add" data-key="${p.id}" aria-label="Add ${esc(p.name)}" class="min-h-[44px] px-gutter-md rounded-full border border-light-primary-container text-light-primary font-label text-label-lg hover:bg-light-surface-container">Add</button></div>`).join('');
  $('offer-btn').textContent = coupon ? 'Offer applied' : 'Apply offer';
  $('m-cart-n').textContent = `${t.n} item${t.n > 1 ? 's' : ''} • ${inr(t.sub)}`; $('m-cart').hidden = !cart.length || location.hash === '#checkout';
  $('cart-foot').hidden = !cart.length;
  const left = SHOP.freeAbove - (t.sub - t.off);
  $('cart-free').textContent = left > 0 ? `Add ${inr(left)} more for free delivery` : 'You get free delivery';
  $('cart-bar').style.width = Math.min(100, (t.sub - t.off) / SHOP.freeAbove * 100) + '%';
  $('cart-total').textContent = inr(t.sub);
  $('co-items').innerHTML = cart.map(i => `<div class="flex justify-between gap-gutter-md"><span class="min-w-0 break-words">${esc(i.name)} <span class="text-light-on-surface-variant">× ${i.qty}</span></span><span class="tabular-nums">${inr(i.price * i.qty)}</span></div>`).join('');
  $('co-bill').innerHTML = bill(t); $('co-place').textContent = `Place order • ${inr(t.total)}`;
  $('co-code-note').textContent = coupon ? `${coupon} applied` : ''; $('co-remove').hidden = !coupon;
  $('co-empty').hidden = !!cart.length; $('co-form').hidden = !cart.length;
  renderGrid(); drawCat();
};

/* ---------- Gift box builder ---------- */
const RIBBONS = { Red: '#D9232E', Gold: '#FABC33', Brown: '#5C3422', Terracotta: '#B54D1F' };
const drawBox = () => {
  save('box', box); const b = BOXES.find(x => x.size === box.size), left = b.size - box.items.length;
  $('gb-sizes').innerHTML = BOXES.map(x => `<button type="button" data-act="size" data-key="${x.size}" aria-pressed="${x.size === box.size}" class="pick text-left p-gutter-md rounded-xl"><span class="block font-title text-title-md">${x.name}</span><span class="block text-body-sm">${x.size} packs • ${inr(x.price)}</span></button>`).join('');
  $('gb-items').innerHTML = FILL.map(p => { const n = box.items.filter(i => i === p.id).length;
    return `<button type="button" data-act="fill" data-key="${p.id}" ${left ? '' : 'disabled'} class="relative rounded-xl bg-light-surface-container-low p-gutter-sm flex flex-col gap-gutter-sm text-left disabled:opacity-60 hover:bg-light-surface-container-high"><img src="images/${p.img}.webp" alt="" class="w-full h-28 rounded-lg object-cover"><span class="font-title text-label-lg">${esc(p.name)}</span><span class="font-label text-label-md text-light-primary-container">${n ? n + ' in box' : 'Add to box'}</span></button>` }).join('');
  $('gb-slots').innerHTML = Array.from({ length: b.size }, (_, i) => { const p = byId(box.items[i]);
    return p ? `<button type="button" data-act="unfill" data-key="${i}" aria-label="Remove ${esc(p.name)}" class="relative aspect-square rounded-lg overflow-hidden bg-crisp-white"><img src="images/${p.img}.webp" alt="" class="w-full h-full object-cover"><span class="absolute top-1 right-1 w-6 h-6 rounded-full bg-cocoa-brown flex items-center justify-center">${icon('close', 'text-body-md')}</span></button>` : `<span class="aspect-square rounded-lg border-2 border-dashed border-crisp-white/60"></span>` }).join('');
  $('gb-slots').style.borderColor = RIBBONS[box.ribbon] === '#D9232E' ? '#B3001B' : RIBBONS[box.ribbon];
  $('gb-ribbons').innerHTML = Object.entries(RIBBONS).map(([n, c]) => `<button type="button" data-act="ribbon" data-key="${n}" aria-pressed="${n === box.ribbon}" class="pick inline-flex items-center gap-gutter-sm px-gutter-md min-h-[44px] rounded-full font-label text-label-lg"><span class="w-4 h-4 rounded-full border border-crisp-white" style="background:${c}"></span>${n}</button>`).join('');
  $('gb-left').textContent = left ? `Pick ${left} more pack${left > 1 ? 's' : ''}` : 'Your box is full and ready';
  $('gb-card').textContent = box.msg ? `“${box.msg}”` : 'Your message will show here';
  $('gb-add').disabled = !!left; $('gb-add').textContent = `Add box to cart • ${inr(b.price)}`;
};

/* ---------- Orders and tracking ---------- */
const STEPS = [['receipt_long', 'Order placed', 'We have your order'], ['skillet', 'Being prepared', 'Freshly made and packed'], ['local_shipping', 'Dispatched', 'On the way to your city'], ['two_wheeler', 'Out for delivery', 'Arriving today'], ['home', 'Delivered', 'Enjoy the crunch!']];
let shown = null;
const drawTrack = () => {
  const o = orders.find(x => x.id === shown) || orders[0]; shown = o?.id;
  $('tr-empty').hidden = !!o; $('tr-body').hidden = !o; if (!o) return;
  $('tr-id').textContent = o.id; $('tr-meta').textContent = `Placed ${o.date} • ${o.pay}`;
  $('tr-steps').innerHTML = STEPS.map(([ic, t, d], i) => `<li class="flex gap-gutter-md items-start pb-gutter-lg relative ${i < 4 ? 'line' : ''} ${i < o.step ? 'done' : ''}"><span class="relative z-10 w-10 h-10 shrink-0 rounded-full flex items-center justify-center ${i <= o.step ? 'bg-light-primary-container text-crisp-white' : 'bg-light-surface-container text-light-on-surface-variant'}">${icon(i < o.step ? 'check' : ic, 'text-title-lg')}</span><div ${i === o.step ? 'aria-current="step"' : ''}><p class="font-title text-title-md ${i > o.step ? 'text-light-on-surface-variant' : ''}">${t}</p><p class="text-body-md text-light-on-surface-variant">${d}</p></div></li>`).join('');
  $('tr-items').innerHTML = o.items.map(i => `<div class="flex justify-between gap-gutter-md"><span class="min-w-0 break-words">${esc(i.name)} × ${i.qty}<span class="block text-body-sm text-light-on-surface-variant">${esc(i.note)}</span></span><span class="tabular-nums">${inr(i.price * i.qty)}</span></div>`).join('');
  $('tr-bill').innerHTML = bill(o.t); $('tr-addr').textContent = o.addr;
  $('tr-next').hidden = o.step >= 4;
  $('tr-list').innerHTML = orders.length < 2 ? '' : `<p class="font-title text-title-md">Your orders</p>` + orders.map(x => `<button type="button" data-act="order" data-key="${x.id}" aria-pressed="${x.id === shown}" class="pick flex justify-between gap-gutter-md px-gutter-md min-h-[44px] items-center rounded-lg text-body-md"><span>${x.id}</span><span>${STEPS[x.step][1]}</span></button>`).join('');
};
const fieldErr = (id, msg) => { $(id + '-err').textContent = msg; $(id).setAttribute('aria-invalid', !!msg); return !msg };
const RULES = { 'co-name': [v => v.length > 1, 'Enter your full name'], 'co-phone': [v => /^[6-9]\d{9}$/.test(v.replace(/^(\+91|0)/, '').replace(/\s/g, '')), 'Enter a 10-digit mobile number'], 'co-address': [v => v.length > 7, 'Enter house number, street and area'], 'co-city': [v => v.length > 1, 'Enter your city'], 'co-pin': [v => /^[1-9]\d{5}$/.test(v), 'Enter a 6-digit PIN code'] };
const check = id => fieldErr(id, RULES[id][0]($(id).value.trim()) ? '' : RULES[id][1]);

/* ---------- Pages ---------- */
const PAGES = { 'gift-builder': 'view-gift', checkout: 'view-checkout', track: 'view-track', namkeen: 'view-cat', sweets: 'view-cat', 'gift-boxes': 'view-cat' };
const route = () => {
  const h = location.hash.slice(1), v = PAGES[h] || 'view-home';
  closeLayers(); $('mobile-nav').hidden = true; $('menu-btn').setAttribute('aria-expanded', false);
  ['view-home', ...Object.values(PAGES)].forEach(x => $(x).hidden = x !== v);
  if (v !== 'view-home') $('search-bar').hidden = true;
  if (v === 'view-track') drawTrack();
  if (v === 'view-cat') drawCat();
  $('m-cart').hidden = !cart.length || h === 'checkout';
  document.querySelectorAll('header nav a, #mobile-nav a').forEach(a => a.hash === '#' + h ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  const el = v === 'view-home' && h && h !== 'top' && $(h);
  el ? el.scrollIntoView() : scrollTo({ top: 0, behavior: 'instant' });
};
const go = h => location.hash === '#' + h ? route() : location.hash = h;

/* ---------- Moving product slider: SPEED is pixels per second ---------- */
const SPEED = 45, COPIES = 4, track = $('slide-track'), still = matchMedia('(prefers-reduced-motion:reduce)');
track.innerHTML = Array.from({ length: COPIES }, (_, c) => PRODUCTS.map(p => `<button type="button" data-act="view" data-key="${p.id}" ${c === 1 ? '' : 'tabindex="-1" aria-hidden="true"'} class="group flex flex-col shrink-0 w-48 sm:w-60 mr-gutter-md rounded-xl bg-light-surface-container-low p-gutter-sm text-left hover:bg-light-surface-container-high">
  <span class="block w-full h-40 sm:h-48 rounded-lg overflow-hidden"><img src="images/${p.img}.webp" alt="" draggable="false" class="w-full h-full object-cover transition-transform duration-surface-enter group-hover:scale-105"></span>
  <span class="w-full flex items-start justify-between gap-gutter-sm p-gutter-sm"><span class="font-title text-label-lg">${esc(p.name)}</span><span class="font-title text-label-lg text-light-primary tabular-nums">${inr(p.price)}</span></span></button>`).join('')).join('');
let slideOff = still.matches, over = false, holdTill = 0, pos = 0, lastT = 0;
const wrap = () => { const w = track.scrollWidth / COPIES; if (!w) return; let x = track.scrollLeft; if (x < w || x >= 2 * w) { x = w + ((x % w) + w) % w; track.scrollLeft = x } pos = x };
const drawPause = () => { $('slide-pause').innerHTML = icon(slideOff ? 'play_arrow' : 'pause', 'text-title-lg'); $('slide-pause').setAttribute('aria-label', slideOff ? 'Play slider' : 'Pause slider') };
const hold = ms => holdTill = Math.max(holdTill, performance.now() + ms);
const tick = t => {
  const dt = Math.min(50, t - lastT); lastT = t;
  if (track.offsetParent && t > holdTill) {
    if (Math.abs(track.scrollLeft - pos) > 2) wrap();
    if (!slideOff && !over && LAYERS.every(l => $(l).hidden)) { pos += SPEED * dt / 1000; const w = track.scrollWidth / COPIES; if (pos >= 2 * w) pos -= w; if (pos < w) pos += w; track.scrollLeft = pos }
  }
  requestAnimationFrame(tick);
};
track.addEventListener('pointerenter', e => over = e.pointerType === 'mouse');
track.addEventListener('pointerleave', () => over = false);
track.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) over = true });
track.addEventListener('focusout', () => over = false);
track.addEventListener('touchstart', () => hold(6e4), { passive: true });
['touchend', 'touchcancel'].forEach(n => track.addEventListener(n, () => { holdTill = 0; hold(2000) }, { passive: true }));
track.addEventListener('wheel', () => hold(1200), { passive: true });
drawPause(); requestAnimationFrame(tick);

/* ---------- Our story wall ---------- */
const FRAMES = {
  namkeen: ['Masala, mixed by hand', 'Every batch is tossed while it is still warm, so the masala stays on the snack and not in the packet.'],
  mithai: ['Mithai in pure desi ghee', 'Besan is roasted slowly until the whole kitchen smells of it. Only then does it become a laddoo.'],
  family: ['Made for sharing', 'Festivals, guests or just evening chai. Our boxes are made to be opened together.']
};
const drawFrame = k => { document.querySelectorAll('.frame').forEach(f => f.setAttribute('aria-pressed', f.dataset.key === k)); $('frame-title').textContent = FRAMES[k][0]; $('frame-text').textContent = FRAMES[k][1] };
drawFrame('namkeen');

/* ---------- Top banner slides (text is in index.html) ---------- */
const hero = $('hero'), slides = [...hero.querySelectorAll('.hs')], dots = [...hero.querySelectorAll('.dot')];
let hi = 0;
const showSlide = i => { hi = (i + slides.length) % slides.length; slides.forEach((s, n) => s.classList.toggle('on', n === hi)); dots.forEach((d, n) => d.setAttribute('aria-current', n === hi)) };
hero.addEventListener('animationend', e => { if (e.animationName === 'fill') showSlide(hi + 1) });
let tx = null;
hero.addEventListener('touchstart', e => tx = e.touches[0].clientX, { passive: true });
hero.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) showSlide(hi + (d < 0 ? 1 : -1)) }, { passive: true });
showSlide(0); if (still.matches) $('hero-pause').hidden = true;

/* ---------- What are you craving ---------- */
const CRAVE = {
  spicy: ['Something spicy', 'local_fire_department', 'ratlami-sev', 'Clove, ajwain and a proper kick.'],
  crunchy: ['A rich crunch', 'cookie', 'masala-kaju', 'Whole cashews, roasted slow and tossed in masala.'],
  sweet: ['Something sweet', 'cake', 'motichoor', 'Soft, saffron-scented and gone in two bites.'],
  gift: ['A gift for someone', 'redeem', 'festive-box', 'Sweets and namkeen together, ready to give.']
};
const drawCrave = k => {
  $('crave-btns').innerHTML ||= Object.entries(CRAVE).map(([k, c]) => `<button type="button" data-act="crave" data-key="${k}" class="cr min-h-[56px] rounded-xl px-gutter-md py-gutter-sm flex items-center gap-gutter-sm text-left font-label text-label-lg">${icon(c[1], 'text-title-lg shrink-0')}<span>${c[0]}</span></button>`).join('');
  $('crave-btns').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.key === k));
  const p = byId(CRAVE[k][2]);
  $('crave-pick').innerHTML = `<div data-fly class="flex flex-col sm:flex-row gap-gutter-md sm:items-center"><img src="images/${p.img}.webp" alt="" class="w-full sm:w-44 h-44 rounded-lg object-cover shrink-0"><div class="flex flex-col items-start gap-gutter-sm"><h3 class="font-headline text-title-lg">${esc(p.name)}</h3><p class="text-body-md">${CRAVE[k][3]}</p><p class="font-title text-title-md tabular-nums">${inr(p.price)} <span class="text-body-md font-normal">for ${p.wt}</span></p><button type="button" data-act="add" data-key="${p.id}" class="btn-red">Add to cart</button></div></div>`;
};
drawCrave('spicy');

/* ---------- Product flies into the cart ---------- */
const cartBtn = $('cart-count').parentElement;
const fly = b => {
  const im = b?.closest('article,[data-fly]')?.querySelector('img'); if (still.matches || !im?.animate) return;
  const a = im.getBoundingClientRect(), z = cartBtn.getBoundingClientRect(), c = im.cloneNode();
  c.className = ''; c.style.cssText = `position:fixed;z-index:70;left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;object-fit:cover;border-radius:20px;pointer-events:none`;
  document.body.append(c);
  c.animate([{}, { transform: `translate(${z.left + z.width / 2 - a.left - a.width / 2}px,${z.top + z.height / 2 - a.top - a.height / 2}px) scale(.1)`, opacity: .4 }], { duration: 650, easing: 'cubic-bezier(.4,0,.6,1)' }).finished.finally(() => { c.remove(); cartBtn.animate([{}, { transform: 'scale(1.2)' }, {}], 300) });
};

/* ---------- Sections appear softly while scrolling ---------- */
if (!still.matches && window.IntersectionObserver) {
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target) } }), { rootMargin: '0px 0px -60px' });
  document.querySelectorAll('#slider, #catalog, #story > div > div, #crave, #gifting, #view-home main > section:last-child article').forEach(x => { x.classList.add('rv'); seen.observe(x) });
}

const ACT = {
  hero: k => showSlide(+k), herostep: (k, d) => showSlide(hi + d),
  heropause: () => { const s = hero.classList.toggle('stop'); $('hero-pause').innerHTML = icon(s ? 'play_arrow' : 'pause', 'text-title-lg'); $('hero-pause').setAttribute('aria-label', s ? 'Play slides' : 'Pause slides') },
  crave: drawCrave,
  offer: () => { coupon = 'DHARTI10'; save('coupon', coupon); drawCart(); toast('10% off will show at checkout') },
  frame: drawFrame, story: () => openLayer('story-modal'),
  slide: (k, d) => { wrap(); hold(1500); track.scrollBy({ left: d * (track.firstElementChild.offsetWidth + 16) * (innerWidth > 640 ? 2 : 1), behavior: still.matches ? 'auto' : 'smooth' }) },
  slidepause: () => { slideOff = !slideOff; drawPause() },
  view: k => viewProduct(k), add: (k, d, b) => { fly(b); addProduct(k) }, clear: () => filter('all'),
  qty: (k, d) => setQty(k, d),
  pmqty: (k, d) => { current.qty = Math.max(1, current.qty + d); drawPm() },
  pmadd: () => { addProduct(current.id, current.qty); openLayer('cart-drawer') },
  thumb: k => $('pm-main').src = `images/${k}.webp`,
  cart: () => openLayer('cart-drawer'), bulk: () => { $('bulk-form').hidden = false; $('bulk-status').hidden = true; openLayer('bulk-modal') }, close: closeLayers,
  dist: () => { $('dist-form').hidden = false; $('dist-status').hidden = true; openLayer('dist-modal') },
  menu: () => { const m = $('mobile-nav'); m.hidden = !m.hidden; $('menu-btn').setAttribute('aria-expanded', !m.hidden) },
  search: () => { const b = $('search-bar'); b.hidden = !b.hidden; if (!b.hidden) $('search-input').focus() },
  size: k => { box.size = +k; box.items = box.items.slice(0, box.size); drawBox() },
  fill: k => { if (box.items.length < box.size) box.items.push(k); drawBox() },
  unfill: k => { box.items.splice(+k, 1); drawBox() },
  ribbon: k => { box.ribbon = k; drawBox() },
  boxadd: () => { const b = BOXES.find(x => x.size === box.size), c = {}; box.items.forEach(i => c[i] = (c[i] || 0) + 1);
    const note = Object.entries(c).map(([i, n]) => `${byId(i).name} × ${n}`).join(', ') + ` • ${box.ribbon} ribbon` + (box.msg ? ` • “${box.msg}”` : '');
    addItem({ key: 'box|' + b.size + '|' + note, name: `Custom gift box (${b.name})`, note, price: b.price, img: 'hamper' });
    box = { size: 4, items: [], ribbon: 'Red', msg: '' }; $('gb-msg').value = ''; drawBox(); openLayer('cart-drawer') },
  uncoupon: () => { coupon = ''; save('coupon', ''); drawCart() },
  order: k => { shown = k; drawTrack() },
  next: () => { const o = orders.find(x => x.id === shown); o.step++; save('orders', orders); drawTrack() }
};
document.addEventListener('click', e => {
  if (e.target.matches('[data-layer]')) return closeLayers();
  const f = e.target.closest('[data-filter]'); if (f) { filter(f.dataset.filter); }
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
  const { act, key, d } = b.dataset, id = b.closest('section,[data-layer]')?.id;
  ACT[act](key, +d, b);
  if (!b.isConnected && key !== undefined) { const s = `[data-act="${CSS.escape(act)}"][data-key="${CSS.escape(key)}"]${d ? `[data-d="${d}"]` : ''}`, root = $(id) || document; (root.querySelector(s) || (act === 'add' && root.querySelector(`[data-act=qty][data-key="${key}"][data-d="1"]`)) || (act === 'qty' && root.querySelector(`[data-act=add][data-key="${CSS.escape(key)}"]`)))?.focus({ preventScroll: true }) }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeLayers();
  const l = LAYERS.map($).find(x => !x.hidden); if (e.key !== 'Tab' || !l) return;
  const f = [...l.querySelectorAll('button,a[href],input,select')].filter(x => x.offsetParent && !x.disabled), a = f[0], z = f.at(-1);
  if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus() } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus() }
});
$('search-input').addEventListener('input', e => { query = e.target.value; cat = 'all'; if ($('view-home').hidden) { go('catalog'); $('search-input').focus() } renderGrid() });
$('search-form').addEventListener('submit', e => { e.preventDefault(); go('catalog'); $('catalog').scrollIntoView() });
$('gb-msg').value = box.msg;
$('gb-msg').addEventListener('input', e => { box.msg = e.target.value; save('box', box); $('gb-card').textContent = box.msg ? `“${box.msg}”` : 'Your message will show here' });
$('newsletter-form').addEventListener('submit', e => { e.preventDefault(); $('newsletter-status').hidden = false; e.target.reset() });
$('bulk-form').addEventListener('submit', e => { e.preventDefault(); $('bulk-status').textContent = `Request received for ${$('bulk-qty').value} boxes (${$('bulk-type').value}). Our gifting team will contact you shortly.`; $('bulk-status').hidden = false; e.target.reset(); e.target.hidden = true });
$('dist-form').addEventListener('submit', e => { e.preventDefault(); $('dist-status').textContent = `Thank you, ${$('dist-name').value.trim()}! We have your distributorship request for ${$('dist-city').value.trim()}. Our team will call you on ${$('dist-phone').value.trim()}.`; $('dist-status').hidden = false; e.target.reset(); e.target.hidden = true });
$('coupon-form').addEventListener('submit', e => { e.preventDefault(); const c = $('co-code').value.trim().toUpperCase(); if (SHOP.coupons[c]) { coupon = c; save('coupon', c); $('co-code').value = ''; drawCart() } else $('co-code-note').textContent = c ? 'This code is not valid' : 'Enter a code first' });
Object.keys(RULES).forEach(id => { $(id).addEventListener('change', () => check(id)); $(id).addEventListener('input', () => $(id).getAttribute('aria-invalid') === 'true' && check(id)) });
$('address-form').addEventListener('submit', e => {
  e.preventDefault(); const bad = Object.keys(RULES).filter(id => !check(id)); if (bad.length) return $(bad[0]).focus();
  if (!cart.length) return;
  const v = id => $(id).value.trim(), pay = document.querySelector('[name=pay]:checked').value;
  let id; do id = 'DN' + Math.floor(100000 + Math.random() * 9e5); while (orders.some(o => o.id === id));
  orders.unshift({ id, step: 0, pay, date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }), items: cart, t: { ...totals(), code: coupon }, addr: `${v('co-name')}, ${v('co-address')}, ${v('co-city')} ${v('co-pin')} • ${v('co-phone')}` });
  save('orders', orders); shown = id; cart = []; coupon = ''; save('coupon', ''); e.target.reset(); drawCart(); go('track'); toast(`Order ${id} placed`);
});
$('track-form').addEventListener('submit', e => { e.preventDefault(); const k = $('tr-input').value.trim().toUpperCase(), o = orders.find(x => x.id === k); $('tr-err').textContent = o ? '' : 'No order with this number in this browser'; if (o) { shown = k; drawTrack() } });
addEventListener('hashchange', route);
drawCart(); drawBox(); route();
}
