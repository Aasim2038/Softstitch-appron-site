/* ---------- Storefront: Product Grid & Swatches ---------- */
const cc = {};

function renderGrid() {
  $('#grid').innerHTML = P.map(p => {
    const col = cc[p.id] || p.colors[0];
    const out = p.stock <= 0;
    return `
      <article class="card group fade">
        <div class="img-box relative aspect-[4/5] rounded-3xl overflow-hidden bg-sand cursor-pointer" onclick="openProduct('${p.id}')">
          ${imgTag(prodThumb(p), p.name, 'zoom')}
          <div class="absolute top-4 left-4 flex gap-2">
            ${p.badge ? `<span class="pill ${badgeCls(p.badge)}">${esc(p.badge)}</span>` : ''}
            ${out ? '<span class="pill bg-white text-ink">Sold out</span>' : p.stock <= 10 ? `<span class="pill bg-white text-terra">Only ${p.stock} left</span>` : ''}
          </div>
          <div class="absolute top-4 right-4">
            <span class="pill glass border border-white/60">${pct(p)}% off</span>
          </div>
        </div>
        <div class="pt-4">
          <p class="text-[11px] font-semibold tracking-wider uppercase text-sage">${esc(p.fabric)}</p>
          <div class="flex justify-between items-start gap-3 mt-1">
            <h3 class="font-serif text-xl leading-snug cursor-pointer hover:text-terra transition" onclick="openProduct('${p.id}')">${esc(p.name)}</h3>
            <div class="text-right shrink-0">
              <p class="font-semibold">${inr(p.price)}</p>
              <p class="text-xs text-stone-400 line-through">${inr(p.mrp)}</p>
            </div>
          </div>
          <div class="flex items-center justify-between mt-4">
            <div class="flex gap-2">
              ${p.colors.map(c => `<button class="sw ${c === col ? 'on' : ''}" style="background:${c}" onclick="pickSw('${p.id}','${c}')" aria-label="Colour ${c}"></button>`).join('')}
            </div>
            <button ${out ? 'disabled' : ''} onclick="addCart('${p.id}','${col}','Regular',1)" class="btn ${out ? 'bg-sand text-stone-400' : 'btn-d'} !py-2 !px-4 !text-xs">
              ${out ? 'Sold out' : '<i data-lucide="plus" class="w-3.5 h-3.5"></i>Add to Bag'}
            </button>
          </div>
        </div>
      </article>
    `;
  }).join('') || '<p class="text-stone-500">No products yet.</p>';
  ico();
}

function pickSw(id, c) {
  cc[id] = c;
  renderGrid();
}

/* ---------- Storefront: Bag Drawer ---------- */
const cartCount = () => C.reduce((a, i) => a + i.qty, 0);
const subtotal = () => C.reduce((a, i) => a + (prod(i.pid)?.price || 0) * i.qty, 0);

function updCount() {
  const n = cartCount();
  const e = $('#cc');
  e.textContent = n;
  e.classList.toggle('hidden', !n);
}

function addCart(pid, color, size, qty) {
  const p = prod(pid);
  if (!p) {
    toast('This product is no longer available');
    return false;
  }
  const ex = C.find(i => i.pid === pid && i.color === color && i.size === size);
  const inCart = C.filter(i => i.pid === pid).reduce((a, i) => a + i.qty, 0);
  if (inCart + qty > p.stock) {
    toast('Only ' + p.stock + ' available');
    return false;
  }
  if (ex) {
    ex.qty += qty;
  } else {
    C.push({ pid, color, size, qty });
  }
  saveCart();
  updCount();
  openCart();
  return true;
}

function qtyCart(k, d) {
  const i = C[k];
  if (!i) return;
  const p = prod(i.pid);
  if (!p) {
    C.splice(k, 1);
    saveCart();
    updCount();
    drawCart();
    toast('Removed unavailable item from bag');
    return;
  }
  const totalInCart = C.filter(x => x.pid === i.pid).reduce((a, x) => a + x.qty, 0);
  if (d > 0 && totalInCart >= p.stock) {
    toast('Only ' + p.stock + ' available');
    return;
  }
  i.qty += d;
  if (i.qty <= 0) C.splice(k, 1);
  saveCart();
  updCount();
  drawCart();
}

