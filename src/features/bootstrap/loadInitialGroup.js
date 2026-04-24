import { baseGroupSnapshot } from '../../data/mockGroupData';
import { loadGroupSnapshot, saveGroupSnapshot } from '../../data/localSnapshotStore';

export async function loadInitialGroupSnapshot() {
  const localSnapshot = await loadGroupSnapshot();
  if (localSnapshot) {
    return localSnapshot;
  }

  await saveGroupSnapshot(baseGroupSnapshot);
  return baseGroupSnapshot;
}
