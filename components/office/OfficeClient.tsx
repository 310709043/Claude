'use client';

import dynamic from 'next/dynamic';

const AgentOffice = dynamic(() => import('./AgentOffice'), {
  ssr: false,
  loading: () => (
    <div className="grid min-h-[100dvh] place-items-center bg-[#07070d]">
      <div className="flex flex-col items-center gap-3 text-sm text-muted">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-accent/30 border-t-accent" />
        Booting agents…
      </div>
    </div>
  ),
});

export default function OfficeClient() {
  return <AgentOffice />;
}
