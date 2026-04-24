jest.mock('../../../data/localSnapshotStore', () => ({
  saveGroupSnapshot: jest.fn().mockResolvedValue(undefined),
}));

import { saveGroupSnapshot } from '../../../data/localSnapshotStore';
import { addMemberToSnapshot } from '../../addMemberToSnapshot';
import { editMemberInSnapshot } from '../editMemberInSnapshot';
import { deleteMemberFromSnapshot } from '../deleteMemberFromSnapshot';

function buildGroupSnapshot() {
  return {
    id: 'group_1',
    members: [
      { id: 'm1', name: 'Ava', joinedAt: 1 },
      { id: 'm2', name: 'Ben', joinedAt: 1 },
    ],
    expenses: [],
  };
}

describe('member snapshot mutations', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('adds a member to snapshot', async () => {
    const snapshot = buildGroupSnapshot();
    const { nextSnapshot } = await addMemberToSnapshot(snapshot, 'Cara');

    expect(nextSnapshot.members).toHaveLength(3);
    expect(nextSnapshot.members[2]).toMatchObject({ id: 'm3', name: 'Cara' });
    expect(saveGroupSnapshot).toHaveBeenCalledWith(nextSnapshot);
  });

  it('adds member and includes them in all past expense splits when retroactive is all', async () => {
    const snapshot = {
      ...buildGroupSnapshot(),
      expenses: [
        { id: 'e1', paidBy: 'm1', amountCents: 300, splitMemberIds: ['m1', 'm2'], note: 'Dinner' },
        { id: 'e2', paidBy: 'm2', amountCents: 100, splitMemberIds: ['m2'], note: 'Solo' },
      ],
    };
    const { nextSnapshot } = await addMemberToSnapshot(snapshot, 'Cara', { retroactive: 'all' });
    expect(nextSnapshot.members).toHaveLength(3);
    expect(nextSnapshot.expenses[0].splitMemberIds).toEqual(['m1', 'm2', 'm3']);
    expect(nextSnapshot.expenses[1].splitMemberIds).toEqual(['m2', 'm3']);
  });

  it('adds member and includes them only in selected past expenses', async () => {
    const snapshot = {
      ...buildGroupSnapshot(),
      expenses: [
        { id: 'e1', paidBy: 'm1', amountCents: 300, splitMemberIds: ['m1', 'm2'], note: 'A' },
        { id: 'e2', paidBy: 'm2', amountCents: 100, splitMemberIds: ['m1', 'm2'], note: 'B' },
      ],
    };
    const { nextSnapshot } = await addMemberToSnapshot(snapshot, 'Cara', {
      retroactive: 'selected',
      selectedExpenseIds: ['e1'],
    });
    expect(nextSnapshot.expenses[0].splitMemberIds).toEqual(['m1', 'm2', 'm3']);
    expect(nextSnapshot.expenses[1].splitMemberIds).toEqual(['m1', 'm2']);
  });

  it('edits an existing member name', async () => {
    const snapshot = buildGroupSnapshot();
    const nextSnapshot = await editMemberInSnapshot(snapshot, 'm2', { name: 'Benny' });

    expect(nextSnapshot.members[1]).toMatchObject({ id: 'm2', name: 'Benny' });
    expect(saveGroupSnapshot).toHaveBeenCalledWith(nextSnapshot);
  });

  it('deletes a member when not referenced by expenses', async () => {
    const snapshot = buildGroupSnapshot();
    const nextSnapshot = await deleteMemberFromSnapshot(snapshot, 'm2');

    expect(nextSnapshot.members).toEqual([{ id: 'm1', name: 'Ava', joinedAt: 1 }]);
    expect(saveGroupSnapshot).toHaveBeenCalledWith(nextSnapshot);
  });

  it('blocks deleting a member linked to expenses', async () => {
    const snapshot = {
      ...buildGroupSnapshot(),
      expenses: [
        {
          id: 'e1',
          paidBy: 'm2',
          splitMemberIds: ['m1', 'm2'],
          amountCents: 1000,
        },
      ],
    };

    await expect(deleteMemberFromSnapshot(snapshot, 'm2')).rejects.toThrow(
      'Cannot delete member with linked expenses.'
    );
  });
});
