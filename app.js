(() => {
  const STORAGE_KEY = 'pennypath-expenses-v1';
  const categories = {
    'Food & drink': { icon: '☕', color: '#d28f70', bg: '#f8eee8' },
    Transport: { icon: '↗', color: '#8296bf', bg: '#edf0f7' },
    Shopping: { icon: '⌑', color: '#b390bd', bg: '#f3eef6' },
    Home: { icon: '⌂', color: '#86a17c', bg: '#edf2eb' },
    Health: { icon: '✚', color: '#d18486', bg: '#f8eeee' },
    Fun: { icon: '✧', color: '#d4ad63', bg: '#f7f3e9' },
    Other: { icon: '◌', color: '#92a09a', bg: '#eff2f0' }
  };
  const palette = ['#7fa284', '#a89ac5', '#d8a17d', '#849bbc', '#d2bd75', '#c88288', '#9ba79c'];
  const $ = id => document.getElementById(id);
  let selectedDate = new Date(); selectedDate.setDate(1);
  let expenses = loadExpenses();

  function loadExpenses() {
    try { const data = JSON.parse(localStorage.getItem(STORAGE_KEY)); return Array.isArray(data) ? data : []; }
    catch { return []; }
  }
  function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses)); }
  function monthKey(date) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`; }
  function money(value, decimals = 2) { return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD', minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value); }
  function escapeHtml(value) { return String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function getMonthExpenses() { return expenses.filter(e => e.date.startsWith(monthKey(selectedDate))); }
  function render() {
    const key = monthKey(selectedDate), monthExpenses = getMonthExpenses();
    const total = monthExpenses.reduce((sum, e) => sum + Number(e.amount), 0);
    $('selectedMonth').textContent = selectedDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    $('monthTotal').textContent = money(total); $('donutTotal').textContent = money(total, 0);
    $('transactionCount').textContent = monthExpenses.length;
    $('countNote').textContent = monthExpenses.length ? `${monthExpenses.length === 1 ? 'One expense' : `${monthExpenses.length} expenses`} in ${selectedDate.toLocaleDateString(undefined, { month: 'long' })}` : 'No expenses yet';
    $('monthCompared').textContent = monthExpenses.length ? `Across ${new Set(monthExpenses.map(e => e.date)).size} spending ${new Set(monthExpenses.map(e => e.date)).size === 1 ? 'day' : 'days'}` : 'Your spending this month';
    const sums = {};
    monthExpenses.forEach(e => { sums[e.category] = (sums[e.category] || 0) + Number(e.amount); });
    const sorted = Object.entries(sums).sort((a, b) => b[1] - a[1]);
    $('topCategory').textContent = sorted[0]?.[0] || '—';
    $('topCategoryNote').textContent = sorted[0] ? `${money(sorted[0][1])} · ${total ? Math.round(sorted[0][1] / total * 100) : 0}% of total` : 'Your spending will show up here';
    $('categoryStrip').innerHTML = sorted.map((entry, i) => `<i style="width:${total ? entry[1] / total * 100 : 0}%;background:${palette[i % palette.length]}"></i>`).join('');
    $('legend').innerHTML = sorted.length ? sorted.slice(0, 5).map(([name, amount], i) => `<div class="legend-row"><i class="legend-swatch" style="background:${palette[i % palette.length]}"></i>${escapeHtml(name)}<span class="legend-value">${money(amount)}</span></div>`).join('') : '<div class="legend-row" style="color:#a1a69f;justify-content:center;padding:5px">Add an expense to see your breakdown</div>';
    let start = 0; const slices = sorted.map(([, value], i) => { const begin = start; start += total ? value / total * 100 : 0; return `${palette[i % palette.length]} ${begin}% ${start}%`; });
    $('donut').style.background = sorted.length ? `conic-gradient(${slices.join(',')})` : 'conic-gradient(#dce7dd 0 100%)';
    const filterValue = $('categoryFilter').value;
    const filtered = monthExpenses.filter(e => filterValue === 'all' || e.category === filterValue).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
    $('transactionList').innerHTML = filtered.slice(0, 7).map(e => {
      const meta = categories[e.category] || categories.Other;
      return `<div class="transaction-row"><div class="tx-icon" style="background:${meta.bg};color:${meta.color}">${meta.icon}</div><div class="tx-main"><strong>${escapeHtml(e.description)}</strong><span>${new Date(`${e.date}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span></div><span class="tx-category">${escapeHtml(e.category)}</span><span class="tx-amount">−${money(Number(e.amount))}</span><button class="delete-btn" data-delete="${escapeHtml(e.id)}" aria-label="Delete ${escapeHtml(e.description)}">×</button></div>`;
    }).join('');
    $('emptyState').style.display = filtered.length ? 'none' : 'block';
    const current = $('categoryFilter').value;
    $('categoryFilter').innerHTML = '<option value="all">All categories</option>' + Object.keys(categories).map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
    $('categoryFilter').value = current;
    $('today').textContent = new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  }
  function openDialog() {
    $('date').value = new Date().toISOString().slice(0, 10);
    $('expenseDialog').showModal(); $('description').focus();
  }
  $('addTop').addEventListener('click', openDialog); $('emptyAdd').addEventListener('click', openDialog);
  $('closeDialog').addEventListener('click', () => $('expenseDialog').close());
  $('expenseDialog').addEventListener('click', e => { if (e.target === $('expenseDialog')) $('expenseDialog').close(); });
  $('expenseForm').addEventListener('submit', e => {
    e.preventDefault();
    const form = e.currentTarget; if (!form.reportValidity()) return;
    const amount = Number($('amount').value);
    if (!Number.isFinite(amount) || amount <= 0) return;
    expenses.push({ id: (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`), description: $('description').value.trim(), amount: Math.round(amount * 100) / 100, category: $('category').value, date: $('date').value, createdAt: Date.now() });
    save(); form.reset(); $('expenseDialog').close(); render();
  });
  $('transactionList').addEventListener('click', e => {
    const button = e.target.closest('[data-delete]'); if (!button) return;
    expenses = expenses.filter(item => item.id !== button.dataset.delete); save(); render();
  });
  $('categoryFilter').addEventListener('change', render);
  $('prevMonth').addEventListener('click', () => { selectedDate.setMonth(selectedDate.getMonth() - 1); render(); });
  $('nextMonth').addEventListener('click', () => { selectedDate.setMonth(selectedDate.getMonth() + 1); render(); });
  $('viewAll').addEventListener('click', () => { document.querySelector('.transactions-panel').scrollIntoView({ behavior: 'smooth', block: 'center' }); });
  render();
})();
