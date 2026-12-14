/* ---------- Constants & Storage Keys ---------- */
const STORAGE_KEYS = {
  products: 'ss_p',
  orders: 'ss_o',
  inquiries: 'ss_q',
  cart: 'ss_c',
  auth: 'ss_auth'
};

const SHIP_FREE = 999;
const SHIP_FEE = 79;

/* ---------- Seed Data ---------- */
const SEED_P = [
  {
    id: 'p1',
    name: 'The Bistro Apron',
    fabric: '100% Heavy Cotton',
    price: 1299,
    mrp: 1799,
    images: ['images/bistro-1.jpg', 'images/bistro-2.jpg'],
    stock: 42,
    colors: ['#C2593F', '#1C1917', '#5F6F52'],
    badge: 'Bestseller',
    desc: 'Our signature full-length apron with a adjustable neck strap, deep front pocket and a towel loop.'
  },
  {
    id: 'p2',
    name: 'The Studio Canvas',
    fabric: 'Water-Resistant Canvas',
    price: 1599,
    mrp: 2199,
    images: ['images/canvas-1.jpg', 'images/canvas-2.jpg'],
    stock: 28,
    colors: ['#8B6B4A', '#1C1917'],
    badge: 'New',
    desc: 'Wax-finished canvas that sheds splashes and wipes clean. Leather-look cross straps.'
  },
  {
    id: 'p3',
    name: 'The Linen Atelier',
    fabric: 'Pure Linen',
    price: 1899,
    mrp: 2499,
    images: ['images/linen-1.jpg', 'images/linen-2.jpg'],
    stock: 6,
    colors: ['#D8CDB8', '#5F6F52'],
    badge: 'Limited',
    desc: 'Breathable stonewashed linen that softens beautifully. Relaxed, elegant drape.'
  },
  {
    id: 'p4',
    name: "The Chef's Cross-Back",
    fabric: '100% Heavy Cotton',
    price: 1499,
    mrp: 1999,
    images: ['images/crossback-1.jpg', 'images/crossback-2.jpg'],
    stock: 35,
    colors: ['#1C1917', '#C2593F'],
    badge: '',
    desc: 'Cross-back straps take the weight off your neck during long services.'
  },
  {
    id: 'p5',
    name: 'The Café Half Waist',
    fabric: 'Cotton Twill',
    price: 899,
    mrp: 1299,
    images: ['images/waist-1.jpg', 'images/waist-2.jpg'],
    stock: 60,
    colors: ['#5F6F52', '#8B6B4A', '#1C1917'],
    badge: 'Value',
    desc: 'A waist apron with two roomy pockets — built for baristas and busy counters.'
  },
  {
    id: 'p6',
    name: "The Potter's Pinafore",
    fabric: 'Washed Linen Blend',
    price: 1799,
    mrp: 2399,
    images: ['images/pinafore-1.jpg', 'images/pinafore-2.jpg'],
    stock: 9,
    colors: ['#B9A88C', '#C2593F'],
    badge: '',
    desc: 'A soft linen-cotton blend with a flattering cross-back and generous pockets.'
  }
];

const SEED_O = [
  {
    id: 'SS-10241',
    date: '2026-12-13T10:24:00',
    name: 'Ananya Deshpande',
    phone: '9822012345',
    addr: 'Flat 402, Shree Residency, Dharampeth',
    city: 'Nagpur',
    state: 'Maharashtra',
    pin: '440010',
    items: [{ pid: 'p1', name: 'The Bistro Apron', color: '#C2593F', size: 'Regular', qty: 2, price: 1299 }],
    ship: 0,
    total: 2598,
    pay: 'UPI',
    status: 'Confirmed'
  },
  {
    id: 'SS-10242',
    date: '2026-12-14T18:05:00',
    name: 'Rohit Sharma',
    phone: '9988776655',
    addr: '12, Linking Road, Bandra West',
    city: 'Mumbai',
    state: 'Maharashtra',
    pin: '400050',
    items: [{ pid: 'p3', name: 'The Linen Atelier', color: '#D8CDB8', size: 'Long', qty: 1, price: 1899 }],
    ship: 0,
    total: 1899,
    pay: 'Cash on Delivery',
    status: 'Pending'
  }
];

