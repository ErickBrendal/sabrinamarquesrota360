// Quadro de avaliação ROTA · 100 pontos (fonte: e-book Rota do Criador 360°, p. 10).
// Instrumento DIFERENTE da Bússola: mede a maturidade da execução, não a afinidade. Usado nos check-ins da Rota Viva.
export const QUADRO = [
  { key: 'posicionamento', label: 'Posicionamento', weight: 20, hint: 'Tema, destinatário, bio e publicações coerentes.' },
  { key: 'conteudo', label: 'Conteúdo', weight: 20, hint: 'Clareza, retenção, originalidade e consistência.' },
  { key: 'live', label: 'LIVE', weight: 15, hint: 'Proposta, dinâmica e segurança. Sem acesso: avalie o planejamento.' },
  { key: 'relacionamento', label: 'Relacionamento', weight: 15, hint: 'Comentários, perguntas e continuidade.' },
  { key: 'dados', label: 'Dados', weight: 15, hint: 'Métricas, hipóteses e revisão.' },
  { key: 'conformidade', label: 'Conformidade', weight: 15, hint: 'Direitos, rótulos comerciais e de IA, status e privacidade.' },
] as const;
export const QUADRO_LEVELS = [
  { pct: 0, label: 'Inexistente' }, { pct: 25, label: 'Inicial' }, { pct: 50, label: 'Parcial' }, { pct: 75, label: 'Consistente' }, { pct: 100, label: 'Robusto' },
] as const;

/** Soma ponderada; dimensões não avaliadas ficam de fora (resultado parcial informado). */
export function quadroScore(q: Record<string, number>): { score: number | null; assessed: number; band: string | null } {
  let sum = 0, assessed = 0;
  for (const d of QUADRO) {
    const v = q[d.key];
    if (typeof v === 'number') { sum += (v / 100) * d.weight; assessed++; }
  }
  if (assessed < QUADRO.length) return { score: assessed ? Math.round(sum) : null, assessed, band: null };
  const s = Math.round(sum);
  const band = s >= 85 ? 'Otimização' : s >= 70 ? 'Consolidação' : s >= 40 ? 'Foco' : 'Fundamento';
  return { score: s, assessed, band };
}
