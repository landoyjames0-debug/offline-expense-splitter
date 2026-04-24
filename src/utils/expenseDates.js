/**
 * Normalize expense timestamps to milliseconds for display and filtering.
 * New expenses use `createdAt` as Unix seconds; some data may use ms or ISO strings.
 */
export function expenseTimestampMs(expense) {
  const raw = expense?.createdAt ?? expense?.updatedAt;
  if (raw == null) return null;
  if (typeof raw === 'string') {
    const t = new Date(raw).getTime();
    return Number.isNaN(t) ? null : t;
  }
  if (typeof raw === 'number') {
    if (raw <= 0) return null;
    return raw < 1e12 ? raw * 1000 : raw;
  }
  return null;
}

export function formatExpenseDateTime(expense) {
  const ms = expenseTimestampMs(expense);
  if (ms == null) return '';
  const d = new Date(ms);
  const today = new Date();
  const isSameDay =
    d.getFullYear() === today.getFullYear() &&
    d.getMonth() === today.getMonth() &&
    d.getDate() === today.getDate();
  const timeStr = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  if (isSameDay) {
    return `Today · ${timeStr}`;
  }
  const dateStr = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  return `${dateStr} · ${timeStr}`;
}