function drawCart() {
  if (pruneCart()) updCount();
  const sub = subtotal();
  const left = Math.max(0, SHIP_FREE - sub);
  $('#drawer').innerHTML = `
    <div class="flex items-center justify-between px-6 h-16 border-b border-sand shrink-0">
      <h3 class="font-serif text-2xl">Your Bag <span class="text-stone-400 text-base">(${cartCount()})</span></h3>
      <button onclick="closeAll()" class="p-2 rounded-full hover:bg-sand" aria-label="Close"><i data-lucide="x" class="w-5 h-5"></i></button>
    </div>
    ${C.length ? `
      <div class="px-6 py-4 border-b border-sand bg-sand/40 shrink-0">
        <p class="text-xs font-medium">${left ? `Add <b class="text-terra">${inr(left)}</b> more for free shipping` : '<span class="text-sage font-semibold">🎉 You\'ve unlocked free shipping!</span>'}</p>
        <div class="h-1.5 bg-sand rounded-full mt-2 overflow-hidden">
          <div class="h-full bg-terra rounded-full transition-all duration-500" style="width:${Math.min(100, (sub / SHIP_FREE) * 100)}%"></div>
        </div>
      </div>
      <div class="flex-1 overflow-y-auto px-6 divide-y divide-sand">
        ${C.map((i, k) => {
          const p = prod(i.pid);
          if (!p) return '';
          return `
            <div class="flex gap-4 py-5">
              <div class="img-box w-20 h-24 rounded-xl overflow-hidden bg-sand shrink-0">${imgTag(prodThumb(p), p.name)}</div>
              <div class="flex-1 min-w-0">
                <div class="flex justify-between gap-2">
                  <p class="font-serif leading-tight">${esc(p.name)}</p>
                  <button onclick="qtyCart(${k},-99)" class="text-stone-400 hover:text-terra" aria-label="Remove"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
                </div>
                <p class="text-xs text-stone-500 mt-1 flex items-center gap-2">
                  <span class="w-3 h-3 rounded-full inline-block border border-sand" style="background:${i.color}"></span>${esc(i.size)}
                </p>
                <div class="flex items-center justify-between mt-3">
                  <div class="flex items-center border border-sand rounded-full bg-white">
                    <button onclick="qtyCart(${k},-1)" class="w-8 h-8 flex items-center justify-center" aria-label="Decrease"><i data-lucide="minus" class="w-3.5 h-3.5"></i></button>
                    <span class="w-7 text-center text-sm font-semibold">${i.qty}</span>
                    <button onclick="qtyCart(${k},1)" class="w-8 h-8 flex items-center justify-center" aria-label="Increase"><i data-lucide="plus" class="w-3.5 h-3.5"></i></button>
                  </div>
                  <p class="font-semibold">${inr(p.price * i.qty)}</p>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
      <div class="px-6 py-5 border-t border-sand bg-alab shrink-0">
        <div class="flex justify-between text-sm"><span class="text-stone-500">Subtotal</span><span class="font-semibold text-lg">${inr(sub)}</span></div>
        <p class="text-xs text-stone-500 mt-1">Shipping calculated at checkout.</p>
        <button onclick="openCheckout()" class="btn btn-p w-full mt-4">Proceed to Checkout <i data-lucide="arrow-right" class="w-4 h-4"></i></button>
      </div>
    ` : `
      <div class="flex-1 flex flex-col items-center justify-center text-center px-10">
        <div class="w-16 h-16 rounded-full bg-sand flex items-center justify-center mb-4"><i data-lucide="shopping-bag" class="w-7 h-7 text-stone-500"></i></div>
        <p class="font-serif text-2xl">Your bag is empty</p>
        <p class="text-sm text-stone-500 mt-2">Find an apron you'll live in.</p>
        <button onclick="closeAll()" class="btn btn-d mt-6">Continue shopping</button>
      </div>
    `}
  `;
  ico();
}

function openCart() {
  closeModal();
  drawCart();
  $('#drawer').style.transform = 'translateX(0)';
  showOv(true);
}

/* ---------- Storefront: Product Detail Modal ---------- */
let M = {};

function openProduct(id) {
  const p = prod(id);
  if (!p) {
    toast('Product not found');
    return;
  }
  M = { pid: id, color: cc[id] || p.colors[0], size: 'Regular', qty: 1, img: 0 };
  drawProduct();
  $('#drawer').style.transform = '';
}

function drawProduct() {
  const p = prod(M.pid);
  if (!p) {
    closeAll();
    toast('Product is no longer available');
    return;
  }
  const gal = prodImgs(p);
  const activeImg = gal[M.img] ? M.img : 0;
  showModal(`
    ${X}
    <div class="grid md:grid-cols-2">
      <div class="p-4 sm:p-6">
        <div class="img-box aspect-[4/5] rounded-2xl overflow-hidden bg-sand">${imgTag(gal[activeImg] || '', p.name)}</div>
        ${gal.length > 1 ? `
          <div class="flex gap-3 mt-3">
            ${gal.map((g, i) => `<button onclick="M.img=${i};drawProduct()" class="img-box w-16 h-20 rounded-xl overflow-hidden bg-sand border-2 ${i === activeImg ? 'border-ink' : 'border-transparent'}">${imgTag(g, '')}</button>`).join('')}
          </div>
        ` : ''}
      </div>
      <div class="p-6 md:pl-2 md:pr-8 md:py-10">
        <p class="text-[11px] font-semibold tracking-wider uppercase text-sage">${esc(p.fabric)}</p>
        <h2 class="font-serif text-3xl mt-1 leading-tight">${esc(p.name)}</h2>
        <div class="flex items-baseline gap-3 mt-3">
          <span class="text-2xl font-semibold">${inr(p.price)}</span>
          <span class="text-stone-400 line-through">${inr(p.mrp)}</span>
          <span class="pill bg-terra/10 text-terra">${pct(p)}% off</span>
        </div>
        <p class="text-sm text-stone-600 leading-relaxed mt-4">${esc(p.desc)}</p>
        <p class="lbl mt-6">Colour</p>
        <div class="flex gap-3">
          ${p.colors.map(c => `<button class="sw !w-7 !h-7 ${c === M.color ? 'on' : ''}" style="background:${c}" onclick="M.color='${c}';drawProduct()" aria-label="${c}"></button>`).join('')}
        </div>
        <p class="lbl mt-5">Fit</p>
        <div class="flex gap-2">
          ${['Regular', 'Long'].map(s => `<button onclick="M.size='${s}';drawProduct()" class="px-5 py-2 rounded-full text-sm border ${s === M.size ? 'bg-ink text-white border-ink' : 'border-sand bg-white'}">${s}</button>`).join('')}
        </div>
        <div class="flex items-center gap-4 mt-6">
          <div class="flex items-center border border-sand rounded-full bg-white">
            <button onclick="M.qty=Math.max(1,M.qty-1);drawProduct()" class="w-10 h-10 flex items-center justify-center" aria-label="Decrease"><i data-lucide="minus" class="w-4 h-4"></i></button>
            <span class="w-8 text-center font-semibold">${M.qty}</span>
            <button onclick="M.qty=Math.min(${Math.max(1, p.stock)},M.qty+1);drawProduct()" class="w-10 h-10 flex items-center justify-center" aria-label="Increase"><i data-lucide="plus" class="w-4 h-4"></i></button>
          </div>
          <span class="text-xs ${p.stock <= 10 ? 'text-terra' : 'text-stone-500'}">${p.stock <= 0 ? 'Out of stock' : p.stock <= 10 ? 'Only ' + p.stock + ' left' : 'In stock'}</span>
        </div>
        <div class="flex gap-3 mt-5">
          <button ${p.stock <= 0 ? 'disabled' : ''} onclick="addCart('${p.id}',M.color,M.size,M.qty)" class="btn btn-o flex-1">Add to Bag</button>
          <button ${p.stock <= 0 ? 'disabled' : ''} onclick="buyNow()" class="btn btn-p flex-1">Buy Now</button>
        </div>
        <div class="mt-8 border-t border-sand">
          ${[
            ['Fabric & Care', `<ul class="list-disc pl-5 space-y-1"><li>${esc(p.fabric)}, pre-washed</li><li>Machine wash cold, gentle cycle</li><li>Line dry in shade; warm iron if needed</li><li>Avoid bleach for long-lasting colour</li></ul>`],
            ['Size & Fit Guide', '<p>Regular: 80 cm long × 70 cm wide. Long: 90 cm long × 72 cm wide. Neck strap adjusts from 45–60 cm; waist ties wrap up to 46″. Fits most adults, S–XXL.</p>'],
            ['Shipping & Returns', '<p>Free shipping above ₹999 (₹79 below). Delivery in 3–7 days. COD available. 7-day easy exchange on unused items.</p>']
          ].map(([t, b], i) => `
            <details class="border-b border-sand py-4" ${i === 0 ? 'open' : ''}>
              <summary class="flex justify-between items-center text-sm font-semibold">${t}<i data-lucide="chevron-down" class="w-4 h-4 chev transition"></i></summary>
              <div class="text-sm text-stone-600 mt-3 leading-relaxed">${b}</div>
            </details>
          `).join('')}
        </div>
      </div>
    </div>
  `, true);
}

function buyNow() {
  const p = prod(M.pid);
  if (!p) {
    closeAll();
    toast('Product is no longer available');
    return;
  }
  C = C.filter(i => i.pid !== M.pid || i.color !== M.color || i.size !== M.size);
  if (addCart(M.pid, M.color, M.size, M.qty)) openCheckout();
}

/* ---------- Storefront: Checkout Flow ---------- */
const STATES = [
  'Andhra Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat',
  'Haryana', 'Himachal Pradesh', 'Jammu & Kashmir', 'Jharkhand', 'Karnataka', 'Kerala',
  'Madhya Pradesh', 'Maharashtra', 'Odisha', 'Punjab', 'Rajasthan', 'Tamil Nadu',
  'Telangana', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Other'
];

let pay = 'UPI';
let FD = {};

function openCheckout() {
  if (pruneCart()) updCount();
  if (!C.length) return;
  $('#drawer').style.transform = '';
  drawCheckout();
}

function drawCheckout() {
  if (pruneCart()) updCount();
  if (!C.length) {
    closeModal();
    renderGrid();
    toast('Items in your bag are no longer available');
    return;
  }
  const sub = subtotal();
  const ship = sub >= SHIP_FREE ? 0 : SHIP_FEE;
  const lineItems = C.map(i => {
    const p = prod(i.pid);
    if (!p) return '';
    return `<div class="flex justify-between gap-3"><span class="truncate">${esc(p.name)} × ${i.qty}</span><span class="font-medium">${inr(p.price * i.qty)}</span></div>`;
  }).join('');

  showModal(`
    ${X}
    <form onsubmit="return placeOrder(event)" class="p-6 sm:p-8 grid gap-4">
      <h2 class="font-serif text-3xl">Checkout</h2>
      <div class="bg-sand/50 rounded-2xl p-4 text-sm space-y-2">
        ${lineItems}
        <div class="flex justify-between text-stone-500 pt-2 border-t border-sand"><span>Shipping</span><span>${ship ? inr(ship) : 'Free'}</span></div>
        <div class="flex justify-between font-semibold text-base"><span>Total</span><span>${inr(sub + ship)}</span></div>
      </div>
      <div class="grid sm:grid-cols-2 gap-4">
        <div><label class="lbl">Full name</label><input name="name" required class="inp" autocomplete="name"></div>
        <div><label class="lbl">Mobile (10 digits)</label><input name="phone" required pattern="[6-9][0-9]{9}" maxlength="10" inputmode="numeric" class="inp" autocomplete="tel" title="Enter a valid 10-digit mobile number"></div>
      </div>
      <div><label class="lbl">Full address</label><textarea name="addr" required rows="2" class="inp" placeholder="House no., building, street, area"></textarea></div>
      <div class="grid grid-cols-2 gap-4">
        <div><label class="lbl">City</label><input name="city" required class="inp"></div>
        <div><label class="lbl">PIN code</label><input name="pin" required pattern="[1-9][0-9]{5}" maxlength="6" inputmode="numeric" class="inp" title="Enter a 6-digit PIN code"></div>
      </div>
      <div>
        <label class="lbl">State</label>
        <select name="state" required class="inp">
          <option value="">Select state</option>
          ${STATES.map(s => `<option>${s}</option>`).join('')}
        </select>
      </div>
      <div>
        <label class="lbl">Payment</label>
        <div class="grid grid-cols-2 gap-3">
          ${[['UPI', 'smartphone', 'Pay via UPI'], ['Cash on Delivery', 'banknote', 'Cash on Delivery']].map(([v, ic, t]) => `
            <button type="button" onclick="pay='${v}';readForm();drawCheckout();restoreForm()" class="flex items-center gap-3 p-4 rounded-2xl border text-sm font-medium text-left ${pay === v ? 'border-terra bg-terra/5' : 'border-sand bg-white'}">
              <i data-lucide="${ic}" class="w-5 h-5 ${pay === v ? 'text-terra' : ''}"></i>${t}
            </button>
          `).join('')}
        </div>
        <p class="text-xs text-stone-500 mt-2">
          ${pay === 'UPI' ? 'You will receive UPI payment instructions on your mobile after placing the order.' : 'Pay in cash when your order arrives.'}
        </p>
      </div>
      <button class="btn btn-p w-full mt-2">Place Order • ${inr(sub + ship)}</button>
    </form>
  `);
}

function readForm() {
  const f = $('#modal form');
  if (f) FD = Object.fromEntries(new FormData(f));
}

function restoreForm() {
  const f = $('#modal form');
  if (!f) return;
  for (const k in FD) {
    if (f.elements[k]) f.elements[k].value = FD[k];
  }
}

function placeOrder(e) {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target));

  if (pruneCart()) {
    updCount();
    renderGrid();
    if (!C.length) {
      closeAll();
      toast('Items in your bag are no longer available');
      return false;
    }
    drawCheckout();
    toast('Unavailable items were removed from your bag');
    return false;
  }

  for (const i of C) {
    const p = prod(i.pid);
    if (!p) {
      toast('An item in your bag is no longer available');
      return false;
    }
    if (p.stock < i.qty) {
      toast('Stock changed for ' + p.name);
      return false;
    }
  }

  const sub = subtotal();
  const ship = sub >= SHIP_FREE ? 0 : SHIP_FEE;
  const n = Math.max(10240, ...O.map(o => parseInt(String(o.id).replace(/\D/g, ''), 10) || 0)) + 1;
  const o = {
    id: 'SS-' + n,
    date: new Date().toISOString(),
    name: f.name.trim(),
    phone: f.phone,
    addr: f.addr.trim(),
    city: f.city.trim(),
    state: f.state,
    pin: f.pin,
    items: C.map(i => {
      const p = prod(i.pid);
      return {
        pid: i.pid,
        name: p.name,
        color: i.color,
        size: i.size,
        qty: i.qty,
        price: p.price
      };
    }),
    ship,
    total: sub + ship,
    pay,
    status: 'Pending'
  };

  C.forEach(i => {
    const p = prod(i.pid);
    if (p) p.stock -= i.qty;
  });

  O.unshift(o);
  C = [];
  FD = {};
  saveAll();
  updCount();
  renderGrid();

  showModal(`
    ${X}
    <div class="p-8 sm:p-10 text-center">
      <div class="w-16 h-16 mx-auto rounded-full bg-sage/15 flex items-center justify-center">
        <i data-lucide="check" class="w-8 h-8 text-sage"></i>
      </div>
      <h2 class="font-serif text-3xl mt-5">Thank you, ${esc(o.name.split(' ')[0])}!</h2>
      <p class="text-stone-600 mt-2 text-sm">Your order is placed. We'll confirm it shortly on ${esc(o.phone)}.</p>
      <div class="mt-6 bg-sand/50 rounded-2xl p-5 text-sm text-left space-y-2">
        <div class="flex justify-between"><span class="text-stone-500">Order ID</span><b class="font-mono">${o.id}</b></div>
        <div class="flex justify-between"><span class="text-stone-500">Total</span><b>${inr(o.total)}</b></div>
        <div class="flex justify-between"><span class="text-stone-500">Payment</span><b>${o.pay}</b></div>
        <div>
          <span class="text-stone-500">Delivering to</span>
          <p class="font-medium mt-1">${esc(o.addr)}, ${esc(o.city)}, ${esc(o.state)} – ${o.pin}</p>
        </div>
      </div>
      <button onclick="closeAll()" class="btn btn-d mt-6">Continue shopping</button>
    </div>
  `);
  return false;
}

/* ---------- Storefront: Bulk Inquiries & Policies ---------- */
function sendInq(e) {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target));
  Q.unshift({
    id: 'q' + Date.now(),
    date: new Date().toISOString(),
    name: f.name,
    biz: f.biz,
    phone: f.phone,
    qty: f.qty,
    msg: f.msg
  });
  saveAll();
  e.target.reset();
  toast("Inquiry sent — we'll reply within a day");
  return false;
}

const POL = {
  ship: [
    'Shipping & Delivery',
    'Orders ship within 1–2 working days from our Nagpur-based unit. Delivery takes 3–7 days across India. Shipping is free on orders above ₹999; otherwise a flat ₹79 applies. Cash on Delivery is available on all serviceable PIN codes.'
  ],
  ret: [
    'Returns & Exchanges',
    'Unused aprons can be exchanged within 7 days of delivery. Custom and bulk orders are non-returnable unless defective. Write to hello@softstitch.in with your Order ID to begin an exchange.'
  ],
  priv: [
    'Privacy Policy',
    'We collect your name, phone and address only to process and deliver your order. We never sell your data. Payment details are not stored by us.'
  ],
  terms: [
    'Terms of Sale',
    'Prices are in INR and inclusive of applicable taxes. Colours may vary slightly by screen. Orders are confirmed after verification; we may cancel orders if stock is unavailable, with a full refund.'
  ]
};

function policy(k) {
  showModal(`
    ${X}
    <div class="p-8">
      <h2 class="font-serif text-3xl">${POL[k][0]}</h2>
      <p class="text-stone-600 text-sm leading-relaxed mt-4">${POL[k][1]}</p>
    </div>
  `);
}
