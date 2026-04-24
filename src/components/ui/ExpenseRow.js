import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatExpenseDateTime } from '../../utils/expenseDates';
import { ActionRow } from './ActionRow';

export function ExpenseRow({
  styles,
  isDarkMode,
  expense,
  memberIndex,
  formatMoney,
  onEditExpense,
  onDeleteExpense,
  showActions = true,
}) {
  const payerName = memberIndex[expense.paidBy] || 'Member';
  const expenseDateLabel = formatExpenseDateTime(expense);
  const note = String(expense.note || '').toLowerCase();
  const iconMeta =
    note.includes('food') || note.includes('dinner') || note.includes('grocery')
      ? { name: 'restaurant-outline', color: '#f97316', bg: '#fff7ed', border: '#fed7aa' }
      : note.includes('uber') || note.includes('grab') || note.includes('transport')
        ? { name: 'car-outline', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' }
        : note.includes('internet') || note.includes('bill') || note.includes('electric')
          ? { name: 'flash-outline', color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' }
          : note.includes('coffee')
            ? { name: 'cafe-outline', color: '#ea580c', bg: '#fff7ed', border: '#fed7aa' }
            : note.includes('gas')
              ? { name: 'car-sport-outline', color: '#0ea5e9', bg: '#ecfeff', border: '#bae6fd' }
              : { name: 'card-outline', color: '#475569', bg: '#f8fafc', border: '#e2e8f0' };
  return (
    <View style={[styles.card, isDarkMode ? styles.cardDark : null, styles.expenseCardCompact]}>
      <View style={styles.expenseTopRow}>
        <View style={[styles.expenseIconBadge, { backgroundColor: iconMeta.bg, borderColor: iconMeta.border }]}>
          <Ionicons
            name={iconMeta.name}
            size={18}
            color={iconMeta.color}
          />
        </View>
        <View style={styles.expenseTextWrap}>
          <Text style={[styles.expenseNote, isDarkMode ? styles.textPrimaryDark : null]} numberOfLines={1}>
            {expense.note}
          </Text>
          <Text style={[styles.expenseMeta, isDarkMode ? styles.textMutedDark : null]} numberOfLines={2}>
            {expenseDateLabel ? `${payerName} paid · ${expenseDateLabel}` : `${payerName} paid`}
          </Text>
        </View>
        <Text style={[styles.expenseAmount, isDarkMode ? styles.textPrimaryDark : null]}>
          {formatMoney(expense.amountCents)}
        </Text>
      </View>
      {showActions ? (
        <ActionRow styles={styles} extraStyle={styles.expenseActionsRow}>
          <Pressable onPress={() => onEditExpense(expense)} style={[styles.smallButton, isDarkMode ? styles.smallButtonDark : null]}>
            <Text style={[styles.smallButtonText, isDarkMode ? styles.textPrimaryDark : null]}>Edit</Text>
          </Pressable>
          <Pressable onPress={() => onDeleteExpense(expense.id)} style={styles.smallDeleteButton}>
            <Text style={styles.smallDeleteButtonText}>Delete</Text>
          </Pressable>
        </ActionRow>
      ) : null}
    </View>
  );
}
