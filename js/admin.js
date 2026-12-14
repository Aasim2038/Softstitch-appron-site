/* ---------- Admin Constants & State ---------- */
const STAT = ['Pending', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];
const SC = {
  Pending: 'bg-amber-100 text-amber-800',
  Confirmed: 'bg-sky-100 text-sky-800',
  Packed: 'bg-violet-100 text-violet-800',
  Shipped: 'bg-indigo-100 text-indigo-800',
  Delivered: 'bg-emerald-100 text-emerald-800',
  Cancelled: 'bg-rose-100 text-rose-800'
};

let tab = 'overview';
let oq = '';
let os = 'All';
let edit = null;
let prodImgsDraft = [];
let imgLoading = false;

function switchTab(k) {
  tab = k;
  edit = null;
  prodImgsDraft = [];
  renderAdmin();
}

/* ---------- Admin Shell & Auth ---------- */
function renderAdmin() {
  const a = $('#admin');
  if (!authed()) {
    a.innerHTML = `
      <div class="min-h-screen flex items-center justify-center p-5">
        <form onsubmit="return login(event)" class="bg-white border border-sand rounded-3xl p-8 w-full max-w-sm shadow-xl">
          <p class="font-serif text-3xl">Soft Stitch</p>
          <p class="text-sm text-stone-500 mt-1 mb-6">Admin sign in</p>
          <label class="lbl">Password</label>
          <input id="pw" type="password" class="inp" autofocus>
          <p id="pe" class="text-xs text-rose-600 mt-2 hidden">Incorrect password.</p>
          <button class="btn btn-d w-full mt-5">Sign in</button>
          <a href="#" class="block text-center text-xs text-stone-500 mt-4 hover:text-ink">← Back to store</a>
        </form>
      </div>
    `;
    return;
  }

  const tabs = [
    ['overview', 'layout-dashboard', 'Overview'],
    ['orders', 'package', 'Orders'],
    ['products', 'tags', 'Products'],
    ['inquiries', 'mail', 'Inquiries']
  ];

  a.innerHTML = `
    <div class="flex flex-col md:flex-row min-h-screen">
      <aside class="md:w-60 bg-ink text-alab md:fixed md:inset-y-0 shrink-0 p-4 md:p-5 flex md:flex-col gap-2 items-center md:items-stretch overflow-x-auto">
        <p class="font-serif text-xl px-2 md:mb-6 mr-3 md:mr-0 shrink-0">
          Soft Stitch<span class="block text-[10px] font-sans tracking-widest uppercase text-alab/50 max-md:hidden">Admin</span>
        </p>
        ${tabs.map(([k, i, t]) => `
          <button onclick="switchTab('${k}')" class="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm whitespace-nowrap ${tab === k ? 'bg-white/12 text-white font-semibold' : 'text-alab/70 hover:bg-white/8'}">
            <i data-lucide="${i}" class="w-4 h-4"></i>${t}
            ${k === 'inquiries' && Q.length ? `<span class="ml-auto text-[10px] bg-terra rounded-full px-1.5">${Q.length}</span>` : ''}
          </button>
        `).join('')}
        <div class="md:mt-auto flex md:flex-col gap-1 ml-auto md:ml-0">
          <a href="#" class="px-3 py-2 text-sm text-alab/70 hover:text-white whitespace-nowrap">View store ↗</a>
          <button onclick="setAuthed(false);renderAdmin()" class="px-3 py-2 text-sm text-alab/70 hover:text-white text-left whitespace-nowrap">Sign out</button>
        </div>
      </aside>
      <main class="flex-1 md:ml-60 p-4 sm:p-8 min-w-0">
        ${({ overview: aOverview, orders: aOrders, products: aProducts, inquiries: aInq })[tab]()}
      </main>
    </div>
  `;
  ico();
}

function login(e) {
  e.preventDefault();
  if ($('#pw').value === 'admin123') {
    setAuthed(true);
    renderAdmin();
  } else {
    $('#pe').classList.remove('hidden');
  }
  return false;
}

const head = (t, s, right = '') => `
  <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
    <div>
      <h1 class="text-2xl font-semibold tracking-tight">${t}</h1>
      <p class="text-sm text-stone-500">${s}</p>
    </div>
    ${right}
  </div>
`;

const live = () => O.filter(o => o.status !== 'Cancelled');

