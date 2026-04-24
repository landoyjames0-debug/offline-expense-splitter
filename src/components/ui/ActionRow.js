import { View } from 'react-native';

export function ActionRow({ styles, children, extraStyle }) {
  return <View style={[styles.inlineRow, extraStyle || null]}>{children}</View>;
}