const SEED_Q = [
  {
    id: 'q1',
    date: '2026-12-12T15:40:00',
    name: 'Meera Iyer',
    biz: 'The Tin Roof Café',
    phone: '9890011223',
    qty: 40,
    msg: 'Looking for 40 olive aprons with our logo embroidered on the chest. Need by mid-January.'
  }
];

/* ---------- DOM & Formatting Helpers ---------- */
const $ = s => document.querySelector(s);
const inr = n => '₹' + Number(n || 0).toLocaleString('en-IN');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}[c]));
const fdate = d => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
const ico = () => window.lucide && lucide.createIcons();

function toast(t) {
  const e = $('#toast');
  e.textContent = t;
  e.style.opacity = 1;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => {
    e.style.opacity = 0;
  }, 2200);
}

/* ---------- Storage Helpers ---------- */
function ld(k, d) {
  try {
    const v = localStorage.getItem(k);
    return v ? JSON.parse(v) : d;
  } catch (e) {
    return d;
  }
}

function sv(k, v) {
  try {
    localStorage.setItem(k, JSON.stringify(v));
    return true;
  } catch (e) {
    return false;
  }
}

function authed() {
  try {
    return sessionStorage.getItem(STORAGE_KEYS.auth) === '1';
  } catch (e) {
    return false;
  }
}

function setAuthed(flag) {
  try {
    if (flag) sessionStorage.setItem(STORAGE_KEYS.auth, '1');
    else sessionStorage.removeItem(STORAGE_KEYS.auth);
  } catch (e) {
    // Ignore sessionStorage errors
  }
}

/* ---------- Application State ---------- */
let P = ld(STORAGE_KEYS.products, null) || structuredClone(SEED_P);
let O = ld(STORAGE_KEYS.orders, null) || structuredClone(SEED_O);
let Q = ld(STORAGE_KEYS.inquiries, null) || structuredClone(SEED_Q);
let C = ld(STORAGE_KEYS.cart, []);

if (!localStorage.getItem(STORAGE_KEYS.products)) {
  sv(STORAGE_KEYS.products, P);
  sv(STORAGE_KEYS.orders, O);
  sv(STORAGE_KEYS.inquiries, Q);
}

function reloadState() {
  P = ld(STORAGE_KEYS.products, P);
  O = ld(STORAGE_KEYS.orders, O);
  Q = ld(STORAGE_KEYS.inquiries, Q);
  C = ld(STORAGE_KEYS.cart, C);
}

function saveCart() {
  sv(STORAGE_KEYS.cart, C);
}

function saveAll() {
  const ok =
    sv(STORAGE_KEYS.products, P) &&
    sv(STORAGE_KEYS.orders, O) &&
    sv(STORAGE_KEYS.inquiries, Q) &&
    sv(STORAGE_KEYS.cart, C);
  return ok;
}

/* ---------- Domain Helpers ---------- */
const prod = id => P.find(p => p.id === id);
const prodImgs = p => {
  if (!p) return [];
  if (Array.isArray(p.images)) return p.images.filter(Boolean);
  return p.img ? [p.img] : [];
};
const prodThumb = p => prodImgs(p)[0] || '';
const pct = p => Math.round((1 - p.price / p.mrp) * 100);
const badgeCls = b => ({
  Bestseller: 'bg-terra text-white',
  New: 'bg-sage text-white',
  Limited: 'bg-ink text-white'
}[b] || 'bg-sand text-ink');

function pruneCart() {
  const before = C.length;
  C = C.filter(i => Boolean(prod(i.pid)));
  if (C.length !== before) {
    saveCart();
    return true;
  }
  return false;
}

function onImgError(img) {
  img.style.display = 'none';
  if (img.parentElement) {
    img.parentElement.classList.add('img-box', 'img-broken');
  }
}

function imgTag(src, alt, cls = '') {
  if (!src) {
    return `<div class="w-full h-full img-box img-broken" role="img" aria-label="${esc(alt)}"></div>`;
  }
  return `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" class="w-full h-full object-cover ${cls}" onerror="onImgError(this)">`;
}
