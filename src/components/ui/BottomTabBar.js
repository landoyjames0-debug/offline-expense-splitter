import { Pressable, Text, View } from 'react-native';
import { APP_TABS } from '../../constants/tabs';

function TabButton({ styles, id, label, activeTab, onTabChange, isDarkMode }) {
  const iconByTab = {
    [APP_TABS.HOME]: '⊞',
    [APP_TABS.EXPENSES]: '≡',
    [APP_TABS.BALANCES]: '⇌',
    [APP_TABS.SETTINGS]: '○',
  };
  return (
    <Pressable
      onPress={() => onTabChange(id)}
      style={[styles.tabButton, activeTab === id ? styles.tabButtonActive : null, isDarkMode ? styles.tabButtonDark : null]}
    >
      <Text style={[styles.tabIcon, activeTab === id ? styles.tabIconActive : null]}>{iconByTab[id]}</Text>
      <Text style={[styles.tabButtonText, activeTab === id ? styles.tabButtonTextActive : null]}>{label}</Text>
      {activeTab === id ? <View style={styles.tabDot} /> : null}
    </Pressable>
  );
}

export function BottomTabBar({ styles, isDarkMode, activeTab, onTabChange }) {
  return (
    <View style={[styles.bottomTabs, isDarkMode ? styles.bottomTabsDark : null]}>
      <TabButton styles={styles} id={APP_TABS.HOME} label="Home" activeTab={activeTab} onTabChange={onTabChange} isDarkMode={isDarkMode} />
      <TabButton styles={styles} id={APP_TABS.EXPENSES} label="Expenses" activeTab={activeTab} onTabChange={onTabChange} isDarkMode={isDarkMode} />
      <TabButton styles={styles} id={APP_TABS.BALANCES} label="Balances" activeTab={activeTab} onTabChange={onTabChange} isDarkMode={isDarkMode} />
      <TabButton styles={styles} id={APP_TABS.SETTINGS} label="Settings" activeTab={activeTab} onTabChange={onTabChange} isDarkMode={isDarkMode} />
    </View>
  );
}
