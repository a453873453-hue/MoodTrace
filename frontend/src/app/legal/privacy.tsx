import React from 'react';
import { LegalDocumentView } from '@/components/LegalDocumentView';
import { PRIVACY_POLICY } from '@/data/legal';

export default function PrivacyPolicyScreen() {
  return <LegalDocumentView doc={PRIVACY_POLICY} />;
}
