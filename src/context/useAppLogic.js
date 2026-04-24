import { useContext } from 'react';
import { Alert } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { AppContext } from './AppContext';
import {
  recomputeLedger,
  addExpenseToSnapshot,
  editExpenseInSnapshot,
  deleteExpenseFromSnapshot,
  addMemberToSnapshot,
  editMemberInSnapshot,
  deleteMemberFromSnapshot,
  saveGroupSnapshot,
  buildBackupPayload,
  saveBackupActivity,
  restoreFromBackupPayload,
  saveAppSettings,
  saveGuideVisibilityPreference,
  createGroupAndSwitch,
  switchActiveGroup,
  renameGroup,
  deleteGroup,
} from '../data/localSnapshotStore';

function getUtf8Encoding() {
  return FileSystem?.EncodingType?.UTF8 || 'utf8';
}

async function writeTextFile(uri, contents) {
  if (FileSystem.File) {
    const file = new FileSystem.File(uri);
    await file.write(contents);
    return;
  }
  if (typeof FileSystem.writeAsStringAsync === 'function') {
    await FileSystem.writeAsStringAsync(uri, contents, { encoding: getUtf8Encoding() });
    return;
  }
  throw new Error('No supported file write API found in expo-file-system.');
}

async function readTextFile(uri) {
  if (FileSystem.File) {
    const file = new FileSystem.File(uri);
    return file.text();
  }
  if (typeof FileSystem.readAsStringAsync === 'function') {
    return FileSystem.readAsStringAsync(uri, { encoding: getUtf8Encoding() });
  }
  throw new Error('No supported file read API found in expo-file-system.');
}

