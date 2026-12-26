'use client';
import { useEffect, useRef, useState } from 'react';

// "Minha Rota": cartão compartilhável gerado no navegador. Sem respostas privadas, contatos ou restrições.
// Nada é publicado automaticamente: a pessoa baixa ou compartilha se quiser.

const FORMATS = { stories: [1080, 1920], post: [1080, 1350], quadrado: [1080, 1080] } as const;
type Fmt = keyof typeof FORMATS;

export const CARD_PHRASE: Record<string, string> = {
  LIVE: 'transformar conversa em comunidade ao vivo',
  CONTENT: 'transformar conhecimento em conteúdo',
  GROWTH: 'evoluir com testes e indicadores',
  SHOP: 'demonstrar produtos com honestidade',
  IA: 'criar melhor com tecnologia e IA',
  BUSINESS: 'transformar autoridade em oportunidades',
};
export const CARD_MISSION: Record<string, string> = {
  tutorial_tela: 'Gravar um tutorial por tela', abertura_live: 'Ensaiar a abertura da minha LIVE', demo_produto: 'Gravar uma demonstração honesta',
  linha_base: 'Registrar minha linha de base', ideias_ia: 'Gerar e validar ideias com IA', promessa: 'Escrever minha promessa de valor',
  shop_preparo: 'Preparar minha Rota SHOP', primeiro_video: 'Gravar meu primeiro vídeo de resposta',
};

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(' '); const lines: string[] = []; let cur = '';
  for (const w of words) { const t = cur ? `${cur} ${w}` : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur);
  return lines;
}

