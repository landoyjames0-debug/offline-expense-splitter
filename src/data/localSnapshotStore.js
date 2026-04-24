import AsyncStorage from '@react-native-async-storage/async-storage';
import { baseGroupSnapshot } from './mockGroupData';

const GROUP_SNAPSHOT_KEY = 'offline_expense_splitter/group_snapshot_v1';
const GUIDE_VISIBILITY_KEY = 'offline_expense_splitter/show_quick_start_guide_v1';
const APP_SETTINGS_KEY = 'offline_expense_splitter/app_settings_v1';
const BACKUP_ACTIVITY_KEY = 'offline_expense_splitter/backup_activity_v1';
const DEFAULT_GROUP_NAME = 'My Group';
const STORAGE_SCHEMA_VERSION = 2;
const BACKUP_FORMAT_VERSION = 1;

function buildDefaultWorkspace() {
  return {
    groups: [baseGroupSnapshot],
    activeGroupId: baseGroupSnapshot.id,
  };
}

function ensureWorkspaceShape(candidate) {
  if (
    !candidate ||
    !Array.isArray(candidate.groups) ||
    candidate.groups.length === 0 ||
    typeof candidate.activeGroupId !== 'string'
  ) {
    return buildDefaultWorkspace();
  }

  const groups = candidate.groups.filter((group) => group && typeof group.id === 'string');
  if (groups.length === 0) {
    return buildDefaultWorkspace();
  }

  const activeGroupExists = groups.some((group) => group.id === candidate.activeGroupId);
  return {
    groups,
    activeGroupId: activeGroupExists ? candidate.activeGroupId : groups[0].id,
  };
}

function normalizeLegacySnapshot(rawValue) {
  if (rawValue && Array.isArray(rawValue.members) && Array.isArray(rawValue.expenses)) {
    return {
      groups: [rawValue],
      activeGroupId: rawValue.id || 'group_1',
    };
  }
  return rawValue;
}

function migrateWorkspaceToLatest(rawValue) {
  if (!rawValue || typeof rawValue !== 'object') {
    return {
      schemaVersion: STORAGE_SCHEMA_VERSION,
      workspace: buildDefaultWorkspace(),
    };
  }

  if (typeof rawValue.schemaVersion === 'number' && rawValue.workspace) {
    const normalizedWorkspace = ensureWorkspaceShape(normalizeLegacySnapshot(rawValue.workspace));
    return {
      schemaVersion: STORAGE_SCHEMA_VERSION,
      workspace: normalizedWorkspace,
    };
  }

  const normalizedWorkspace = ensureWorkspaceShape(normalizeLegacySnapshot(rawValue));
  return {
    schemaVersion: STORAGE_SCHEMA_VERSION,
    workspace: normalizedWorkspace,
  };
}

async function loadWorkspace() {
  const raw = await AsyncStorage.getItem(GROUP_SNAPSHOT_KEY);
  if (!raw) {
    const envelope = {
      schemaVersion: STORAGE_SCHEMA_VERSION,
      workspace: buildDefaultWorkspace(),
    };
    await saveWorkspaceEnvelope(envelope);
    return envelope.workspace;
  }
  try {
    const parsed = JSON.parse(raw);
    const migrated = migrateWorkspaceToLatest(parsed);
    await saveWorkspaceEnvelope(migrated);
    return migrated.workspace;
  } catch {
    const envelope = {
      schemaVersion: STORAGE_SCHEMA_VERSION,
      workspace: buildDefaultWorkspace(),
    };
    await saveWorkspaceEnvelope(envelope);
    return envelope.workspace;
  }
}

async function saveWorkspaceEnvelope(envelope) {
  await AsyncStorage.setItem(
    GROUP_SNAPSHOT_KEY,
    JSON.stringify({
      schemaVersion: STORAGE_SCHEMA_VERSION,
      workspace: ensureWorkspaceShape(envelope.workspace),
    })
  );
}

async function saveWorkspace(workspace) {
  await saveWorkspaceEnvelope({
    schemaVersion: STORAGE_SCHEMA_VERSION,
    workspace,
  });
}

