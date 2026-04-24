import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  Text,
  useColorScheme,
  useWindowDimensions,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { styles } from './src/styles/appStyles';
import { APP_TABS } from './src/constants/tabs';
import { BottomTabBar } from './src/components/ui/BottomTabBar';
import { ConfirmationModal } from './src/components/ui/ConfirmationModal';
import { HomeScreen } from './src/screens/HomeScreen';
import { ExpensesScreen } from './src/screens/ExpensesScreen';
import { BalancesScreen } from './src/screens/BalancesScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import {
  clearAppSettings,
  clearGroupSnapshot,
  clearGuideVisibilityPreference,
  loadAppSettings,
  loadBackupActivity,
  loadGroupWorkspace,
  loadGuideVisibilityPreference,
  saveAppSettings,
  saveBackupActivity,
  saveGuideVisibilityPreference,
  buildBackupPayload,
  restoreFromBackupPayload,
  getStorageSchemaVersion,
  createGroupAndSwitch,
  switchActiveGroup,
  renameGroup,
  deleteGroup,
} from './src/data/localSnapshotStore';
import { recomputeLedger } from './src/domain/services/balanceEngine';
import { loadInitialGroupSnapshot } from './src/features/bootstrap/loadInitialGroup';
import { addExpenseToSnapshot } from './src/features/expenses/addExpenseToSnapshot';
import { editExpenseInSnapshot } from './src/features/expenses/editExpenseInSnapshot';
import { deleteExpenseFromSnapshot } from './src/features/expenses/deleteExpenseFromSnapshot';
import { addMemberToSnapshot } from './src/features/addMemberToSnapshot';
import { editMemberInSnapshot } from './src/features/members/editMemberInSnapshot';
import { deleteMemberFromSnapshot } from './src/features/members/deleteMemberFromSnapshot';
import { expenseTimestampMs } from './src/utils/expenseDates';

