import { Pressable, ScrollView, Text, View } from 'react-native';
import { StatCard } from '../components/ui/StatCard';
import { ExpenseRow } from '../components/ui/ExpenseRow';
import { APP_TABS } from '../constants/tabs';

export function HomeScreen({
  styles,
  isDarkMode,
  displayName,
  activeGroupName,
  groups,
  activeGroupId,
  handleSwitchGroup,
  isCompact,
  membersCount,
  expensesCount,
  totalSpentText,
  backupHealth,
  backupHealthToneStyle,
  backupHealthTextStyle,
  handleExportBackup,
  setActiveTab,
  recentExpenses,
  memberIndex,
  formatMoney,
  actionError,
}) {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.headerBlock}>
        <Text style={[styles.topKicker, isDarkMode ? styles.textMutedDark : null]}>SPLITFLOW</Text>
        <Text style={[styles.title, isDarkMode ? styles.textPrimaryDark : null]}>{activeGroupName}</Text>
        <Text style={[styles.subtitle, isDarkMode ? styles.textMutedDark : null]}>
          Hey, <Text style={[styles.subtitleStrong, isDarkMode ? styles.textPrimaryDark : null]}>{displayName}</Text>
        </Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalChips}>
        {groups.map((group) => (
          <Pressable
            key={group.id}
            onPress={() => handleSwitchGroup(group.id)}
            style={[
              styles.groupChip,
              isDarkMode ? styles.groupChipDark : null,
              group.id === activeGroupId ? styles.groupChipActive : null,
            ]}
          >
            <Text style={[styles.groupChipText, group.id === activeGroupId ? styles.groupChipTextActive : null]}>
              {group.name}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={[styles.heroCard, isDarkMode ? styles.heroCardDark : null]}>
        <Text style={[styles.heroLabel, isDarkMode ? styles.textMutedDark : null]}>TOTAL SPENT</Text>
        <Text style={[styles.heroAmount, isDarkMode ? styles.textPrimaryDark : null]}>{totalSpentText}</Text>
        <Text style={[styles.heroSub, isDarkMode ? styles.textMutedDark : null]}>
          {expensesCount} expenses · {membersCount} members
        </Text>
      </View>

      <View style={[styles.statsGridTight, isCompact ? styles.statsGridCompact : null]}>
        <StatCard styles={styles} isDarkMode={isDarkMode} isCompact={isCompact} label="Members" value={membersCount} />
        <StatCard styles={styles} isDarkMode={isDarkMode} isCompact={isCompact} label="Expenses" value={expensesCount} />
        <Pressable onPress={backupHealth.tone === 'good' ? undefined : handleExportBackup} style={styles.flexOne}>
          <StatCard
            styles={styles}
            isDarkMode={isDarkMode}
            isCompact={isCompact}
            label="Backup"
            value={backupHealth.label}
            toneStyle={backupHealthToneStyle}
            textStyle={backupHealthTextStyle}
          />
        </Pressable>
      </View>
      {backupHealth.tone !== 'good' ? (
        <Text style={[styles.hintText, isDarkMode ? styles.textMutedDark : null]}>Tap backup card to export now.</Text>
      ) : null}

      <View style={styles.homeActionStack}>
        <Pressable style={styles.actionButton} onPress={() => setActiveTab(APP_TABS.EXPENSES)}>
          <Text style={styles.actionButtonText}>+ Add Expense</Text>
        </Pressable>
        <View style={[styles.homeUtilityRow, isCompact ? styles.actionGridCompact : null]}>
          <Pressable style={[styles.secondaryButton, styles.flexOne, isDarkMode ? styles.secondaryButtonDark : null]} onPress={() => setActiveTab(APP_TABS.EXPENSES)}>
            <Text style={[styles.secondaryButtonText, isDarkMode ? styles.secondaryButtonTextDark : null]}>Members</Text>
          </Pressable>
          <Pressable style={[styles.secondaryButton, styles.flexOne, isDarkMode ? styles.secondaryButtonDark : null]} onPress={() => setActiveTab(APP_TABS.BALANCES)}>
            <Text style={[styles.secondaryButtonText, isDarkMode ? styles.secondaryButtonTextDark : null]}>Balances</Text>
          </Pressable>
          <Pressable style={[styles.secondaryButton, styles.flexOne, isDarkMode ? styles.secondaryButtonDark : null]} onPress={handleExportBackup}>
            <Text style={[styles.secondaryButtonText, isDarkMode ? styles.secondaryButtonTextDark : null]}>Export</Text>
          </Pressable>
        </View>
      </View>

      <View style={[styles.card, isDarkMode ? styles.cardDark : null]}>
        <View style={styles.spaceBetween}>
          <Text style={[styles.cardTitle, isDarkMode ? styles.textPrimaryDark : null]}>Recent Activity</Text>
          <Pressable onPress={() => setActiveTab(APP_TABS.EXPENSES)}>
            <Text style={styles.linkText}>View all</Text>
          </Pressable>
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
              showActions={false}
            />
          ))
        ) : (
          <Text style={[styles.emptyStateText, isDarkMode ? styles.textMutedDark : null]}>
            No recent activity yet. Add your first expense to get started.
          </Text>
        )}
      </View>

      <View style={[styles.adventureCard, isDarkMode ? styles.adventureCardDark : null]}>
        <Text style={[styles.adventureTitle, isDarkMode ? styles.textPrimaryDark : null]}>Plan your next adventure</Text>
        <Text style={[styles.adventureSubtitle, isDarkMode ? styles.textMutedDark : null]}>
          Create a new expense and keep your shared budget stress-free.
        </Text>
      </View>

      {actionError ? <Text style={[styles.errorText, isDarkMode ? styles.errorTextDark : null]}>{actionError}</Text> : null}
    </ScrollView>
  );
}
