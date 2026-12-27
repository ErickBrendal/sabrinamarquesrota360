// Gera supabase/seed.sql com a metodologia v1, a base de conhecimento semente e as fontes do radar.
// Uso: npm run seed:gen
import { writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { methodologyV1 } from '../src/lib/rota/methodology.v1';
import { methodologyV2 } from '../src/lib/rota/v2/methodology.v2';
import { AGENT_VERSION_V2, SYSTEM_PROMPT_V2 } from '../src/lib/ai/v2/prompt';
import { KB_SEED } from '../src/lib/kb/seed';
import { RADAR_SOURCES } from '../src/lib/radar/sources';
import { AGENT_VERSION, SYSTEM_PROMPT_V1 } from '../src/lib/ai/prompt';

const q = (v: unknown) => (v === null || v === undefined ? 'null' : `'${String(v).replace(/'/g, "''")}'`);
const j = (v: unknown) => `${q(JSON.stringify(v))}::jsonb`;
const out: string[] = ['-- Gerado por scripts/gen-seed.ts. Não editar à mão.', 'begin;'];
out.push(`insert into public.methodology_versions (version, status, content, published_at) values (${q(methodologyV1.version)}, 'archived', ${j(methodologyV1)}, now()) on conflict (version) do nothing;`);
out.push(`update public.methodology_versions set status = 'archived' where status = 'active' and version <> ${q(methodologyV2.version)};`);
out.push(`insert into public.methodology_versions (version, status, content, published_at) values (${q(methodologyV2.version)}, 'active', ${j(methodologyV2)}, now()) on conflict (version) do nothing;`);
out.push(`insert into public.agent_versions (version, model, prompt_sha256) values (${q(AGENT_VERSION_V2)}, 'gpt-6.1-terra', ${q(createHash('sha256').update(SYSTEM_PROMPT_V2).digest('hex'))}) on conflict (version) do nothing;`);
out.push(`insert into public.agent_versions (version, model, prompt_sha256) values (${q(AGENT_VERSION)}, 'gpt-6.1-terra', ${q(createHash('sha256').update(SYSTEM_PROMPT_V1).digest('hex'))}) on conflict (version) do nothing;`);
for (const k of KB_SEED) {
  out.push(`insert into public.kb_items (id, categoria, tipo, titulo, conteudo, fonte, url, data_publicacao, data_verificacao, versao, status, rotas) values (${[k.id, k.categoria, k.tipo, k.titulo, k.conteudo, k.fonte, k.url || null, k.data_publicacao, k.data_verificacao].map(q).join(', ')}, 1, ${q(k.status)}, ${q(`{${k.rotas.join(',')}}`)}) on conflict (id) do nothing;`);
}
for (const s of RADAR_SOURCES) out.push(`insert into public.radar_sources (id, titulo, url, kb_id) values (${q(s.id)}, ${q(s.titulo)}, ${q(s.url)}, ${KB_SEED.some((k) => k.id === s.id) ? q(s.id) : 'null'}) on conflict (id) do nothing;`);
out.push('commit;');
writeFileSync('supabase/seed.sql', out.join('\n') + '\n');
console.log(`seed.sql: ${KB_SEED.length} itens, ${RADAR_SOURCES.length} fontes`);
