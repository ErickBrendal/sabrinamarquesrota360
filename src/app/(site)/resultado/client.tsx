'use client';
import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Result } from '@/components/diagnostico/Result';
import { siteApi } from '@/components/diagnostico/api';
export function ResultadoClient({ tiktok }: { tiktok: boolean }) {
  const api = useMemo(() => siteApi(tiktok), [tiktok]);
  const router = useRouter();
  return <Result api={api} onRestart={() => router.push('/diagnostico')} />;
}