function downloadJsonOnWeb(fileName, jsonString) {
  if (typeof document === 'undefined') {
    throw new Error('Web download is not available in this environment.');
  }
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

function getWritableDirectory() {
  const legacyDocumentDir = FileSystem.documentDirectory;
  const legacyCacheDir = FileSystem.cacheDirectory;
  if (typeof legacyDocumentDir === 'string' && legacyDocumentDir.length > 0) {
    return legacyDocumentDir;
  }
  if (typeof legacyCacheDir === 'string' && legacyCacheDir.length > 0) {
    return legacyCacheDir;
  }

  // Expo SDK 54+ can expose directories under FileSystem.Paths.
  const paths = FileSystem.Paths;
  const modernDocumentDir = paths?.document?.uri;
  const modernCacheDir = paths?.cache?.uri;
  if (typeof modernDocumentDir === 'string' && modernDocumentDir.length > 0) {
    return modernDocumentDir.endsWith('/') ? modernDocumentDir : `${modernDocumentDir}/`;
  }
  if (typeof modernCacheDir === 'string' && modernCacheDir.length > 0) {
    return modernCacheDir.endsWith('/') ? modernCacheDir : `${modernCacheDir}/`;
  }
  return null;
}

function getUtf8Encoding() {
  return FileSystem?.EncodingType?.UTF8 || 'utf8';
}

function getErrorMessage(error) {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === 'string') return error;
  try {
    const serialized = JSON.stringify(error);
    return serialized && serialized !== '{}' ? serialized : '';
  } catch {
    return '';
  }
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

export default function App() {
  const colorScheme = useColorScheme();
  const window = useWindowDimensions();
  const [groupSnapshot, setGroupSnapshot] = useState(null);
  const [ledger, setLedger] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [isAddingExpense, setIsAddingExpense] = useState(false);
  const [isAddingMember, setIsAddingMember] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [deletingExpenseId, setDeletingExpenseId] = useState('');
  const [editingExpenseId, setEditingExpenseId] = useState('');
  const [deletingMemberId, setDeletingMemberId] = useState('');
  const [editingMemberId, setEditingMemberId] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [memberNameInput, setMemberNameInput] = useState('');
  const [showGuide, setShowGuide] = useState(true);
  const [groups, setGroups] = useState([]);
  const [activeGroupId, setActiveGroupId] = useState('');
  const [groupNameInput, setGroupNameInput] = useState('');
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);
  const [isSwitchingGroup, setIsSwitchingGroup] = useState(false);
  const [editingGroupId, setEditingGroupId] = useState('');
  const [isSavingGroupName, setIsSavingGroupName] = useState(false);
  const [deletingGroupId, setDeletingGroupId] = useState('');
  const [profileNameInput, setProfileNameInput] = useState('');
  const [currencyInput, setCurrencyInput] = useState('USD');
  const [themePreference, setThemePreference] = useState('system');
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [isExportingBackup, setIsExportingBackup] = useState(false);
  const [isRestoringBackup, setIsRestoringBackup] = useState(false);
  const [lastBackupExportedAt, setLastBackupExportedAt] = useState('');
  const [lastBackupRestoredAt, setLastBackupRestoredAt] = useState('');
  const [confirmationModal, setConfirmationModal] = useState({
    visible: false,
    title: '',
    message: '',
    confirmLabel: 'Confirm',
    cancelLabel: 'Cancel',
    isDestructive: false,
    onConfirm: null,
  });
  const [activeTab, setActiveTab] = useState(APP_TABS.HOME);
  const [expensePanel, setExpensePanel] = useState('add');
  const [recentExpenseFilter, setRecentExpenseFilter] = useState('all');
  const [balancePanel, setBalancePanel] = useState('raw');
  const [addMemberRetroModal, setAddMemberRetroModal] = useState(null);
  const fabPosition = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const fabPanResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) =>
        Math.abs(gestureState.dx) > 2 || Math.abs(gestureState.dy) > 2,
      onPanResponderGrant: () => {
        fabPosition.stopAnimation((value) => {
          fabPosition.setOffset(value);
          fabPosition.setValue({ x: 0, y: 0 });
        });
      },
      onPanResponderMove: Animated.event([null, { dx: fabPosition.x, dy: fabPosition.y }], {
        useNativeDriver: false,
      }),
      onPanResponderRelease: () => {
        fabPosition.flattenOffset();
      },
    })
  ).current;
  const isDarkMode =
    themePreference === 'system' ? colorScheme === 'dark' : themePreference === 'dark';
  const storageSchemaVersion = getStorageSchemaVersion();

  useEffect(() => {
    let isMounted = true;

    async function bootstrap() {
      try {
        const [initialSnapshot, initialGuideVisibility, workspace, settings, backupActivity] = await Promise.all([
          loadInitialGroupSnapshot(),
          loadGuideVisibilityPreference(),
          loadGroupWorkspace(),
          loadAppSettings(),
          loadBackupActivity(),
        ]);
        if (!isMounted) {
          return;
        }
        setGroupSnapshot(initialSnapshot);
        setLedger(recomputeLedger(initialSnapshot));
        setShowGuide(initialGuideVisibility);
        setGroups(workspace.groups);
        setActiveGroupId(workspace.activeGroupId);
        setProfileNameInput(settings.profileName);
        setCurrencyInput(settings.currency);
        setThemePreference(settings.themePreference);
        setLastBackupExportedAt(backupActivity.lastExportedAt);
        setLastBackupRestoredAt(backupActivity.lastRestoredAt);
      } catch (error) {
        if (!isMounted) {
          return;
        }
        setLoadError(error instanceof Error ? error.message : 'Unknown initialization error');
      }
    }

    bootstrap();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleAddExpense = async () => {
    if (!groupSnapshot || isAddingExpense) {
      return;
    }

    try {
      setActionError('');
      setIsAddingExpense(true);
      const nextSnapshot = editingExpenseId
        ? await editExpenseInSnapshot(groupSnapshot, editingExpenseId, {
            amount: amountInput,
            note: noteInput,
          })
        : await addExpenseToSnapshot(groupSnapshot, {
            amount: amountInput,
            note: noteInput,
            paidBy: groupSnapshot.members[0]?.id,
          });
      setGroupSnapshot(nextSnapshot);
      setLedger(recomputeLedger(nextSnapshot));
      setEditingExpenseId('');
      setAmountInput('');
      setNoteInput('');
    } catch (error) {
      setActionError(error instanceof Error ? error.message : editingExpenseId ? 'Failed to edit expense' : 'Failed to add expense');
    } finally {
      setIsAddingExpense(false);
    }
  };

  const handleResetData = async () => {
    if (isResetting) {
      return;
    }
    try {
      setActionError('');
      setIsResetting(true);
      await clearGroupSnapshot();
      await clearGuideVisibilityPreference();
      await clearAppSettings();
      const freshSnapshot = await loadInitialGroupSnapshot();
      setGroupSnapshot(freshSnapshot);
      setLedger(recomputeLedger(freshSnapshot));
      setNoteInput('');
      setAmountInput('');
      setMemberNameInput('');
      setEditingExpenseId('');
      setDeletingExpenseId('');
      setEditingMemberId('');
      setDeletingMemberId('');
      setShowGuide(true);
      setProfileNameInput('');
      setCurrencyInput('USD');
      setThemePreference('system');
      const workspace = await loadGroupWorkspace();
      setGroups(workspace.groups);
      setActiveGroupId(workspace.activeGroupId);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Failed to reset test data');
    } finally {
      setIsResetting(false);
    }
  };

  const handleAddMember = async () => {
    if (!groupSnapshot || isAddingMember) {
      return;
    }

    try {
      setActionError('');

      if (editingMemberId) {
        setIsAddingMember(true);
        const nextSnapshot = await editMemberInSnapshot(groupSnapshot, editingMemberId, { name: memberNameInput });
        setGroupSnapshot(nextSnapshot);
        setLedger(recomputeLedger(nextSnapshot));
        setEditingMemberId('');
        setMemberNameInput('');
        return;
      }

      const name = String(memberNameInput || '').trim();
      if (!name) {
        setActionError('Member name is required.');
        return;
      }

      if (groupSnapshot.expenses.length > 0) {
        setAddMemberRetroModal({
          memberName: name,
          choice: 'none',
          selectedById: Object.fromEntries(groupSnapshot.expenses.map((expense) => [expense.id, true])),
        });
        return;
      }

      setIsAddingMember(true);
      const { nextSnapshot } = await addMemberToSnapshot(groupSnapshot, name, { retroactive: 'none' });
      setGroupSnapshot(nextSnapshot);
      setLedger(recomputeLedger(nextSnapshot));
      setMemberNameInput('');
    } catch (error) {
      setActionError(error instanceof Error ? error.message : editingMemberId ? 'Failed to edit member' : 'Failed to add member');
    } finally {
      setIsAddingMember(false);
    }
  };

  const cancelAddMemberRetroModal = () => {
    setAddMemberRetroModal(null);
  };

  const confirmAddMemberRetroModal = async () => {
    if (!groupSnapshot || !addMemberRetroModal) {
      return;
    }
    const { memberName, choice, selectedById } = addMemberRetroModal;
    const selectedExpenseIds =
      choice === 'all'
        ? groupSnapshot.expenses.map((expense) => expense.id)
        : choice === 'selected'
          ? groupSnapshot.expenses.filter((expense) => selectedById[expense.id]).map((expense) => expense.id)
          : [];

    if (choice === 'selected' && selectedExpenseIds.length === 0) {
      setActionError('Choose at least one past expense, or pick None / All.');
      return;
    }

    const prevLedger = choice !== 'none' ? recomputeLedger(groupSnapshot) : null;
    const retroactive = choice === 'all' ? 'all' : choice === 'selected' ? 'selected' : 'none';

    try {
      setActionError('');
      setIsAddingMember(true);
      setAddMemberRetroModal(null);
      const { nextSnapshot } = await addMemberToSnapshot(groupSnapshot, memberName, {
        retroactive: retroactive,
        selectedExpenseIds: retroactive === 'selected' ? selectedExpenseIds : undefined,
      });
      setGroupSnapshot(nextSnapshot);
      const nextLedger = recomputeLedger(nextSnapshot);
      setLedger(nextLedger);
      setMemberNameInput('');
      if (retroactive !== 'none' && prevLedger) {
        Alert.alert(
          'Balances recalculated',
          `Past splits were updated. Simplified settlements: ${prevLedger.simplifiedSettlements.length} → ${nextLedger.simplifiedSettlements.length}. Open Balances to review who owes whom.`
        );
      }
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Failed to add member');
    } finally {
      setIsAddingMember(false);
    }
  };

  const handleStartEditExpense = (expense) => {
    setActionError('');
    setEditingExpenseId(expense.id);
    setAmountInput((expense.amountCents / 100).toFixed(2));
    setNoteInput(expense.note === 'Untitled expense' ? '' : expense.note);
  };

  const handleCancelEditExpense = () => {
    setEditingExpenseId('');
    setAmountInput('');
    setNoteInput('');
    setActionError('');
  };

  const handleStartEditMember = (member) => {
    setActionError('');
    setEditingMemberId(member.id);
    setMemberNameInput(member.name);
  };

  const handleCancelEditMember = () => {
    setEditingMemberId('');
    setMemberNameInput('');
    setActionError('');
  };

  const handleDeleteMember = async (memberId) => {
    if (!groupSnapshot || deletingMemberId) {
      return;
    }

    try {
      setActionError('');
      setDeletingMemberId(memberId);
      const nextSnapshot = await deleteMemberFromSnapshot(groupSnapshot, memberId);
      setGroupSnapshot(nextSnapshot);
      setLedger(recomputeLedger(nextSnapshot));
      if (editingMemberId === memberId) {
        handleCancelEditMember();
      }
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Failed to delete member');
    } finally {
      setDeletingMemberId('');
    }
  };

  const handleConfirmDeleteMember = (memberId, memberName) => {
    setConfirmationModal({
      visible: true,
      title: 'Delete member?',
      message: `"${memberName}" will be removed from this group.`,
      confirmLabel: 'Delete',
      cancelLabel: 'Cancel',
      isDestructive: true,
      onConfirm: () => handleDeleteMember(memberId),
    });
  };

  const handleDeleteExpense = async (expenseId) => {
    if (!groupSnapshot || deletingExpenseId) {
      return;
    }

    try {
      setActionError('');
      setDeletingExpenseId(expenseId);
      const nextSnapshot = await deleteExpenseFromSnapshot(groupSnapshot, expenseId);
      setGroupSnapshot(nextSnapshot);
      setLedger(recomputeLedger(nextSnapshot));
      if (editingExpenseId === expenseId) {
        handleCancelEditExpense();
      }
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Failed to delete expense');
    } finally {
      setDeletingExpenseId('');
    }
  };

  const handleConfirmDeleteExpense = (expenseId, expenseNote) => {
    setConfirmationModal({
      visible: true,
      title: 'Delete expense?',
      message: `This will permanently remove "${expenseNote || 'Untitled expense'}".`,
      confirmLabel: 'Delete',
      cancelLabel: 'Cancel',
      isDestructive: true,
      onConfirm: () => handleDeleteExpense(expenseId),
    });
  };

  const handleCreateGroup = async () => {
    if (isCreatingGroup) {
      return;
    }
    try {
      setActionError('');
      setIsCreatingGroup(true);
      const workspace = await createGroupAndSwitch(groupNameInput);
      const nextGroup = workspace.groups.find((group) => group.id === workspace.activeGroupId);
      setGroups(workspace.groups);
      setActiveGroupId(workspace.activeGroupId);
      if (nextGroup) {
        setGroupSnapshot(nextGroup);
        setLedger(recomputeLedger(nextGroup));
      }
      setGroupNameInput('');
      handleCancelEditExpense();
      handleCancelEditMember();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Failed to create group');
    } finally {
      setIsCreatingGroup(false);
    }
  };

  const handleSwitchGroup = async (groupId) => {
    if (isSwitchingGroup || groupId === activeGroupId) {
      return;
    }
    try {
      setActionError('');
      setIsSwitchingGroup(true);
      const workspace = await switchActiveGroup(groupId);
      const nextGroup = workspace.groups.find((group) => group.id === workspace.activeGroupId);
      setGroups(workspace.groups);
      setActiveGroupId(workspace.activeGroupId);
      if (nextGroup) {
        setGroupSnapshot(nextGroup);
        setLedger(recomputeLedger(nextGroup));
      }
      handleCancelEditExpense();
      handleCancelEditMember();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Failed to switch group');
    } finally {
      setIsSwitchingGroup(false);
    }
  };

  const handleStartEditGroup = (group) => {
    setActionError('');
    setEditingGroupId(group.id);
    setGroupNameInput(group.name);
  };

  const handleCancelEditGroup = () => {
    setEditingGroupId('');
    setGroupNameInput('');
    setActionError('');
  };

  const handleSaveGroupName = async () => {
    if (!editingGroupId || isSavingGroupName) {
      return;
    }
    try {
      setActionError('');
      setIsSavingGroupName(true);
      const workspace = await renameGroup(editingGroupId, groupNameInput);
      const nextGroup = workspace.groups.find((group) => group.id === workspace.activeGroupId);
      setGroups(workspace.groups);
      setActiveGroupId(workspace.activeGroupId);
      if (nextGroup) {
        setGroupSnapshot(nextGroup);
      }
      handleCancelEditGroup();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Failed to rename group');
    } finally {
      setIsSavingGroupName(false);
    }
  };

  const handleConfirmSaveGroupName = () => {
    if (!editingGroupId || isSavingGroupName) return;
    setConfirmationModal({
      visible: true,
      title: 'Save group name?',
      message: `Rename this group to "${String(groupNameInput || '').trim() || 'My Group'}"?`,
      confirmLabel: 'Save',
      cancelLabel: 'Cancel',
      isDestructive: false,
      onConfirm: handleSaveGroupName,
    });
  };

  const handleDeleteGroup = async (groupId) => {
    if (deletingGroupId) {
      return;
    }
    try {
      setActionError('');
      setDeletingGroupId(groupId);
      const workspace = await deleteGroup(groupId);
      const nextGroup = workspace.groups.find((group) => group.id === workspace.activeGroupId);
      setGroups(workspace.groups);
      setActiveGroupId(workspace.activeGroupId);
      if (nextGroup) {
        setGroupSnapshot(nextGroup);
        setLedger(recomputeLedger(nextGroup));
      }
      if (editingGroupId === groupId) {
        handleCancelEditGroup();
      }
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Failed to delete group');
    } finally {
      setDeletingGroupId('');
    }
  };

  const handleConfirmDeleteGroup = (groupId, groupName) => {
    setConfirmationModal({
      visible: true,
      title: 'Delete group?',
      message: `This will permanently delete "${groupName}" and all its expenses and members.`,
      confirmLabel: 'Delete',
      cancelLabel: 'Cancel',
      isDestructive: true,
      onConfirm: () => handleDeleteGroup(groupId),
    });
  };

  const handleSetGuideVisibility = async (nextVisibleState) => {
    setShowGuide(nextVisibleState);
    try {
      await saveGuideVisibilityPreference(nextVisibleState);
    } catch {
      // Non-critical preference save failure should not block core app usage.
    }
  };

  const handleConfirmCreateGroup = () => {
    if (isCreatingGroup) return;
    const nextName = String(groupNameInput || '').trim() || 'My Group';
    setConfirmationModal({
      visible: true,
      title: 'Create and switch group?',
      message: `Create a new group named "${nextName}" and switch to it now?`,
      confirmLabel: 'Create',
      cancelLabel: 'Cancel',
      isDestructive: false,
      onConfirm: handleCreateGroup,
    });
  };

  const handleConfirmAddExpense = () => {
    if (isAddingExpense) return;
    setConfirmationModal({
      visible: true,
      title: editingExpenseId ? 'Save expense changes?' : 'Add this expense?',
      message: editingExpenseId
        ? 'This will update the selected expense and recalculate balances.'
        : 'This will add a new expense and recalculate balances.',
      confirmLabel: editingExpenseId ? 'Save' : 'Add',
      cancelLabel: 'Cancel',
      isDestructive: false,
      onConfirm: handleAddExpense,
    });
  };

  const handleConfirmAddMember = () => {
    if (isAddingMember) return;
    setConfirmationModal({
      visible: true,
      title: editingMemberId ? 'Save member changes?' : 'Add this member?',
      message: editingMemberId
        ? 'This will update the selected member details.'
        : 'This will add the new member to the current group.',
      confirmLabel: editingMemberId ? 'Save' : 'Add',
      cancelLabel: 'Cancel',
      isDestructive: false,
      onConfirm: handleAddMember,
    });
  };

  const handleSaveSettings = async () => {
    if (isSavingSettings) {
      return;
    }
    try {
      setActionError('');
      setIsSavingSettings(true);
      const nextSettings = {
        profileName: String(profileNameInput || '').trim(),
        currency: String(currencyInput || 'USD').trim().toUpperCase() || 'USD',
        themePreference,
      };
      await saveAppSettings(nextSettings);
      setProfileNameInput(nextSettings.profileName);
      setCurrencyInput(nextSettings.currency);
      Alert.alert('Profile saved', 'Your profile and preferences were saved successfully.');
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Failed to save settings');
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleConfirmSaveSettings = () => {
    if (isSavingSettings) return;
    setConfirmationModal({
      visible: true,
      title: 'Save profile?',
      message: 'This will update your name, currency, and theme preference.',
      confirmLabel: 'Save',
      cancelLabel: 'Cancel',
      isDestructive: false,
      onConfirm: handleSaveSettings,
    });
  };

  const closeConfirmationModal = () => {
    setConfirmationModal((current) => ({ ...current, visible: false }));
  };

  const handleConfirmationModalConfirm = () => {
    const onConfirm = confirmationModal.onConfirm;
    closeConfirmationModal();
    if (typeof onConfirm === 'function') {
      onConfirm();
    }
  };

  const handleConfirmResetData = () => {
    setConfirmationModal({
      visible: true,
      title: 'Clear all data?',
      message: 'This will permanently clear groups, expenses, members, and settings on this device.',
      confirmLabel: 'Clear Data',
      cancelLabel: 'Cancel',
      isDestructive: true,
      onConfirm: handleResetData,
    });
  };

  const handleExportBackup = async () => {
    if (isExportingBackup) {
      return;
    }
    try {
      setActionError('');
      setIsExportingBackup(true);
      const payload = await buildBackupPayload();
      const fileName = `offline-expense-splitter-backup-${new Date().toISOString().slice(0, 10)}.json`;
      const payloadText = JSON.stringify(payload, null, 2);
      if (Platform.OS === 'web') {
        downloadJsonOnWeb(fileName, payloadText);
      } else {
        const baseDirectory = getWritableDirectory();
        if (!baseDirectory) {
          throw new Error('No writable storage directory available for export.');
        }
    const destinationUri = `${baseDirectory}${fileName}`;
        await writeTextFile(destinationUri, payloadText);

        const canShare = await Sharing.isAvailableAsync();
        if (canShare) {
          try {
            await Sharing.shareAsync(destinationUri, {
              mimeType: 'application/json',
              dialogTitle: 'Export Backup',
            });
          } catch (shareError) {
            const shareMessage = shareError instanceof Error ? shareError.message : '';
            const normalized = shareMessage.toLowerCase();
            if (
              normalized.includes('cancel') ||
              normalized.includes('dismiss') ||
              normalized.includes("didn't share")
            ) {
              // User closed the share dialog; backup file is still saved locally.
            } else {
              setActionError(
                `Backup saved locally, but share failed. ${shareMessage || 'You can still restore from local backup file.'}`
              );
            }
          }
        } else {
          setActionError('Backup saved locally, but sharing is not available on this device.');
        }
      }
      const nowIso = new Date().toISOString();
      const nextActivity = await saveBackupActivity({ lastExportedAt: nowIso });
      setLastBackupExportedAt(nextActivity.lastExportedAt);
      setLastBackupRestoredAt(nextActivity.lastRestoredAt);
    } catch (error) {
      const message = getErrorMessage(error);
      const lowered = message.toLowerCase();
      if (lowered.includes('cancel') || lowered.includes('dismiss')) {
        // User closed the share dialog; not a system error.
        return;
      }
      setActionError(`Could not export backup. ${message || 'Please try again.'}`);
    } finally {
      setIsExportingBackup(false);
    }
  };

  const confirmRestoreOverwrite = () =>
    new Promise((resolve) => {
      Alert.alert(
        'Restore backup?',
        'This will replace your current local data. Export a backup first if needed.',
        [
          { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
          { text: 'Continue', style: 'destructive', onPress: () => resolve(true) },
        ]
      );
    });

  const exportPreRestoreSafetyBackup = async () => {
    const payload = await buildBackupPayload();
    const fileName = `offline-expense-splitter-pre-restore-${new Date().toISOString().slice(0, 10)}.json`;
    const payloadText = JSON.stringify(payload, null, 2);
    if (Platform.OS === 'web') {
      downloadJsonOnWeb(fileName, payloadText);
      const nowIso = new Date().toISOString();
      const nextActivity = await saveBackupActivity({ lastExportedAt: nowIso });
      setLastBackupExportedAt(nextActivity.lastExportedAt);
      setLastBackupRestoredAt(nextActivity.lastRestoredAt);
      return true;
    }
    const destinationUri = `${FileSystem.cacheDirectory}${fileName}`;
    await writeTextFile(destinationUri, payloadText);
    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      try {
        await Sharing.shareAsync(destinationUri, {
          mimeType: 'application/json',
          dialogTitle: 'Save Current Data Backup',
        });
      } catch (shareError) {
        const shareMessage = shareError instanceof Error ? shareError.message : '';
        const normalized = shareMessage.toLowerCase();
        if (
          !normalized.includes('cancel') &&
          !normalized.includes('dismiss') &&
          !normalized.includes("didn't share")
        ) {
          setActionError(
            `Pre-restore safety backup saved locally, but share failed. ${shareMessage || ''}`.trim()
          );
        }
      }
    } else {
      setActionError('Pre-restore safety backup saved locally, but sharing is unavailable.');
    }
    const nowIso = new Date().toISOString();
    const nextActivity = await saveBackupActivity({ lastExportedAt: nowIso });
    setLastBackupExportedAt(nextActivity.lastExportedAt);
    setLastBackupRestoredAt(nextActivity.lastRestoredAt);
    return true;
  };

  const handleRestoreBackup = async () => {
    if (isRestoringBackup) {
      return;
    }
    try {
      setActionError('');
      const confirmed = await confirmRestoreOverwrite();
      if (!confirmed) {
        return;
      }
      setIsRestoringBackup(true);
      let safetyBackupShared = false;
      try {
        safetyBackupShared = await exportPreRestoreSafetyBackup();
      } catch {
        // Best-effort only; user can still continue with restore.
      }
      const selection = await DocumentPicker.getDocumentAsync({
        type: 'application/json',
        copyToCacheDirectory: true,
      });
      if (selection.canceled || !selection.assets?.length) {
        return;
      }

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

      setGroups(restored.workspace.groups);
      setActiveGroupId(restored.workspace.activeGroupId);
      setGroupSnapshot(nextGroup);
      setLedger(recomputeLedger(nextGroup));
      setShowGuide(restored.showGuide);
      setProfileNameInput(restored.settings.profileName);
      setCurrencyInput(restored.settings.currency);
      setThemePreference(restored.settings.themePreference);
      setAmountInput('');
      setNoteInput('');
      setMemberNameInput('');
      setEditingExpenseId('');
      setEditingMemberId('');
      setEditingGroupId('');
      setGroupNameInput('');
      Alert.alert(
        'Restore Complete',
        safetyBackupShared
          ? 'Backup has been restored. A safety backup of your previous data was exported first.'
          : 'Backup has been restored successfully.'
      );
      const nowIso = new Date().toISOString();
      const nextActivity = await saveBackupActivity({ lastRestoredAt: nowIso });
      setLastBackupExportedAt(nextActivity.lastExportedAt);
      setLastBackupRestoredAt(nextActivity.lastRestoredAt);
    } catch (error) {
      const message = error instanceof Error ? error.message : '';
      if (
        message === 'Unsupported backup format.' ||
        message === 'Backup is missing workspace data.' ||
        message === 'Backup workspace structure is invalid.' ||
        message === 'Selected file is not valid JSON.'
      ) {
        setActionError(`Restore failed: ${message}`);
      } else {
        setActionError('Could not restore backup. Please try again with a valid backup file.');
      }
    } finally {
      setIsRestoringBackup(false);
    }
  };

  if (loadError) {
    return (
      <SafeAreaView style={[styles.container, isDarkMode ? styles.containerDark : null]}>
        <View style={[styles.statusCard, isDarkMode ? styles.cardDark : null]}>
          <Text style={[styles.statusTitle, isDarkMode ? styles.textPrimaryDark : null]}>Initialization failed</Text>
          <Text style={[styles.statusText, isDarkMode ? styles.textMutedDark : null]}>{loadError}</Text>
        </View>
        <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      </SafeAreaView>
    );
  }

  if (!ledger) {
    return (
      <SafeAreaView style={[styles.container, isDarkMode ? styles.containerDark : null]}>
        <View style={[styles.statusCard, isDarkMode ? styles.cardDark : null]}>
          <Text style={[styles.statusTitle, isDarkMode ? styles.textPrimaryDark : null]}>Preparing offline data...</Text>
        </View>
        <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      </SafeAreaView>
    );
  }

  const memberIndex = Object.fromEntries((groupSnapshot?.members ?? []).map((m) => [m.id, m.name]));
  const members = groupSnapshot?.members ?? [];
  const allExpensesDesc = [...(groupSnapshot?.expenses ?? [])].reverse();
  const homeRecentExpenses = allExpensesDesc;
  const expenseCount = allExpensesDesc.length;
  const activeGroupName = groups.find((g) => g.id === activeGroupId)?.name || groupSnapshot?.name || 'My Group';
  const displayName = profileNameInput || 'You';
  const totalSpentCents = (groupSnapshot?.expenses ?? []).reduce((sum, e) => sum + e.amountCents, 0);
  const formatMoney = (amountCents) => `${currencyInput} ${(amountCents / 100).toFixed(2)}`;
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
  const backupHealth = getBackupHealth(lastBackupExportedAt);
  const backupHealthToneStyle =
    backupHealth.tone === 'good' ? styles.healthBadgeGood : backupHealth.tone === 'stale' ? styles.healthBadgeStale : styles.healthBadgeNever;
  const backupHealthTextStyle =
    backupHealth.tone === 'good'
      ? styles.healthBadgeTextGood
      : backupHealth.tone === 'stale'
        ? styles.healthBadgeTextStale
        : styles.healthBadgeTextNever;
  const isCompact = window.width < 390;
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfWeek = startOfToday - now.getDay() * 24 * 60 * 60 * 1000;
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const filteredRecentExpenses = allExpensesDesc.filter((expense) => {
    if (recentExpenseFilter === 'all') return true;
    const expenseDate = expenseTimestampMs(expense);
    if (expenseDate == null) return recentExpenseFilter === 'all';
    if (recentExpenseFilter === 'day') return expenseDate >= startOfToday;
    if (recentExpenseFilter === 'week') return expenseDate >= startOfWeek;
    if (recentExpenseFilter === 'month') return expenseDate >= startOfMonth;
    return true;
  });

  const handleEditExpenseFromList = (expense) => {
    handleStartEditExpense(expense);
    setExpensePanel('add');
    setActiveTab(APP_TABS.EXPENSES);
  };

  const handleQuickAddExpense = () => {
    setExpensePanel('add');
    setActiveTab(APP_TABS.EXPENSES);
  };

  const handleDeleteExpenseFromList = (expenseId) => {
    const targetExpense = (groupSnapshot?.expenses ?? []).find((expense) => expense.id === expenseId);
    handleConfirmDeleteExpense(expenseId, targetExpense?.note);
  };
  const showQuickAddFab = activeTab === APP_TABS.HOME || activeTab === APP_TABS.BALANCES;

  return (
    <SafeAreaView style={[styles.container, isDarkMode ? styles.containerDark : null]}>
      {activeTab === APP_TABS.HOME ? (
        <HomeScreen
          styles={styles}
          isDarkMode={isDarkMode}
          displayName={displayName}
          activeGroupName={activeGroupName}
          groups={groups}
          activeGroupId={activeGroupId}
          handleSwitchGroup={handleSwitchGroup}
          isCompact={isCompact}
          membersCount={members.length}
          expensesCount={groupSnapshot.expenses.length}
          totalSpentText={formatMoney(totalSpentCents)}
          backupHealth={backupHealth}
          backupHealthToneStyle={backupHealthToneStyle}
          backupHealthTextStyle={backupHealthTextStyle}
          handleExportBackup={handleExportBackup}
          setActiveTab={setActiveTab}
          recentExpenses={homeRecentExpenses}
          memberIndex={memberIndex}
          formatMoney={formatMoney}
          actionError={actionError}
        />
      ) : null}
      {activeTab === APP_TABS.EXPENSES ? (
        <ExpensesScreen
          styles={styles}
          isDarkMode={isDarkMode}
          activeGroupName={activeGroupName}
          expensesCount={groupSnapshot.expenses.length}
          expensePanel={expensePanel}
          setExpensePanel={setExpensePanel}
          editingExpenseId={editingExpenseId}
          amountInput={amountInput}
          setAmountInput={setAmountInput}
          noteInput={noteInput}
          setNoteInput={setNoteInput}
          members={members}
          isAddingExpense={isAddingExpense}
          handleAddExpense={handleConfirmAddExpense}
          editingMemberId={editingMemberId}
          memberNameInput={memberNameInput}
          setMemberNameInput={setMemberNameInput}
          isAddingMember={isAddingMember}
          handleAddMember={handleConfirmAddMember}
          recentExpenses={filteredRecentExpenses}
          recentExpenseFilter={recentExpenseFilter}
          setRecentExpenseFilter={setRecentExpenseFilter}
          memberIndex={memberIndex}
          formatMoney={formatMoney}
          onEditExpense={handleEditExpenseFromList}
          onDeleteExpense={handleDeleteExpenseFromList}
          handleDeleteMember={handleConfirmDeleteMember}
          handleStartEditMember={handleStartEditMember}
        />
      ) : null}
      {activeTab === APP_TABS.BALANCES ? (
        <BalancesScreen
          styles={styles}
          isDarkMode={isDarkMode}
          activeGroupName={activeGroupName}
          balancePanel={balancePanel}
          setBalancePanel={setBalancePanel}
          ledger={ledger}
          memberIndex={memberIndex}
          formatMoney={formatMoney}
        />
      ) : null}
      {activeTab === APP_TABS.SETTINGS ? (
        <SettingsScreen
          styles={styles}
          isDarkMode={isDarkMode}
          profileNameInput={profileNameInput}
          setProfileNameInput={setProfileNameInput}
          currencyInput={currencyInput}
          setCurrencyInput={setCurrencyInput}
          themePreference={themePreference}
          setThemePreference={setThemePreference}
          handleSaveSettings={handleConfirmSaveSettings}
          isSavingSettings={isSavingSettings}
          storageSchemaVersion={storageSchemaVersion}
          backupHealth={backupHealth}
          backupHealthToneStyle={backupHealthToneStyle}
          backupHealthTextStyle={backupHealthTextStyle}
          handleExportBackup={handleExportBackup}
          formatDateTime={formatDateTime}
          lastBackupExportedAt={lastBackupExportedAt}
          lastBackupRestoredAt={lastBackupRestoredAt}
          isExportingBackup={isExportingBackup}
          handleRestoreBackup={handleRestoreBackup}
          isRestoringBackup={isRestoringBackup}
          groupNameInput={groupNameInput}
          setGroupNameInput={setGroupNameInput}
          handleCreateGroup={handleConfirmCreateGroup}
          isCreatingGroup={isCreatingGroup}
          groups={groups}
          activeGroupId={activeGroupId}
          handleSwitchGroup={handleSwitchGroup}
          handleStartEditGroup={handleStartEditGroup}
          handleConfirmDeleteGroup={handleConfirmDeleteGroup}
          editingGroupId={editingGroupId}
          handleSaveGroupName={handleConfirmSaveGroupName}
          isSavingGroupName={isSavingGroupName}
          handleCancelEditGroup={handleCancelEditGroup}
          handleResetData={handleConfirmResetData}
          isResetting={isResetting}
          actionError={actionError}
        />
      ) : null}
      {showQuickAddFab ? (
        <Animated.View
          style={[styles.quickAddFab, { transform: [{ translateX: fabPosition.x }, { translateY: fabPosition.y }] }]}
          {...fabPanResponder.panHandlers}
        >
          <Pressable onPress={handleQuickAddExpense}>
            <Text style={styles.quickAddFabText}>+</Text>
          </Pressable>
        </Animated.View>
      ) : null}
      <Modal visible={Boolean(addMemberRetroModal)} animationType="fade" transparent onRequestClose={cancelAddMemberRetroModal}>
        <Pressable style={styles.modalBackdrop} onPress={cancelAddMemberRetroModal}>
          <Pressable style={[styles.modalCard, isDarkMode ? styles.modalCardDark : null]} onPress={(e) => e.stopPropagation()}>
            <Text style={[styles.modalTitle, isDarkMode ? styles.textPrimaryDark : null]}>
              {`Include "${addMemberRetroModal?.memberName}" in past expenses?`}
            </Text>
            <Text style={[styles.modalBody, isDarkMode ? styles.textMutedDark : null]}>
              {`This recalculates balances by adding them to the split for each expense you include. Totals stay the same; each person's share changes.`}
            </Text>
            <View style={styles.modalChoiceRow}>
              {[
                { value: 'none', label: 'None' },
                { value: 'all', label: 'All' },
                { value: 'selected', label: 'Pick' },
              ].map((opt) => (
                <Pressable
                  key={opt.value}
                  style={[
                    styles.modalChoiceChip,
                    isDarkMode ? styles.secondaryButtonDark : null,
                    addMemberRetroModal?.choice === opt.value ? styles.modalChoiceChipActive : null,
                  ]}
                  onPress={() =>
                    setAddMemberRetroModal((current) =>
                      current ? { ...current, choice: opt.value } : current
                    )
                  }
                >
                  <Text
                    style={[
                      styles.modalChoiceChipText,
                      isDarkMode ? styles.secondaryButtonTextDark : null,
                      addMemberRetroModal?.choice === opt.value ? styles.modalChoiceChipTextActive : null,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              ))}
            </View>
            {addMemberRetroModal?.choice === 'selected' ? (
              <ScrollView style={styles.modalPickList} nestedScrollEnabled>
                {groupSnapshot.expenses.map((expense) => (
                  <Pressable
                    key={expense.id}
                    style={styles.modalPickRow}
                    onPress={() =>
                      setAddMemberRetroModal((current) =>
                        current
                          ? {
                              ...current,
                              selectedById: {
                                ...current.selectedById,
                                [expense.id]: !current.selectedById[expense.id],
                              },
                            }
                          : current
                      )
                    }
                  >
                    <Text style={[styles.modalPickCheck, addMemberRetroModal.selectedById[expense.id] ? styles.modalPickCheckOn : null]}>
                      {addMemberRetroModal.selectedById[expense.id] ? '✓' : '○'}
                    </Text>
                    <Text style={[styles.modalPickLabel, isDarkMode ? styles.textPrimaryDark : null]} numberOfLines={1}>
                      {expense.note}
                    </Text>
                    <Text style={[styles.modalPickAmount, isDarkMode ? styles.textMutedDark : null]}>
                      {formatMoney(expense.amountCents)}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            ) : null}
            <View style={styles.modalActions}>
              <Pressable style={[styles.secondaryButton, isDarkMode ? styles.secondaryButtonDark : null, styles.flexOne]} onPress={cancelAddMemberRetroModal}>
                <Text style={[styles.secondaryButtonText, isDarkMode ? styles.secondaryButtonTextDark : null]}>Cancel</Text>
              </Pressable>
              <Pressable style={[styles.actionButton, styles.flexOne]} onPress={confirmAddMemberRetroModal}>
                <Text style={styles.actionButtonText}>{isAddingMember ? 'Adding…' : 'Add member'}</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
      <ConfirmationModal
        visible={confirmationModal.visible}
        title={confirmationModal.title}
        message={confirmationModal.message}
        confirmLabel={confirmationModal.confirmLabel}
        cancelLabel={confirmationModal.cancelLabel}
        onConfirm={handleConfirmationModalConfirm}
        onCancel={closeConfirmationModal}
        styles={styles}
        isDarkMode={isDarkMode}
        isDestructive={confirmationModal.isDestructive}
      />
      <BottomTabBar styles={styles} isDarkMode={isDarkMode} activeTab={activeTab} onTabChange={setActiveTab} />
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />
    </SafeAreaView>
  );
}
