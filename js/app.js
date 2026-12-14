/* ---------- Overlay & Modal Controls ---------- */
const X = '<button onclick="closeAll()" class="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/90 hover:bg-sand" aria-label="Close"><i data-lucide="x" class="w-5 h-5"></i></button>';

function showOv(v) {
  const o = $('#ov');
  o.classList.toggle('opacity-0', !v);
  o.classList.toggle('pointer-events-none', !v);
  document.body.style.overflow = v ? 'hidden' : '';
}

function closeModal() {
  const m = $('#modal');
  m.classList.add('hidden');
  m.classList.remove('flex');
  m.innerHTML = '';
}

function showModal(html, wide) {
  const m = $('#modal');
  m.innerHTML = `<div class="absolute inset-0 pointer-events-auto" onclick="closeAll()"></div><div class="relative pointer-events-auto bg-alab w-full ${wide ? 'sm:max-w-5xl' : 'sm:max-w-lg'} max-h-[94vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl shadow-2xl fade">${html}</div>`;
  m.classList.remove('hidden');
  m.classList.add('flex');
  showOv(true);
  ico();
}

function closeAll() {
  $('#drawer').style.transform = '';
  closeModal();
  showOv(false);
}

/* ---------- Routing & Initialization ---------- */
function route() {
  const ad = location.hash === '#admin';
  $('#store').classList.toggle('hidden', ad);
  $('#admin').classList.toggle('hidden', !ad);
  if (ad) {
    closeAll();
    renderAdmin();
  } else {
    pruneCart();
    renderGrid();
    updCount();
    if (!['#shop', '#story', '#bulk'].includes(location.hash)) scrollTo(0, 0);
  }
  ico();
}

window.addEventListener('hashchange', route);
window.addEventListener('storage', () => {
  reloadState();
  route();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeAll();
});

$('#yr').textContent = new Date().getFullYear();
route();
