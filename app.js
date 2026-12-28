// ===== NBM POS - CLOUD SYNC (SUPABASE) =====
// SQL to run once in Supabase (Run without RLS):
// create table if not exists nbm_store (key text primary key, data jsonb not null, updated_at timestamptz default now());
const SUPABASE_URL = "https://fmrdxsndkfnflsbzykhf.supabase.co";
const SUPABASE_KEY = "sb_publishable_VKUVHovW0oJoaNpVyaeLDw_be7QqqUZ";
const SB_HEADERS = {
  "apikey": SUPABASE_KEY,
  "Authorization": "Bearer " + SUPABASE_KEY,
  "Content-Type": "application/json",
  "Prefer": "return=representation,resolution=merge-duplicates"
};
async function cloudGet(key){
  try{
    const res = await fetch(`${SUPABASE_URL}/rest/v1/nbm_store?key=eq.${key}&select=data`, { headers: { apikey: SUPABASE_KEY, Authorization: "Bearer " + SUPABASE_KEY } });
    const json = await res.json();
    return json && json[0] ? json[0].data : null;
  }catch(e){ return null; }
}
async function cloudSet(key, data){
  try{
    await fetch(`${SUPABASE_URL}/rest/v1/nbm_store?on_conflict=key`, {
      method: "POST", headers: SB_HEADERS,
      body: JSON.stringify({ key: key, data: data, updated_at: new Date().toISOString() })
    });
  }catch(e){}
}
let cloudReady = false;
let cloudSyncing = false;
async function syncFromCloud(){
  if(!SUPABASE_KEY || SUPABASE_KEY.includes("PASTE_YOUR")) return;
  if(cloudSyncing) return; cloudSyncing = true;
  try{
    const [cSettings, cItems, cSales, cUsers, cHeld] = await Promise.all([
      cloudGet('settings'), cloudGet('items'), cloudGet('sales'), cloudGet('users'), cloudGet('held')
    ]);
    let changed = false;
    if(cSettings && typeof cSettings === 'object'){ settings = { ...DEFAULT_SETTINGS, ...cSettings }; changed = true; }
    if(Array.isArray(cItems) && cItems.length >= items.length){ items = cItems; changed = true; }
    if(Array.isArray(cSales) && cSales.length >= sales.length){ sales = cSales; changed = true; }
    if(Array.isArray(cUsers) && cUsers.length >= users.length){ users = cUsers; changed = true; }
    if(Array.isArray(cHeld) && cHeld.length >= heldSales.length){ heldSales = cHeld; changed = true; }
    if(changed){
      save('nbm_pos_settings_v1', settings);
      save('nbm_pos_items_v1', items);
      save('nbm_pos_sales_v1', sales);
      save('nbm_pos_users_v1', users);
      save('nbm_pos_held_v1', heldSales);
      renderAll();
    }
  }catch(e){}
  cloudSyncing = false;
  cloudReady = true;
  syncToCloud();
}
function syncToCloud(){
  if(!cloudReady) return;
  if(!SUPABASE_KEY || SUPABASE_KEY.includes("PASTE_YOUR")) return;
  cloudSet('settings', settings);
  cloudSet('items', items);
  cloudSet('sales', sales);
  cloudSet('users', users);
  cloudSet('held', heldSales);
}
setInterval(syncFromCloud, 15000);
// ===== END CLOUD SYNC =====

const $ = (s, el=document) => el.querySelector(s);
const $$ = (s, el=document) => [...el.querySelectorAll(s)];
const money = n => 'KSh ' + Number(n || 0).toLocaleString('en-KE', {maximumFractionDigits: Number(n) % 1 ? 2 : 0});
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const todayKey = (d=new Date()) => d.toISOString().slice(0,10);

const DEFAULT_SETTINGS = {
  businessName: 'Nairobi Bike Medic',
  slogan: 'Every Pedal Counts.',
  phone: '+254 136 287 123',
  email: 'nairobibikemedic@gmail.com',
  location: 'Rungiri, Kikuyu',
  taxRate: 0,
  pin: '1234',
  receiptFooter: 'Thank you. Every Pedal Counts.'
};

