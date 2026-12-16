import React from 'react';
import { LegalDocumentView } from '@/components/LegalDocumentView';
import { USER_AGREEMENT } from '@/data/legal';

export default function UserAgreementScreen() {
  return <LegalDocumentView doc={USER_AGREEMENT} />;
}
