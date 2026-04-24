import { saveGroupSnapshot } from '../../data/localSnapshotStore';

function normalizeName(nameInput) {
  const name = String(nameInput || '').trim();
  if (!name) {
    throw new Error('Member name is required.');
  }
  return name;
}

function findMemberIndex(groupSnapshot, memberId) {
  const memberIndex = groupSnapshot.members.findIndex((member) => member.id === memberId);
  if (memberIndex === -1) {
    throw new Error('Member not found.');
  }
  return memberIndex;
}

function ensureUniqueName(groupSnapshot, name, currentMemberId) {
  const normalized = name.toLowerCase();
  const alreadyExists = groupSnapshot.members.some(
    (member) => member.id !== currentMemberId && String(member.name).trim().toLowerCase() === normalized
  );
  if (alreadyExists) {
    throw new Error('Member name already exists.');
  }
}

export async function editMemberInSnapshot(groupSnapshot, memberId, updates) {
  const memberIndex = findMemberIndex(groupSnapshot, memberId);
  const existingMember = groupSnapshot.members[memberIndex];
  const nextName = updates.name !== undefined ? normalizeName(updates.name) : existingMember.name;

  ensureUniqueName(groupSnapshot, nextName, memberId);

  const updatedMember = {
    ...existingMember,
    name: nextName,
  };

  const nextMembers = [...groupSnapshot.members];
  nextMembers[memberIndex] = updatedMember;

  const nextSnapshot = {
    ...groupSnapshot,
    members: nextMembers,
  };

  await saveGroupSnapshot(nextSnapshot);
  return nextSnapshot;
}
