import { useContext } from 'react';
import { useColorScheme } from 'react-native';
import { AppContext } from '../../src/context/AppContext';
import { useAppLogic } from '../../src/context/useAppLogic';
import { SettingsScreen } from '../../src/screens/SettingsScreen';
import { styles } from '../../src/styles/appStyles';
import { getStorageSchemaVersion } from '../../src/data/localSnapshotStore';

export default function SettingsRoute() {
  const app = useAppLogic();
  const colorScheme = useColorScheme();
  const isDarkMode = app.themePreference === 'system' 
    ? colorScheme === 'dark' 
    : app.themePreference === 'dark';

  const formatDateTime = (isoString) => {
    if (!isoString) return 'Never';
    const parsed = new Date(isoString);
    return Number.isNaN(parsed.getTime()) ? 'Unknown' : parsed.toLocaleString();
  };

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
    <SettingsScreen
      styles={styles}
      isDarkMode={isDarkMode}
      profileNameInput={app.profileNameInput}
      setProfileNameInput={app.setProfileNameInput}
      currencyInput={app.currencyInput}
      setCurrencyInput={app.setCurrencyInput}
      themePreference={app.themePreference}
      setThemePreference={app.setThemePreference}
      handleSaveSettings={app.handleSaveSettings}
      isSavingSettings={app.isSavingSettings}
      storageSchemaVersion={getStorageSchemaVersion()}
      backupHealth={backupHealth}
      backupHealthToneStyle={backupHealthToneStyle}
      backupHealthTextStyle={backupHealthTextStyle}
      handleExportBackup={app.handleExportBackup}
      formatDateTime={formatDateTime}
      lastBackupExportedAt={app.lastBackupExportedAt}
      lastBackupRestoredAt={app.lastBackupRestoredAt}
      isExportingBackup={app.isExportingBackup}
      handleRestoreBackup={app.handleRestoreBackup}
      isRestoringBackup={app.isRestoringBackup}
      groupNameInput={app.groupNameInput}
      setGroupNameInput={app.setGroupNameInput}
      handleCreateGroup={app.handleCreateGroup}
      isCreatingGroup={app.isCreatingGroup}
      groups={app.groups}
      activeGroupId={app.activeGroupId}
      handleSwitchGroup={app.handleSwitchGroup}
      handleStartEditGroup={app.handleStartEditGroup}
      handleConfirmDeleteGroup={app.handleConfirmDeleteGroup}
      editingGroupId={app.editingGroupId}
      handleSaveGroupName={app.handleSaveGroupName}
      isSavingGroupName={app.isSavingGroupName}
      handleCancelEditGroup={app.handleCancelEditGroup}
      handleResetData={app.handleConfirmResetData}
      isResetting={app.isResetting}
      actionError={app.actionError}
    />
  );
}
