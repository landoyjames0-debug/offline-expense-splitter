import { useContext } from 'react';
import { useColorScheme } from 'react-native';
import { AppContext } from '../../src/context/AppContext';
import { useAppLogic } from '../../src/context/useAppLogic';
import { ExpensesScreen } from '../../src/screens/ExpensesScreen';
import { styles } from '../../src/styles/appStyles';
import { expenseTimestampMs } from '../../src/utils/expenseDates';

export default function ExpensesRoute() {
  const app = useAppLogic();
  const colorScheme = useColorScheme();
  const isDarkMode = app.themePreference === 'system' 
    ? colorScheme === 'dark' 
    : app.themePreference === 'dark';

  const members = app.groupSnapshot?.members ?? [];
  const memberIndex = Object.fromEntries((app.groupSnapshot?.members ?? []).map((m) => [m.id, m.name]));
  const activeGroupName = app.groups.find((g) => g.id === app.activeGroupId)?.name || app.groupSnapshot?.name || 'My Group';
  const formatMoney = (amountCents) => `${app.currencyInput} ${(amountCents / 100).toFixed(2)}`;
  const allExpensesDesc = [...(app.groupSnapshot?.expenses ?? [])].reverse();

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfWeek = startOfToday - now.getDay() * 24 * 60 * 60 * 1000;
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

  const filteredRecentExpenses = allExpensesDesc.filter((expense) => {
    if (app.recentExpenseFilter === 'all') return true;
    const expenseDate = expenseTimestampMs(expense);
    if (expenseDate == null) return app.recentExpenseFilter === 'all';
    if (app.recentExpenseFilter === 'day') return expenseDate >= startOfToday;
    if (app.recentExpenseFilter === 'week') return expenseDate >= startOfWeek;
    if (app.recentExpenseFilter === 'month') return expenseDate >= startOfMonth;
    return true;
  });

  return (
    <ExpensesScreen
      styles={styles}
      isDarkMode={isDarkMode}
      groupSnapshot={app.groupSnapshot}
      amountInput={app.amountInput}
      setAmountInput={app.setAmountInput}
      noteInput={app.noteInput}
      setNoteInput={app.setNoteInput}
      handleAddExpense={app.handleAddExpense}
      isAddingExpense={app.isAddingExpense}
      expensePanel={app.expensePanel}
      setExpensePanel={app.setExpensePanel}
      editingExpenseId={app.editingExpenseId}
      handleStartEditExpense={app.handleStartEditExpense}
      handleCancelEditExpense={app.setCancelEditExpense}
      deletingExpenseId={app.deletingExpenseId}
      recentExpenseFilter={app.recentExpenseFilter}
      setRecentExpenseFilter={app.setRecentExpenseFilter}
      actionError={app.actionError}
      activeGroupName={activeGroupName}
      expensesCount={app.groupSnapshot?.expenses.length ?? 0}
      members={members}
      isAddingMember={app.isAddingMember}
      handleAddMember={app.handleAddMember}
      memberNameInput={app.memberNameInput}
      setMemberNameInput={app.setMemberNameInput}
      editingMemberId={app.editingMemberId}
      memberIndex={memberIndex}
      formatMoney={formatMoney}
      recentExpenses={filteredRecentExpenses}
      onEditExpense={(expense) => {
        app.handleStartEditExpense(expense);
        app.setExpensePanel('add');
      }}
      onDeleteExpense={(expenseId) => {
        const targetExpense = (app.groupSnapshot?.expenses ?? []).find((expense) => expense.id === expenseId);
        app.handleConfirmDeleteExpense(expenseId, targetExpense?.note);
      }}
      handleDeleteMember={app.handleConfirmDeleteMember}
      handleStartEditMember={app.handleStartEditMember}
    />
  );
}
