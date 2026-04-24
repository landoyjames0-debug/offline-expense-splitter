jest.mock('../../../data/localSnapshotStore', () => ({
  saveGroupSnapshot: jest.fn().mockResolvedValue(undefined),
}));

import { saveGroupSnapshot } from '../../../data/localSnapshotStore';
import { addExpenseToSnapshot } from '../addExpenseToSnapshot';
import { editExpenseInSnapshot } from '../editExpenseInSnapshot';
import { deleteExpenseFromSnapshot } from '../deleteExpenseFromSnapshot';

function buildGroupSnapshot() {
  return {
    id: 'group_1',
    members: [
      { id: 'm1', name: 'Ava' },
      { id: 'm2', name: 'Ben' },
    ],
    expenses: [
      {
        id: 'e1',
        groupId: 'group_1',
        paidBy: 'm1',
        amountCents: 1200,
        splitMemberIds: ['m1', 'm2'],
        createdAt: 1,
        note: 'Lunch',
      },
    ],
  };
}

describe('expense snapshot mutations', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('adds a new expense to the snapshot', async () => {
    const snapshot = buildGroupSnapshot();

    const nextSnapshot = await addExpenseToSnapshot(snapshot, {
      amount: '15.50',
      note: 'Taxi',
      paidBy: 'm1',
    });

    expect(nextSnapshot.expenses).toHaveLength(2);
    expect(nextSnapshot.expenses[1]).toMatchObject({
      id: 'e2',
      amountCents: 1550,
      note: 'Taxi',
      paidBy: 'm1',
    });
    expect(saveGroupSnapshot).toHaveBeenCalledWith(nextSnapshot);
  });

  it('edits an existing expense in place', async () => {
    const snapshot = buildGroupSnapshot();

    const nextSnapshot = await editExpenseInSnapshot(snapshot, 'e1', {
      amount: '20',
      note: 'Dinner',
    });

    expect(nextSnapshot.expenses).toEqual([
      expect.objectContaining({
        id: 'e1',
        amountCents: 2000,
        note: 'Dinner',
        paidBy: 'm1',
      }),
    ]);
    expect(saveGroupSnapshot).toHaveBeenCalledWith(nextSnapshot);
  });

  it('deletes an expense from the snapshot', async () => {
    const snapshot = buildGroupSnapshot();

    const nextSnapshot = await deleteExpenseFromSnapshot(snapshot, 'e1');

    expect(nextSnapshot.expenses).toEqual([]);
    expect(saveGroupSnapshot).toHaveBeenCalledWith(nextSnapshot);
  });
});
