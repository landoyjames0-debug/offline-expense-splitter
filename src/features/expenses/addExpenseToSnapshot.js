import { saveGroupSnapshot } from '../../data/localSnapshotStore';

function buildExpenseId(groupSnapshot) {
  return `e${groupSnapshot.expenses.length + 1}`;
}

export function parseAmountCents(amountInput) {
  const normalized = String(amountInput).trim();
  const match = normalized.match(/^(\d+)(?:\.(\d{1,2}))?$/);
  if (!match) {
    throw new Error('Amount must be a valid number like 12 or 12.34.');
  }

  const dollars = Number.parseInt(match[1], 10);
  const centsPart = (match[2] || '').padEnd(2, '0');
  const cents = Number.parseInt(centsPart || '0', 10);
  const amountCents = dollars * 100 + cents;

  if (amountCents <= 0) {
    throw new Error('Amount must be greater than 0.');
  }

  return amountCents;
}

export function validatePayer(groupSnapshot, paidBy) {
  const payerExists = groupSnapshot.members.some((member) => member.id === paidBy);
  if (!payerExists) {
    throw new Error('Please choose a valid payer.');
  }
}

export function normalizeExpenseNote(noteInput) {
  const note = String(noteInput || '').trim();
  return note || 'Untitled expense';
}

function buildExpense(groupSnapshot, payload) {
  const amountCents = parseAmountCents(payload.amount);
  validatePayer(groupSnapshot, payload.paidBy);

  return {
    id: buildExpenseId(groupSnapshot),
    groupId: groupSnapshot.id,
    paidBy: payload.paidBy,
    amountCents,
    splitMemberIds: groupSnapshot.members.map((member) => member.id),
    createdAt: Math.floor(Date.now() / 1000),
    note: normalizeExpenseNote(payload.note),
  };
}

export async function addExpenseToSnapshot(groupSnapshot, payload) {
  const nextExpense = buildExpense(groupSnapshot, payload);
  const nextSnapshot = {
    ...groupSnapshot,
    expenses: [...groupSnapshot.expenses, nextExpense],
  };

  await saveGroupSnapshot(nextSnapshot);
  return nextSnapshot;
}
