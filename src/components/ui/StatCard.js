import { Text, View } from 'react-native';

export function StatCard({ styles, isDarkMode, isCompact, label, value, toneStyle, textStyle }) {
  return (
    <View
      style={[
        styles.statCard,
        isCompact ? styles.statCardCompact : null,
        isDarkMode ? styles.cardDark : null,
        toneStyle || null,
      ]}
    >
      <Text style={[styles.statLabel, isDarkMode ? styles.textMutedDark : null, textStyle || null]}>{label}</Text>
      <Text style={[styles.statValue, isDarkMode ? styles.textPrimaryDark : null, textStyle || null]}>{value}</Text>
    </View>
  );
}
