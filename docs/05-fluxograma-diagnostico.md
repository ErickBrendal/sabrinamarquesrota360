# Fluxograma condicional do diagnóstico

```mermaid
flowchart TD
  S([Início + consentimento]) --> B1[Bloco 1 · Perfil]
  B1 --> AGE{18 anos ou mais?}
  AGE -- Não --> PROT[Fluxo de proteção<br/>sem LIVE, presentes, Shop ou monetização] --> FIM([Orientações seguras])
  AGE -- Sim --> TT{Tem TikTok?}
  TT -- Sim --> LINK[Link do perfil · opcional<br/>não é auditoria]
  TT -- Não --> B2
  LINK --> B2[Bloco 2 · Objetivos e metas 30/60/90]
  B2 --> B3[Bloco 3 · Interesses e repertório]
  B3 --> B4[Bloco 4 · 14 habilidades 0–4]
  B4 --> B5[Bloco 5 · Estrutura e disponibilidade]
  B5 --> B6[Bloco 6 · Experiência e acessos]
  B6 --> B7[Bloco 7 · Preferências e formato]
  B7 --> B8[Bloco 8 · Desafios]
  B8 --> AP{Aprofundamentos}
  AP -->|objetivo 'não sei' ou sem interesses| D1[Tempo livre]
  AP -->|jogos| D2[Plataforma, estilo, equipamento]
  AP -->|Shop| D3[Experiência e categoria]
  AP -->|lives/conhecer pessoas/convidados| D4[Conduzir conversa, temas]
  AP -->|batalhas| D5[Experiência e respeito às regras]
  AP -->|ensinar| D6[Tema e formato]
  AP -->|até 2 h por semana| D7[Frequência viável]
  AP -->|não quer aparecer| D8[Formatos sem rosto]
  D1 & D2 & D3 & D4 & D5 & D6 & D7 & D8 --> REV[Revisão das respostas]
  REV --> MOT[Motor: scores, elegibilidade, confiança]
  MOT --> IA{IA disponível e válida?}
  IA -- Sim --> RES([Resultado explicado pela IA])
  IA -- Não --> FB([Resultado com explicação automática])
```
Aprofundamentos podem ser pulados. A lista exata de condições está em `06-matriz-de-pontuacao.md` (coluna condição).
