import type { Metadata } from 'next';
import OfficeClient from '@/components/office/OfficeClient';

export const metadata: Metadata = {
  title: 'Agent Office — Eric Tang',
  description:
    '一座即時運作的 AI Agent 虛擬辦公室：8 位 Agent 分工研究、設計、開發、審查、開會與充電。 A live, isometric office where 8 AI agents plan, build, review and ship together.',
  openGraph: {
    title: 'Agent Office',
    description: 'A live isometric office of collaborating AI agents.',
    type: 'website',
  },
};

export default function OfficePage() {
  return <OfficeClient />;
}
