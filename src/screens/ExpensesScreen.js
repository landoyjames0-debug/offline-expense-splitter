import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SegmentControl } from '../components/ui/SegmentControl';
import { ActionRow } from '../components/ui/ActionRow';
import { ExpenseRow } from '../components/ui/ExpenseRow';

export function ExpensesScreen({
  styles,
  isDarkMode,
  activeGroupName,
  expensesCount,
  expensePanel,
  setExpensePanel,
  editingExpenseId,
  amountInput,
  setAmountInput,
  noteInput,
  setNoteInput,
  members,
  isAddingExpense,
  handleAddExpense,
  editingMemberId,
  memberNameInput,
  setMemberNameInput,
  isAddingMember,
  handleAddMember,
  recentExpenses,
  recentExpenseFilter,
  setRecentExpenseFilter,
  memberIndex,
  formatMoney,
  onEditExpense,
  onDeleteExpense,
  handleDeleteMember,
  handleStartEditMember,
}) {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.headerBlock}>
        <Text style={[styles.sectionHeading, isDarkMode ? styles.textPrimaryDark : null]}>Expenses</Text>
        <Text style={[styles.sectionSub, isDarkMode ? styles.textMutedDark : null]}>
          {activeGroupName} · {expensesCount} total
        </Text>
      </View>
      <SegmentControl
        styles={styles}
        value={expensePanel}
        onChange={setExpensePanel}
        isDarkMode={isDarkMode}
        options={[
          { value: 'add', label: 'Add Expense' },
          { value: 'recent', label: 'Recent Expenses' },
        ]}
      />

      <View style={[styles.heroCardCompact, isDarkMode ? styles.heroCardDark : null]}>
        <Text style={[styles.heroLabel, isDarkMode ? styles.textMutedDark : null]}>GROUP SUMMARY</Text>
        <Text style={[styles.heroSub, isDarkMode ? styles.textMutedDark : null]}>
          {activeGroupName} · {members.length} members · {expensesCount} expenses
        </Text>
      </View>

      {expensePanel === 'add' ? (
        <>
          <View style={[styles.card, isDarkMode ? styles.cardDark : null]}>
            <Text style={[styles.cardTitle, isDarkMode ? styles.textPrimaryDark : null]}>{editingExpenseId ? 'Edit Expense' : 'Add Expense'}</Text>
            <TextInput
              value={amountInput}
              onChangeText={setAmountInput}
              keyboardType="decimal-pad"
              placeholder="0.00"
              style={[styles.input, styles.inputMono, isDarkMode ? styles.inputDark : null]}
            />
            <TextInput value={noteInput} onChangeText={setNoteInput} placeholder="Note (optional)" style={[styles.input, isDarkMode ? styles.inputDark : null, styles.inlineInput]} />
            <Text style={[styles.hintText, isDarkMode ? styles.textMutedDark : null]}>Payer is set to the first member in your list.</Text>
            <Pressable onPress={handleAddExpense} disabled={isAddingExpense || members.length === 0} style={[styles.actionButton, styles.inlineButton]}>
              <Text style={styles.actionButtonText}>{editingExpenseId ? 'Save Changes' : 'Save Expense'}</Text>
            </Pressable>
          </View>

          <View style={[styles.card, isDarkMode ? styles.cardDark : null]}>
            <Text style={[styles.cardTitle, isDarkMode ? styles.textPrimaryDark : null]}>{editingMemberId ? 'Edit Member' : 'Add Member'}</Text>
            <TextInput value={memberNameInput} onChangeText={setMemberNameInput} placeholder="Member name" style={[styles.input, isDarkMode ? styles.inputDark : null]} />
            <Pressable
              onPress={handleAddMember}
              disabled={isAddingMember}
              style={[styles.secondaryButton, isDarkMode ? styles.secondaryButtonDark : null, styles.inlineButton]}
            >
              <Text style={[styles.secondaryButtonText, isDarkMode ? styles.secondaryButtonTextDark : null]}>
                {editingMemberId ? 'Save Member' : 'Add Member'}
              </Text>
            </Pressable>
          </View>
        </>
      ) : (
        <>
          <View style={styles.filterRow}>
            {[
              { value: 'all', label: 'All' },
              { value: 'month', label: 'This month' },
              { value: 'week', label: 'This week' },
              { value: 'day', label: 'Today' },
            ].map((filterOption) => (
              <Pressable
                key={filterOption.value}
                style={[styles.filterChip, recentExpenseFilter === filterOption.value ? styles.filterChipActive : null]}
                onPress={() => setRecentExpenseFilter(filterOption.value)}
              >
                <Text style={[styles.filterChipText, recentExpenseFilter === filterOption.value ? styles.filterChipTextActive : null]}>
                  {filterOption.label}
                </Text>
              </Pressable>
            ))}
          </View>
          {recentExpenses.length ? (
            recentExpenses.map((expense) => (
              <ExpenseRow
                key={expense.id}
                styles={styles}
                isDarkMode={isDarkMode}
                expense={expense}
                memberIndex={memberIndex}
                formatMoney={formatMoney}
                onEditExpense={onEditExpense}
                onDeleteExpense={onDeleteExpense}
              />
            ))
          ) : (
            <View style={[styles.card, isDarkMode ? styles.cardDark : null]}>
              <Text style={[styles.emptyStateText, isDarkMode ? styles.textMutedDark : null]}>
                No expenses found for this filter.
              </Text>
            </View>
          )}
        </>
      )}

      <View style={[styles.card, isDarkMode ? styles.cardDark : null]}>
        <Text style={[styles.cardTitle, isDarkMode ? styles.textPrimaryDark : null]}>Members</Text>
        {members.length ? (
          members.map((member, index) => (
            <ActionRow
              key={member.id}
              styles={styles}
              extraStyle={[styles.memberRow, index === members.length - 1 ? styles.memberRowLast : null]}
            >
              <View style={styles.memberInline}>
                <View style={styles.memberAvatar}>
                  <Text style={styles.memberAvatarText}>{member.name.charAt(0).toUpperCase()}</Text>
                </View>
                <Text style={[styles.memberName, isDarkMode ? styles.textPrimaryDark : null]}>{member.name}</Text>
              </View>
              <ActionRow styles={styles} extraStyle={styles.expenseActionsRow}>
                <Pressable onPress={() => handleStartEditMember(member)} style={[styles.smallButton, isDarkMode ? styles.smallButtonDark : null]}>
                  <Text style={[styles.smallButtonText, isDarkMode ? styles.textPrimaryDark : null]}>Edit</Text>
                </Pressable>
                <Pressable onPress={() => handleDeleteMember(member.id, member.name)} style={styles.smallDeleteButton}>
                  <Text style={styles.smallDeleteButtonText}>Delete</Text>
                </Pressable>
              </ActionRow>
            </ActionRow>
          ))
        ) : (
          <Text style={[styles.emptyStateText, isDarkMode ? styles.textMutedDark : null]}>
            No members yet. Add one to start splitting expenses.
          </Text>
        )}
      </View>
    </ScrollView>
  );
}
