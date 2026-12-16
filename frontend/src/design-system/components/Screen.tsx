import React from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, layout } from '../tokens';

export interface ScreenProps {
  children: React.ReactNode;
  /** 是否可滚动（长内容默认 true） */
  scroll?: boolean;
  /** 内容不足一屏时垂直居中（登录、引导、弹窗类页面）；仍可滚动，键盘不会遮挡 */
  center?: boolean;
  /** 底部为悬浮导航栏预留的空间 */
  bottomInset?: number;
  /** 顶部留白（无顶部栏的页面使用） */
  topInset?: number;
  contentStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
}

/** 页面容器：统一画布色、左右边距与安全区 */
export function Screen({ children, scroll = true, center = false, bottomInset = 0, topInset = 0, contentStyle, style }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const padTop = insets.top + topInset;
  const padBottom = insets.bottom + bottomInset;

  if (!scroll) {
    return (
      <View style={[styles.root, { paddingTop: padTop, paddingBottom: padBottom }, style]}>
        <View style={[styles.content, contentStyle]}>{children}</View>
      </View>
    );
  }
  return (
    <ScrollView
      style={[styles.root, style]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: padTop, paddingBottom: padBottom },
        center && styles.centered,
        contentStyle,
      ]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.canvas },
  content: { paddingHorizontal: layout.screenPadding, gap: layout.sectionGap },
  centered: { flexGrow: 1, justifyContent: 'center' },
});