// [category, name, price, note, type, stock, cost]
const CATALOG = [
  ['Full Service Packages','Basic Service',1500,'45-60 min, quick adjustments and safety check','service',0,0],
  ['Full Service Packages','Standard Tune-Up',3000,'60-180 min, full service, adjustments and cleaning','service',0,0],
  ['Full Service Packages','Full Overhaul',3950,'2.5-4 hrs, deep clean, polish and detailed inspection','service',0,0],
  ['Full Service Packages','Pre-Race Safety Check',1000,'20-30 min, safety check before race day','service',0,0],
  ['Cleaning & Basic Care','Bike Wash (Exterior)',300,'25-35 min','service',0,0],
  ['Cleaning & Basic Care','Wash and Drivetrain Degrease',200,'15-20 min','service',0,0],
  ['Cleaning & Basic Care','Full Detail (Wash, Dry, Lube, Polish)',800,'40-50 min','service',0,0],
  ['Tyres & Punctures','Puncture Repair (Patch, Per Tube)',100,'15-20 min','service',0,0],
  ['Tyres & Punctures','Tube Replacement (Labour)',199,'15-20 min','service',0,0],
  ['Tyres & Punctures','Tyre Replacement (Labour, Per Wheel)',199,'15-20 min','service',0,0],
  ['Tyres & Punctures','Tubeless Conversion (Per Wheel)',599,'30-40 min','service',0,0],
  ['Tyres & Punctures','Tubeless Conversion (Both Wheels)',750,'30-40 min','service',0,0],
  ['Drivetrain','Gear / Derailleur Adjustment',500,'20-30 min','service',0,0],
  ['Drivetrain','Chain Replacement (Labour)',399,'15-20 min','service',0,0],
  ['Drivetrain','Chain and Cassette Replacement',500,'25-35 min','service',0,0],
  ['Drivetrain','Bottom Bracket Service or Replacement',600,'30-45 min','service',0,0],
  ['Drivetrain','Crankset / Chainring Replacement',399,'30-40 min','service',0,0],
  ['Brakes','Brake Adjustment (Both)',400,'20-30 min','service',0,0],
  ['Brakes','Brake Pad Replacement (Set)',400,'15-20 min','service',0,0],
  ['Brakes','Hydraulic Bleed (Per Wheel)',1250,'30-45 min','service',0,0],
  ['Brakes','Cable-to-Hydraulic Upgrade (Labour Only)',1000,'60-90 min','service',0,0],
  ['Wheels','Wheel Truing (Minor)',299,'15-20 min','service',0,0],
  ['Wheels','Wheel Truing (Major)',699,'15-45 min','service',0,0],
  ['Wheels','Spoke Replacement (Per Spoke)',199,'20-30 min','service',0,0],
  ['Wheels','Full Wheel Build (Labour)',1500,'90-120 min','service',0,0],
  ['Wheels','Shimano Rear Freehub Service (Per Wheel)',750,'30-40 min','service',0,0],
  ['Wheels','Sealed bearing Rear hub Service (Per Wheel)',450,'30-40 min','service',0,0],
  ['Suspension (MTB)','Basic Fork Service (Lowers)',1500,'30-45 min','service',0,0],
  ['Suspension (MTB)','Full Fork Service (Seals and Oil)',3000,'90-120 min','service',0,0],
  ['Suspension (MTB)','Rear Shock Service',2499,'60-90 min','service',0,0],
  ['Cables, Contact Points & Fit','Cable and Housing Replacement (Each, With New Caps)',500,'20-30 min','service',0,0],
  ['Cables, Contact Points & Fit','Bar Tape / Grips Replacement',400,'20-30 min','service',0,0],
  ['Cables, Contact Points & Fit','Saddle / Seatpost Swap',299,'10-15 min','service',0,0],
  ['Cables, Contact Points & Fit','Bike Fitting and Position Setup',999,'45-60 min','service',0,0],
  ['Builds & High-End Work','Custom Bike Build (Labour Only)',5000,'3-5 hrs','service',0,0],
  ['Builds & High-End Work','Electronic Groupset Setup (Di2 / AXS)',2000,'60-90 min','service',0,0],
  ['Builds & High-End Work','Headset, Press-Fit BB or Wheel Bearing (Per Bearing)',500,'30-40 min','service',0,0],
  ['Transport','Transport 0-20 km',350,'Range KSh 200-500, edit amount if needed','transport',0,0],
  ['Transport','Transport 20-50 km',800,'Range KSh 600-1,000, edit amount if needed','transport',0,0],
  ['Transport','Transport 50-100 km',1600,'Range KSh 1,200-2,000, edit amount if needed','transport',0,0],
  ['Parts','Inner Tube',500,'Example part price, edit in Items','part',10,300],
  ['Parts','Brake Pads',800,'Example part price, edit in Items','part',6,450],
  ['Parts','Chain',2500,'Example part price, edit in Items','part',4,1600],
  ['Parts','Tubeless Sealant Top-Up',300,'Example price, edit in Items','part',8,120]
];

function defaultItems(){
  return CATALOG.map(([category,name,price,note,type,stock,cost]) => ({
    id: uid(), category, name, price, note, type, stock, cost,
    trackStock: type === 'part', active: true
  }));
}
function load(key, fallback){
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
  catch { return fallback; }
}
function save(key, value){ localStorage.setItem(key, JSON.stringify(value)); }

let settings = {...DEFAULT_SETTINGS, ...load('nbm_pos_settings_v1', {})};
let users = load('nbm_pos_users_v1', null) || [{id: uid(), name: 'Kevin', email: 'nairobibikemedic@gmail.com', pin: '1234', role: 'Admin', active: true}];
let currentRole = sessionStorage.getItem('nbm_pos_role') || '';
let currentEmail = sessionStorage.getItem('nbm_pos_email') || '';
let items = load('nbm_pos_items_v1', null) || defaultItems();
let sales = load('nbm_pos_sales_v1', []);
let heldSales = load('nbm_pos_held_v1', []);
let draft = load('nbm_pos_draft_v1', {cart:[], customer:{}});
let cart = Array.isArray(draft.cart) ? draft.cart : [];
let selectedCategory = 'All';
let unlocked = sessionStorage.getItem('nbm_pos_unlocked') === '1';
let pendingView = null;
let currentReceipt = null;
let deferredInstall = null;

// --- LOGIN GATE (after $ is defined - do not move to top) ---
let currentStaff = sessionStorage.getItem('nbm_pos_staff') || '';
let staffPin = String(settings.pin || '1234');
function requireLogin(){
  document.body.classList.toggle('locked', !currentStaff);
  const lbl = $('#loggedInLabel');
  if(lbl) lbl.textContent = currentStaff ? 'Logged in: ' + currentStaff + (currentRole ? ' - ' + currentRole : '') : '';
}