/* ---------- Overview ---------- */
function aOverview() {
  const rev = live().reduce((a, o) => a + o.total, 0);
  const pend = O.filter(o => o.status === 'Pending').length;
  const low = P.filter(p => p.stock <= 10);
  const K = [
    ['Total Revenue', inr(rev), 'indian-rupee', 'text-emerald-700 bg-emerald-50', 'Excludes cancelled'],
    ['Total Orders', O.length, 'shopping-cart', 'text-sky-700 bg-sky-50', 'All time'],
    ['Pending Orders', pend, 'clock', 'text-amber-700 bg-amber-50', 'Need action'],
    ['Low Stock Alerts', low.length, 'alert-triangle', 'text-rose-700 bg-rose-50', '10 units or fewer']
  ];

  return head(
    'Overview',
    'A live snapshot of your store.',
    '<button onclick="resetDemo()" class="btn btn-o !py-2 !px-4 !text-xs">Reset Demo Data</button>'
  ) + `
    <div class="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
      ${K.map(([t, v, i, c, s]) => `
        <div class="bg-white border border-sand rounded-2xl p-4 sm:p-5">
          <div class="flex items-center justify-between">
            <p class="text-xs text-stone-500 font-medium">${t}</p>
            <span class="w-8 h-8 rounded-lg flex items-center justify-center ${c}"><i data-lucide="${i}" class="w-4 h-4"></i></span>
          </div>
          <p class="text-2xl sm:text-3xl font-semibold mt-3 tracking-tight">${v}</p>
          <p class="text-[11px] text-stone-400 mt-1">${s}</p>
        </div>
      `).join('')}
    </div>
    <div class="grid lg:grid-cols-5 gap-4 mt-4">
      <div class="lg:col-span-3 bg-white border border-sand rounded-2xl p-5">
        <p class="font-semibold text-sm mb-3">Recent orders</p>
        ${O.slice(0, 5).map(o => `
          <div class="flex items-center justify-between py-3 border-t border-sand text-sm gap-3">
            <div class="min-w-0">
              <p class="font-medium truncate">${esc(o.name)} <span class="text-stone-400 font-mono text-xs">${o.id}</span></p>
              <p class="text-xs text-stone-500">${fdate(o.date)}</p>
            </div>
            <div class="text-right shrink-0">
              <p class="font-semibold">${inr(o.total)}</p>
              <span class="pill ${SC[o.status]}">${o.status}</span>
            </div>
          </div>
        `).join('') || '<p class="text-sm text-stone-500">No orders yet.</p>'}
      </div>
      <div class="lg:col-span-2 bg-white border border-sand rounded-2xl p-5">
        <p class="font-semibold text-sm mb-3">Low stock</p>
        ${low.map(p => `
          <div class="flex items-center gap-3 py-3 border-t border-sand text-sm">
            <div class="img-box w-10 h-12 rounded-lg bg-sand overflow-hidden shrink-0">${imgTag(prodThumb(p), '')}</div>
            <p class="flex-1 truncate">${esc(p.name)}</p>
            <span class="pill ${p.stock ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'}">${p.stock} left</span>
          </div>
        `).join('') || '<p class="text-sm text-stone-500">All stocked up.</p>'}
      </div>
    </div>
  `;
}

function resetDemo() {
  if (!confirm('Reset products, orders, inquiries, and bag back to default demo data?')) return;
  P = structuredClone(SEED_P);
  O = structuredClone(SEED_O);
  Q = structuredClone(SEED_Q);
  C = [];
  edit = null;
  prodImgsDraft = [];
  saveAll();
  renderAdmin();
  toast('Demo data reset');
}

