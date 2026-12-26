'use client';
import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Wizard } from '@/components/diagnostico/Wizard';
import { siteApi } from '@/components/diagnostico/api';
export function DiagnosticoClient({ tiktok }: { tiktok: boolean }) {
  const api = useMemo(() => siteApi(tiktok), [tiktok]);
  const router = useRouter();
  return <Wizard api={api} onDone={() => router.push('/resultado')} />;
}