function persistAll(){
  save('nbm_pos_settings_v1', settings);
  save('nbm_pos_items_v1', items);
  save('nbm_pos_sales_v1', sales);
  save('nbm_pos_held_v1', heldSales);
  save('nbm_pos_users_v1', users);
  saveDraft();
  syncToCloud();
}
function saveDraft(){
  save('nbm_pos_draft_v1', {
    cart,
    customer: {
      name: $('#customerName') ? $('#customerName').value : '',
      phone: $('#customerPhone') ? $('#customerPhone').value : '',
      bike: $('#customerBike') ? $('#customerBike').value : '',
      location: $('#customerLocation') ? $('#customerLocation').value : ''
    }
  });
}
function toast(msg){
  const el = $('#toast');
  if(!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => el.classList.add('hidden'), 2600);
}
function renderSettingsLabels(){
  $('#businessName').textContent = settings.businessName;
  $('#businessSlogan').textContent = settings.slogan;
  document.title = settings.businessName + ' POS';
  $('#todayLabel').textContent = new Date().toLocaleDateString('en-KE', {weekday:'short', day:'numeric', month:'short', year:'numeric'});
  $('#editModeBtn').textContent = unlocked ? 'Edit Items / Prices ✓' : 'Edit Items / Prices';
}
function categories(){ return ['All', ...new Set(items.filter(i => i.active).map(i => i.category))]; }
function renderCategories(){
  $('#categoryChips').innerHTML = categories().map(c =>
    `<button type="button" class="chip ${c===selectedCategory?'active':''}" data-category="${esc(c)}">${esc(c)}</button>`
  ).join('');
  $('#categoryList').innerHTML = [...new Set(items.map(i => i.category))].map(c => `<option value="${esc(c)}"></option>`).join('');
}
function renderProducts(){
  const q = $('#searchInput').value.trim().toLowerCase();
  const type = $('#typeFilter').value;
  const list = items.filter(i => i.active)
    .filter(i => selectedCategory === 'All' || i.category === selectedCategory)
    .filter(i => type === 'all' || i.type === type)
    .filter(i => !q || `${i.name} ${i.category} ${i.note}`.toLowerCase().includes(q));
  $('#productGrid').innerHTML = list.map(i => `
    <button type="button" class="product ${i.trackStock && i.stock <= 3 ? 'low' : ''}" data-add="${i.id}">
      <span class="cat">${esc(i.category)}</span>
      <strong>${esc(i.name)}</strong>
      <span class="note">${esc(i.note || '')}</span>
      ${i.trackStock ? `<span class="stock">Stock: ${i.stock}${i.stock <= 3 ? ' • Low' : ''}</span>` : ''}
      <span class="price">${money(i.price)}</span>
    </button>`).join('');
  $('#emptyProducts').classList.toggle('hidden', list.length > 0);
}
function calcTotals(){
  const subtotal = cart.reduce((sum,i) => sum + i.price * i.qty, 0);
  const dv = Math.max(0, Number($('#discountValue').value || 0));
  const discount = $('#discountType').value === 'percent' ? Math.min(subtotal, subtotal * dv / 100) : Math.min(subtotal, dv);
  const tax = (subtotal - discount) * Number(settings.taxRate || 0) / 100;
  const total = Math.max(0, subtotal - discount + tax);
  const paidRaw = $('#amountPaid').value;
  const paid = paidRaw === '' ? total : Math.max(0, Number(paidRaw || 0));
  return {subtotal, discount, tax, total, paid, change: paid - total};
}
function renderCart(){
  const count = cart.reduce((s,i) => s + i.qty, 0);
  $('#cartCount').textContent = `${count} item${count===1?'':'s'}`;
  $('#emptyCart').classList.toggle('hidden', cart.length > 0);
  $('#cartItems').innerHTML = cart.map((i,idx) => `
    <div class="cart-item">
      <div><strong>${esc(i.name)}</strong><br><small>${money(i.price)} each ${i.category ? '• ' + esc(i.category) : ''}</small><br><button type="button" class="remove" data-remove="${idx}">Remove</button></div>
      <div><div class="qty"><button type="button" data-dec="${idx}">−</button><input type="number" min="1" step="1" value="${i.qty}" data-qty="${idx}" inputmode="numeric" /><button type="button" data-inc="${idx}">+</button></div><div class="line-total">${money(i.price * i.qty)}</div></div>
    </div>`).join('');
  updateTotals(); renderHeld(); saveDraft();
}
function updateTotals(){
  const t = calcTotals();
  $('#subtotalEl').textContent = money(t.subtotal);
  $('#discountEl').textContent = '- ' + money(t.discount);
  $('#taxEl').textContent = money(t.tax);
  $('#taxRow').style.display = Number(settings.taxRate || 0) > 0 ? 'flex' : 'none';
  $('#grandTotalEl').textContent = money(t.total);
  $('#changeEl').textContent = t.change >= 0 ? money(t.change) : 'Balance ' + money(Math.abs(t.change));
  $('#mobileCartBtn').textContent = `View Sale • ${money(t.total)}`;
}
function renderHeld(){
  $('#heldSales').innerHTML = heldSales.map((h,idx) => `
    <div class="held"><span><strong>${esc(h.customer.name || 'Walk-in')}</strong><br><small>${h.cart.length} lines • ${money(h.total)}</small></span><span><button type="button" class="btn small navy" data-restore-held="${idx}">Open</button><button type="button" class="btn small danger" data-delete-held="${idx}">Delete</button></span></div>`).join('');
}
function addToCart(item){
  const found = cart.find(i => i.id === item.id);
  if(found) found.qty += 1;
  else cart.push({id:item.id, name:item.name, category:item.category, type:item.type, price:Number(item.price), cost:Number(item.cost||0), qty:1});
  renderCart(); toast(item.name + ' added');
}
function clearSaleForm(){
  cart = [];
  ['customerName','customerPhone','customerBike','customerLocation','customName','customPrice','paymentNote'].forEach(id => { if($('#'+id)) $('#'+id).value=''; });
  $('#discountValue').value = 0; $('#amountPaid').value = ''; renderCart();
}
function receiptNumber(){
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`;
  const countToday = sales.filter(s => todayKey(new Date(s.createdAt)) === todayKey(d)).length + 1;
  return `NBM-${ymd}-${String(countToday).padStart(4,'0')}`;
}
function completeSale(){
  if(!cart.length){ toast('Add at least one item first'); return; }
  const t = calcTotals();
  const sale = {
    id: uid(),
    receiptNo: receiptNumber(),
    createdAt: new Date().toISOString(),
    customer: { name: $('#customerName').value.trim(), phone: $('#customerPhone').value.trim(), bike: $('#customerBike').value.trim(), location: $('#customerLocation').value.trim() },
    items: cart.map(i => ({...i})),
    subtotal: t.subtotal, discount: t.discount, tax: t.tax, total: t.total, paid: t.paid,
    balance: Math.max(0, t.total - t.paid), change: Math.max(0, t.paid - t.total),
    paymentMethod: $('#paymentMethod').value,
    paymentNote: $('#paymentNote').value.trim(),
    staff: currentStaff || 'Walk-in',
    device: window.innerWidth < 768 ? 'Phone' : 'Computer'
  };
  sale.items.forEach(line => {
    const item = items.find(i => i.id === line.id);
    if(item && item.trackStock) item.stock = Number(item.stock || 0) - line.qty;
  });
  sales.unshift(sale); persistAll(); clearSaleForm(); renderAll(); showReceipt(sale);
  $('#cartPanel').classList.remove('open'); toast('Sale saved: ' + sale.receiptNo);
}
function receiptHtml(sale){
  const date = new Date(sale.createdAt).toLocaleString('en-KE');
  const rows = sale.items.map(i => `<tr><td>${esc(i.name)}<br><small>${i.qty} × ${money(i.price)}</small></td><td class="num">${money(i.qty*i.price)}</td></tr>`).join('');
  return `<div class="receipt"><div class="receipt-head"><h2>${esc(settings.businessName)}</h2><p><em>${esc(settings.slogan)}</em></p><p>${esc(settings.location)}<br>${esc(settings.phone)}<br>${esc(settings.email)}</p><p><strong>${esc(sale.receiptNo)}</strong><br>${esc(date)}</p>${sale.staff ? `<p><strong>Served by:</strong> ${esc(sale.staff)}</p>` : ''}</div>${sale.customer.name || sale.customer.phone || sale.customer.bike || sale.customer.location ? `<p>${sale.customer.name ? `<strong>Customer:</strong> ${esc(sale.customer.name)}<br>` : ''}${sale.customer.phone ? `<strong>Phone:</strong> ${esc(sale.customer.phone)}<br>` : ''}${sale.customer.bike ? `<strong>Bike:</strong> ${esc(sale.customer.bike)}<br>` : ''}${sale.customer.location ? `<strong>Location:</strong> ${esc(sale.customer.location)}` : ''}</p>` : ''}<table>${rows}</table><div class="receipt-total"><div><span>Subtotal</span><span>${money(sale.subtotal)}</span></div>${sale.discount ? `<div><span>Discount</span><span>- ${money(sale.discount)}</span></div>` : ''}${sale.tax ? `<div><span>Tax</span><span>${money(sale.tax)}</span></div>` : ''}<div class="grand"><span>Total</span><span>${money(sale.total)}</span></div><div><span>Paid (${esc(sale.paymentMethod)})</span><span>${money(sale.paid)}</span></div>${sale.change ? `<div><span>Change</span><span>${money(sale.change)}</span></div>` : ''}${sale.balance ? `<div><span>Balance</span><span>${money(sale.balance)}</span></div>` : ''}${sale.paymentNote ? `<div><span>Ref / Note</span><span>${esc(sale.paymentNote)}</span></div>` : ''}</div><div class="receipt-foot">${esc(settings.receiptFooter)}</div></div>`;
}
function receiptText(sale){
  const lines = [settings.businessName, settings.slogan, settings.location, settings.phone, '', sale.receiptNo, new Date(sale.createdAt).toLocaleString('en-KE'), ''];
  if(sale.staff) lines.push('Served by: ' + sale.staff);
  if(sale.customer.name) lines.push('Customer: ' + sale.customer.name);
  if(sale.customer.bike) lines.push('Bike: ' + sale.customer.bike);
  if(sale.customer.location) lines.push('Location: ' + sale.customer.location);
  lines.push('------------------------------');
  sale.items.forEach(i => lines.push(`${i.name}\n${i.qty} x ${money(i.price)} = ${money(i.qty*i.price)}`));
  lines.push('------------------------------'); lines.push('Subtotal: ' + money(sale.subtotal));
  if(sale.discount) lines.push('Discount: -' + money(sale.discount));
  if(sale.tax) lines.push('Tax: ' + money(sale.tax));
  lines.push('TOTAL: ' + money(sale.total)); lines.push(`Paid (${sale.paymentMethod}): ${money(sale.paid)}`);
  if(sale.balance) lines.push('Balance: ' + money(sale.balance));
  if(sale.paymentNote) lines.push('Ref: ' + sale.paymentNote);
  lines.push('', settings.receiptFooter); return lines.join('\n');
}
function showReceipt(sale){ currentReceipt = sale; $('#receiptContent').innerHTML = receiptHtml(sale); $('#receiptModal').classList.remove('hidden'); }
function normalizePhone(phone){ let d = String(phone || '').replace(/\D/g,''); if(d.startsWith('0')) d = '254' + d.slice(1); else if((d.startsWith('7') || d.startsWith('1')) && d.length === 9) d = '254' + d; return d; }
function filteredSales(range='all'){
  const now = new Date();
  return sales.filter(s => { const d = new Date(s.createdAt); if(range === 'today') return todayKey(d) === todayKey(now); if(range === 'week') return now - d <= 7*24*60*60*1000; if(range === 'month') return now - d <= 30*24*60*60*1000; return true; });
}
function statsHtml(list){
  const revenue = list.reduce((s,x) => s + x.total, 0); const paid = list.reduce((s,x) => s + x.paid, 0); const balance = list.reduce((s,x) => s + x.balance, 0); const avg = list.length ? revenue / list.length : 0;
  return `<div class="stat"><span>Sales</span><strong>${list.length}</strong><em>receipts</em></div><div class="stat"><span>Revenue</span><strong>${money(revenue)}</strong><em>total billed</em></div><div class="stat"><span>Collected</span><strong>${money(paid)}</strong><em>paid</em></div><div class="stat"><span>Balance</span><strong>${money(balance)}</strong><em>unpaid</em></div><div class="stat"><span>Average Sale</span><strong>${money(avg)}</strong><em>per receipt</em></div>`;
}
function renderSales(){
  const today = filteredSales('today'); $('#salesStats').innerHTML = statsHtml(today);
  const q = $('#salesSearch').value.trim().toLowerCase();
  const list = sales.filter(s => !q || JSON.stringify(s).toLowerCase().includes(q));
  $('#salesList').innerHTML = list.length ? list.map(s => `<div class="sale-row"><div><h3>${esc(s.receiptNo)} • ${money(s.total)}</h3><p>${new Date(s.createdAt).toLocaleString('en-KE')}<br>${esc(s.customer.name || 'Walk-in')}${s.customer.phone ? ' • ' + esc(s.customer.phone) : ''}${s.customer.bike ? ' • ' + esc(s.customer.bike) : ''}${s.staff ? ' • ' + esc(s.staff) : ''}<br>${s.items.map(i => esc(i.name)).join(', ')}</p></div><div class="row-actions"><span class="badge orange">${esc(s.paymentMethod)}</span>${s.balance ? `<span class="badge red">Balance ${money(s.balance)}</span>` : `<span class="badge">Paid</span>`}<button type="button" class="btn small navy" data-view-sale="${s.id}">Receipt</button><button type="button" class="btn small danger" data-delete-sale="${s.id}">Delete</button></div></div>`).join('') : '<p class="empty">No sales yet.</p>';
}
function renderItems(){
  const q = $('#itemSearch').value.trim().toLowerCase();
  const list = items.filter(i => !q || `${i.name} ${i.category} ${i.note}`.toLowerCase().includes(q));
  $('#itemsList').innerHTML = list.length ? list.map(i => `<div class="item-row"><div><h3>${esc(i.name)} <span class="badge orange">${money(i.price)}</span></h3><p>${esc(i.category)} • ${esc(i.type)}${i.note ? ' • ' + esc(i.note) : ''}<br>Cost: ${money(i.cost || 0)}${i.trackStock ? ` • Stock: ${i.stock}` : ''} • ${i.active ? 'Shown in POS' : 'Hidden'}</p></div><div class="row-actions"><button type="button" class="btn small navy" data-edit-item="${i.id}">Edit</button><button type="button" class="btn small ghost" data-toggle-item="${i.id}">${i.active ? 'Hide' : 'Show'}</button><button type="button" class="btn small danger" data-delete-item="${i.id}">Delete</button></div></div>`).join('') : '<p class="empty">No items found.</p>';
}
function renderReports(){
  const range = $('#reportRange').value; const list = filteredSales(range); $('#reportStats').innerHTML = statsHtml(list);
  const pay = {}; list.forEach(s => pay[s.paymentMethod] = (pay[s.paymentMethod] || 0) + s.paid);
  $('#paymentBreakdown').innerHTML = Object.keys(pay).length ? Object.entries(pay).sort((a,b)=>b[1]-a[1]).map(([k,v]) => `<div class="mini-row"><span>${esc(k)}</span><strong>${money(v)}</strong></div>`).join('') : '<p class="empty">No payments in this period.</p>';
  const top = {}; list.forEach(s => s.items.forEach(i => { top[i.name] = top[i.name] || {qty:0, revenue:0}; top[i.name].qty += i.qty; top[i.name].revenue += i.qty * i.price; }));
  const topList = Object.entries(top).sort((a,b)=>b[1].revenue-a[1].revenue).slice(0,10);
  $('#topItems').innerHTML = topList.length ? topList.map(([name,v]) => `<div class="mini-row"><span>${esc(name)}<br><small>${v.qty} sold</small></span><strong>${money(v.revenue)}</strong></div>`).join('') : '<p class="empty">No items sold in this period.</p>';
  const low = items.filter(i => i.trackStock && i.stock <= 3);
  $('#lowStock').innerHTML = low.length ? low.map(i => `<div class="mini-row"><span>${esc(i.name)}</span><strong>${i.stock} left</strong></div>`).join('') : '<p class="empty">No low stock items.</p>';
}
function fillSettingsForm(){
  $('#setBusinessName').value = settings.businessName; $('#setSlogan').value = settings.slogan; $('#setPhone').value = settings.phone; $('#setEmail').value = settings.email; $('#setLocation').value = settings.location; $('#setTaxRate').value = settings.taxRate; $('#setPin').value = settings.pin; $('#setReceiptFooter').value = settings.receiptFooter;
}
function renderUsers(){
  var el = document.getElementById('peopleList'); if(!el) return;
  var h = '';
  for (var k=0;k<users.length;k++){ var u=users[k]; h += '<div class="item-row"><div><h3>' + esc(u.name) + ' <span class="badge orange">' + esc(u.role) + '</span></h3><p>' + esc(u.email) + ' - PIN: ' + esc(u.pin) + ' - ' + (u.active ? 'Active' : 'Blocked') + '</p></div><div class="row-actions"><button type="button" class="btn small navy" data-edit-user="' + u.id + '">Edit</button> <button type="button" class="btn small danger" data-delete-user="' + u.id + '">Delete</button></div></div>'; }
  el.innerHTML = h || '<p class="empty">No people yet.</p>';
  var ao = document.getElementById('peopleAdminOnly'); if(ao) ao.style.display = currentRole === 'Admin' ? '' : 'none';
  var na = document.getElementById('peopleNotAdmin'); if(na) na.style.display = currentRole === 'Admin' ? 'none' : '';
}
function renderAll(){ renderSettingsLabels(); renderUsers(); renderCategories(); renderProducts(); renderCart(); renderSales(); renderItems(); renderReports(); fillSettingsForm(); }
function switchView(view){
  if(view === 'people' && currentRole !== 'Admin'){ toast('Only Admin can manage people'); return; }
  if((view === 'items' || view === 'settings') && currentRole !== 'Admin'){ toast('Only Admin can edit items / settings'); return; }
  if((view === 'items' || view === 'settings') && !unlocked){ pendingView = view; $('#pinModal').classList.remove('hidden'); setTimeout(() => $('#pinInput').focus(), 50); return; }
  $$('.tab').forEach(t => t.classList.toggle('active', t.dataset.view === view));
  $$('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + view));
  window.scrollTo({top:0, behavior:'smooth'});
}
function openItemForm(item=null){
  $('#itemForm').classList.remove('hidden'); $('#itemFormTitle').textContent = item ? 'Edit Item' : 'Add Item';
  $('#itemId').value = item?.id || ''; $('#itemName').value = item?.name || ''; $('#itemCategory').value = item?.category || ''; $('#itemType').value = item?.type || 'service'; $('#itemPrice').value = item?.price ?? ''; $('#itemCost').value = item?.cost ?? 0; $('#itemStock').value = item?.stock ?? 0; $('#itemTrackStock').checked = !!item?.trackStock; $('#itemActive').checked = item ? !!item.active : true; $('#itemNote').value = item?.note || ''; $('#itemName').focus(); $('#itemForm').scrollIntoView({behavior:'smooth', block:'start'});
}
function download(filename, content, type='text/plain'){ const blob = new Blob([content], {type}); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; a.click(); URL.revokeObjectURL(a.href); }
function exportCsv(){
  const rows = [['Receipt','Date','Customer','Phone','Bike','Location','Staff','Items','Subtotal','Discount','Tax','Total','Paid','Balance','Payment','Reference']];
  sales.forEach(s => rows.push([s.receiptNo, new Date(s.createdAt).toLocaleString('en-KE'), s.customer.name, s.customer.phone, s.customer.bike, s.customer.location, s.staff || '', s.items.map(i => `${i.name} x${i.qty}`).join('; '), s.subtotal, s.discount, s.tax, s.total, s.paid, s.balance, s.paymentMethod, s.paymentNote]));
  const csv = rows.map(r => r.map(v => `"${String(v ?? '').replaceAll('"','""')}"`).join(',')).join('\n');
  download('nairobi-bike-medic-sales.csv', csv, 'text/csv');
}
// Events - LOGIN
$('#loginForm').addEventListener('submit', e => {
  e.preventDefault();
  var email = $('#loginEmail').value.trim().toLowerCase();
  var pin = $('#loginPin').value.trim();
  var user = users.find(u => u.email.toLowerCase() === email && String(u.pin) === pin && u.active);
  if(!user){ toast('Wrong email or PIN'); return; }
  currentStaff = user.name; currentRole = user.role; currentEmail = user.email;
  sessionStorage.setItem('nbm_pos_staff', currentStaff);
  sessionStorage.setItem('nbm_pos_role', currentRole);
  sessionStorage.setItem('nbm_pos_email', currentEmail);
  requireLogin(); renderUsers(); toast('Welcome, ' + currentStaff);
});
$('#logoutBtn').addEventListener('click', () => { sessionStorage.removeItem('nbm_pos_staff'); sessionStorage.removeItem('nbm_pos_role'); sessionStorage.removeItem('nbm_pos_email'); currentStaff = ''; currentRole=''; currentEmail=''; requireLogin(); });
$$('.tab').forEach(tab => tab.addEventListener('click', () => switchView(tab.dataset.view)));
$('#editModeBtn').addEventListener('click', () => switchView('items'));
$('#searchInput').addEventListener('input', renderProducts);
$('#typeFilter').addEventListener('change', renderProducts);
$('#categoryChips').addEventListener('click', e => { const btn = e.target.closest('[data-category]'); if(!btn) return; selectedCategory = btn.dataset.category; renderCategories(); renderProducts(); });
$('#productGrid').addEventListener('click', e => { const btn = e.target.closest('[data-add]'); if(!btn) return; const item = items.find(i => i.id === btn.dataset.add); if(item) addToCart(item); });
$('#cartItems').addEventListener('click', e => {
  const inc = e.target.closest('[data-inc]'); const dec = e.target.closest('[data-dec]'); const rem = e.target.closest('[data-remove]');
  if(inc) cart[Number(inc.dataset.inc)].qty += 1;
  if(dec){ const i = Number(dec.dataset.dec); cart[i].qty -= 1; if(cart[i].qty <= 0) cart.splice(i,1); }
  if(rem) cart.splice(Number(rem.dataset.remove),1);
  if(inc || dec || rem) renderCart();
});
$('#cartItems').addEventListener('change', e => { const input = e.target.closest('[data-qty]'); if(!input) return; const idx = Number(input.dataset.qty); cart[idx].qty = Math.max(1, Number(input.value || 1)); renderCart(); });
['customerName','customerPhone','customerBike','customerLocation'].forEach(id => $('#'+id).addEventListener('input', saveDraft));
['discountValue','discountType','amountPaid','paymentMethod'].forEach(id => $('#'+id).addEventListener('input', updateTotals));
$('#clearCartBtn').addEventListener('click', () => { if(confirm('Clear current sale?')) clearSaleForm(); });
$('#addCustomBtn').addEventListener('click', () => {
  const name = $('#customName').value.trim(); const price = Number($('#customPrice').value || 0);
  if(!name){ toast('Enter custom item name'); return; }
  cart.push({id:'custom-'+uid(), name, category:'Custom', type:'part', price, cost:0, qty:1});
  $('#customName').value=''; $('#customPrice').value=''; renderCart(); toast(name + ' added');
});
$('#completeSaleBtn').addEventListener('click', completeSale);
$('#holdSaleBtn').addEventListener('click', () => {
  if(!cart.length){ toast('Nothing to hold'); return; }
  heldSales.unshift({ cart: cart.map(i => ({...i})), total: calcTotals().total, customer: {name:$('#customerName').value, phone:$('#customerPhone').value, bike:$('#customerBike').value, location:$('#customerLocation').value} });
  persistAll(); clearSaleForm(); renderHeld(); toast('Sale held');
});
$('#heldSales').addEventListener('click', e => {
  const open = e.target.closest('[data-restore-held]'); const del = e.target.closest('[data-delete-held]');
  if(open){ const h = heldSales.splice(Number(open.dataset.restoreHeld),1)[0]; cart = h.cart; $('#customerName').value = h.customer.name || ''; $('#customerPhone').value = h.customer.phone || ''; $('#customerBike').value = h.customer.bike || ''; $('#customerLocation').value = h.customer.location || ''; persistAll(); renderCart(); }
  if(del){ heldSales.splice(Number(del.dataset.deleteHeld),1); persistAll(); renderHeld(); }
});
$('#mobileCartBtn').addEventListener('click', () => $('#cartPanel').classList.toggle('open'));
$('#salesSearch').addEventListener('input', renderSales);
$('#exportCsvBtn').addEventListener('click', exportCsv);
$('#salesList').addEventListener('click', e => {
  const view = e.target.closest('[data-view-sale]'); const del = e.target.closest('[data-delete-sale]');
  if(view){ const sale = sales.find(s => s.id === view.dataset.viewSale); if(sale) showReceipt(sale); }
  if(del){ const sale = sales.find(s => s.id === del.dataset.deleteSale); if(sale && confirm('Delete sale ' + sale.receiptNo + '? Stock will be restored.')){ sale.items.forEach(line => { const item = items.find(i => i.id === line.id); if(item && item.trackStock) item.stock = Number(item.stock || 0) + line.qty; }); sales = sales.filter(s => s.id !== sale.id); persistAll(); renderAll(); toast('Sale deleted'); } }
});
$('#newItemBtn').addEventListener('click', () => openItemForm());
$('#cancelItemBtn').addEventListener('click', () => $('#itemForm').classList.add('hidden'));
$('#itemSearch').addEventListener('input', renderItems);
$('#itemForm').addEventListener('submit', e => {
  e.preventDefault();
  const id = $('#itemId').value || uid();
  const data = { id, name: $('#itemName').value.trim(), category: $('#itemCategory').value.trim(), type: $('#itemType').value, price: Number($('#itemPrice').value || 0), cost: Number($('#itemCost').value || 0), stock: Number($('#itemStock').value || 0), trackStock: $('#itemTrackStock').checked, active: $('#itemActive').checked, note: $('#itemNote').value.trim() };
  const idx = items.findIndex(i => i.id === id); if(idx >= 0) items[idx] = data; else items.unshift(data);
  persistAll(); $('#itemForm').classList.add('hidden'); renderAll(); toast('Item saved');
});
$('#itemsList').addEventListener('click', e => {
  const edit = e.target.closest('[data-edit-item]'); const toggle = e.target.closest('[data-toggle-item]'); const del = e.target.closest('[data-delete-item]');
  if(edit) openItemForm(items.find(i => i.id === edit.dataset.editItem));
  if(toggle){ const item = items.find(i => i.id === toggle.dataset.toggleItem); if(item){ item.active = !item.active; persistAll(); renderAll(); } }
  if(del){ const item = items.find(i => i.id === del.dataset.deleteItem); if(item && confirm('Delete ' + item.name + '?')){ items = items.filter(i => i.id !== item.id); persistAll(); renderAll(); toast('Item deleted'); } }
});
$('#reportRange').addEventListener('change', renderReports);
$('#settingsForm').addEventListener('submit', e => {
  e.preventDefault();
  settings = { businessName: $('#setBusinessName').value.trim() || DEFAULT_SETTINGS.businessName, slogan: $('#setSlogan').value.trim(), phone: $('#setPhone').value.trim(), email: $('#setEmail').value.trim(), location: $('#setLocation').value.trim(), taxRate: Number($('#setTaxRate').value || 0), pin: $('#setPin').value.trim() || '1234', receiptFooter: $('#setReceiptFooter').value.trim() };
  staffPin = String(settings.pin);
  persistAll(); renderAll(); toast('Settings saved');
});
$('#exportBackupBtn').addEventListener('click', () => { download('nairobi-bike-medic-pos-backup.json', JSON.stringify({settings, items, sales, heldSales, exportedAt:new Date().toISOString()}, null, 2), 'application/json'); });
$('#importBackupInput').addEventListener('change', async e => {
  const file = e.target.files[0]; if(!file) return;
  try { const data = JSON.parse(await file.text()); if(!Array.isArray(data.items) || !Array.isArray(data.sales)) throw new Error('Invalid backup'); settings = {...DEFAULT_SETTINGS, ...(data.settings || {})}; items = data.items; sales = data.sales; heldSales = data.heldSales || []; staffPin = String(settings.pin || '1234'); persistAll(); renderAll(); toast('Backup imported'); }
  catch { toast('Could not import that backup'); } e.target.value = '';
});
$('#resetDemoBtn').addEventListener('click', () => { if(confirm('Reset items and prices to the website list? Sales will not be deleted.')){ items = defaultItems(); selectedCategory = 'All'; persistAll(); renderAll(); toast('Items reset'); } });
$('#pinForm').addEventListener('submit', e => {
  e.preventDefault();
  if($('#pinInput').value === String(settings.pin)){ unlocked = true; sessionStorage.setItem('nbm_pos_unlocked','1'); $('#pinModal').classList.add('hidden'); $('#pinInput').value=''; renderSettingsLabels(); switchView(pendingView || 'items'); pendingView = null; }
  else { toast('Wrong PIN'); }
});
$('#cancelPinBtn').addEventListener('click', () => { $('#pinModal').classList.add('hidden'); pendingView = null; });
$('#closeReceiptBtn').addEventListener('click', () => $('#receiptModal').classList.add('hidden'));
$('#printReceiptBtn').addEventListener('click', () => { if(!currentReceipt) return; $('#printArea').innerHTML = receiptHtml(currentReceipt); window.print(); });
$('#copyReceiptBtn').addEventListener('click', async () => { if(!currentReceipt) return; try { await navigator.clipboard.writeText(receiptText(currentReceipt)); toast('Receipt copied'); } catch { toast('Copy failed on this browser'); } });
$('#whatsappReceiptBtn').addEventListener('click', () => { if(!currentReceipt) return; const phone = normalizePhone(currentReceipt.customer.phone); const text = encodeURIComponent(receiptText(currentReceipt)); const url = phone ? `https://wa.me/${phone}?text=${text}` : `https://wa.me/?text=${text}`; window.open(url, '_blank'); });
if(draft.customer){ $('#customerName').value = draft.customer.name || ''; $('#customerPhone').value = draft.customer.phone || ''; $('#customerBike').value = draft.customer.bike || ''; $('#customerLocation').value = draft.customer.location || ''; }
persistAll();
requireLogin();
renderAll();
syncFromCloud();

