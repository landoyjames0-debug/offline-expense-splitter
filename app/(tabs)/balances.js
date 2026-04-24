import { useColorScheme } from 'react-native';
import { useAppLogic } from '../../src/context/useAppLogic';
import { BalancesScreen } from '../../src/screens/BalancesScreen';
import { styles } from '../../src/styles/appStyles';

export default function BalancesRoute() {
  const app = useAppLogic();
  const colorScheme = useColorScheme();
  const isDarkMode = app.themePreference === 'system' 
    ? colorScheme === 'dark' 
    : app.themePreference === 'dark';

  const memberIndex = Object.fromEntries((app.groupSnapshot?.members ?? []).map((m) => [m.id, m.name]));
  const formatMoney = (amountCents) => `${app.currencyInput} ${(amountCents / 100).toFixed(2)}`;
  const activeGroupName = app.groups.find((g) => g.id === app.activeGroupId)?.name || app.groupSnapshot?.name || 'My Group';

  return (
    <BalancesScreen
      styles={styles}
      isDarkMode={isDarkMode}
      ledger={app.ledger}
      groupSnapshot={app.groupSnapshot}
      balancePanel={app.balancePanel}
      setBalancePanel={app.setBalancePanel}
      memberIndex={memberIndex}
      formatMoney={formatMoney}
      activeGroupName={activeGroupName}
    />
  );
}
