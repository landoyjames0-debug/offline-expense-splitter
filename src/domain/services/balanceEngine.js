import { simplifyDebtsMinCashFlow } from '../algorithms/minCashFlow';

function initializeBalances(memberIds) {
  return memberIds.reduce((acc, memberId) => {
    acc[memberId] = 0;
    return acc;
  }, {});
}

function getExpenseSplit(expense) {
  if (!expense.splitMemberIds || expense.splitMemberIds.length === 0) {
    throw new Error(`Expense ${expense.id} has no split members.`);
  }

  const memberCount = expense.splitMemberIds.length;
  const baseShare = Math.floor(expense.amountCents / memberCount);
  const remainder = expense.amountCents % memberCount;

  return { baseShare, remainder };
}

export function computeRawBalances({ members, expenses }) {
  const balances = initializeBalances(members.map((member) => member.id));

  expenses.forEach((expense) => {
    if (balances[expense.paidBy] === undefined) {
      throw new Error(`Expense ${expense.id} references unknown payer ${expense.paidBy}.`);
    }

    const { baseShare, remainder } = getExpenseSplit(expense);
    expense.splitMemberIds.forEach((splitMemberId, index) => {
      if (balances[splitMemberId] === undefined) {
        throw new Error(`Expense ${expense.id} references unknown member ${splitMemberId}.`);
      }
      // Distribute leftover cents deterministically to keep total exactly conserved.
      const memberShare = baseShare + (index < remainder ? 1 : 0);
      balances[splitMemberId] -= memberShare;
    });
    balances[expense.paidBy] += expense.amountCents;
  });

  return balances;
}

export function recomputeLedger(groupSnapshot) {
  const rawBalances = computeRawBalances(groupSnapshot);
  const simplifiedSettlements = simplifyDebtsMinCashFlow(rawBalances);

  return {
    rawBalances,
    simplifiedSettlements,
  };
}
