import { useContext } from 'react';
import { useColorScheme } from 'react-native';
import { AppContext } from '../../src/context/AppContext';
import { useAppLogic } from '../../src/context/useAppLogic';
import { HomeScreen } from '../../src/screens/HomeScreen';
import { styles } from '../../src/styles/appStyles';

export default function HomeRoute() {
  const app = useAppLogic();
  const colorScheme = useColorScheme();
  const isDarkMode = app.themePreference === 'system' 
    ? colorScheme === 'dark' 
    : app.themePreference === 'dark';

  const members = app.groupSnapshot?.members ?? [];
  const totalSpentCents = (app.groupSnapshot?.expenses ?? []).reduce((sum, e) => sum + e.amountCents, 0);
  const formatMoney = (amountCents) => `${app.currencyInput} ${(amountCents / 100).toFixed(2)}`;
  const allExpensesDesc = [...(app.groupSnapshot?.expenses ?? [])].reverse();
  const memberIndex = Object.fromEntries((app.groupSnapshot?.members ?? []).map((m) => [m.id, m.name]));
  const activeGroupName = app.groups.find((g) => g.id === app.activeGroupId)?.name || app.groupSnapshot?.name || 'My Group';
  const displayName = app.profileNameInput || 'You';

  const getBackupHealth = (lastExportedAt) => {
    if (!lastExportedAt) return { label: 'Never', tone: 'never' };
    const parsed = new Date(lastExportedAt);
    if (Number.isNaN(parsed.getTime())) return { label: 'Never', tone: 'never' };
    return Date.now() - parsed.getTime() <= 7 * 24 * 60 * 60 * 1000
      ? { label: 'Good', tone: 'good' }
      : { label: 'Stale', tone: 'stale' };
  };

  const backupHealth = getBackupHealth(app.lastBackupExportedAt);
  const backupHealthToneStyle =
    backupHealth.tone === 'good' ? styles.healthBadgeGood : backupHealth.tone === 'stale' ? styles.healthBadgeStale : styles.healthBadgeNever;
  const backupHealthTextStyle =
    backupHealth.tone === 'good'
      ? styles.healthBadgeTextGood
      : backupHealth.tone === 'stale'
        ? styles.healthBadgeTextStale
        : styles.healthBadgeTextNever;

  return (
    <HomeScreen
      styles={styles}
      isDarkMode={isDarkMode}
      groups={app.groups}
      activeGroupId={app.activeGroupId}
      groupNameInput={app.groupNameInput}
      setGroupNameInput={app.setGroupNameInput}
      handleCreateGroup={app.handleCreateGroup}
      isCreatingGroup={app.isCreatingGroup}
      handleSwitchGroup={app.handleSwitchGroup}
      isSwitchingGroup={app.isSwitchingGroup}
      handleStartEditGroup={app.handleStartEditGroup}
      handleConfirmDeleteGroup={app.handleConfirmDeleteGroup}
      editingGroupId={app.editingGroupId}
      handleSaveGroupName={app.handleSaveGroupName}
      isSavingGroupName={app.isSavingGroupName}
      handleCancelEditGroup={app.handleCancelEditGroup}
      showGuide={app.showGuide}
      handleSetGuideVisibility={app.handleSetGuideVisibility}
      actionError={app.actionError}
      groupSnapshot={app.groupSnapshot}
      loadError={app.loadError}
      displayName={displayName}
      activeGroupName={activeGroupName}
      membersCount={members.length}
      expensesCount={app.groupSnapshot?.expenses.length ?? 0}
      totalSpentText={formatMoney(totalSpentCents)}
      backupHealth={backupHealth}
      backupHealthToneStyle={backupHealthToneStyle}
      backupHealthTextStyle={backupHealthTextStyle}
      handleExportBackup={app.handleExportBackup}
      recentExpenses={allExpensesDesc}
      memberIndex={memberIndex}
      formatMoney={formatMoney}
    />
  );
}
