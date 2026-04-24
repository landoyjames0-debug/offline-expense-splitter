import { saveGroupSnapshot } from '../../data/localSnapshotStore';

export async function deleteExpenseFromSnapshot(groupSnapshot, expenseId) {
  const expenseExists = groupSnapshot.expenses.some((expense) => expense.id === expenseId);
  if (!expenseExists) {
    throw new Error('Expense not found.');
  }

  const nextSnapshot = {
    ...groupSnapshot,
    expenses: groupSnapshot.expenses.filter((expense) => expense.id !== expenseId),
  };

  await saveGroupSnapshot(nextSnapshot);
  return nextSnapshot;
}
