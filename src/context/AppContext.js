import { createContext, useReducer, useCallback } from 'react';

export const AppContext = createContext();

// Action types
export const ACTIONS = {
  // Initialization
  SET_INITIAL_STATE: 'SET_INITIAL_STATE',
  SET_LOAD_ERROR: 'SET_LOAD_ERROR',

  // Group and Snapshot
  SET_GROUP_SNAPSHOT: 'SET_GROUP_SNAPSHOT',
  SET_LEDGER: 'SET_LEDGER',
  SET_GROUPS: 'SET_GROUPS',
  SET_ACTIVE_GROUP_ID: 'SET_ACTIVE_GROUP_ID',

  // UI State - Forms
  SET_AMOUNT_INPUT: 'SET_AMOUNT_INPUT',
  SET_NOTE_INPUT: 'SET_NOTE_INPUT',
  SET_MEMBER_NAME_INPUT: 'SET_MEMBER_NAME_INPUT',
  SET_GROUP_NAME_INPUT: 'SET_GROUP_NAME_INPUT',

  // UI State - Loading
  SET_IS_ADDING_EXPENSE: 'SET_IS_ADDING_EXPENSE',
  SET_IS_ADDING_MEMBER: 'SET_IS_ADDING_MEMBER',
  SET_IS_RESETTING: 'SET_IS_RESETTING',
  SET_IS_CREATING_GROUP: 'SET_IS_CREATING_GROUP',
  SET_IS_SWITCHING_GROUP: 'SET_IS_SWITCHING_GROUP',
  SET_IS_SAVING_GROUP_NAME: 'SET_IS_SAVING_GROUP_NAME',
  SET_IS_SAVING_SETTINGS: 'SET_IS_SAVING_SETTINGS',
  SET_IS_EXPORTING_BACKUP: 'SET_IS_EXPORTING_BACKUP',
  SET_IS_RESTORING_BACKUP: 'SET_IS_RESTORING_BACKUP',

  // UI State - Editing/Deleting
  SET_EDITING_EXPENSE_ID: 'SET_EDITING_EXPENSE_ID',
  SET_DELETING_EXPENSE_ID: 'SET_DELETING_EXPENSE_ID',
  SET_EDITING_MEMBER_ID: 'SET_EDITING_MEMBER_ID',
  SET_DELETING_MEMBER_ID: 'SET_DELETING_MEMBER_ID',
  SET_EDITING_GROUP_ID: 'SET_EDITING_GROUP_ID',
  SET_DELETING_GROUP_ID: 'SET_DELETING_GROUP_ID',

  // UI State - Navigation & Modals
  SET_ACTIVE_TAB: 'SET_ACTIVE_TAB',
  SET_EXPENSE_PANEL: 'SET_EXPENSE_PANEL',
  SET_RECENT_EXPENSE_FILTER: 'SET_RECENT_EXPENSE_FILTER',
  SET_BALANCE_PANEL: 'SET_BALANCE_PANEL',
  SET_ADD_MEMBER_RETRO_MODAL: 'SET_ADD_MEMBER_RETRO_MODAL',
  SET_SHOW_GUIDE: 'SET_SHOW_GUIDE',

  // Settings
  SET_PROFILE_NAME_INPUT: 'SET_PROFILE_NAME_INPUT',
  SET_CURRENCY_INPUT: 'SET_CURRENCY_INPUT',
  SET_THEME_PREFERENCE: 'SET_THEME_PREFERENCE',
  SET_LAST_BACKUP_EXPORTED_AT: 'SET_LAST_BACKUP_EXPORTED_AT',
  SET_LAST_BACKUP_RESTORED_AT: 'SET_LAST_BACKUP_RESTORED_AT',

  // Errors
  SET_ACTION_ERROR: 'SET_ACTION_ERROR',
  CLEAR_ACTION_ERROR: 'CLEAR_ACTION_ERROR',

  // Bulk clear (after reset)
  RESET_FORM_STATE: 'RESET_FORM_STATE',
};

const initialState = {
  // Initialization & Loading
  loadError: '',
  
  // Group and Snapshot
  groupSnapshot: null,
  ledger: null,
  groups: [],
  activeGroupId: '',

  // UI State - Forms
  amountInput: '',
  noteInput: '',
  memberNameInput: '',
  groupNameInput: '',

  // UI State - Loading Flags
  isAddingExpense: false,
  isAddingMember: false,
  isResetting: false,
  isCreatingGroup: false,
  isSwitchingGroup: false,
  isSavingGroupName: false,
  isSavingSettings: false,
  isExportingBackup: false,
  isRestoringBackup: false,

  // UI State - Editing/Deleting IDs
  editingExpenseId: '',
  deletingExpenseId: '',
  editingMemberId: '',
  deletingMemberId: '',
  editingGroupId: '',
  deletingGroupId: '',

  // UI State - Navigation & Modals
  activeTab: 'HOME',
  expensePanel: 'add',
  recentExpenseFilter: 'all',
  balancePanel: 'raw',
  addMemberRetroModal: null,
  showGuide: true,

  // Settings
  profileNameInput: '',
  currencyInput: 'USD',
  themePreference: 'system',
  lastBackupExportedAt: '',
  lastBackupRestoredAt: '',

  // Errors
  actionError: '',
};

