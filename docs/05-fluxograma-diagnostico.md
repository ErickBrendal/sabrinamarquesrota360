# Fluxograma condicional do diagnóstico (metodologia 2.0.0)

```mermaid
flowchart TD
  S([Início + consentimento]) --> B1[1 · Contexto e objetivo]
  B1 --> AGE{18 anos ou mais?}
  AGE -- Não --> PROT[Fluxo de proteção] --> FIM([Orientações seguras])
  AGE -- Sim --> B2[2 · Identidade e repertório]
  B2 --> B3[3 · Comunicação e exposição<br/>inclui A1, A2, D2 do e-book]
  B3 --> B4[4 · Recursos e disponibilidade<br/>A3, B2]
  B4 --> B5[5 · Maturidade digital<br/>conta, acesso LIVE/Shop, C2, C3]
  B5 --> B6[6 · Afinidade com formatos<br/>B1, B3, C1, E1–E3]
  B6 --> B7[7 · Potencial comercial<br/>D1, D3, F1–F3]
  B7 --> B8[8 · Direcionamento<br/>não pontua]
  B8 --> AP{Aprofundamentos condicionais}
  AP -->|sem temas ou objetivo 'não sei'| D1[Tempo livre]
  AP -->|joga| D2[Estilo e equipamento]
  AP -->|lives, convidados| D3[Conduzir conversa]
  AP -->|batalhas| D4[Respeito às regras]
  AP -->|ensinar| D5[Como ensinaria]
  AP -->|Shop/afiliado| D6[Produto que demonstraria]
  AP -->|até 2 h| D7[Frequência viável]
  AP -->|não quer aparecer| D8[Formatos sem rosto]
  D1 & D2 & D3 & D4 & D5 & D6 & D7 & D8 --> REV[Revisão]
  REV --> MOT[Motor: afinidade · prontidão · elegibilidade]
  MOT --> START[Rota para começar agora<br/>só estados executáveis]
  START --> IA{IA disponível, dentro do limite e válida?}
  IA -- Sim --> RES([Resultado: rota, missão, mapa])
  IA -- Não --> FB([Resultado com interpretação automática])
```
Pessoas que não querem aparecer não veem as perguntas de câmera, moderador e A3. Aprofundamentos podem ser pulados. Condições exatas em `06-matriz-de-pontuacao.md`.
