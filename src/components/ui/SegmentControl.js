import { Pressable, Text, View } from 'react-native';

export function SegmentControl({ styles, options, value, onChange, isDarkMode }) {
  return (
    <View style={[styles.segmentRow, isDarkMode ? styles.segmentRowDark : null]}>
      {options.map((option) => (
        <Pressable
          key={option.value}
          style={[
            styles.segmentButton,
            isDarkMode ? styles.segmentButtonDark : null,
            value === option.value ? styles.segmentActive : null,
          ]}
          onPress={() => onChange(option.value)}
        >
          <Text style={[styles.segmentText, value === option.value ? styles.segmentTextActive : null]}>
            {option.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