/* ---------- Orders ---------- */
function ordersTable() {
  const q = oq.toLowerCase();
  const L = O.filter(o =>
    (os === 'All' || o.status === os) &&
    (!q || [o.id, o.name, o.phone, o.city, o.pin].join(' ').toLowerCase().includes(q))
  );

  return `
    <table class="w-full text-sm min-w-[980px]">
      <thead class="text-left text-xs text-stone-500 bg-alab">
        <tr>
          ${['Order', 'Customer', 'Items', 'Total', 'Payment', 'Status'].map(h => `<th class="px-4 py-3 font-medium">${h}</th>`).join('')}
        </tr>
      </thead>
      <tbody>
        ${L.map(o => `
          <tr class="border-t border-sand align-top">
            <td class="px-4 py-4">
              <p class="font-mono font-medium">${o.id}</p>
              <p class="text-xs text-stone-500">${fdate(o.date)}</p>
            </td>
            <td class="px-4 py-4 max-w-[260px]">
              <p class="font-medium">${esc(o.name)}</p>
              <p class="text-xs text-stone-500">📞 ${esc(o.phone)}</p>
              <p class="text-xs text-stone-500 mt-1">${esc(o.addr)}, ${esc(o.city)}, ${esc(o.state)} – ${esc(o.pin)}</p>
            </td>
            <td class="px-4 py-4">
              ${o.items.map(i => `<p class="text-xs flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full border border-sand inline-block" style="background:${i.color}"></span>${esc(i.name)} × ${i.qty}</p>`).join('')}
            </td>
            <td class="px-4 py-4 font-semibold">${inr(o.total)}</td>
            <td class="px-4 py-4 text-xs">${esc(o.pay)}</td>
            <td class="px-4 py-4">
              <select onchange="setStatus('${o.id}',this.value)" class="text-xs font-semibold rounded-full px-3 py-1.5 border-0 outline-none cursor-pointer ${SC[o.status]}">
                ${STAT.map(s => `<option ${s === o.status ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
            </td>
          </tr>
        `).join('') || '<tr><td colspan="6" class="px-4 py-10 text-center text-stone-500">No orders match.</td></tr>'}
      </tbody>
    </table>
  `;
}

function aOrders() {
  return head('Orders', `${O.length} total — update status inline and stats refresh instantly.`) + `
    <div class="flex flex-col sm:flex-row gap-3 mb-4">
      <div class="relative flex-1">
        <i data-lucide="search" class="w-4 h-4 absolute left-3.5 top-3.5 text-stone-400"></i>
        <input value="${esc(oq)}" oninput="oq=this.value;$('#otbl').innerHTML=ordersTable()" placeholder="Search by ID, name, phone, city, PIN" class="inp !pl-10">
      </div>
      <select onchange="os=this.value;$('#otbl').innerHTML=ordersTable()" class="inp sm:!w-48">
        ${['All', ...STAT].map(s => `<option ${s === os ? 'selected' : ''}>${s}</option>`).join('')}
      </select>
    </div>
    <div id="otbl" class="bg-white border border-sand rounded-2xl overflow-x-auto">${ordersTable()}</div>
  `;
}

function findOrderProduct(item) {
  if (item.pid) {
    const byId = prod(item.pid);
    if (byId) return byId;
  }
  return P.find(p => p.name === item.name);
}

function setStatus(id, v) {
  const o = O.find(x => x.id === id);
  if (!o || o.status === v) return;

  if (v === 'Cancelled' && o.status !== 'Cancelled') {
    o.items.forEach(i => {
      const p = findOrderProduct(i);
      if (p) p.stock += i.qty;
    });
  }
  if (o.status === 'Cancelled' && v !== 'Cancelled') {
    o.items.forEach(i => {
      const p = findOrderProduct(i);
      if (p) p.stock = Math.max(0, p.stock - i.qty);
    });
  }

  o.status = v;
  saveAll();
  renderAdmin();
  toast(id + ' → ' + v);
}

/* ---------- Products ---------- */
function renderImgPreviews() {
  if (!prodImgsDraft.length) {
    return '<p class="text-xs text-stone-400">No images added yet (optional).</p>';
  }
  return `
    <div class="flex flex-wrap gap-2.5">
      ${prodImgsDraft.map((src, i) => `
        <div class="relative w-16 h-20 rounded-xl overflow-hidden bg-sand border border-sand shrink-0">
          <div class="img-box w-full h-full">${imgTag(src, '')}</div>
          <button type="button" onclick="removeProdImg(${i})" aria-label="Remove image" class="absolute top-1 right-1 w-5 h-5 rounded-full bg-ink/80 text-white text-xs leading-none flex items-center justify-center hover:bg-terra transition">×</button>
        </div>
      `).join('')}
    </div>
  `;
}

function updateImgPreviews() {
  const el = $('#prod-img-previews');
  if (el) el.innerHTML = renderImgPreviews();
}

function startEditProd(id) {
  const p = prod(id);
  edit = id;
  prodImgsDraft = [...prodImgs(p)];
  renderAdmin();
  scrollTo(0, 0);
}

function cancelEditProd() {
  edit = null;
  prodImgsDraft = [];
  renderAdmin();
}

function removeProdImg(idx) {
  prodImgsDraft.splice(idx, 1);
  updateImgPreviews();
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.onload = () => {
      const rawUrl = reader.result;
      const img = new Image();
      img.onerror = () => resolve(rawUrl);
      img.onload = () => {
        const maxDim = 900;
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const outType = (file.type === 'image/png' || file.type === 'image/webp') ? 'image/webp' : 'image/jpeg';
        const compressed = canvas.toDataURL(outType, 0.82);
        if (!compressed || compressed === 'data:,') {
          resolve(rawUrl);
          return;
        }
        resolve(scale < 1 || compressed.length < rawUrl.length ? compressed : rawUrl);
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

async function pickProdImages(input) {
  const files = Array.from(input.files || []).filter(f => f.type.startsWith('image/'));
  input.value = '';
  if (!files.length) return;

  imgLoading = true;
  try {
    const urls = await Promise.all(files.map(fileToDataUrl));
    prodImgsDraft.push(...urls);
    updateImgPreviews();
  } catch (err) {
    toast('Could not load one or more selected images');
  } finally {
    imgLoading = false;
  }
}

function aProducts() {
  const e = edit ? prod(edit) : null;
  const v = (k, d = '') => {
    if (!e) return esc(d);
    if (k === 'colors') return esc(e.colors.join(', '));
    return esc(e[k]);
  };

  return head('Products', 'Changes sync to the storefront instantly.') + `
    <div class="grid xl:grid-cols-3 gap-4">
      <form onsubmit="return saveProd(event)" class="bg-white border border-sand rounded-2xl p-5 grid gap-3 content-start xl:sticky xl:top-6 self-start">
        <p class="font-semibold">${e ? 'Edit apron' : 'Add new apron'}</p>
        <div><label class="lbl">Name</label><input name="name" required class="inp" value="${v('name')}"></div>
        <div>
          <label class="lbl">Fabric category</label>
          <input name="fabric" required list="fab" class="inp" value="${v('fabric')}">
          <datalist id="fab">
            <option>100% Heavy Cotton</option>
            <option>Water-Resistant Canvas</option>
            <option>Pure Linen</option>
            <option>Cotton Twill</option>
          </datalist>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div><label class="lbl">Selling price (₹)</label><input name="price" type="number" min="1" required class="inp" value="${v('price')}"></div>
          <div><label class="lbl">MRP (₹)</label><input name="mrp" type="number" min="1" required class="inp" value="${v('mrp')}"></div>
        </div>
        <div>
          <label class="lbl">Product images <span class="font-normal text-stone-400">(optional)</span></label>
          <label class="flex items-center justify-center gap-2 w-full rounded-xl border border-dashed border-stone-300 bg-alab/60 hover:border-terra hover:bg-alab px-4 py-3 text-sm text-stone-600 cursor-pointer transition">
            <i data-lucide="image-plus" class="w-4 h-4 text-terra shrink-0"></i>
            <span>Choose images from device</span>
            <input id="prod-img-input" type="file" accept="image/*" multiple class="hidden" onchange="pickProdImages(this)">
          </label>
          <div id="prod-img-previews" class="mt-2.5">${renderImgPreviews()}</div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div><label class="lbl">Stock</label><input name="stock" type="number" min="0" required class="inp" value="${v('stock')}"></div>
          <div>
            <label class="lbl">Badge</label>
            <select name="badge" class="inp">
              ${['', 'Bestseller', 'New', 'Limited', 'Value'].map(b => `<option value="${b}" ${e && e.badge === b ? 'selected' : ''}>${b || 'None'}</option>`).join('')}
            </select>
          </div>
        </div>
        <div><label class="lbl">Colour hex(es), comma separated</label><input name="colors" required class="inp" placeholder="#C2593F, #1C1917" value="${v('colors')}"></div>
        <div><label class="lbl">Description</label><textarea name="desc" rows="2" class="inp">${v('desc')}</textarea></div>
        <div class="flex gap-2">
          <button class="btn btn-d flex-1 !py-2.5">${e ? 'Save changes' : 'Add product'}</button>
          ${e ? '<button type="button" onclick="cancelEditProd()" class="btn btn-o !py-2.5">Cancel</button>' : ''}
        </div>
      </form>
      <div class="xl:col-span-2 bg-white border border-sand rounded-2xl overflow-x-auto">
        <table class="w-full text-sm min-w-[560px]">
          <thead class="text-left text-xs text-stone-500 bg-alab">
            <tr>
              <th class="px-4 py-3 font-medium">Product</th>
              <th class="px-4 py-3 font-medium">Price</th>
              <th class="px-4 py-3 font-medium">Stock</th>
              <th class="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            ${P.map(p => `
              <tr class="border-t border-sand">
                <td class="px-4 py-3">
                  <div class="flex items-center gap-3">
                    <div class="img-box w-11 h-14 rounded-lg bg-sand overflow-hidden shrink-0">${imgTag(prodThumb(p), '')}</div>
                    <div>
                      <p class="font-medium">${esc(p.name)}</p>
                      <p class="text-xs text-stone-500">${esc(p.fabric)}</p>
                      <div class="flex gap-1 mt-1">
                        ${p.colors.map(c => `<span class="w-3 h-3 rounded-full border border-sand" style="background:${esc(c)}"></span>`).join('')}
                      </div>
                    </div>
                  </div>
                </td>
                <td class="px-4 py-3">
                  <p class="font-semibold">${inr(p.price)}</p>
                  <p class="text-xs text-stone-400 line-through">${inr(p.mrp)}</p>
                </td>
                <td class="px-4 py-3">
                  <span class="pill ${p.stock <= 0 ? 'bg-rose-100 text-rose-800' : p.stock <= 10 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}">${p.stock}</span>
                </td>
                <td class="px-4 py-3 text-right whitespace-nowrap">
                  <button onclick="startEditProd('${p.id}')" class="p-2 rounded-lg hover:bg-sand" aria-label="Edit"><i data-lucide="pencil" class="w-4 h-4"></i></button>
                  <button onclick="delProd('${p.id}')" class="p-2 rounded-lg hover:bg-rose-50 text-rose-600" aria-label="Delete"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function saveProd(e) {
  e.preventDefault();
  if (imgLoading) {
    toast('Images are still processing, please wait');
    return false;
  }
  const f = Object.fromEntries(new FormData(e.target));
  const colors = f.colors.split(',').map(s => s.trim()).filter(c => /^#[0-9a-f]{3,8}$/i.test(c));
  if (!colors.length) {
    toast('Enter valid hex colours, e.g. #C2593F');
    return false;
  }

  const images = [...prodImgsDraft];

  const d = {
    name: f.name.trim(),
    fabric: f.fabric.trim(),
    price: +f.price,
    mrp: Math.max(+f.mrp, +f.price),
    images,
    img: images[0] || '',
    stock: +f.stock,
    colors,
    badge: f.badge,
    desc: f.desc.trim()
  };

  if (edit) {
    const existing = prod(edit);
    if (existing) {
      Object.assign(existing, d);
    } else {
      P.push({ id: edit, ...d });
    }
  } else {
    P.push({ id: 'p' + Date.now(), ...d });
  }

  edit = null;
  prodImgsDraft = [];
  if (!saveAll()) {
    toast('Product saved in session, but storage limit was reached');
  } else {
    toast('Product saved');
  }
  renderAdmin();
  return false;
}

function delProd(id) {
  if (!confirm('Delete this product? It will disappear from the storefront.')) return;
  P = P.filter(p => p.id !== id);
  C = C.filter(i => i.pid !== id);
  if (edit === id) {
    edit = null;
    prodImgsDraft = [];
  }
  saveAll();
  renderAdmin();
}

/* ---------- Inquiries ---------- */
function aInq() {
  return head('Bulk Inquiries', `${Q.length} message${Q.length === 1 ? '' : 's'} from the storefront.`) + `
    <div class="grid md:grid-cols-2 gap-4">
      ${Q.map(q => `
        <div class="bg-white border border-sand rounded-2xl p-5">
          <div class="flex justify-between gap-3">
            <div>
              <p class="font-semibold">${esc(q.biz)}</p>
              <p class="text-sm text-stone-500">${esc(q.name)} • ${esc(q.phone)}</p>
            </div>
            <span class="pill bg-sage/15 text-sage h-fit">${esc(q.qty)} pcs</span>
          </div>
          <p class="text-sm text-stone-600 mt-3 leading-relaxed">${esc(q.msg) || '<i>No message</i>'}</p>
          <div class="flex justify-between items-center mt-4 text-xs text-stone-400">
            <span>${fdate(q.date)}</span>
            <div class="flex gap-3">
              <a class="text-terra font-semibold" href="tel:${esc(q.phone)}">Call</a>
              <button class="text-rose-600" onclick="delInq('${esc(q.id)}')">Delete</button>
            </div>
          </div>
        </div>
      `).join('') || '<p class="text-stone-500 text-sm">No inquiries yet.</p>'}
    </div>
  `;
}

function delInq(id) {
  Q = Q.filter(x => x.id !== id);
  saveAll();
  renderAdmin();
}
