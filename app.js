/* ==========================================
   Client Management System (CMS) - App
   Data is persisted in localStorage.
   ========================================== */

const STORAGE_KEY = 'cms_data_v1';

/* ---------- Default Data (from spec) ---------- */
function getDefaultData() {
  return {
    clients: [
      { id: 'CL-001', name: 'ABC Traders', person: 'Mr. Rahim', phone: '+880 17XX-XXXXXX', email: 'rahim@abctraders.com', service: 'Web Development', status: 'Active' },
      { id: 'CL-002', name: 'NextGen Studio', person: 'Sara Islam', phone: '+880 18XX-XXXXXX', email: 'sara@nextgen.io', service: 'Digital Marketing', status: 'On Hold' },
      { id: 'CL-003', name: 'Urban Cafe', person: 'Tanvir Ahmed', phone: '+880 19XX-XXXXXX', email: 'tanvir@urbancafe.bd', service: 'Brand Identity', status: 'Completed' }
    ],
    projects: [
      { name: 'E-commerce Website', clientId: 'CL-001', start: '2026-12-01', deadline: '2026-12-25', stage: 'UI/UX & Backend', assignee: 'Dev Team', progress: 65 },
      { name: 'Social Media Campaign', clientId: 'CL-002', start: '2026-12-05', deadline: '2027-01-05', stage: 'Content Planning', assignee: 'Marketing Team', progress: 30 },
      { name: 'Logo & Packaging', clientId: 'CL-003', start: '2026-11-10', deadline: '2026-11-30', stage: 'Final Delivery', assignee: 'Design Team', progress: 100 }
    ],
    payments: [
      { invoice: 'INV-101', clientId: 'CL-001', total: 50000, advance: 25000, method: 'Bank Transfer' },
      { invoice: 'INV-102', clientId: 'CL-002', total: 30000, advance: 15000, method: 'bKash / Nagad' },
      { invoice: 'INV-103', clientId: 'CL-003', total: 20000, advance: 20000, method: 'Cash / Bank' }
    ],
    logs: [
      { date: '2026-12-14', clientId: 'CL-001', topic: 'হোমপেজের ডিজাইন রিভিউ। ক্লায়েন্ট কালার স্কিম পছন্দ করেছেন, তবে ব্যানার ইমেজ পরিবর্তনের অনুরোধ করেছেন।', next: '১৬ ডিসেম্বরের মধ্যে নতুন ব্যানার আপডেট করে দেখানো।' },
      { date: '2026-12-12', clientId: 'CL-002', topic: 'জানুয়ারি মাসের ক্যাম্পেইন বাজেট নিয়ে কথা হয়েছে।', next: 'আগামী রবিবার ফাইনাল বাজেট প্রপোজাল পাঠানো।' }
    ],
    checklist: { 0: false, 1: false, 2: false, 3: false, 4: false, 5: false }
  };
}

