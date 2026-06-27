function buildCategoryStats(transactions) {
  const groups = {
    income: {},
    expense: {},
  };

  transactions.forEach((transaction) => {
    const { type, category, amount } = transaction;
    const key = category.trim() || 'Other';
    if (!groups[type][key]) {
      groups[type][key] = 0;
    }
    groups[type][key] += toNumber(amount);
  });

  return groups;
}

function renderCategoryChart(transactions, containerId = 'categoryChart') {
  const container = document.getElementById(containerId);
  if (!container) {
    return;
  }

  const stats = buildCategoryStats(transactions);
  const summary = Object.entries(stats.expense).concat(Object.entries(stats.income));

  if (!summary.length) {
    container.innerHTML = '<p class="empty-state">Add transactions to see category insights.</p>';
    return;
  }

  const html = Object.entries(stats.expense)
    .map(([category, amount]) => {
      const width = Math.max(8, Math.min(100, (amount / Math.max(1, getMaxAmount(stats.expense))) * 100));
      return `
        <div class="chart-group">
          <div class="chart-label">
            <span>${escapeHtml(category)}</span>
            <strong>${formatCurrency(amount)}</strong>
          </div>
          <div class="chart-bar-track">
            <div class="chart-bar-fill" style="width:${width}%; background: linear-gradient(90deg, #ff6b6b, #ff8f6b);"></div>
          </div>
        </div>
      `;
    })
    .join('');

  const incomeHtml = Object.entries(stats.income)
    .map(([category, amount]) => {
      const width = Math.max(8, Math.min(100, (amount / Math.max(1, getMaxAmount(stats.income))) * 100));
      return `
        <div class="chart-group">
          <div class="chart-label">
            <span>${escapeHtml(category)}</span>
            <strong>${formatCurrency(amount)}</strong>
          </div>
          <div class="chart-bar-track">
            <div class="chart-bar-fill" style="width:${width}%; background: linear-gradient(90deg, #24c46d, #5fe09c);"></div>
          </div>
        </div>
      `;
    })
    .join('');

  container.innerHTML = `
    <div>
      <h3>Expenses</h3>
      ${html || '<p class="empty-state">No expense categories yet.</p>'}
    </div>
    <div>
      <h3>Income</h3>
      ${incomeHtml || '<p class="empty-state">No income categories yet.</p>'}
    </div>
  `;
}

function getMaxAmount(group) {
  return Object.values(group).reduce((max, value) => Math.max(max, toNumber(value)), 0);
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
