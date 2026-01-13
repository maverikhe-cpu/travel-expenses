export type Balance = {
  userId: string;
  amount: bigint;
  currency: string;
};

export type Transaction = {
  from: string;
  to: string;
  amount: bigint;
  currency: string;
};

export function simplifyDebts(balances: Balance[]): Transaction[] {
  if (balances.length === 0) return [];

  const byCurrency = new Map<string, Balance[]>();

  balances.forEach((balance) => {
    const existing = byCurrency.get(balance.currency) || [];
    existing.push(balance);
    byCurrency.set(balance.currency, existing);
  });

  const allTransactions: Transaction[] = [];

  for (const [currency, currencyBalances] of byCurrency) {
    const transactions = simplifyDebtsForCurrency(currencyBalances);
    allTransactions.push(...transactions);
  }

  return allTransactions;
}

function simplifyDebtsForCurrency(balances: Balance[]): Transaction[] {
  const debtors: { userId: string; amount: bigint }[] = [];
  const creditors: { userId: string; amount: bigint }[] = [];

  balances.forEach((balance) => {
    if (balance.amount < 0n) {
      debtors.push({ userId: balance.userId, amount: -balance.amount });
    } else if (balance.amount > 0n) {
      creditors.push({ userId: balance.userId, amount: balance.amount });
    }
  });

  debtors.sort((a, b) => Number(b.amount - a.amount));
  creditors.sort((a, b) => Number(b.amount - a.amount));

  const transactions: Transaction[] = [];
  let debtorIdx = 0;
  let creditorIdx = 0;

  while (debtorIdx < debtors.length && creditorIdx < creditors.length) {
    const debtor = debtors[debtorIdx];
    const creditor = creditors[creditorIdx];

    const amount = debtor.amount < creditor.amount ? debtor.amount : creditor.amount;

    if (amount > 0n) {
      transactions.push({
        from: debtor.userId,
        to: creditor.userId,
        amount,
        currency: balances[0].currency,
      });
    }

    debtor.amount -= amount;
    creditor.amount -= amount;

    if (debtor.amount === 0n) {
      debtorIdx++;
    }
    if (creditor.amount === 0n) {
      creditorIdx++;
    }
  }

  return transactions;
}

export function calculateNetBalances(
  expenses: {
    paidBy: string;
    splits: { userId: string; amount: bigint }[];
  }[]
): Balance[] {
  const balances = new Map<string, bigint>();

  expenses.forEach((expense) => {
    const totalAmount = expense.splits.reduce((sum, split) => sum + split.amount, 0n);
    const current = balances.get(expense.paidBy) || 0n;
    balances.set(expense.paidBy, current + totalAmount);

    expense.splits.forEach((split) => {
      const current = balances.get(split.userId) || 0n;
      balances.set(split.userId, current - split.amount);
    });
  });

  const results: Balance[] = [];

  balances.forEach((amount, userId) => {
    if (amount !== 0n) {
      results.push({ userId, amount, currency: "USD" });
    }
  });

  return results;
}
