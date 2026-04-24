import { saveGroupSnapshot } from '../../data/localSnapshotStore';

function hasLinkedExpenses(groupSnapshot, memberId) {
  return groupSnapshot.expenses.some(
    (expense) => expense.paidBy === memberId || expense.splitMemberIds.includes(memberId)
  );
}

export async function deleteMemberFromSnapshot(groupSnapshot, memberId) {
  const memberExists = groupSnapshot.members.some((member) => member.id === memberId);
  if (!memberExists) {
    throw new Error('Member not found.');
  }

  if (hasLinkedExpenses(groupSnapshot, memberId)) {
    throw new Error('Cannot delete member with linked expenses.');
  }

  const nextSnapshot = {
    ...groupSnapshot,
    members: groupSnapshot.members.filter((member) => member.id !== memberId),
  };

  await saveGroupSnapshot(nextSnapshot);
  return nextSnapshot;
}
