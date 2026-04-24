import { saveGroupSnapshot } from '../data/localSnapshotStore';

function buildMemberId(groupSnapshot) {
  const usedIds = new Set(groupSnapshot.members.map((member) => member.id));
  let index = groupSnapshot.members.length + 1;
  while (usedIds.has(`m${index}`)) {
    index += 1;
  }
  return `m${index}`;
}

function normalizeName(nameInput) {
  const name = String(nameInput || '').trim();
  if (!name) {
    throw new Error('Member name is required.');
  }
  return name;
}

function ensureUniqueName(groupSnapshot, name) {
  const normalized = name.toLowerCase();
  const alreadyExists = groupSnapshot.members.some(
    (member) => String(member.name).trim().toLowerCase() === normalized
  );
  if (alreadyExists) {
    throw new Error('Member name already exists.');
  }
}

function addSplitMemberIfMissing(expense, memberId) {
  if (!Array.isArray(expense.splitMemberIds) || expense.splitMemberIds.length === 0) {
    return expense;
  }
  if (expense.splitMemberIds.includes(memberId)) {
    return expense;
  }
  return {
    ...expense,
    splitMemberIds: [...expense.splitMemberIds, memberId],
  };
}

function applyRetroactiveSplits(expenses, newMemberId, retroactive, selectedExpenseIds) {
  if (retroactive === 'all') {
    return expenses.map((expense) => addSplitMemberIfMissing(expense, newMemberId));
  }
  if (retroactive === 'selected' && selectedExpenseIds?.length) {
    const selected = new Set(selectedExpenseIds);
    return expenses.map((expense) =>
      selected.has(expense.id) ? addSplitMemberIfMissing(expense, newMemberId) : expense
    );
  }
  return expenses;
}

/**
 * @param {object} groupSnapshot
 * @param {string} nameInput
 * @param {{ retroactive?: 'none'|'all'|'selected', selectedExpenseIds?: string[] }} [options]
 */
export async function addMemberToSnapshot(groupSnapshot, nameInput, options = {}) {
  const retroactive = options.retroactive ?? 'none';
  const selectedExpenseIds = options.selectedExpenseIds ?? [];

  const name = normalizeName(nameInput);
  ensureUniqueName(groupSnapshot, name);

  const newMember = {
    id: buildMemberId(groupSnapshot),
    name,
    joinedAt: Math.floor(Date.now() / 1000),
  };

  const nextExpenses = applyRetroactiveSplits(
    groupSnapshot.expenses,
    newMember.id,
    retroactive,
    selectedExpenseIds
  );

  const nextSnapshot = {
    ...groupSnapshot,
    members: [...groupSnapshot.members, newMember],
    expenses: nextExpenses,
  };

  await saveGroupSnapshot(nextSnapshot);
  return { nextSnapshot, newMember };
}
