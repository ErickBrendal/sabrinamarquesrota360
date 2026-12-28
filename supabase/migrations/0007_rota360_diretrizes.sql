-- Rota do Criador 360° · 0007 · Central de Diretrizes: guarda o texto da última leitura de cada página oficial
-- para mostrar "o que entrou / o que saiu" quando houver mudança. Somente aditiva.
alter table public.radar_sources add column if not exists last_text text;
