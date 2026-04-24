import { saveGroupSnapshot } from '../../data/localSnapshotStore';
import { normalizeExpenseNote, parseAmountCents, validatePayer } from './addExpenseToSnapshot';

function findExpenseIndex(groupSnapshot, expenseId) {
  const expenseIndex = groupSnapshot.expenses.findIndex((expense) => expense.id === expenseId);
  if (expenseIndex === -1) {
    throw new Error('Expense not found.');
  }
  return expenseIndex;
}

export async function editExpenseInSnapshot(groupSnapshot, expenseId, updates) {
  const expenseIndex = findExpenseIndex(groupSnapshot, expenseId);
  const existingExpense = groupSnapshot.expenses[expenseIndex];
  const nextPaidBy = updates.paidBy || existingExpense.paidBy;

  validatePayer(groupSnapshot, nextPaidBy);

  const updatedExpense = {
    ...existingExpense,
    paidBy: nextPaidBy,
    amountCents:
      updates.amount !== undefined ? parseAmountCents(updates.amount) : existingExpense.amountCents,
    note: updates.note !== undefined ? normalizeExpenseNote(updates.note) : existingExpense.note,
    updatedAt: Math.floor(Date.now() / 1000),
  };

  const nextExpenses = [...groupSnapshot.expenses];
  nextExpenses[expenseIndex] = updatedExpense;

  const nextSnapshot = {
    ...groupSnapshot,
    expenses: nextExpenses,
  };

  await saveGroupSnapshot(nextSnapshot);
  return nextSnapshot;
}