$('#peopleForm').addEventListener('submit', e => {
  e.preventDefault();
  if(currentRole !== 'Admin'){ toast('Only Admin can add people'); return; }
  var id = $('#personId').value || uid();
  var data = { id: id, name: $('#personName').value.trim(), email: $('#personEmail').value.trim().toLowerCase(), pin: $('#personPin').value.trim(), role: $('#personRole').value, active: $('#personActive').checked };
  if(!data.name || !data.email || !data.pin){ toast('Fill name, email and PIN'); return; }
  var idx = users.findIndex(u => u.id === id);
  if(idx >= 0) users[idx] = data; else users.unshift(data);
  persistAll(); renderUsers();
  $('#personId').value=''; $('#personName').value=''; $('#personEmail').value=''; $('#personPin').value=''; $('#personActive').checked = true;
  toast('Person saved');
});
$('#peopleList').addEventListener('click', e => {
  if(currentRole !== 'Admin') return;
  var edit = e.target.closest('[data-edit-user]'); var del = e.target.closest('[data-delete-user]');
  if(edit){ var u = users.find(x => x.id === edit.dataset.editUser); if(!u) return; $('#personId').value=u.id; $('#personName').value=u.name; $('#personEmail').value=u.email; $('#personPin').value=u.pin; $('#personRole').value=u.role; $('#personActive').checked = !!u.active; $('#personFormTitle').textContent='Edit Person'; }
  if(del){ var u2 = users.find(x => x.id === del.dataset.deleteUser); if(u2 && confirm('Delete ' + u2.name + '?')){ users = users.filter(x => x.id !== u2.id); persistAll(); renderUsers(); toast('Person deleted'); } }
});
$('#cancelPersonBtn').addEventListener('click', () => { $('#personId').value=''; $('#personName').value=''; $('#personEmail').value=''; $('#personPin').value=''; $('#personActive').checked = true; $('#personFormTitle').textContent='Add Person'; });

window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; $('#installBtn').classList.remove('hidden'); });
$('#installBtn').addEventListener('click', async () => { if(!deferredInstall) return; deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null; $('#installBtn').classList.add('hidden'); });
if('serviceWorker' in navigator){ window.addEventListener('load', () => navigator.serviceWorker.register('service-worker.js').catch(()=>{})); }