export function drawCard(canvas: HTMLCanvasElement, fmt: Fmt, d: { routeName: string; routeId: string; missionId: string | null; siteUrl: string }) {
  const [W, H] = FORMATS[fmt];
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  const font = (w: number, px: number) => `${w} ${px}px Poppins, system-ui, sans-serif`;
  ctx.fillStyle = '#16112C'; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(W * 0.8, H * 0.15, 10, W * 0.8, H * 0.15, W * 0.9);
  g.addColorStop(0, 'rgba(189,155,255,0.35)'); g.addColorStop(1, 'rgba(189,155,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // círculos concêntricos e marcações de 360°
  const cx = W / 2, cy = fmt === 'stories' ? H * 0.36 : H * 0.34, R = Math.min(W, H) * (fmt === 'quadrado' ? 0.24 : 0.3);
  ctx.strokeStyle = 'rgba(189,155,255,0.25)'; ctx.lineWidth = 2;
  for (const k of [0.55, 0.8, 1.05]) { ctx.beginPath(); ctx.arc(cx, cy, R * k, 0, Math.PI * 2); ctx.stroke(); }
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2, long = i % 6 === 0;
    ctx.strokeStyle = long ? '#FFD60A' : 'rgba(189,155,255,0.45)'; ctx.lineWidth = long ? 4 : 2;
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * R * (long ? 1.12 : 1.16), cy + Math.sin(a) * R * (long ? 1.12 : 1.16)); ctx.lineTo(cx + Math.cos(a) * R * 1.22, cy + Math.sin(a) * R * 1.22); ctx.stroke();
  }
  // agulha da bússola
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(0.35);
  ctx.fillStyle = '#FFD60A'; ctx.beginPath(); ctx.moveTo(0, -R * 0.8); ctx.lineTo(R * 0.12, 0); ctx.lineTo(0, R * 0.8); ctx.lineTo(-R * 0.12, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#BD9BFF'; ctx.beginPath(); ctx.moveTo(R * 0.12, 0); ctx.lineTo(0, R * 0.8); ctx.lineTo(-R * 0.12, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#16112C'; ctx.beginPath(); ctx.arc(0, 0, R * 0.07, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#FFD60A'; ctx.lineWidth = 6; ctx.stroke();
  ctx.restore();
  // textos
  const pad = 90; let y = cy + R * 1.45;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#BD9BFF'; ctx.font = font(600, 34); ctx.fillText('MINHA ROTA · BÚSSOLA DO CRIADOR 360°', pad, y); y += fmt === 'quadrado' ? 110 : 140;
  ctx.fillStyle = '#FFD60A'; ctx.font = font(800, fmt === 'quadrado' ? 96 : 118); ctx.fillText(d.routeName, pad, y); y += 80;
  ctx.fillStyle = '#F4F1FF'; ctx.font = font(700, fmt === 'quadrado' ? 46 : 56);
  for (const l of wrap(ctx, `Descobri meu caminho: ${CARD_PHRASE[d.routeId] ?? 'seguir minha rota'}.`, W - pad * 2)) { y += 70; ctx.fillText(l, pad, y); }
  if (d.missionId && CARD_MISSION[d.missionId] && fmt !== 'quadrado') {
    y += 90; ctx.fillStyle = 'rgba(244,241,255,0.65)'; ctx.font = font(500, 36); ctx.fillText('Primeira missão', pad, y);
    y += 56; ctx.fillStyle = '#F4F1FF'; ctx.font = font(600, 44); ctx.fillText(CARD_MISSION[d.missionId], pad, y);
  }
  ctx.fillStyle = 'rgba(244,241,255,0.75)'; ctx.font = font(500, 34);
  ctx.fillText('Descubra a sua rota gratuitamente', pad, H - 120);
  ctx.fillStyle = '#FFD60A'; ctx.font = font(700, 38); ctx.fillText(d.siteUrl.replace(/^https?:\/\//, ''), pad, H - 70);
}

export function ShareCard({ routeName, routeId, missionId, siteUrl, onShared }: { routeName: string; routeId: string; missionId: string | null; siteUrl: string; onShared: (fmt: Fmt, how: 'download' | 'share') => void }) {
  const [fmt, setFmt] = useState<Fmt>('stories');
  const [msg, setMsg] = useState('');
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { if (ref.current) drawCard(ref.current, fmt, { routeName, routeId, missionId, siteUrl: `${siteUrl}/?ref=cartao` }); }, [fmt, routeName, routeId, missionId, siteUrl]);

  async function blob(): Promise<Blob | null> { return new Promise((r) => ref.current?.toBlob((b) => r(b), 'image/png') ?? r(null)); }
  async function download() {
    const b = await blob(); if (!b) return;
    try {
      const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `minha-rota-${routeId.toLowerCase()}-${fmt}.png`; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000); onShared(fmt, 'download'); setMsg('Imagem gerada. Se o download não começar, toque e segure a prévia para salvar.');
    } catch { setMsg('Toque e segure a prévia para salvar a imagem.'); }
  }
  async function share() {
    const b = await blob(); if (!b) return;
    const file = new File([b], `minha-rota-${fmt}.png`, { type: 'image/png' });
    try {
      if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: 'Minha Rota · Bússola do Criador 360°' }); onShared(fmt, 'share'); }
      else await download();
    } catch { /* cancelado pela pessoa */ }
  }
  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:items-center">
      <canvas ref={ref} className="mx-auto max-h-[28rem] w-auto max-w-full rounded-2xl border border-line" aria-label={`Prévia do cartão Minha Rota: ${routeName}`} />
      <div>
        <p className="eyebrow">Minha Rota</p>
        <h3 className="mt-2 text-2xl font-bold">Compartilhe seu caminho, se quiser</h3>
        <p className="mt-2 text-sm text-mist/70">O cartão mostra só a rota, uma frase e a primeira missão. Nada das suas respostas, contatos ou situação da conta.</p>
        <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label="Formato do cartão">
          {(Object.keys(FORMATS) as Fmt[]).map((f) => <button key={f} role="radio" aria-checked={fmt === f} onClick={() => setFmt(f)} className={`rounded-full border px-4 py-2 text-sm ${fmt === f ? 'border-sun bg-sun/10' : 'border-line'}`}>{f === 'stories' ? 'Stories 1080×1920' : f === 'post' ? 'Post 1080×1350' : 'Quadrado 1080×1080'}</button>)}
        </div>
        <div className="mt-5 flex flex-wrap gap-3"><button className="btn-sun" onClick={share}>Compartilhar</button><button className="btn-ghost" onClick={download}>Baixar imagem</button></div>
        {msg && <p className="mt-3 text-xs text-mist/60" role="status">{msg}</p>}
      </div>
    </div>
  );
}
