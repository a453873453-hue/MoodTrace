import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, layout, radius, shadows, spacing } from '../tokens';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

/** expo-router <Tabs tabBar={...}> 的 props（只声明用到的字段） */
export interface TabBarRoute {
  key: string;
  name: string;
}
export interface TabBarProps {
  state: { index: number; routes: TabBarRoute[] };
  navigation: {
    emit: (event: { type: 'tabPress'; target: string; canPreventDefault: true }) => { defaultPrevented: boolean };
    navigate: (name: string) => void;
  };
  descriptors: Record<string, { options: { title?: string; tabBarIcon?: IconName } }>;
}

export interface TabBarItemConfig {
  /** 路由名 → 图标 */
  icons: Record<string, IconName>;
  /** 是否显示文字标签 */
  showLabels?: boolean;
}

/** 悬浮底部导航：白色圆角条，选中项为灰色圆角方块底 */
export function TabBar({ state, navigation, descriptors, icons, showLabels = false }: TabBarProps & TabBarItemConfig) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.wrapper, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
      <View style={styles.bar} accessibilityRole="tablist">
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const options = descriptors[route.key]?.options ?? {};
          const iconName = icons[route.name] ?? options.tabBarIcon ?? 'circle';
          const onPress = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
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
                <Icon name={iconName} size={layout.icon} tone={focused ? 'ink' : 'inkTertiary'} />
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
  wrapper: { paddingHorizontal: layout.screenPadding, backgroundColor: 'transparent' },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: layout.tabBarHeight,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    ...shadows.floating,
  },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: { backgroundColor: colors.surfaceMuted },
  pressed: { opacity: 0.7 },
});
