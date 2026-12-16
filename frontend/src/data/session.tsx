import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * 本机会话状态：隐私政策同意状态 + 邮箱登录状态。
 *
 * 当前为纯前端实现（后端没有鉴权接口）：邮箱只保存在本机，
 * "登录即注册"——输入邮箱和验证码即视为登录成功。
 * 后续接入后端鉴权时，只需替换 signIn 的实现，界面无需改动。
 */
const SESSION_KEY = '@moodtrace/session/v1';

interface PersistedSession {
  privacyAccepted: boolean;
  email: string | null;
  /** 用户主动退出登录后为 true：即使已完成引导也回到登录页 */
  signedOut: boolean;
}

interface SessionState extends PersistedSession {
  ready: boolean;
  acceptPrivacy: () => Promise<void>;
  signIn: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const DEFAULT_SESSION: PersistedSession = { privacyAccepted: false, email: null, signedOut: false };

const SessionContext = createContext<SessionState | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedSession>(DEFAULT_SESSION);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(SESSION_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedSession>;
          setState({
            privacyAccepted: parsed.privacyAccepted === true,
            email: typeof parsed.email === 'string' && parsed.email ? parsed.email : null,
            signedOut: parsed.signedOut === true,
          });
        }
      } catch {
        // 读取失败时按未登录处理
      }
      setReady(true);
    })();
  }, []);

  const persist = useCallback(async (next: PersistedSession) => {
    setState(next);
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(next));
  }, []);

  const acceptPrivacy = useCallback(() => persist({ ...state, privacyAccepted: true }), [persist, state]);
  const signIn = useCallback((email: string) => persist({ ...state, email, signedOut: false }), [persist, state]);
  const signOut = useCallback(() => persist({ ...state, email: null, signedOut: true }), [persist, state]);

  const value = useMemo<SessionState>(
    () => ({ ...state, ready, acceptPrivacy, signIn, signOut }),
    [state, ready, acceptPrivacy, signIn, signOut],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionState {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used within SessionProvider');
  return ctx;
}
