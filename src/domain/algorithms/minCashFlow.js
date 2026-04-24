function cloneBalancesMap(balancesByMemberId) {
  return Object.entries(balancesByMemberId).reduce((acc, [memberId, amount]) => {
    acc[memberId] = amount;
    return acc;
  }, {});
}

function getMaxCreditorId(balances) {
  return Object.keys(balances).reduce((maxId, currentId) => {
    if (maxId === null) {
      return currentId;
    }
    return balances[currentId] > balances[maxId] ? currentId : maxId;
  }, null);
}

function getMaxDebtorId(balances) {
  return Object.keys(balances).reduce((minId, currentId) => {
    if (minId === null) {
      return currentId;
    }
    return balances[currentId] < balances[minId] ? currentId : minId;
  }, null);
}

function isSettled(amountCents) {
  return amountCents === 0;  // Clearer for integers
}

export function simplifyDebtsMinCashFlow(rawBalancesByMemberId) {
  const balances = cloneBalancesMap(rawBalancesByMemberId);
  const settlements = [];

  while (true) {
    const creditorId = getMaxCreditorId(balances);
    const debtorId = getMaxDebtorId(balances);
    if (!creditorId || !debtorId) {
      break;
    }

    const maxCredit = balances[creditorId];
    const maxDebt = -balances[debtorId];

    if (isSettled(maxCredit) && isSettled(maxDebt)) {
      break;
    }

    const transferAmountCents = Math.min(maxCredit, maxDebt);
    settlements.push({
      fromMemberId: debtorId,
      toMemberId: creditorId,
      amountCents: Math.round(transferAmountCents),
    });

    balances[creditorId] -= transferAmountCents;
    balances[debtorId] += transferAmountCents;
  }

  return settlements;
}
