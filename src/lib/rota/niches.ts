import type { Answers, Methodology, RouteId } from './types';

// Sugestões determinísticas de nicho = público + problema + ângulo.
// A IA pode refinar com as respostas discursivas, mas nunca inventar experiências.

export const ANGLE: Record<RouteId, string> = {
  LIVE: 'ao vivo, com conversa e comunidade',
  CONTENT: 'em vídeos curtos e séries',
  GROWTH: 'com testes e leitura de indicadores',
  SHOP: 'com demonstrações honestas de produtos',
  IA: 'com ferramentas e inteligência artificial',
  BUSINESS: 'com autoridade e serviços',
};

export const TOPIC: Record<string, { name: string; audience: string }> = {
  tecnologia: { name: 'Tecnologia descomplicada', audience: 'pessoas que se sentem perdidas com apps e aparelhos' },
  ia: { name: 'IA prática no dia a dia', audience: 'iniciantes e pequenos empreendedores que querem ganhar tempo' },
  beleza: { name: 'Beleza real e acessível', audience: 'quem quer rotinas simples e honestas' },
  moda: { name: 'Moda e estilo com orçamento curto', audience: 'quem quer se vestir bem gastando pouco' },
  games: { name: 'Games e comunidade', audience: 'jogadores que buscam companhia, dicas e diversão' },
  musica: { name: 'Música e bastidores', audience: 'quem ama música e quer participar' },
  culinaria: { name: 'Cozinha prática', audience: 'quem tem pouco tempo e quer comer bem' },
  humor: { name: 'Humor do cotidiano', audience: 'quem busca leveza e identificação' },
  historias: { name: 'Histórias reais', audience: 'quem gosta de narrativas e reflexões' },
  entretenimento: { name: 'Entretenimento e quadros', audience: 'quem procura diversão e interação' },
  educacao: { name: 'Aprender sem complicação', audience: 'estudantes e curiosos' },
  carreira: { name: 'Carreira e primeiro emprego', audience: 'jovens profissionais e quem quer mudar de área' },
  empreendedorismo: { name: 'Pequeno negócio na prática', audience: 'quem empreende ou quer começar' },
  noticias: { name: 'Notícias explicadas', audience: 'quem quer entender o que acontece sem ruído' },
  esportes: { name: 'Esporte e conversa', audience: 'torcedores e praticantes' },
  produtos: { name: 'Achados testados', audience: 'quem pesquisa antes de comprar' },
  estilo_vida: { name: 'Rotina e organização', audience: 'quem quer uma vida mais leve e organizada' },
  conversas: { name: 'Papo e amizade', audience: 'quem busca companhia e boas conversas' },
};

export const FREE_TIME_TO_TOPIC: Record<string, string> = {
  jogos: 'games', conversar: 'conversas', estudar: 'educacao', cozinhar: 'culinaria', compras: 'produtos',
  series: 'entretenimento', tecnologia: 'tecnologia', exercicio: 'estilo_vida',
};

export function suggestNiches(_m: Methodology, a: Answers, primary: RouteId, secondary?: RouteId) {
  const picked: string[] = [];
  const prefs = Array.isArray(a.preferencias) ? a.preferencias.filter((x) => x !== 'outros') : [];
  picked.push(...prefs);
  if (Array.isArray(a.desc_tempo_livre)) for (const f of a.desc_tempo_livre) if (FREE_TIME_TO_TOPIC[f]) picked.push(FREE_TIME_TO_TOPIC[f]);
  const uniq = [...new Set(picked)].filter((t) => TOPIC[t]);
  const out: { name: string; why: string; audience: string }[] = [];

  // combinação: dois temas + rota principal
  if (uniq.length >= 2) {
    const [t1, t2] = uniq;
    out.push({
      name: `${TOPIC[t1].name} + ${TOPIC[t2].name.toLowerCase()}`,
      why: `Combina dois temas que você escolheu, ${ANGLE[primary]}.`,
      audience: TOPIC[t1].audience,
    });
  }
  for (const t of uniq.slice(0, 3)) {
    out.push({ name: TOPIC[t].name, why: `Tema que você declarou, trabalhado ${ANGLE[primary]}${secondary ? ` e apoiado pela ${secondary}` : ''}.`, audience: TOPIC[t].audience });
  }
  if (typeof a.preferencias_outro === 'string' && a.preferencias_outro.trim()) {
    out.unshift({ name: a.preferencias_outro.trim().slice(0, 80), why: 'Ideia que você mesmo descreveu; vale validar com 5 dúvidas reais do público.', audience: 'a definir na validação' });
  }
  if (!out.length) {
    out.push({ name: 'Diário de quem está começando', why: 'Ainda faltam pistas de tema: registrar sua jornada ajuda a descobrir o que engaja.', audience: 'pessoas no mesmo momento que você' });
  }
  return out.slice(0, 3);
}
