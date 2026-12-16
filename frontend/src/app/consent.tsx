import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { useSession } from '@/data/session';
import { BrandMark } from '@/components/BrandMark';
import { Button, Screen, Surface, Text } from '@/design-system';

/** 首次打开 App 时的隐私政策弹窗（不可跳过） */
export default function ConsentScreen() {
  const { acceptPrivacy } = useSession();
  const router = useRouter();
  const [declined, setDeclined] = useState(false);

  const agree = async () => {
    await acceptPrivacy();
    router.replace('/login');
  };

  return (
    <Screen scroll={false} contentStyle={{ flex: 1, justifyContent: 'center' }}>
      <Surface rounded="xl" padding="xl" style={{ gap: 16 }}>
        <BrandMark size="lg" />
        <Text variant="title" align="center">
          隐私政策与用户协议
        </Text>
        <Text variant="body" tone="inkSecondary" align="center">
          欢迎使用 MoodTrace。在开始使用前，请阅读并同意
          <Text variant="body" tone="accentDeep" onPress={() => router.push('/legal/privacy')}>
            《隐私政策》
          </Text>
          和
          <Text variant="body" tone="accentDeep" onPress={() => router.push('/legal/terms')}>
            《用户协议》
          </Text>
          。
        </Text>
        <Text variant="caption" tone="inkTertiary" align="center">
          当前协议为占位文本，正式版本上线前替换。
        </Text>
        {declined ? (
          <Text variant="caption" tone="danger" align="center">
            需同意隐私政策与用户协议后才能使用本应用。
          </Text>
        ) : null}
        <Button label="同意并继续" onPress={() => void agree()} />
        <Button label="不同意" variant="ghost" onPress={() => setDeclined(true)} />
      </Surface>
    </Screen>
  );
}
