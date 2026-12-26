'use client';
import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Wizard } from '@/components/diagnostico/Wizard';
import { siteApi } from '@/components/diagnostico/api';
export function DiagnosticoClient({ tiktok, rotaViva }: { tiktok: boolean; rotaViva: boolean }) {
  const api = useMemo(() => siteApi(tiktok, rotaViva), [tiktok, rotaViva]);
  const router = useRouter();
  return <Wizard api={api} onDone={() => router.push('/resultado')} />;
}
