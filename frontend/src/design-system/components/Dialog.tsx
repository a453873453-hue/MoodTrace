import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { colors, radius, shadows, spacing } from '../tokens';
import { Button, type ButtonVariant } from './Button';
import { Text } from './Text';

export interface DialogAction {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
}

export interface DialogProps {
  visible: boolean;
  title: string;
  /** 副标题 / 说明 */
  description?: string;
  children?: React.ReactNode;
  actions: DialogAction[];
  /** 点击遮罩或系统返回键是否可关闭（强制确认的弹窗传 false） */
  dismissible?: boolean;
  onDismiss?: () => void;
}

/** 居中弹窗：确认、隐私政策首次弹窗等。底部按钮纵向排列 */
export function Dialog({ visible, title, description, children, actions, dismissible = true, onDismiss }: DialogProps) {
  const close = () => {
    if (dismissible) onDismiss?.();
  };
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={close}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityLabel="关闭弹窗" />
        <View style={styles.card} accessibilityViewIsModal accessibilityRole="alert">
          <Text variant="title" align="center">
            {title}
          </Text>
          {description ? (
            <Text variant="body" tone="inkSecondary" align="center">
              {description}
            </Text>
          ) : null}
          {children ? <ScrollView style={styles.body}>{children}</ScrollView> : null}
          <View style={styles.actions}>
            {actions.map((action) => (
              <Button key={action.label} label={action.label} onPress={action.onPress} variant={action.variant ?? 'primary'} />
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.overlay, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  card: {
    width: '100%',
    maxWidth: 400,
    maxHeight: '80%',
    gap: spacing.md,
    padding: spacing.xl,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    ...shadows.floating,
  },
  body: { flexGrow: 0 },
  actions: { gap: spacing.xs },
});
