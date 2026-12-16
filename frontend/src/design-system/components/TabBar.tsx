import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { Tabs } from 'expo-router';
import { colors, layout, radius, shadows, spacing } from '../tokens';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

/** expo-router <Tabs tabBar={...}> 传入的 props（从 Tabs 组件类型推导，随 SDK 自动同步） */
export type RouterTabBarProps = NonNullable<React.ComponentProps<typeof Tabs>['tabBar']> extends (props: infer P) => unknown ? P : never;

export interface TabBarItemConfig {
  /** 路由名 → 图标 */
  icons: Record<string, IconName>;
  /** 是否显示文字标签 */
  showLabels?: boolean;
}

export type TabBarProps = RouterTabBarProps & TabBarItemConfig;

/** 悬浮底部导航：白色圆角条，选中项为凹入的灰色圆角方块 */
export function TabBar({ state, descriptors, emitter, navigateToTab, insets, icons, showLabels = false }: TabBarProps) {
  return (
    <View style={[styles.wrapper, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
      <View style={styles.bar} accessibilityRole="tablist">
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const options = descriptors[route.key]?.options ?? {};
          const iconName = icons[route.name] ?? 'circle';
          const onPress = () => {
            const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigateToTab(route.key);
          };
          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={options.title ?? route.name}
              style={({ pressed }) => [styles.item, pressed && styles.pressed]}
            >
              <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
                <Icon name={iconName} size={24} tone={focused ? 'ink' : 'inkTertiary'} />
              </View>
              {showLabels ? (
                <Text variant="caption" tone={focused ? 'ink' : 'inkTertiary'}>
                  {options.title ?? route.name}
                </Text>
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: layout.screenPadding,
    backgroundColor: 'transparent',
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: layout.tabBarHeight,
    padding: spacing.xs,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    ...shadows.floating,
  },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: { backgroundColor: colors.surfaceMuted, borderRadius: radius.md, ...shadows.insetSoft },
  pressed: { opacity: 0.7 },
});