function appReducer(state, action) {
  switch (action.type) {
    case ACTIONS.SET_INITIAL_STATE:
      return { ...state, ...action.payload };

    case ACTIONS.SET_GROUP_SNAPSHOT:
      return { ...state, groupSnapshot: action.payload };

    case ACTIONS.SET_LEDGER:
      return { ...state, ledger: action.payload };

    case ACTIONS.SET_GROUPS:
      return { ...state, groups: action.payload };

    case ACTIONS.SET_ACTIVE_GROUP_ID:
      return { ...state, activeGroupId: action.payload };

    case ACTIONS.SET_AMOUNT_INPUT:
      return { ...state, amountInput: action.payload };

    case ACTIONS.SET_NOTE_INPUT:
      return { ...state, noteInput: action.payload };

    case ACTIONS.SET_MEMBER_NAME_INPUT:
      return { ...state, memberNameInput: action.payload };

    case ACTIONS.SET_GROUP_NAME_INPUT:
      return { ...state, groupNameInput: action.payload };

    case ACTIONS.SET_IS_ADDING_EXPENSE:
      return { ...state, isAddingExpense: action.payload };

    case ACTIONS.SET_IS_ADDING_MEMBER:
      return { ...state, isAddingMember: action.payload };

    case ACTIONS.SET_IS_RESETTING:
      return { ...state, isResetting: action.payload };

    case ACTIONS.SET_IS_CREATING_GROUP:
      return { ...state, isCreatingGroup: action.payload };

    case ACTIONS.SET_IS_SWITCHING_GROUP:
      return { ...state, isSwitchingGroup: action.payload };

    case ACTIONS.SET_IS_SAVING_GROUP_NAME:
      return { ...state, isSavingGroupName: action.payload };

    case ACTIONS.SET_IS_SAVING_SETTINGS:
      return { ...state, isSavingSettings: action.payload };

    case ACTIONS.SET_IS_EXPORTING_BACKUP:
      return { ...state, isExportingBackup: action.payload };

    case ACTIONS.SET_IS_RESTORING_BACKUP:
      return { ...state, isRestoringBackup: action.payload };

    case ACTIONS.SET_EDITING_EXPENSE_ID:
      return { ...state, editingExpenseId: action.payload };

    case ACTIONS.SET_DELETING_EXPENSE_ID:
      return { ...state, deletingExpenseId: action.payload };

    case ACTIONS.SET_EDITING_MEMBER_ID:
      return { ...state, editingMemberId: action.payload };

    case ACTIONS.SET_DELETING_MEMBER_ID:
      return { ...state, deletingMemberId: action.payload };

    case ACTIONS.SET_EDITING_GROUP_ID:
      return { ...state, editingGroupId: action.payload };

    case ACTIONS.SET_DELETING_GROUP_ID:
      return { ...state, deletingGroupId: action.payload };

    case ACTIONS.SET_ACTIVE_TAB:
      return { ...state, activeTab: action.payload };

    case ACTIONS.SET_EXPENSE_PANEL:
      return { ...state, expensePanel: action.payload };

    case ACTIONS.SET_RECENT_EXPENSE_FILTER:
      return { ...state, recentExpenseFilter: action.payload };

    case ACTIONS.SET_BALANCE_PANEL:
      return { ...state, balancePanel: action.payload };

    case ACTIONS.SET_ADD_MEMBER_RETRO_MODAL:
      return { ...state, addMemberRetroModal: action.payload };

    case ACTIONS.SET_SHOW_GUIDE:
      return { ...state, showGuide: action.payload };

    case ACTIONS.SET_PROFILE_NAME_INPUT:
      return { ...state, profileNameInput: action.payload };

    case ACTIONS.SET_CURRENCY_INPUT:
      return { ...state, currencyInput: action.payload };

    case ACTIONS.SET_THEME_PREFERENCE:
      return { ...state, themePreference: action.payload };

    case ACTIONS.SET_LAST_BACKUP_EXPORTED_AT:
      return { ...state, lastBackupExportedAt: action.payload };

    case ACTIONS.SET_LAST_BACKUP_RESTORED_AT:
      return { ...state, lastBackupRestoredAt: action.payload };

    case ACTIONS.SET_ACTION_ERROR:
      return { ...state, actionError: action.payload };

    case ACTIONS.CLEAR_ACTION_ERROR:
      return { ...state, actionError: '' };

    case ACTIONS.SET_LOAD_ERROR:
      return { ...state, loadError: action.payload };

    case ACTIONS.RESET_FORM_STATE:
      return {
        ...state,
        amountInput: '',
        noteInput: '',
        memberNameInput: '',
        groupNameInput: '',
        editingExpenseId: '',
        deletingExpenseId: '',
        editingMemberId: '',
        deletingMemberId: '',
        editingGroupId: '',
        deletingGroupId: '',
        profileNameInput: '',
        currencyInput: 'USD',
        themePreference: 'system',
      };

    default:
      return state;
  }
}