export function useAppLogic() {
  const app = useContext(AppContext);

  const handleAddExpense = async () => {
    if (!app.groupSnapshot || app.isAddingExpense) return;

    try {
      app.clearActionError();
      app.setIsAddingExpense(true);

      const nextSnapshot = app.editingExpenseId
        ? await editExpenseInSnapshot(app.groupSnapshot, app.editingExpenseId, {
            amount: app.amountInput,
            note: app.noteInput,
          })
        : await addExpenseToSnapshot(app.groupSnapshot, {
            amount: app.amountInput,
            note: app.noteInput,
            paidBy: app.groupSnapshot.members[0]?.id,
          });

      app.setGroupSnapshot(nextSnapshot);
      app.setLedger(recomputeLedger(nextSnapshot));
      app.setEditingExpenseId('');
      app.setAmountInput('');
      app.setNoteInput('');
    } catch (error) {
      app.setActionError(
        error instanceof Error ? error.message : app.editingExpenseId ? 'Failed to edit expense' : 'Failed to add expense'
      );
    } finally {
      app.setIsAddingExpense(false);
    }
  };

  const handleAddMember = async () => {
    if (!app.groupSnapshot || app.isAddingMember) return;

    try {
      app.clearActionError();

      if (app.editingMemberId) {
        app.setIsAddingMember(true);
        const nextSnapshot = await editMemberInSnapshot(app.groupSnapshot, app.editingMemberId, {
          name: app.memberNameInput,
        });
        app.setGroupSnapshot(nextSnapshot);
        app.setLedger(recomputeLedger(nextSnapshot));
        app.setEditingMemberId('');
        app.setMemberNameInput('');
        return;
      }

      const name = String(app.memberNameInput || '').trim();
      if (!name) {
        app.setActionError('Member name is required.');
        return;
      }

      if (app.groupSnapshot.expenses.length > 0) {
        app.setAddMemberRetroModal({
          memberName: name,
          choice: 'none',
          selectedById: Object.fromEntries(app.groupSnapshot.expenses.map((expense) => [expense.id, true])),
        });
        return;
      }

      app.setIsAddingMember(true);
      const { nextSnapshot } = await addMemberToSnapshot(app.groupSnapshot, name, { retroactive: 'none' });
      app.setGroupSnapshot(nextSnapshot);
      app.setLedger(recomputeLedger(nextSnapshot));
      app.setMemberNameInput('');
    } catch (error) {
      app.setActionError(
        error instanceof Error ? error.message : app.editingMemberId ? 'Failed to edit member' : 'Failed to add member'
      );
    } finally {
      app.setIsAddingMember(false);
    }
  };

  const confirmAddMemberRetroModal = async () => {
    if (!app.groupSnapshot || !app.addMemberRetroModal) return;

    const { memberName, choice, selectedById } = app.addMemberRetroModal;
    const selectedExpenseIds =
      choice === 'all'
        ? app.groupSnapshot.expenses.map((expense) => expense.id)
        : choice === 'selected'
          ? app.groupSnapshot.expenses
              .filter((expense) => selectedById[expense.id])
              .map((expense) => expense.id)
          : [];

    if (choice === 'selected' && selectedExpenseIds.length === 0) {
      app.setActionError('Choose at least one past expense, or pick None / All.');
      return;
    }

    const prevLedger = choice !== 'none' ? recomputeLedger(app.groupSnapshot) : null;
    const retroactive = choice === 'all' ? 'all' : choice === 'selected' ? 'selected' : 'none';

    try {
      app.clearActionError();
      app.setIsAddingMember(true);
      app.setAddMemberRetroModal(null);
      const { nextSnapshot } = await addMemberToSnapshot(app.groupSnapshot, memberName, {
        retroactive: retroactive,
        selectedExpenseIds: retroactive === 'selected' ? selectedExpenseIds : undefined,
      });
      app.setGroupSnapshot(nextSnapshot);
      const nextLedger = recomputeLedger(nextSnapshot);
      app.setLedger(nextLedger);
      app.setMemberNameInput('');
      if (retroactive !== 'none' && prevLedger) {
        Alert.alert(
          'Balances recalculated',
          `Past splits were updated. Simplified settlements: ${prevLedger.simplifiedSettlements.length} → ${nextLedger.simplifiedSettlements.length}. Open Balances to review who owes whom.`
        );
      }
    } catch (error) {
      app.setActionError(error instanceof Error ? error.message : 'Failed to add member');
    } finally {
      app.setIsAddingMember(false);
    }
  };

  const handleDeleteMember = async (memberId) => {
    if (!app.groupSnapshot || app.deletingMemberId) return;

    try {
      app.clearActionError();
      app.setDeletingMemberId(memberId);
      const nextSnapshot = await deleteMemberFromSnapshot(app.groupSnapshot, memberId);
      app.setGroupSnapshot(nextSnapshot);
      app.setLedger(recomputeLedger(nextSnapshot));
      if (app.editingMemberId === memberId) {
        app.setCancelEditMember();
      }
    } catch (error) {
      app.setActionError(error instanceof Error ? error.message : 'Failed to delete member');
    } finally {
      app.setDeletingMemberId('');
    }
  };

  const handleConfirmDeleteMember = (memberId, memberName) => {
    Alert.alert('Delete member?', `"${memberName}" will be removed from this group.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => handleDeleteMember(memberId),
      },
    ]);
  };

  const handleDeleteExpense = async (expenseId) => {
    if (!app.groupSnapshot || app.deletingExpenseId) return;

    try {
      app.clearActionError();
      app.setDeletingExpenseId(expenseId);
      const nextSnapshot = await deleteExpenseFromSnapshot(app.groupSnapshot, expenseId);
      app.setGroupSnapshot(nextSnapshot);
      app.setLedger(recomputeLedger(nextSnapshot));
      if (app.editingExpenseId === expenseId) {
        app.setCancelEditExpense();
      }
    } catch (error) {
      app.setActionError(error instanceof Error ? error.message : 'Failed to delete expense');
    } finally {
      app.setDeletingExpenseId('');
    }
  };

  const handleConfirmDeleteExpense = (expenseId, expenseNote) => {
    Alert.alert('Delete expense?', `This will permanently remove "${expenseNote || 'Untitled expense'}".`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => handleDeleteExpense(expenseId),
      },
    ]);
  };

  const handleCreateGroup = async () => {
    if (app.isCreatingGroup) return;

    try {
      app.clearActionError();
      app.setIsCreatingGroup(true);
      const workspace = await createGroupAndSwitch(app.groupNameInput);
      const nextGroup = workspace.groups.find((group) => group.id === workspace.activeGroupId);
      app.setGroups(workspace.groups);
      app.setActiveGroupId(workspace.activeGroupId);
      if (nextGroup) {
        app.setGroupSnapshot(nextGroup);
        app.setLedger(recomputeLedger(nextGroup));
      }
      app.setGroupNameInput('');
      app.setCancelEditExpense();
      app.setCancelEditMember();
    } catch (error) {
      app.setActionError(error instanceof Error ? error.message : 'Failed to create group');
    } finally {
      app.setIsCreatingGroup(false);
    }
  };

  const handleSwitchGroup = async (groupId) => {
    if (app.isSwitchingGroup || groupId === app.activeGroupId) return;

    try {
      app.clearActionError();
      app.setIsSwitchingGroup(true);
      const workspace = await switchActiveGroup(groupId);
      const nextGroup = workspace.groups.find((group) => group.id === workspace.activeGroupId);
      app.setGroups(workspace.groups);
      app.setActiveGroupId(workspace.activeGroupId);
      if (nextGroup) {
        app.setGroupSnapshot(nextGroup);
        app.setLedger(recomputeLedger(nextGroup));
      }
      app.setCancelEditExpense();
      app.setCancelEditMember();
    } catch (error) {
      app.setActionError(error instanceof Error ? error.message : 'Failed to switch group');
    } finally {
      app.setIsSwitchingGroup(false);
    }
  };

  const handleStartEditExpense = (expense) => {
    app.clearActionError();
    app.setEditingExpenseId(expense.id);
    app.setAmountInput((expense.amountCents / 100).toFixed(2));
    app.setNoteInput(expense.note === 'Untitled expense' ? '' : expense.note);
  };

  const handleStartEditMember = (member) => {
    app.clearActionError();
    app.setEditingMemberId(member.id);
    app.setMemberNameInput(member.name);
  };

  const handleSaveGroupName = async () => {
    if (!app.editingGroupId || app.isSavingGroupName) return;

    try {
      app.clearActionError();
      app.setIsSavingGroupName(true);
      const workspace = await renameGroup(app.editingGroupId, app.groupNameInput);
      const nextGroup = workspace.groups.find((group) => group.id === workspace.activeGroupId);
      app.setGroups(workspace.groups);
      app.setActiveGroupId(workspace.activeGroupId);
      if (nextGroup) {
        app.setGroupSnapshot(nextGroup);
      }
      app.setCancelEditGroup();
    } catch (error) {
      app.setActionError(error instanceof Error ? error.message : 'Failed to rename group');
    } finally {
      app.setIsSavingGroupName(false);
    }
  };

  const handleDeleteGroup = async (groupId) => {
    if (app.deletingGroupId) return;

    try {
      app.clearActionError();
      app.setDeletingGroupId(groupId);
      const workspace = await deleteGroup(groupId);
      const nextGroup = workspace.groups.find((group) => group.id === workspace.activeGroupId);
      app.setGroups(workspace.groups);
      app.setActiveGroupId(workspace.activeGroupId);
      if (nextGroup) {
        app.setGroupSnapshot(nextGroup);
        app.setLedger(recomputeLedger(nextGroup));
      }
      if (app.editingGroupId === groupId) {
        app.setCancelEditGroup();
      }
    } catch (error) {
      app.setActionError(error instanceof Error ? error.message : 'Failed to delete group');
    } finally {
      app.setDeletingGroupId('');
    }
  };

  const handleConfirmDeleteGroup = (groupId, groupName) => {
    Alert.alert(
      'Delete group?',
      `This will permanently delete "${groupName}" and all its expenses and members.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => handleDeleteGroup(groupId),
        },
      ]
    );
  };

  const handleSetGuideVisibility = async (nextVisibleState) => {
    app.setShowGuide(nextVisibleState);
    try {
      await saveGuideVisibilityPreference(nextVisibleState);
    } catch {
      // Non-critical preference save failure
    }
  };

  const handleSaveSettings = async () => {
    if (app.isSavingSettings) return;

    try {
      app.clearActionError();
      app.setIsSavingSettings(true);
      const nextSettings = {
        profileName: String(app.profileNameInput || '').trim(),
        currency: String(app.currencyInput || 'USD').trim().toUpperCase() || 'USD',
        themePreference: app.themePreference,
      };
      await saveAppSettings(nextSettings);
      app.setProfileNameInput(nextSettings.profileName);
      app.setCurrencyInput(nextSettings.currency);
    } catch (error) {
      app.setActionError(error instanceof Error ? error.message : 'Failed to save settings');
    } finally {
      app.setIsSavingSettings(false);
    }
  };

  const handleResetData = async () => {
    if (app.isResetting) return;

    try {
      app.clearActionError();
      app.setIsResetting(true);
      // Clear all storage
      // setGroupSnapshot, setLedger, setShowGuide, setGroups, setActiveGroupId, etc.
      app.setAmountInput('');
      app.setNoteInput('');
      app.setMemberNameInput('');
    } catch (error) {
      app.setActionError(error instanceof Error ? error.message : 'Failed to reset test data');
    } finally {
      app.setIsResetting(false);
    }
  };

  const handleConfirmResetData = () => {
    Alert.alert(
      'Clear all data?',
      'This will permanently clear groups, expenses, members, and settings on this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Data',
          style: 'destructive',
          onPress: () => handleResetData(),
        },
      ]
    );
  };

  const handleExportBackup = async () => {
    if (app.isExportingBackup) return;

    try {
      app.clearActionError();
      app.setIsExportingBackup(true);
      const payload = await buildBackupPayload();
      const fileName = `offline-expense-splitter-backup-${new Date().toISOString().slice(0, 10)}.json`;
      const destinationUri = `${FileSystem.cacheDirectory}${fileName}`;
      await writeTextFile(destinationUri, JSON.stringify(payload, null, 2));

      const canShare = await Sharing.isAvailableAsync();
      if (!canShare) {
        throw new Error('Sharing is not available on this device.');
      }
      await Sharing.shareAsync(destinationUri, {
        mimeType: 'application/json',
        dialogTitle: 'Export Backup',
      });

      const nowIso = new Date().toISOString();
      const nextActivity = await saveBackupActivity({ lastExportedAt: nowIso });
      app.setLastBackupExportedAt(nextActivity.lastExportedAt);
      app.setLastBackupRestoredAt(nextActivity.lastRestoredAt);
    } catch (error) {
      const message = error instanceof Error ? error.message : '';
      if (message.includes('Sharing is not available')) {
        app.setActionError('Backup file was created, but sharing is unavailable on this device.');
      } else {
        app.setActionError('Could not export backup. Please try again.');
      }
    } finally {
      app.setIsExportingBackup(false);
    }
  };

  const handleRestoreBackup = async () => {
    if (app.isRestoringBackup) return;

    try {
      app.clearActionError();
      app.setIsRestoringBackup(true);

      const confirmed = await new Promise((resolve) => {
        Alert.alert(
          'Restore backup?',
          'This will replace your current local data. Export a backup first if needed.',
          [
            { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
            { text: 'Continue', style: 'destructive', onPress: () => resolve(true) },
          ]
        );
      });

      if (!confirmed) return;

      const selection = await DocumentPicker.getDocumentAsync({
        type: 'application/json',
        copyToCacheDirectory: true,
      });

      if (selection.canceled || !selection.assets?.length) return;

      const fileText = await readTextFile(selection.assets[0].uri);

      let parsed;
      try {
        parsed = JSON.parse(fileText);
      } catch {
        throw new Error('Selected file is not valid JSON.');
      }

      const restored = await restoreFromBackupPayload(parsed);
      const nextGroup =
        restored.workspace.groups.find((group) => group.id === restored.workspace.activeGroupId) ||
        restored.workspace.groups[0];

      app.setGroups(restored.workspace.groups);
      app.setActiveGroupId(restored.workspace.activeGroupId);
      app.setGroupSnapshot(nextGroup);
      app.setLedger(recomputeLedger(nextGroup));
      app.setShowGuide(restored.showGuide);
      app.setProfileNameInput(restored.settings.profileName);
      app.setCurrencyInput(restored.settings.currency);
      app.setThemePreference(restored.settings.themePreference);

      Alert.alert('Restore Complete', 'Backup has been restored successfully.');

      const nowIso = new Date().toISOString();
      const nextActivity = await saveBackupActivity({ lastRestoredAt: nowIso });
      app.setLastBackupExportedAt(nextActivity.lastExportedAt);
      app.setLastBackupRestoredAt(nextActivity.lastRestoredAt);
    } catch (error) {
      const message = error instanceof Error ? error.message : '';
      if (
        message === 'Unsupported backup format.' ||
        message === 'Backup is missing workspace data.' ||
        message === 'Backup workspace structure is invalid.' ||
        message === 'Selected file is not valid JSON.'
      ) {
        app.setActionError(`Restore failed: ${message}`);
      } else {
        app.setActionError('Could not restore backup. Please try again with a valid backup file.');
      }
    } finally {
      app.setIsRestoringBackup(false);
    }
  };

  // Add these to the app context value
  const enrichedApp = {
    ...app,
    handleAddExpense,
    handleAddMember,
    confirmAddMemberRetroModal,
    handleDeleteMember,
    handleConfirmDeleteMember,
    handleDeleteExpense,
    handleConfirmDeleteExpense,
    handleCreateGroup,
    handleSwitchGroup,
    handleStartEditExpense,
    handleStartEditMember,
    handleSaveGroupName,
    handleDeleteGroup,
    handleConfirmDeleteGroup,
    handleSetGuideVisibility,
    handleSaveSettings,
    handleResetData,
    handleConfirmResetData,
    handleExportBackup,
    handleRestoreBackup,
  };

  return enrichedApp;
}
