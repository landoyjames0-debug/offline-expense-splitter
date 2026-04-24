import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { ActionRow } from '../components/ui/ActionRow';

export function SettingsScreen({
  styles,
  isDarkMode,
  profileNameInput,
  setProfileNameInput,
  currencyInput,
  setCurrencyInput,
  themePreference,
  setThemePreference,
  handleSaveSettings,
  isSavingSettings,
  storageSchemaVersion,
  backupHealth,
  backupHealthToneStyle,
  backupHealthTextStyle,
  handleExportBackup,
  formatDateTime,
  lastBackupExportedAt,
  lastBackupRestoredAt,
  isExportingBackup,
  handleRestoreBackup,
  isRestoringBackup,
  groupNameInput,
  setGroupNameInput,
  handleCreateGroup,
  isCreatingGroup,
  groups,
  activeGroupId,
  handleSwitchGroup,
  handleStartEditGroup,
  handleConfirmDeleteGroup,
  editingGroupId,
  handleSaveGroupName,
  isSavingGroupName,
  handleCancelEditGroup,
  handleResetData,
  isResetting,
  actionError,
}) {
  const [isCurrencyDrawerOpen, setIsCurrencyDrawerOpen] = useState(false);
  const currencyOptions = ['USD', 'PHP', 'EUR', 'JPY', 'GBP', 'AUD', 'CAD', 'SGD'];
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.headerBlock}>
        <Text style={[styles.sectionHeading, isDarkMode ? styles.textPrimaryDark : null]}>Settings</Text>
        <Text style={[styles.sectionSub, isDarkMode ? styles.textMutedDark : null]}>
          Manage your profile and preferences
        </Text>
      </View>
      <View style={[styles.card, isDarkMode ? styles.cardDark : null]}>
        <Text style={[styles.cardTitle, isDarkMode ? styles.textPrimaryDark : null]}>Profile</Text>
        <TextInput value={profileNameInput} onChangeText={setProfileNameInput} placeholder="Your name" style={[styles.input, isDarkMode ? styles.inputDark : null]} />
        <Pressable
          style={[styles.input, styles.inlineInput, styles.currencyPickerButton, isDarkMode ? styles.inputDark : null]}
          onPress={() => setIsCurrencyDrawerOpen((current) => !current)}
        >
          <Text style={isDarkMode ? styles.textPrimaryDark : null}>{currencyInput}</Text>
          <Text style={isDarkMode ? styles.textMutedDark : null}>{isCurrencyDrawerOpen ? '▲' : '▼'}</Text>
        </Pressable>
        {isCurrencyDrawerOpen ? (
          <View style={[styles.currencyDrawer, isDarkMode ? styles.cardDark : null]}>
            {currencyOptions.map((currencyCode) => (
              <Pressable
                key={currencyCode}
                style={[styles.currencyOption, currencyInput === currencyCode ? styles.currencyOptionActive : null]}
                onPress={() => {
                  setCurrencyInput(currencyCode);
                  setIsCurrencyDrawerOpen(false);
                }}
              >
                <Text style={[styles.currencyOptionText, currencyInput === currencyCode ? styles.currencyOptionTextActive : null]}>
                  {currencyCode}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : null}
        <Pressable
          style={[styles.secondaryButton, isDarkMode ? styles.secondaryButtonDark : null, styles.inlineButton]}
          onPress={handleSaveSettings}
        >
          <Text style={[styles.secondaryButtonText, isDarkMode ? styles.secondaryButtonTextDark : null]}>
            {isSavingSettings ? 'Saving Profile...' : 'Save Profile'}
          </Text>
        </Pressable>
      </View>

      <View style={[styles.card, isDarkMode ? styles.cardDark : null]}>
        <Text style={[styles.cardTitle, isDarkMode ? styles.textPrimaryDark : null]}>Appearance</Text>
        <View style={styles.appearanceRow}>
          {[
            { value: 'system', label: 'System', icon: '⚙' },
            { value: 'light', label: 'Light', icon: '☀' },
            { value: 'dark', label: 'Dark', icon: '◔' },
          ].map((theme) => (
            <Pressable
              key={theme.value}
              style={[
                styles.appearanceOption,
                themePreference === theme.value ? styles.appearanceOptionActive : null,
                isDarkMode ? styles.secondaryButtonDark : null,
              ]}
              onPress={() => setThemePreference(theme.value)}
            >
              <Text style={[styles.appearanceIcon, themePreference === theme.value ? styles.appearanceOptionTextActive : null]}>
                {theme.icon}
              </Text>
              <Text style={[styles.appearanceOptionText, themePreference === theme.value ? styles.appearanceOptionTextActive : null]}>
                {theme.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={[styles.card, isDarkMode ? styles.cardDark : null]}>
        <Text style={[styles.cardTitle, isDarkMode ? styles.textPrimaryDark : null]}>Data Safety</Text>
        <Text style={[styles.rowText, isDarkMode ? styles.textMutedDark : null]}>Storage schema v{storageSchemaVersion}</Text>
        <Pressable onPress={backupHealth.tone === 'good' ? undefined : handleExportBackup} style={[styles.healthRow, backupHealthToneStyle]}>
          <Text style={[styles.healthLabel, backupHealthTextStyle]}>Backup health: {backupHealth.label}</Text>
        </Pressable>
        <View style={styles.metaGrid}>
          <View>
            <Text style={[styles.metaLabel, isDarkMode ? styles.textMutedDark : null]}>Last export</Text>
            <Text style={[styles.metaValue, isDarkMode ? styles.textPrimaryDark : null]}>
              {formatDateTime(lastBackupExportedAt)}
            </Text>
          </View>
          <View>
            <Text style={[styles.metaLabel, isDarkMode ? styles.textMutedDark : null]}>Last restore</Text>
            <Text style={[styles.metaValue, isDarkMode ? styles.textPrimaryDark : null]}>
              {formatDateTime(lastBackupRestoredAt)}
            </Text>
          </View>
        </View>
        <Pressable style={[styles.secondaryButton, isDarkMode ? styles.secondaryButtonDark : null, styles.inlineButton]} onPress={handleExportBackup}>
          <Text style={[styles.secondaryButtonText, isDarkMode ? styles.secondaryButtonTextDark : null]}>
            {isExportingBackup ? 'Exporting Backup...' : 'Export Backup JSON'}
          </Text>
        </Pressable>
        <Pressable style={[styles.secondaryButton, isDarkMode ? styles.secondaryButtonDark : null, styles.inlineButton]} onPress={handleRestoreBackup}>
          <Text style={[styles.secondaryButtonText, isDarkMode ? styles.secondaryButtonTextDark : null]}>
            {isRestoringBackup ? 'Restoring Backup...' : 'Restore Backup JSON'}
          </Text>
        </Pressable>
      </View>

      <View style={[styles.card, isDarkMode ? styles.cardDark : null]}>
        <Text style={[styles.cardTitle, isDarkMode ? styles.textPrimaryDark : null]}>Groups</Text>
        <TextInput value={groupNameInput} onChangeText={setGroupNameInput} placeholder="New group name" style={[styles.input, isDarkMode ? styles.inputDark : null]} />
        <Pressable style={[styles.secondaryButton, isDarkMode ? styles.secondaryButtonDark : null, styles.inlineButton]} onPress={handleCreateGroup}>
          <Text style={[styles.secondaryButtonText, isDarkMode ? styles.secondaryButtonTextDark : null]}>
            {isCreatingGroup ? 'Creating Group...' : 'Create & Switch Group'}
          </Text>
        </Pressable>
        {groups.map((group, index) => (
          <ActionRow
            key={group.id}
            styles={styles}
            extraStyle={[
              styles.inlineButton,
              styles.memberRow,
              index === groups.length - 1 ? styles.memberRowLast : null,
            ]}
          >
            <Pressable
              onPress={() => handleSwitchGroup(group.id)}
              style={[styles.groupChip, isDarkMode ? styles.groupChipDark : null, group.id === activeGroupId ? styles.groupChipActive : null]}
            >
              <Text style={[styles.groupChipText, group.id === activeGroupId ? styles.groupChipTextActive : null]}>{group.name}</Text>
            </Pressable>
            <ActionRow styles={styles}>
              <Pressable onPress={() => handleStartEditGroup(group)} style={[styles.smallButton, isDarkMode ? styles.smallButtonDark : null]}>
                <Text style={[styles.smallButtonText, isDarkMode ? styles.textPrimaryDark : null]}>Rename</Text>
              </Pressable>
              <Pressable onPress={() => handleConfirmDeleteGroup(group.id, group.name)} style={styles.smallDeleteButton}>
                <Text style={styles.smallDeleteButtonText}>Delete</Text>
              </Pressable>
            </ActionRow>
          </ActionRow>
        ))}
        {editingGroupId ? (
          <View style={styles.inlineRow}>
            <Pressable onPress={handleSaveGroupName} style={[styles.secondaryButton, isDarkMode ? styles.secondaryButtonDark : null, styles.inlineButton, styles.flexButton]}>
              <Text style={[styles.secondaryButtonText, isDarkMode ? styles.secondaryButtonTextDark : null]}>
                {isSavingGroupName ? 'Saving Group...' : 'Save Name'}
              </Text>
            </Pressable>
            <Pressable onPress={handleCancelEditGroup} style={[styles.secondaryButton, isDarkMode ? styles.secondaryButtonDark : null, styles.inlineButton, styles.flexButton]}>
              <Text style={[styles.secondaryButtonText, isDarkMode ? styles.secondaryButtonTextDark : null]}>Cancel</Text>
            </Pressable>
          </View>
        ) : null}
      </View>

      <Pressable style={styles.dangerButton} onPress={handleResetData}>
        <Text style={styles.actionButtonText}>{isResetting ? 'Resetting...' : 'Clear All Data'}</Text>
      </Pressable>
      {actionError ? <Text style={[styles.errorText, isDarkMode ? styles.errorTextDark : null]}>{actionError}</Text> : null}
    </ScrollView>
  );
}