export async function loadGroupSnapshot() {
  const workspace = await loadWorkspace();
  return workspace.groups.find((group) => group.id === workspace.activeGroupId) || workspace.groups[0];
}

export async function saveGroupSnapshot(groupSnapshot) {
  const workspace = await loadWorkspace();
  const groupIndex = workspace.groups.findIndex((group) => group.id === workspace.activeGroupId);
  if (groupIndex === -1) {
    workspace.groups = [...workspace.groups, groupSnapshot];
    workspace.activeGroupId = groupSnapshot.id;
  } else {
    workspace.groups[groupIndex] = groupSnapshot;
  }
  await saveWorkspace(workspace);
}

export async function clearGroupSnapshot() {
  await AsyncStorage.removeItem(GROUP_SNAPSHOT_KEY);
}

export function getStorageSchemaVersion() {
  return STORAGE_SCHEMA_VERSION;
}

export async function loadGuideVisibilityPreference() {
  const raw = await AsyncStorage.getItem(GUIDE_VISIBILITY_KEY);
  if (raw === null) {
    return true;
  }
  return raw === 'true';
}

export async function saveGuideVisibilityPreference(showGuide) {
  await AsyncStorage.setItem(GUIDE_VISIBILITY_KEY, showGuide ? 'true' : 'false');
}

export async function clearGuideVisibilityPreference() {
  await AsyncStorage.removeItem(GUIDE_VISIBILITY_KEY);
}

export async function loadAppSettings() {
  const raw = await AsyncStorage.getItem(APP_SETTINGS_KEY);
  if (!raw) {
    return {
      profileName: '',
      currency: 'USD',
      themePreference: 'system',
    };
  }

  try {
    const parsed = JSON.parse(raw);
    return {
      profileName: typeof parsed.profileName === 'string' ? parsed.profileName : '',
      currency: typeof parsed.currency === 'string' ? parsed.currency : 'USD',
      themePreference:
        parsed.themePreference === 'light' || parsed.themePreference === 'dark'
          ? parsed.themePreference
          : 'system',
    };
  } catch {
    return {
      profileName: '',
      currency: 'USD',
      themePreference: 'system',
    };
  }
}

export async function saveAppSettings(settings) {
  await AsyncStorage.setItem(APP_SETTINGS_KEY, JSON.stringify(settings));
}

export async function clearAppSettings() {
  await AsyncStorage.removeItem(APP_SETTINGS_KEY);
}

export async function loadBackupActivity() {
  const raw = await AsyncStorage.getItem(BACKUP_ACTIVITY_KEY);
  if (!raw) {
    return {
      lastExportedAt: '',
      lastRestoredAt: '',
    };
  }
  try {
    const parsed = JSON.parse(raw);
    return {
      lastExportedAt: typeof parsed.lastExportedAt === 'string' ? parsed.lastExportedAt : '',
      lastRestoredAt: typeof parsed.lastRestoredAt === 'string' ? parsed.lastRestoredAt : '',
    };
  } catch {
    return {
      lastExportedAt: '',
      lastRestoredAt: '',
    };
  }
}

export async function saveBackupActivity(activity) {
  const current = await loadBackupActivity();
  const next = {
    lastExportedAt:
      typeof activity.lastExportedAt === 'string' ? activity.lastExportedAt : current.lastExportedAt,
    lastRestoredAt:
      typeof activity.lastRestoredAt === 'string' ? activity.lastRestoredAt : current.lastRestoredAt,
  };
  await AsyncStorage.setItem(BACKUP_ACTIVITY_KEY, JSON.stringify(next));
  return next;
}

export async function buildBackupPayload() {
  const workspace = await loadWorkspace();
  const settings = await loadAppSettings();
  const showGuide = await loadGuideVisibilityPreference();
  return {
    backupFormatVersion: BACKUP_FORMAT_VERSION,
    exportedAt: new Date().toISOString(),
    storageSchemaVersion: STORAGE_SCHEMA_VERSION,
    workspace,
    settings,
    showGuide,
  };
}

