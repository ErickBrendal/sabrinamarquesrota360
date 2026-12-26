'use client';
import { useEffect, useState } from 'react';
import type { ResultRow } from '@/lib/data/types';
import { Compass } from '@/components/shell/Compass';
import { ResultV1 } from './ResultV1';
import { ResultV2 } from './ResultV2';
import type { DiagnosticApi } from './api';

/** Mostra o resultado na versão em que foi calculado (v1 preservado; v2 novo). */
export function Result({ api, onRestart, siteUrl = '' }: { api: DiagnosticApi; onRestart: () => void; siteUrl?: string }) {
  const [data, setData] = useState<{ result: ResultRow; verified: unknown | null } | null | undefined>(undefined);
  useEffect(() => { api.getResult().then(setData).catch(() => setData(null)); }, [api]);
  if (data === undefined) return <p className="text-center text-mist/70" role="status">Carregando seu mapa…</p>;
  if (data === null) {
    return (
      <div className="card mx-auto max-w-xl p-8 text-center">
        <Compass size={48} className="mx-auto" />
        <h1 className="h2 mt-4">Nenhum diagnóstico neste navegador</h1>
        <p className="mt-3 text-mist/70">Faça a Bússola do Criador 360° para ver o seu mapa.</p>
        <button className="btn-sun mt-6" onClick={onRestart}>Descobrir minha rota gratuitamente</button>
      </div>
    );
  }
  const isV2 = (data.result.engine as { schema?: number }).schema === 2;
  return isV2 ? <ResultV2 api={api} onRestart={onRestart} data={data} siteUrl={siteUrl} /> : <ResultV1 api={api} onRestart={onRestart} data={data} />;
}
