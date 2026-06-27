let transactions = [];

function initApp() {
  transactions = loadTransactions();
  bindEvents();
  populateCategoryOptions();
  renderApp();
}

function bindEvents() {
  const form = document.getElementById('transactionForm');
  const typeSelect = document.getElementById('type');
  const clearAllBtn = document.getElementById('clearAllBtn');

  form.addEventListener('submit', handleFormSubmit);
  clearAllBtn.addEventListener('click', handleClearAll);
  typeSelect.addEventListener('change', () => {
    const categoryInput = document.getElementById('category');
    categoryInput.value = '';
    categoryInput.focus();
  });
}

function handleFormSubmit(event) {
  event.preventDefault();

  const formData = new FormData(event.currentTarget);
  const transaction = {
    id: createId(),
    type: formData.get('type'),
    category: String(formData.get('category') || '').trim(),
    amount: toNumber(formData.get('amount')),
    description: String(formData.get('description') || '').trim(),
    date: formData.get('date') || new Date().toISOString().slice(0, 10),
  };

  if (!transaction.category || !transaction.description || transaction.amount <= 0) {
    alert('Please fill out the form correctly.');
    return;
  }

  transactions = addTransaction(transaction);
  populateCategoryOptions();
  event.currentTarget.reset();
  document.getElementById('date').value = new Date().toISOString().slice(0, 10);
  renderApp();
}

function handleClearAll() {
  if (!transactions.length) {
    return;
  }

  const shouldClear = window.confirm('Remove all transactions from local storage?');
  if (!shouldClear) {
    return;
  }

  transactions = clearAllTransactions();
  renderApp();
}

function renderApp() {
  renderSummary();
  renderTransactions();
  renderCategoryChart(transactions);
}

function renderSummary() {
  const incomeTotal = transactions
    .filter((transaction) => transaction.type === 'income')
    .reduce((sum, transaction) => sum + toNumber(transaction.amount), 0);

  const expenseTotal = transactions
    .filter((transaction) => transaction.type === 'expense')
    .reduce((sum, transaction) => sum + toNumber(transaction.amount), 0);

  const balance = incomeTotal - expenseTotal;

  document.getElementById('incomeTotal').textContent = formatCurrency(incomeTotal);
  document.getElementById('expenseTotal').textContent = formatCurrency(expenseTotal);
  document.getElementById('balanceTotal').textContent = formatCurrency(balance);

  const ratio = incomeTotal > 0 ? Math.min(100, Math.round((expenseTotal / incomeTotal) * 100)) : 0;
  const ratioBar = document.getElementById('ratioBar');
  const ratioLabel = document.getElementById('ratioLabel');
  const meterHint = document.getElementById('meterHint');

  ratioBar.style.width = `${ratio}%`;
  ratioLabel.textContent = `${ratio}%`;

  if (incomeTotal === 0) {
    meterHint.textContent = 'Add income to start tracking your budget.';
  } else if (balance >= 0) {
    meterHint.textContent = `You are ${formatCurrency(balance)} ahead of your spending.`;
  } else {
    meterHint.textContent = `You are ${formatCurrency(Math.abs(balance))} over your budget.`;
  }
}

function renderTransactions() {
  const container = document.getElementById('transactionsList');

  if (!transactions.length) {
    container.innerHTML = '<div class="empty-state">No transactions yet. Add your first one above.</div>';
    return;
  }

  const sorted = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date));

  container.innerHTML = sorted
    .map((transaction) => `
      <div class="transaction-item">
        <div>
          <strong>${escapeHtml(transaction.description)}</strong>
          <div class="meta">${escapeHtml(transaction.category)} • ${formatDate(transaction.date)}</div>
        </div>
        <span class="transaction-type ${transaction.type}">${transaction.type}</span>
        <span class="transaction-amount ${transaction.type}">${transaction.type === 'income' ? '+' : '-'}${formatCurrency(transaction.amount)}</span>
        <button class="delete-btn" data-id="${transaction.id}" type="button">Delete</button>
      </div>
    `)
    .join('');

  container.querySelectorAll('.delete-btn').forEach((button) => {
    button.addEventListener('click', () => {
      const transactionId = button.getAttribute('data-id');
      transactions = deleteTransactionById(transactionId);
      renderApp();
    });
  });
}

function populateCategoryOptions() {
  const datalist = document.getElementById('categories');
  if (!datalist) {
    return;
  }

  const categories = [...new Set(transactions.map((transaction) => transaction.category).filter(Boolean))];
  datalist.innerHTML = categories
    .map((category) => `<option value="${escapeHtml(category)}"></option>`)
    .join('');
}

window.addEventListener('DOMContentLoaded', initApp);
