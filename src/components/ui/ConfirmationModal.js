import { Modal, Pressable, Text, View } from 'react-native';

export function ConfirmationModal({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
  styles,
  isDarkMode,
  isDestructive = false,
}) {
  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onCancel}>
      <Pressable style={styles.modalBackdrop} onPress={onCancel}>
        <Pressable
          style={[styles.modalCard, isDarkMode ? styles.modalCardDark : null]}
          onPress={(event) => event.stopPropagation()}
        >
          <Text style={[styles.modalTitle, isDarkMode ? styles.textPrimaryDark : null]}>{title}</Text>
          <Text style={[styles.modalBody, isDarkMode ? styles.textMutedDark : null]}>{message}</Text>
          <View style={styles.modalActions}>
            <Pressable
              style={[styles.secondaryButton, isDarkMode ? styles.secondaryButtonDark : null, styles.flexOne]}
              onPress={onCancel}
            >
              <Text style={[styles.secondaryButtonText, isDarkMode ? styles.secondaryButtonTextDark : null]}>
                {cancelLabel}
              </Text>
            </Pressable>
            <Pressable
              style={[
                isDestructive ? styles.smallDeleteButton : styles.actionButton,
                styles.flexOne,
              ]}
              onPress={onConfirm}
            >
              <Text style={isDestructive ? styles.smallDeleteButtonText : styles.actionButtonText}>
                {confirmLabel}
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
