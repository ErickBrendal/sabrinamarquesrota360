'use client';
import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Result } from '@/components/diagnostico/Result';
import { siteApi } from '@/components/diagnostico/api';
export function ResultadoClient({ tiktok, rotaViva, siteUrl }: { tiktok: boolean; rotaViva: boolean; siteUrl: string }) {
  const api = useMemo(() => siteApi(tiktok, rotaViva), [tiktok, rotaViva]);
  const router = useRouter();
  return <Result api={api} siteUrl={siteUrl} onRestart={() => router.push('/diagnostico')} />;
}
