import React, { useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { colors, radius, shadows, spacing } from '../tokens';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

export interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  /** 错误信息；存在时输入框显示危险色 */
  error?: string;
  helperText?: string;
  /** 右侧图标按钮（如显示/隐藏密码） */
  rightIcon?: IconName;
  onRightIconPress?: () => void;
  multiline?: boolean;
}

/** 输入框：凹入风格，无描边，聚焦时为强调色 */
export function TextField({ label, error, helperText, rightIcon, onRightIconPress, multiline, ...rest }: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  return (
    <View style={styles.container}>
      {label ? (
        <Text variant="caption" tone="inkSecondary">
          {label}
        </Text>
      ) : null}
      <Pressable
        onPress={() => inputRef.current?.focus()}
        accessibilityRole="none"
        style={[styles.field, focused && styles.fieldFocused, !!error && styles.fieldError, multiline && styles.fieldMultiline]}
      >
        <TextInput
          {...rest}
          ref={inputRef}
          multiline={multiline}
          onFocus={(e) => {
            setFocused(true);
            rest.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            rest.onBlur?.(e);
          }}
          placeholderTextColor={colors.inkTertiary}
          style={[styles.input, multiline && styles.inputMultiline]}
        />
        {rightIcon ? (
          <Pressable onPress={onRightIconPress} accessibilityRole="button" hitSlop={8}>
            <Icon name={rightIcon} size={18} tone="inkSecondary" />
          </Pressable>
        ) : null}
      </Pressable>
      {error ? (
        <Text variant="caption" tone="danger">
          {error}
        </Text>
      ) : helperText ? (
        <Text variant="caption" tone="inkTertiary">
          {helperText}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.xs },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: 54,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
    ...shadows.insetSoft,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  fieldFocused: { borderColor: colors.accent, backgroundColor: colors.surface },
  fieldError: { borderColor: colors.danger },
  fieldMultiline: { alignItems: 'flex-start', paddingVertical: spacing.sm },
  input: { flex: 1, fontSize: 16, color: colors.ink, paddingVertical: 0 },
  inputMultiline: { minHeight: 96, textAlignVertical: 'top' },
});
