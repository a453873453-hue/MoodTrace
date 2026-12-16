import React from 'react';
import { useRouter } from 'expo-router';
import type { LegalDocument } from '@/data/legal';
import { Screen, Surface, Text, TopBar } from '@/design-system';

/** 协议正文页：顶部栏 + 版本信息 + 分节卡片 */
export function LegalDocumentView({ doc }: { doc: LegalDocument }) {
  const router = useRouter();
  return (
    <Screen>
      <TopBar title={doc.title} back={() => router.back()} />
      <Surface style={{ gap: 6 }}>
        <Text variant="caption" tone="inkTertiary">
          {doc.version} · 更新日期：{doc.updatedAt}
        </Text>
        <Text variant="caption" tone="caution">
          {doc.notice}
        </Text>
      </Surface>
      {doc.sections.map((section) => (
        <Surface key={section.heading} style={{ gap: 10 }}>
          <Text variant="heading">{section.heading}</Text>
          {section.paragraphs.map((p, i) => (
            <Text key={i} variant="body" tone="inkSecondary">
              {p}
            </Text>
          ))}
        </Surface>
      ))}
    </Screen>
  );
}
