import { simplifyDebtsMinCashFlow } from '../algorithms/minCashFlow';
import { computeRawBalances } from '../services/balanceEngine';

function sum(values) {
  return values.reduce((acc, value) => acc + value, 0);
}

describe('computeRawBalances', () => {
  it('keeps total balance at zero', () => {
    const group = {
      members: [{ id: 'm1' }, { id: 'm2' }, { id: 'm3' }],
      expenses: [
        { id: 'e1', paidBy: 'm1', amountCents: 1000, splitMemberIds: ['m1', 'm2', 'm3'] },
        { id: 'e2', paidBy: 'm2', amountCents: 500, splitMemberIds: ['m1', 'm2', 'm3'] },
      ],
    };

    const balances = computeRawBalances(group);
    expect(sum(Object.values(balances))).toBe(0);
  });

  it('distributes remainder cents deterministically', () => {
    const group = {
      members: [{ id: 'm1' }, { id: 'm2' }, { id: 'm3' }],
      expenses: [{ id: 'e1', paidBy: 'm1', amountCents: 100, splitMemberIds: ['m1', 'm2', 'm3'] }],
    };

    const balances = computeRawBalances(group);
    expect(balances).toEqual({
      m1: 66,
      m2: -33,
      m3: -33,
    });
  });
});

describe('simplifyDebtsMinCashFlow', () => {
  it('returns empty settlements when everyone is settled', () => {
    const settlements = simplifyDebtsMinCashFlow({ m1: 0, m2: 0, m3: 0 });
    expect(settlements).toEqual([]);
  });

  it('produces settlements that exactly clear balances', () => {
    const balances = { m1: 700, m2: -400, m3: -300 };
    const settlements = simplifyDebtsMinCashFlow(balances);

    const applied = { ...balances };
    settlements.forEach(({ fromMemberId, toMemberId, amountCents }) => {
      applied[fromMemberId] += amountCents;
      applied[toMemberId] -= amountCents;
    });

    expect(applied).toEqual({ m1: 0, m2: 0, m3: 0 });
  });
});
