/**
 * Returns the current balance for one account.
 *
 * For cash, bank, UPI and wallet accounts:
 * opening balance - expenses - transfers out + transfers in.
 *
 * For credit cards, the value is the outstanding amount:
 * opening outstanding + card expenses - payments/transfers in.
 */
export function calculateAccountBalance({
  account,
  expenses = [],
  transfers = []
}) {
  if (!account) return 0;

  const accountExpenses = expenses.reduce((total, expense) => {
    if (String(expense.accountId) !== String(account.id)) return total;
    return total + (Number(expense.amount) || 0);
  }, 0);

  const incoming = transfers.reduce((total, transfer) => (
    String(transfer.toAccountId) === String(account.id)
      ? total + (Number(transfer.amount) || 0)
      : total
  ), 0);

  const outgoing = transfers.reduce((total, transfer) => (
    String(transfer.fromAccountId) === String(account.id)
      ? total + (Number(transfer.amount) || 0)
      : total
  ), 0);

  const openingBalance = Number(account.openingBalance) || 0;

  if (account.type === 'credit_card') {
    return Math.round((openingBalance + accountExpenses - incoming) * 100) / 100;
  }

  return Math.round((openingBalance - accountExpenses - outgoing + incoming) * 100) / 100;
}

export function calculateAccountBalances({ accounts = [], expenses = [], transfers = [] }) {
  return accounts.reduce((result, account) => {
    result[account.id] = calculateAccountBalance({ account, expenses, transfers });
    return result;
  }, {});
}