export async function restoreFromBackupPayload(payload) {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Invalid backup file.');
  }
  if (payload.backupFormatVersion !== BACKUP_FORMAT_VERSION) {
    throw new Error('Unsupported backup format.');
  }
  if (!payload.workspace || typeof payload.workspace !== 'object') {
    throw new Error('Backup is missing workspace data.');
  }
  if (!Array.isArray(payload.workspace.groups) || typeof payload.workspace.activeGroupId !== 'string') {
    throw new Error('Backup workspace structure is invalid.');
  }
  const nextWorkspace = ensureWorkspaceShape(normalizeLegacySnapshot(payload.workspace));
  await saveWorkspace(nextWorkspace);

  const nextSettings =
    payload.settings && typeof payload.settings === 'object'
      ? {
          profileName: typeof payload.settings.profileName === 'string' ? payload.settings.profileName : '',
          currency: typeof payload.settings.currency === 'string' ? payload.settings.currency : 'USD',
          themePreference:
            payload.settings.themePreference === 'light' || payload.settings.themePreference === 'dark'
              ? payload.settings.themePreference
              : 'system',
        }
      : {
          profileName: '',
          currency: 'USD',
          themePreference: 'system',
        };
  await saveAppSettings(nextSettings);

  if (typeof payload.showGuide === 'boolean') {
    await saveGuideVisibilityPreference(payload.showGuide);
  } else {
    await saveGuideVisibilityPreference(true);
  }

  return {
    workspace: nextWorkspace,
    settings: nextSettings,
    showGuide: typeof payload.showGuide === 'boolean' ? payload.showGuide : true,
  };
}

function normalizeGroupName(nameInput) {
  const name = String(nameInput || '').trim();
  return name || DEFAULT_GROUP_NAME;
}

function buildGroupId(groups) {
  const usedIds = new Set(groups.map((group) => group.id));
  let index = groups.length + 1;
  while (usedIds.has(`group_${index}`)) {
    index += 1;
  }
  return `group_${index}`;
}

export async function loadGroupWorkspace() {
  return loadWorkspace();
}

export async function createGroupAndSwitch(nameInput) {
  const workspace = await loadWorkspace();
  const nextGroup = {
    id: buildGroupId(workspace.groups),
    name: normalizeGroupName(nameInput),
    members: [],
    expenses: [],
  };
  const nextWorkspace = {
    groups: [...workspace.groups, nextGroup],
    activeGroupId: nextGroup.id,
  };
  await saveWorkspace(nextWorkspace);
  return nextWorkspace;
}

export async function switchActiveGroup(groupId) {
  const workspace = await loadWorkspace();
  const exists = workspace.groups.some((group) => group.id === groupId);
  if (!exists) {
    throw new Error('Group not found.');
  }
  const nextWorkspace = {
    ...workspace,
    activeGroupId: groupId,
  };
  await saveWorkspace(nextWorkspace);
  return nextWorkspace;
}

export async function renameGroup(groupId, nextNameInput) {
  const workspace = await loadWorkspace();
  const groupIndex = workspace.groups.findIndex((group) => group.id === groupId);
  if (groupIndex === -1) {
    throw new Error('Group not found.');
  }

  const nextGroups = [...workspace.groups];
  nextGroups[groupIndex] = {
    ...nextGroups[groupIndex],
    name: normalizeGroupName(nextNameInput),
  };

  const nextWorkspace = {
    ...workspace,
    groups: nextGroups,
  };
  await saveWorkspace(nextWorkspace);
  return nextWorkspace;
}

export async function deleteGroup(groupId) {
  const workspace = await loadWorkspace();
  if (workspace.groups.length <= 1) {
    throw new Error('Cannot delete the last group.');
  }

  const exists = workspace.groups.some((group) => group.id === groupId);
  if (!exists) {
    throw new Error('Group not found.');
  }

  const nextGroups = workspace.groups.filter((group) => group.id !== groupId);
  const nextActiveGroupId =
    workspace.activeGroupId === groupId ? nextGroups[0].id : workspace.activeGroupId;

  const nextWorkspace = {
    groups: nextGroups,
    activeGroupId: nextActiveGroupId,
  };
  await saveWorkspace(nextWorkspace);
  return nextWorkspace;
}
