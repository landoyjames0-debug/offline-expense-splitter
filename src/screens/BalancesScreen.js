import { ScrollView, Text, View } from 'react-native';
import { SegmentControl } from '../components/ui/SegmentControl';

export function BalancesScreen({
  styles,
  isDarkMode,
  activeGroupName,
  balancePanel,
  setBalancePanel,
  ledger,
  memberIndex,
  formatMoney,
}) {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.headerBlock}>
        <Text style={[styles.sectionHeading, isDarkMode ? styles.textPrimaryDark : null]}>Balances</Text>
        <Text style={[styles.sectionSub, isDarkMode ? styles.textMutedDark : null]}>
          {activeGroupName} · Last updated just now
        </Text>
      </View>
      <SegmentControl
        styles={styles}
        value={balancePanel}
        onChange={setBalancePanel}
        isDarkMode={isDarkMode}
        options={[
          { value: 'raw', label: 'Raw Balances' },
          { value: 'settlements', label: 'Simplified Settlements' },
        ]}
      />

      <View style={[styles.card, isDarkMode ? styles.cardDark : null]}>
        <Text style={[styles.cardTitle, isDarkMode ? styles.textPrimaryDark : null]}>
          {balancePanel === 'raw' ? 'Current Raw Balances' : 'Active Settlements'}
        </Text>
        {balancePanel === 'raw'
          ? Object.entries(ledger.rawBalances).map(([memberId, amountCents]) => (
              <View key={memberId} style={styles.balanceRow}>
                <View style={styles.memberInline}>
                  <View style={styles.memberAvatar}>
                    <Text style={styles.memberAvatarText}>
                      {(memberIndex[memberId] || 'M').charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <Text style={[styles.memberName, isDarkMode ? styles.textPrimaryDark : null]}>
                    {memberIndex[memberId]}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.balanceAmount,
                    amountCents >= 0 ? styles.balancePositive : styles.balanceNegative,
                  ]}
                >
                  {formatMoney(amountCents)}
                </Text>
              </View>
            ))
          : ledger.simplifiedSettlements.map((settlement, index) => (
              <View key={`${settlement.fromMemberId}_${index}`} style={styles.settlementRow}>
                <View style={styles.memberAvatarSmall}>
                  <Text style={styles.memberAvatarTextSmall}>
                    {(memberIndex[settlement.fromMemberId] || 'M').charAt(0).toUpperCase()}
                  </Text>
                </View>
                <Text style={[styles.rowText, isDarkMode ? styles.textMutedDark : null]}>
                  {memberIndex[settlement.fromMemberId]}
                </Text>
                <Text style={[styles.rowText, isDarkMode ? styles.textMutedDark : null]}>→</Text>
                <View style={styles.memberAvatarSmall}>
                  <Text style={styles.memberAvatarTextSmall}>
                    {(memberIndex[settlement.toMemberId] || 'M').charAt(0).toUpperCase()}
                  </Text>
                </View>
                <Text style={[styles.rowText, isDarkMode ? styles.textMutedDark : null]}>
                  {memberIndex[settlement.toMemberId]}
                </Text>
                <Text style={[styles.balanceAmount, isDarkMode ? styles.textPrimaryDark : null]}>
                  {formatMoney(settlement.amountCents)}
                </Text>
              </View>
            ))}
      </View>
      <View style={[styles.card, styles.tipCard, isDarkMode ? styles.tipCardDark : null]}>
        <Text style={[styles.rowText, isDarkMode ? styles.textMutedDark : null]}>
          Tip: Settle up with your preferred payment method, then mark payments as complete.
        </Text>
      </View>
    </ScrollView>
  );
}