let data = loadData();

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultData();
    const parsed = JSON.parse(raw);
    // basic shape guard
    if (!parsed.clients || !parsed.projects || !parsed.payments || !parsed.logs) return getDefaultData();
    if (!parsed.checklist) parsed.checklist = { 0: false, 1: false, 2: false, 3: false, 4: false, 5: false };
    return parsed;
  } catch (e) {
    return getDefaultData();
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

/* ---------- Helpers ---------- */
function $(id) { return document.getElementById(id); }
function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
function uid() { return 'id-' + Date.now() + '-' + Math.random().toString(16).slice(2, 7); }

function getClientById(id) {
  return data.clients.find(c => c.id === id);
}
function clientLabel(id) {
  const c = getClientById(id);
  return c ? c.name + ' (' + c.id + ')' : id;
}
function clientName(id) {
  const c = getClientById(id);
  return c ? c.name : id;
}

function formatDate(iso) {
  if (!iso) return '<span class="muted">—</span>';
  const d = new Date(iso + 'T00:00:00');
  if (isNaN(d.getTime())) return esc(iso);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}
function formatDateLong(iso) {
  if (!iso) return '';
  const d = new Date(iso + 'T00:00:00');
  if (isNaN(d.getTime())) return iso;
  const monthsBn = ['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];
  const toBnNum = (n) => String(n).split('').map(ch => '০১২৩৪৫৬৭৮৯'[ch] || ch).join('');
  return toBnNum(d.getDate()) + ' ' + monthsBn[d.getMonth()] + ' ' + toBnNum(d.getFullYear());
}
function todayISO() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
}
function formatBDT(n) {
  const num = Number(n) || 0;
  return '৳' + num.toLocaleString('en-IN');
}

function statusBadge(status) {
  const map = {
    'Active':    { cls: 'badge-green',  label: '🟢 Active' },
    'On Hold':   { cls: 'badge-yellow', label: '🟡 On Hold' },
    'Completed': { cls: 'badge-blue',   label: '🔵 Completed' },
    'Lead':      { cls: 'badge-gray',   label: '⚪ Lead' }
  };
  const s = map[status] || { cls: 'badge-gray', label: status };
  return '<span class="badge ' + s.cls + '">' + esc(s.label) + '</span>';
}

function paymentStatusInfo(total, advance) {
  const t = Number(total) || 0;
  const a = Number(advance) || 0;
  const due = Math.max(0, t - a);
  if (t > 0 && due === 0) return { label: '✅ Fully Paid', cls: 'badge-green', due };
  if (a > 0 && due > 0) return { label: '🟠 Partial Paid', cls: 'badge-amber', due };
  return { label: '🔴 Unpaid', cls: 'badge-red', due };
}

function escapeAttr(str) {
  return esc(str).replace(/`/g, '&#96;');
}

/* ---------- Toast ---------- */
let toastTimer = null;
function showToast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
}

/* ---------- Navigation ---------- */
const pageTitles = {
  overview: 'ওভারভিউ (System Overview)',
  clients: 'মাস্টার ক্লায়েন্ট ডাটাবেস',
  projects: 'প্রজেক্ট ও ডেলিভারি ট্র্যাকার',
  payments: 'পেমেন্ট ও ইনভয়েস ট্র্যাকার',
  onboarding: 'ক্লায়েন্ট অনবোর্ডিং চেকলিস্ট (SOP)',
  logs: 'কমিউনিকেশন ও ফলো-আপ লগ'
};

function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.toggle('active', p.id === 'page-' + name));
  document.querySelectorAll('.nav-item').forEach(btn => btn.classList.toggle('active', btn.dataset.target === name));
  $('pageTitle').textContent = pageTitles[name] || name;
  // refresh page content when shown
  if (name === 'overview') renderOverview();
  if (name === 'clients') renderClients();
  if (name === 'projects') renderProjects();
  if (name === 'payments') renderPayments();
  if (name === 'logs') renderLogs();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
/* ---------- Render: Overview ---------- */
function renderOverview() {
  const clients = data.clients;
  const activeCount = clients.filter(c => c.status === 'Active').length;
  const totalDue = data.payments.reduce((sum, p) => sum + Math.max(0, (Number(p.total)||0) - (Number(p.advance)||0)), 0);

  $('statClients').textContent = clients.length;
  $('statActive').textContent = activeCount;
  $('statDue').textContent = formatBDT(totalDue);
  $('statProjects').textContent = data.projects.length;

  // recent projects table (show all, most recent first by start)
  const tbody = $('overviewProjectsTable').querySelector('tbody');
  const sorted = [...data.projects].sort((a, b) => (b.start || '').localeCompare(a.start || ''));
  tbody.innerHTML = sorted.map(p => `
    <tr>
      <td class="cell-primary">${esc(p.name)}</td>
      <td>${esc(clientName(p.clientId))} <span class="cell-id">(${esc(p.clientId)})</span></td>
      <td>${formatDate(p.deadline)}</td>
      <td>${esc(p.stage || '—')}</td>
      <td class="progress-cell">
        <div class="progress-info"><span>Progress</span><span>${Number(p.progress)||0}%</span></div>
        <div class="progress-bar"><div class="progress-fill ${Number(p.progress) >= 100 ? 'complete' : ''}" style="width:${Math.min(100,Math.max(0,Number(p.progress)||0))}%"></div></div>
      </td>
    </tr>
  `).join('') || '<tr><td colspan="5" class="muted" style="padding:24px; text-align:center;">কোনো প্রজেক্ট নেই।</td></tr>';
}

/* ---------- Render: Clients ---------- */
function renderClients() {
  const q = ($('clientSearch').value || '').toLowerCase().trim();
  const statusFilter = $('clientStatusFilter').value;
  const tbody = $('clientsTable').querySelector('tbody');

  const filtered = data.clients.filter(c => {
    const matchQ = !q || [c.id, c.name, c.person, c.phone, c.email, c.service].some(v => String(v||'').toLowerCase().includes(q));
    const matchStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchQ && matchStatus;
  });

  tbody.innerHTML = filtered.map(c => `
    <tr>
      <td class="cell-id">${esc(c.id)}</td>
      <td class="cell-primary">${esc(c.name)}</td>
      <td>${esc(c.person || '—')}</td>
      <td>${esc(c.phone || '—')}</td>
      <td>${esc(c.email || '—')}</td>
      <td>${esc(c.service || '—')}</td>
      <td>${statusBadge(c.status)}</td>
      <td class="td-actions">
        <button class="icon-btn" data-edit-client="${esc(c.id)}" title="Edit">✎</button>
        <button class="icon-btn danger" data-del-client="${esc(c.id)}" title="Delete">🗑</button>
      </td>
    </tr>
  `).join('');

  $('clientsEmpty').classList.toggle('show', filtered.length === 0);
}

/* ---------- Render: Projects ---------- */
function renderProjects() {
  const tbody = $('projectsTable').querySelector('tbody');
  tbody.innerHTML = data.projects.map((p, idx) => `
    <tr>
      <td class="cell-primary">${esc(p.name)}</td>
      <td>${esc(clientName(p.clientId))} <span class="cell-id">(${esc(p.clientId)})</span></td>
      <td>${formatDate(p.start)}</td>
      <td>${formatDate(p.deadline)}</td>
      <td>${esc(p.stage || '—')}</td>
      <td>${esc(p.assignee || '—')}</td>
      <td class="progress-cell">
        <div class="progress-info"><span>Progress</span><span>${Number(p.progress)||0}%</span></div>
        <div class="progress-bar"><div class="progress-fill ${Number(p.progress) >= 100 ? 'complete' : ''}" style="width:${Math.min(100,Math.max(0,Number(p.progress)||0))}%"></div></div>
      </td>
      <td class="td-actions">
        <button class="icon-btn" data-edit-project="${idx}" title="Edit">✎</button>
        <button class="icon-btn danger" data-del-project="${idx}" title="Delete">🗑</button>
      </td>
    </tr>
  `).join('');

  $('projectsEmpty').classList.toggle('show', data.projects.length === 0);
}

/* ---------- Render: Payments ---------- */
function renderPayments() {
  const tbody = $('paymentsTable').querySelector('tbody');
  let totalSum = 0, paidSum = 0, dueSum = 0;

  tbody.innerHTML = data.payments.map((p, idx) => {
    const total = Number(p.total) || 0;
    const adv = Number(p.advance) || 0;
    const info = paymentStatusInfo(total, adv);
    totalSum += total;
    paidSum += Math.min(adv, total);
    dueSum += info.due;
    return `
      <tr>
        <td class="cell-id">${esc(p.invoice)}</td>
        <td class="cell-primary">${esc(clientName(p.clientId))}</td>
        <td>${formatBDT(total)}</td>
        <td>${formatBDT(adv)}</td>
        <td>${formatBDT(info.due)}</td>
        <td>${esc(p.method || '—')}</td>
        <td><span class="badge ${info.cls}">${esc(info.label)}</span></td>
        <td class="td-actions">
          <button class="icon-btn" data-edit-payment="${idx}" title="Edit">✎</button>
          <button class="icon-btn danger" data-del-payment="${idx}" title="Delete">🗑</button>
        </td>
      </tr>
    `;
  }).join('');

  $('paymentsEmpty').classList.toggle('show', data.payments.length === 0);
  $('sumTotal').textContent = formatBDT(totalSum);
  $('sumPaid').textContent = formatBDT(paidSum);
  $('sumDue').textContent = formatBDT(dueSum);
}

/* ---------- Render: Logs ---------- */
function renderLogs() {
  const container = $('logList');
  const sorted = data.logs.map((l, i) => ({...l, _i: i})).sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  container.innerHTML = sorted.map(l => {
    const c = getClientById(l.clientId);
    const name = c ? c.name : l.clientId;
    const cid = c ? c.id : l.clientId;
    return `
      <article class="log-card">
        <div class="log-meta">
          <span class="log-date">তারিখ: ${esc(formatDateLong(l.date))}</span>
          <span class="log-sep">|</span>
          <span class="log-client">ক্লায়েন্ট: ${esc(name)} (${esc(cid)})</span>
        </div>
        <div class="log-body">
          <div class="log-row">
            <div class="log-label">আলোচনার বিষয়:</div>
            <div class="log-value">${esc(l.topic)}</div>
          </div>
          <div class="log-row log-next">
            <div class="log-label">পরবর্তী পদক্ষেপ (Next Action):</div>
            <div class="log-value">${esc(l.next || '—')}</div>
          </div>
        </div>
        <div class="log-actions">
          <button class="btn btn-ghost btn-small btn-danger" data-del-log="${l._i}">মুছুন</button>
        </div>
      </article>
    `;
  }).join('');

  $('logsEmpty').classList.toggle('show', sorted.length === 0);
}
/* ---------- Checklist ---------- */
function initChecklist() {
  const boxes = document.querySelectorAll('#checklist input[type="checkbox"]');
  boxes.forEach(box => {
    const step = box.dataset.step;
    box.checked = !!data.checklist[step];
    box.addEventListener('change', () => {
      data.checklist[step] = box.checked;
      saveData();
      updateChecklistProgress();
    });
  });
  updateChecklistProgress();
}

function updateChecklistProgress() {
  const total = 6;
  const done = Object.values(data.checklist).filter(Boolean).length;
  $('checklistProgressText').textContent = done + ' / ' + total;
  $('checklistProgressBar').style.width = Math.round((done / total) * 100) + '%';
}

function resetChecklist() {
  if (!confirm('চেকলিস্টের সব টিক মুছে ফেলা হবে। নিশ্চিত?')) return;
  data.checklist = { 0: false, 1: false, 2: false, 3: false, 4: false, 5: false };
  saveData();
  document.querySelectorAll('#checklist input[type="checkbox"]').forEach(b => b.checked = false);
  updateChecklistProgress();
  showToast('চেকলিস্ট রিসেট করা হয়েছে।');
}

/* ---------- Modal helpers ---------- */
function openModal(id) {
  $(id).classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeModal(id) {
  $(id).classList.remove('open');
  // only unlock scroll if no other modal open
  if (!document.querySelector('.modal-overlay.open')) document.body.style.overflow = '';
}
function closeAllModals() {
  document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('open'));
  document.body.style.overflow = '';
}

function populateClientSelect(selectEl, selectedId) {
  const clients = data.clients;
  const opts = ['<option value="">— ক্লায়েন্ট সিলেক্ট করুন —</option>'];
  clients.forEach(c => {
    const sel = c.id === selectedId ? ' selected' : '';
    opts.push(`<option value="${esc(c.id)}"${sel}>${esc(c.name)} (${esc(c.id)})</option>`);
  });
  // if selectedId is not in list (legacy), keep it
  if (selectedId && !clients.find(c => c.id === selectedId)) {
    opts.push(`<option value="${esc(selectedId)}" selected>${esc(selectedId)} (unknown)</option>`);
  }
  selectEl.innerHTML = opts.join('');
}

/* ---------- Client CRUD ---------- */
function openClientModal(editId) {
  $('clientForm').reset();
  $('clientEditId').value = '';
  if (editId) {
    const c = getClientById(editId);
    if (!c) return;
    $('clientModalTitle').textContent = 'ক্লায়েন্ট এডিট করুন';
    $('clientEditId').value = c.id;
    $('clientId').value = c.id;
    $('clientId').disabled = true;
    $('clientName').value = c.name;
    $('clientPerson').value = c.person || '';
    $('clientPhone').value = c.phone || '';
    $('clientEmail').value = c.email || '';
    $('clientService').value = c.service || '';
    $('clientStatus').value = c.status || 'Lead';
  } else {
    $('clientModalTitle').textContent = 'নতুন ক্লায়েন্ট যোগ করুন';
    $('clientId').disabled = false;
    // suggest next ID
    $('clientId').value = suggestNextClientId();
    $('clientStatus').value = 'Lead';
  }
  openModal('clientModal');
}

function suggestNextClientId() {
  let max = 0;
  data.clients.forEach(c => {
    const m = String(c.id).match(/CL-(\d+)/i);
    if (m) max = Math.max(max, parseInt(m[1], 10));
  });
  return 'CL-' + String(max + 1).padStart(3, '0');
}

function handleClientSubmit(e) {
  e.preventDefault();
  const editId = $('clientEditId').value.trim();
  const id = $('clientId').value.trim();
  const name = $('clientName').value.trim();
  if (!id || !name) return;

  if (editId) {
    const c = getClientById(editId);
    if (!c) return;
    c.name = name;
    c.person = $('clientPerson').value.trim();
    c.phone = $('clientPhone').value.trim();
    c.email = $('clientEmail').value.trim();
    c.service = $('clientService').value.trim();
    c.status = $('clientStatus').value;
    showToast('ক্লায়েন্ট আপডেট হয়েছে।');
  } else {
    if (data.clients.some(c => c.id.toLowerCase() === id.toLowerCase())) {
      alert('এই Client ID ইতিমধ্যে আছে। অন্য ID দিন।');
      return;
    }
    data.clients.push({
      id,
      name,
      person: $('clientPerson').value.trim(),
      phone: $('clientPhone').value.trim(),
      email: $('clientEmail').value.trim(),
      service: $('clientService').value.trim(),
      status: $('clientStatus').value
    });
    showToast('নতুন ক্লায়েন্ট যোগ হয়েছে।');
  }
  saveData();
  closeModal('clientModal');
  renderClients();
  renderOverview();
}

function deleteClient(id) {
  const c = getClientById(id);
  if (!c) return;
  const used = data.projects.some(p => p.clientId === id) || data.payments.some(p => p.clientId === id) || data.logs.some(l => l.clientId === id);
  const msg = used
    ? `"${c.name}" ক্লায়েন্টের সাথে প্রজেক্ট/পেমেন্ট/লগ যুক্ত আছে। তারপরও ডিলিট করতে চান?`
    : `"${c.name}" ক্লায়েন্টটি ডিলিট করবেন?`;
  if (!confirm(msg)) return;
  data.clients = data.clients.filter(x => x.id !== id);
  saveData();
  renderClients();
  renderOverview();
  showToast('ক্লায়েন্ট ডিলিট করা হয়েছে।');
}
/* ---------- Project CRUD ---------- */
function openProjectModal(index) {
  $('projectForm').reset();
  $('projectEditIndex').value = '';
  $('projectProgress').value = 0;
  $('projectProgressLabel').textContent = '0%';

  if (index !== null && index !== undefined && index !== '') {
    const p = data.projects[Number(index)];
    if (!p) return;
    $('projectModalTitle').textContent = 'প্রজেক্ট এডিট করুন';
    $('projectEditIndex').value = String(index);
    $('projectName').value = p.name;
    populateClientSelect($('projectClient'), p.clientId);
    $('projectStart').value = p.start || '';
    $('projectDeadline').value = p.deadline || '';
    $('projectStage').value = p.stage || '';
    $('projectAssignee').value = p.assignee || '';
    $('projectProgress').value = Number(p.progress) || 0;
    $('projectProgressLabel').textContent = (Number(p.progress) || 0) + '%';
  } else {
    $('projectModalTitle').textContent = 'নতুন প্রজেক্ট যোগ করুন';
    populateClientSelect($('projectClient'), '');
  }
  openModal('projectModal');
}

function handleProjectSubmit(e) {
  e.preventDefault();
  const idxRaw = $('projectEditIndex').value;
  const payload = {
    name: $('projectName').value.trim(),
    clientId: $('projectClient').value,
    start: $('projectStart').value,
    deadline: $('projectDeadline').value,
    stage: $('projectStage').value.trim(),
    assignee: $('projectAssignee').value.trim(),
    progress: Math.min(100, Math.max(0, parseInt($('projectProgress').value, 10) || 0))
  };
  if (!payload.name || !payload.clientId) return;

  if (idxRaw !== '') {
    const i = Number(idxRaw);
    if (!data.projects[i]) return;
    data.projects[i] = payload;
    showToast('প্রজেক্ট আপডেট হয়েছে।');
  } else {
    data.projects.push(payload);
    showToast('নতুন প্রজেক্ট যোগ হয়েছে।');
  }
  saveData();
  closeModal('projectModal');
  renderProjects();
  renderOverview();
}

function deleteProject(index) {
  const p = data.projects[index];
  if (!p) return;
  if (!confirm(`"${p.name}" প্রজেক্টটি ডিলিট করবেন?`)) return;
  data.projects.splice(index, 1);
  saveData();
  renderProjects();
  renderOverview();
  showToast('প্রজেক্ট ডিলিট করা হয়েছে।');
}

/* ---------- Payment CRUD ---------- */
function openPaymentModal(index) {
  $('paymentForm').reset();
  $('paymentEditIndex').value = '';
  $('paymentAdvance').value = 0;
  updatePaymentPreview();

  if (index !== null && index !== undefined && index !== '') {
    const p = data.payments[Number(index)];
    if (!p) return;
    $('paymentModalTitle').textContent = 'ইনভয়েস এডিট করুন';
    $('paymentEditIndex').value = String(index);
    $('paymentInvoice').value = p.invoice;
    populateClientSelect($('paymentClient'), p.clientId);
    $('paymentTotal').value = p.total;
    $('paymentAdvance').value = p.advance;
    $('paymentMethod').value = p.method || '';
  } else {
    $('paymentModalTitle').textContent = 'নতুন ইনভয়েস যোগ করুন';
    $('paymentInvoice').value = suggestNextInvoice();
    populateClientSelect($('paymentClient'), '');
  }
  updatePaymentPreview();
  openModal('paymentModal');
}

function suggestNextInvoice() {
  let max = 100;
  data.payments.forEach(p => {
    const m = String(p.invoice).match(/INV-(\d+)/i);
    if (m) max = Math.max(max, parseInt(m[1], 10));
  });
  return 'INV-' + String(max + 1);
}

function updatePaymentPreview() {
  const total = Number($('paymentTotal').value) || 0;
  const adv = Number($('paymentAdvance').value) || 0;
  const info = paymentStatusInfo(total, adv);
  $('paymentPreview').textContent = total > 0
    ? `বকেয়া: ${formatBDT(info.due)} — স্ট্যাটাস: ${info.label}`
    : '';
}

function handlePaymentSubmit(e) {
  e.preventDefault();
  const idxRaw = $('paymentEditIndex').value;
  const total = Number($('paymentTotal').value) || 0;
  const advance = Math.min(total, Math.max(0, Number($('paymentAdvance').value) || 0));
  const payload = {
    invoice: $('paymentInvoice').value.trim(),
    clientId: $('paymentClient').value,
    total: total,
    advance: advance,
    method: $('paymentMethod').value.trim()
  };
  if (!payload.invoice || !payload.clientId) return;

  if (idxRaw !== '') {
    const i = Number(idxRaw);
    if (!data.payments[i]) return;
    // check duplicate invoice except self
    const dup = data.payments.some((p, idx) => idx !== i && p.invoice.toLowerCase() === payload.invoice.toLowerCase());
    if (dup) { alert('এই Invoice নম্বর ইতিমধ্যে আছে।'); return; }
    data.payments[i] = payload;
    showToast('ইনভয়েস আপডেট হয়েছে।');
  } else {
    const dup = data.payments.some(p => p.invoice.toLowerCase() === payload.invoice.toLowerCase());
    if (dup) { alert('এই Invoice নম্বর ইতিমধ্যে আছে।'); return; }
    data.payments.push(payload);
    showToast('নতুন ইনভয়েস যোগ হয়েছে।');
  }
  saveData();
  closeModal('paymentModal');
  renderPayments();
  renderOverview();
}

function deletePayment(index) {
  const p = data.payments[index];
  if (!p) return;
  if (!confirm(`"${p.invoice}" ইনভয়েসটি ডিলিট করবেন?`)) return;
  data.payments.splice(index, 1);
  saveData();
  renderPayments();
  renderOverview();
  showToast('ইনভয়েস ডিলিট করা হয়েছে।');
}

/* ---------- Log CRUD ---------- */
function openLogModal() {
  $('logForm').reset();
  $('logDate').value = todayISO();
  populateClientSelect($('logClient'), '');
  openModal('logModal');
}

function handleLogSubmit(e) {
  e.preventDefault();
  const entry = {
    date: $('logDate').value,
    clientId: $('logClient').value,
    topic: $('logTopic').value.trim(),
    next: $('logNext').value.trim()
  };
  if (!entry.date || !entry.clientId || !entry.topic) return;
  data.logs.push(entry);
  saveData();
  closeModal('logModal');
  renderLogs();
  showToast('নতুন লগ যোগ হয়েছে।');
}

function deleteLog(index) {
  const l = data.logs[index];
  if (!l) return;
  if (!confirm('এই লগটি ডিলিট করবেন?')) return;
  data.logs.splice(index, 1);
  saveData();
  renderLogs();
  showToast('লগ ডিলিট করা হয়েছে।');
}
/* ---------- Event Wiring ---------- */
function bindEvents() {
  // Nav
  document.querySelectorAll('.nav-item[data-target]').forEach(btn => {
    btn.addEventListener('click', () => showPage(btn.dataset.target));
  });
  // "See all" links
  document.querySelectorAll('[data-goto]').forEach(btn => {
    btn.addEventListener('click', () => showPage(btn.dataset.goto));
  });

  // Header date
  const d = new Date();
  $('todayPill').textContent = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });

  // Reset sample data
  $('resetDataBtn').addEventListener('click', () => {
    if (!confirm('সব ডাটা মুছে স্যাম্পল ডাটায় ফিরে যাবে। নিশ্চিত?')) return;
    data = getDefaultData();
    saveData();
    initChecklist();
    renderAll();
    showToast('স্যাম্পল ডাটা রিস্টোর করা হয়েছে।');
  });

  // Client
  $('addClientBtn').addEventListener('click', () => openClientModal(null));
  $('clientForm').addEventListener('submit', handleClientSubmit);
  $('clientSearch').addEventListener('input', renderClients);
  $('clientStatusFilter').addEventListener('change', renderClients);
  $('clientsTable').addEventListener('click', (e) => {
    const edit = e.target.closest('[data-edit-client]');
    const del = e.target.closest('[data-del-client]');
    if (edit) openClientModal(edit.getAttribute('data-edit-client'));
    if (del) deleteClient(del.getAttribute('data-del-client'));
  });

  // Project
  $('addProjectBtn').addEventListener('click', () => openProjectModal(null));
  $('projectForm').addEventListener('submit', handleProjectSubmit);
  $('projectProgress').addEventListener('input', (e) => {
    $('projectProgressLabel').textContent = e.target.value + '%';
  });
  $('projectsTable').addEventListener('click', (e) => {
    const edit = e.target.closest('[data-edit-project]');
    const del = e.target.closest('[data-del-project]');
    if (edit) openProjectModal(edit.getAttribute('data-edit-project'));
    if (del) deleteProject(Number(del.getAttribute('data-del-project')));
  });

  // Payment
  $('addPaymentBtn').addEventListener('click', () => openPaymentModal(null));
  $('paymentForm').addEventListener('submit', handlePaymentSubmit);
  $('paymentTotal').addEventListener('input', updatePaymentPreview);
  $('paymentAdvance').addEventListener('input', updatePaymentPreview);
  $('paymentsTable').addEventListener('click', (e) => {
    const edit = e.target.closest('[data-edit-payment]');
    const del = e.target.closest('[data-del-payment]');
    if (edit) openPaymentModal(edit.getAttribute('data-edit-payment'));
    if (del) deletePayment(Number(del.getAttribute('data-del-payment')));
  });

  // Logs
  $('addLogBtn').addEventListener('click', openLogModal);
  $('logForm').addEventListener('submit', handleLogSubmit);
  $('logList').addEventListener('click', (e) => {
    const del = e.target.closest('[data-del-log]');
    if (del) deleteLog(Number(del.getAttribute('data-del-log')));
  });

  // Checklist
  $('resetChecklistBtn').addEventListener('click', resetChecklist);

  // Modal close
  document.querySelectorAll('[data-close]').forEach(btn => {
    btn.addEventListener('click', () => closeModal(btn.getAttribute('data-close')));
  });
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal(overlay.id);
    });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllModals();
  });
}

function renderAll() {
  renderOverview();
  renderClients();
  renderProjects();
  renderPayments();
  renderLogs();
}

/* ---------- Init ---------- */
document.addEventListener('DOMContentLoaded', () => {
  bindEvents();
  initChecklist();
  renderAll();
  showPage('overview');
});