export function AppContextProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Convenience action creators
  const setInitialState = useCallback((payload) => {
    dispatch({ type: ACTIONS.SET_INITIAL_STATE, payload });
  }, []);

  const setLoadError = useCallback((message) => {
    dispatch({ type: ACTIONS.SET_LOAD_ERROR, payload: message });
  }, []);

  const setGroupSnapshot = useCallback((snapshot) => {
    dispatch({ type: ACTIONS.SET_GROUP_SNAPSHOT, payload: snapshot });
  }, []);

  const setLedger = useCallback((ledger) => {
    dispatch({ type: ACTIONS.SET_LEDGER, payload: ledger });
  }, []);

  const setGroups = useCallback((groups) => {
    dispatch({ type: ACTIONS.SET_GROUPS, payload: groups });
  }, []);

  const setActiveGroupId = useCallback((id) => {
    dispatch({ type: ACTIONS.SET_ACTIVE_GROUP_ID, payload: id });
  }, []);

  const setAmountInput = useCallback((val) => {
    dispatch({ type: ACTIONS.SET_AMOUNT_INPUT, payload: val });
  }, []);

  const setNoteInput = useCallback((val) => {
    dispatch({ type: ACTIONS.SET_NOTE_INPUT, payload: val });
  }, []);

  const setMemberNameInput = useCallback((val) => {
    dispatch({ type: ACTIONS.SET_MEMBER_NAME_INPUT, payload: val });
  }, []);

  const setGroupNameInput = useCallback((val) => {
    dispatch({ type: ACTIONS.SET_GROUP_NAME_INPUT, payload: val });
  }, []);

  const setActionError = useCallback((error) => {
    dispatch({ type: ACTIONS.SET_ACTION_ERROR, payload: error });
  }, []);

  const clearActionError = useCallback(() => {
    dispatch({ type: ACTIONS.CLEAR_ACTION_ERROR });
  }, []);

  const setActiveTab = useCallback((tab) => {
    dispatch({ type: ACTIONS.SET_ACTIVE_TAB, payload: tab });
  }, []);

  const setExpensePanel = useCallback((panel) => {
    dispatch({ type: ACTIONS.SET_EXPENSE_PANEL, payload: panel });
  }, []);

  const setRecentExpenseFilter = useCallback((filter) => {
    dispatch({ type: ACTIONS.SET_RECENT_EXPENSE_FILTER, payload: filter });
  }, []);

  const setBalancePanel = useCallback((panel) => {
    dispatch({ type: ACTIONS.SET_BALANCE_PANEL, payload: panel });
  }, []);

  const setShowGuide = useCallback((show) => {
    dispatch({ type: ACTIONS.SET_SHOW_GUIDE, payload: show });
  }, []);

  const setThemePreference = useCallback((pref) => {
    dispatch({ type: ACTIONS.SET_THEME_PREFERENCE, payload: pref });
  }, []);

  const setCurrencyInput = useCallback((curr) => {
    dispatch({ type: ACTIONS.SET_CURRENCY_INPUT, payload: curr });
  }, []);

  const setProfileNameInput = useCallback((name) => {
    dispatch({ type: ACTIONS.SET_PROFILE_NAME_INPUT, payload: name });
  }, []);

  const setAddMemberRetroModal = useCallback((modal) => {
    dispatch({ type: ACTIONS.SET_ADD_MEMBER_RETRO_MODAL, payload: modal });
  }, []);

  const setEditingExpenseId = useCallback((id) => {
    dispatch({ type: ACTIONS.SET_EDITING_EXPENSE_ID, payload: id });
  }, []);

  const setDeletingExpenseId = useCallback((id) => {
    dispatch({ type: ACTIONS.SET_DELETING_EXPENSE_ID, payload: id });
  }, []);

  const setEditingMemberId = useCallback((id) => {
    dispatch({ type: ACTIONS.SET_EDITING_MEMBER_ID, payload: id });
  }, []);

  const setDeletingMemberId = useCallback((id) => {
    dispatch({ type: ACTIONS.SET_DELETING_MEMBER_ID, payload: id });
  }, []);

  const setIsAddingExpense = useCallback((val) => {
    dispatch({ type: ACTIONS.SET_IS_ADDING_EXPENSE, payload: val });
  }, []);

  const setIsAddingMember = useCallback((val) => {
    dispatch({ type: ACTIONS.SET_IS_ADDING_MEMBER, payload: val });
  }, []);

  const setIsResetting = useCallback((val) => {
    dispatch({ type: ACTIONS.SET_IS_RESETTING, payload: val });
  }, []);

  const setIsCreatingGroup = useCallback((val) => {
    dispatch({ type: ACTIONS.SET_IS_CREATING_GROUP, payload: val });
  }, []);

  const setIsSwitchingGroup = useCallback((val) => {
    dispatch({ type: ACTIONS.SET_IS_SWITCHING_GROUP, payload: val });
  }, []);

  const setEditingGroupId = useCallback((id) => {
    dispatch({ type: ACTIONS.SET_EDITING_GROUP_ID, payload: id });
  }, []);

  const setCancelEditGroup = useCallback(() => {
    dispatch({ type: ACTIONS.SET_EDITING_GROUP_ID, payload: '' });
    dispatch({ type: ACTIONS.SET_GROUP_NAME_INPUT, payload: '' });
    dispatch({ type: ACTIONS.CLEAR_ACTION_ERROR });
  }, []);

  const setIsSavingGroupName = useCallback((val) => {
    dispatch({ type: ACTIONS.SET_IS_SAVING_GROUP_NAME, payload: val });
  }, []);

  const setDeletingGroupId = useCallback((id) => {
    dispatch({ type: ACTIONS.SET_DELETING_GROUP_ID, payload: id });
  }, []);

  const setIsSavingSettings = useCallback((val) => {
    dispatch({ type: ACTIONS.SET_IS_SAVING_SETTINGS, payload: val });
  }, []);

  const setIsExportingBackup = useCallback((val) => {
    dispatch({ type: ACTIONS.SET_IS_EXPORTING_BACKUP, payload: val });
  }, []);

  const setIsRestoringBackup = useCallback((val) => {
    dispatch({ type: ACTIONS.SET_IS_RESTORING_BACKUP, payload: val });
  }, []);

  const setLastBackupExportedAt = useCallback((val) => {
    dispatch({ type: ACTIONS.SET_LAST_BACKUP_EXPORTED_AT, payload: val });
  }, []);

  const setLastBackupRestoredAt = useCallback((val) => {
    dispatch({ type: ACTIONS.SET_LAST_BACKUP_RESTORED_AT, payload: val });
  }, []);

  const setCancelEditExpense = useCallback(() => {
    dispatch({ type: ACTIONS.SET_EDITING_EXPENSE_ID, payload: '' });
    dispatch({ type: ACTIONS.SET_AMOUNT_INPUT, payload: '' });
    dispatch({ type: ACTIONS.SET_NOTE_INPUT, payload: '' });
    dispatch({ type: ACTIONS.CLEAR_ACTION_ERROR });
  }, []);

  const setCancelEditMember = useCallback(() => {
    dispatch({ type: ACTIONS.SET_EDITING_MEMBER_ID, payload: '' });
    dispatch({ type: ACTIONS.SET_MEMBER_NAME_INPUT, payload: '' });
    dispatch({ type: ACTIONS.CLEAR_ACTION_ERROR });
  }, []);

  const value = {
    // State
    ...state,

    // Dispatch functions
    dispatch,

    // Convenience setters
    setInitialState,
    setLoadError,
    setGroupSnapshot,
    setLedger,
    setGroups,
    setActiveGroupId,
    setAmountInput,
    setNoteInput,
    setMemberNameInput,
    setGroupNameInput,
    setActionError,
    clearActionError,
    setActiveTab,
    setExpensePanel,
    setRecentExpenseFilter,
    setBalancePanel,
    setShowGuide,
    setThemePreference,
    setCurrencyInput,
    setProfileNameInput,
    setAddMemberRetroModal,
    setEditingExpenseId,
    setDeletingExpenseId,
    setEditingMemberId,
    setDeletingMemberId,
    setIsAddingExpense,
    setIsAddingMember,
    setIsResetting,
    setIsCreatingGroup,
    setIsSwitchingGroup,
    setEditingGroupId,
    setCancelEditGroup,
    setIsSavingGroupName,
    setDeletingGroupId,
    setIsSavingSettings,
    setIsExportingBackup,
    setIsRestoringBackup,
    setLastBackupExportedAt,
    setLastBackupRestoredAt,
    setCancelEditExpense,
    setCancelEditMember,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
