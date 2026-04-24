const storage = {};

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async (key) => (key in storage ? storage[key] : null)),
  setItem: jest.fn(async (key, value) => {
    storage[key] = value;
  }),
  removeItem: jest.fn(async (key) => {
    delete storage[key];
  }),
}));

import {
  buildBackupPayload,
  loadGroupWorkspace,
  restoreFromBackupPayload,
  saveAppSettings,
  saveGuideVisibilityPreference,
  switchActiveGroup,
} from '../localSnapshotStore';

const GROUP_SNAPSHOT_KEY = 'offline_expense_splitter/group_snapshot_v1';

function resetStorage() {
  Object.keys(storage).forEach((key) => {
    delete storage[key];
  });
}

describe('localSnapshotStore migrations and backups', () => {
  beforeEach(() => {
    resetStorage();
  });

  it('migrates legacy single-group snapshots into workspace shape', async () => {
    storage[GROUP_SNAPSHOT_KEY] = JSON.stringify({
      id: 'legacy_group',
      name: 'Legacy Group',
      members: [{ id: 'm1', name: 'Ava' }],
      expenses: [],
    });

    const workspace = await loadGroupWorkspace();

    expect(workspace.activeGroupId).toBe('legacy_group');
    expect(workspace.groups).toHaveLength(1);
    expect(workspace.groups[0]).toMatchObject({
      id: 'legacy_group',
      name: 'Legacy Group',
    });
  });

  it('restores a valid backup payload and returns normalized data', async () => {
    const payload = {
      backupFormatVersion: 1,
      workspace: {
        groups: [{ id: 'group_10', name: 'Trip', members: [], expenses: [] }],
        activeGroupId: 'group_10',
      },
      settings: {
        profileName: 'Naji',
        currency: 'EUR',
        themePreference: 'dark',
      },
      showGuide: false,
    };

    const restored = await restoreFromBackupPayload(payload);

    expect(restored.workspace.activeGroupId).toBe('group_10');
    expect(restored.settings).toMatchObject({
      profileName: 'Naji',
      currency: 'EUR',
      themePreference: 'dark',
    });
    expect(restored.showGuide).toBe(false);
  });

  it('rejects restore when backup format version is unsupported', async () => {
    await expect(
      restoreFromBackupPayload({
        backupFormatVersion: 99,
        workspace: { groups: [], activeGroupId: '' },
      })
    ).rejects.toThrow('Unsupported backup format.');
  });

  it('rejects restore when workspace data is missing', async () => {
    await expect(
      restoreFromBackupPayload({
        backupFormatVersion: 1,
      })
    ).rejects.toThrow('Backup is missing workspace data.');
  });

  it('rejects restore when workspace structure is invalid', async () => {
    await expect(
      restoreFromBackupPayload({
        backupFormatVersion: 1,
        workspace: {
          groups: 'not-an-array',
          activeGroupId: 123,
        },
      })
    ).rejects.toThrow('Backup workspace structure is invalid.');
  });

  it('includes settings and guide flags in generated backups', async () => {
    await saveAppSettings({
      profileName: 'Sam',
      currency: 'GBP',
      themePreference: 'light',
    });
    await saveGuideVisibilityPreference(false);

    const backup = await buildBackupPayload();

    expect(backup.settings).toMatchObject({
      profileName: 'Sam',
      currency: 'GBP',
      themePreference: 'light',
    });
    expect(backup.showGuide).toBe(false);
    expect(backup.workspace).toBeTruthy();
    expect(backup.backupFormatVersion).toBe(1);
  });

  it('switches active group when target group exists', async () => {
    storage[GROUP_SNAPSHOT_KEY] = JSON.stringify({
      groups: [
        { id: 'group_1', name: 'One', members: [], expenses: [] },
        { id: 'group_2', name: 'Two', members: [], expenses: [] },
      ],
      activeGroupId: 'group_1',
    });

    const workspace = await switchActiveGroup('group_2');

    expect(workspace.activeGroupId).toBe('group_2');
    expect(workspace.groups).toHaveLength(2);
  });

  it('throws when switching to a missing group id', async () => {
    storage[GROUP_SNAPSHOT_KEY] = JSON.stringify({
      groups: [{ id: 'group_1', name: 'One', members: [], expenses: [] }],
      activeGroupId: 'group_1',
    });

    await expect(switchActiveGroup('group_999')).rejects.toThrow('Group not found.');
  });
});
