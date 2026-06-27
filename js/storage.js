const STORAGE_KEY = 'budget-planner-transactions';

function loadTransactions() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return [];
    }

    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn('Unable to load transactions', error);
    return [];
  }
}

function saveTransactions(transactions) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function addTransaction(transaction) {
  const transactions = loadTransactions();
  transactions.unshift(transaction);
  saveTransactions(transactions);
  return transactions;
}

function deleteTransactionById(id) {
  const transactions = loadTransactions().filter((transaction) => transaction.id !== id);
  saveTransactions(transactions);
  return transactions;
}

function clearAllTransactions() {
  saveTransactions([]);
  return [];
}
