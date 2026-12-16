import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, shadows, spacing } from '../tokens';
import { Text } from './Text';

interface ToastApi {
  /** 弹出一条简短说明（自动消失） */
  show: (message: string) => void;
}

const ToastContext = createContext<ToastApi>({ show: () => {} });

const VISIBLE_MS = 1800;

/** 轻提示：图标等需要解释时调用 show("说明文字") */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  const [message, setMessage] = useState('');
  const [opacity] = useState(() => new Animated.Value(0));
  const [translateY] = useState(() => new Animated.Value(-10));
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hide = useCallback(() => {
    Animated.timing(opacity, { toValue: 0, duration: 180, useNativeDriver: true }).start();
    Animated.timing(translateY, { toValue: -10, duration: 180, useNativeDriver: true }).start();
  }, [opacity, translateY]);

  const show = useCallback(
    (msg: string) => {
      setMessage(msg);
      if (timer.current) clearTimeout(timer.current);
      Animated.timing(opacity, { toValue: 1, duration: 160, useNativeDriver: true }).start();
      Animated.timing(translateY, { toValue: 0, duration: 160, useNativeDriver: true }).start();
      timer.current = setTimeout(hide, VISIBLE_MS);
    },
    [hide, opacity, translateY],
  );

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const api = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <View style={[styles.layer, { top: insets.top + spacing.sm, pointerEvents: 'none' }]}>
        <Animated.View style={[styles.toast, { opacity, transform: [{ translateY }] }]}>
          <Text variant="body" tone="inkInverse" align="center">
            {message}
          </Text>
        </Animated.View>
      </View>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  return useContext(ToastContext);
}

const styles = StyleSheet.create({
  layer: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  toast: {
    maxWidth: '86%',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
    ...shadows.floating,
  },
});
