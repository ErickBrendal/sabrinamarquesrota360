'use client';
import { useMemo } from 'react';
import { RotaViva } from '@/components/rotaviva/RotaViva';
import { siteApi } from '@/components/diagnostico/api';
export function RotaVivaClient({ tiktok, rotaViva }: { tiktok: boolean; rotaViva: boolean }) {
  const api = useMemo(() => siteApi(tiktok, rotaViva), [tiktok, rotaViva]);
  return <RotaViva api={api} />;
}
