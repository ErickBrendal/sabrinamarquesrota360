# Catálogo de eventos · ROTA Analytics

Regras: nenhum dado pessoal (respostas, nome, e-mail, telefone) em eventos. `journey_id` é aleatório, gerado no navegador. Eventos fora da produção têm `is_demo = true` e ficam fora dos indicadores por padrão.

## Eventos
| Evento | Origem | Quando | Propriedades |
|---|---|---|---|
| landing_view | navegador | Abre a home | page |
| diagnostic_started | navegador | Começa ou retoma a Bússola | methodology_version, cta (novo/retomou) |
| diagnostic_step_viewed | navegador | Entra em um bloco | block |
| diagnostic_step_completed | navegador | Sai de um bloco | block |
| diagnostic_completed | navegador | Conclui | duration_ms |
| result_viewed | navegador | Abre o resultado | route (para começar), fallback |
| result_shared | navegador | Baixa ou compartilha o cartão | format, cta (download/share) |
| mission_started / mission_completed | servidor (Rota Viva) ou navegador | Missão, ensaio de LIVE, dia da Semana da Vitrine | mission, day, track |
| weekly_checkin_completed | servidor | Check-in salvo | — |
| contact_requested | servidor | Pedido da Sessão Zero | route |
| lead_qualified, meeting_scheduled, meeting_attended, proposal_sent, mentorship_purchased | servidor (CRM) | Mudança de etapa no pipeline | — |

Propriedades comuns: `source` (utm_source, ref=cartao ou direto), `device` (mobile, tablet, desktop, tiktok_inapp), `methodology_version`, `variant` (experimentos), `fallback`.

## Indicadores e denominadores
| Indicador | Fórmula |
|---|---|
| Início | jornadas com diagnostic_started ÷ jornadas com landing_view |
| Conclusão | jornadas com diagnostic_completed ÷ jornadas com diagnostic_started |
| Contato | jornadas com contact_requested ÷ jornadas com diagnostic_completed |
| Contratação | mentorship_purchased ÷ contact_requested · e ÷ visitantes |
| Missões | jornadas com mission_completed ÷ jornadas com result_viewed |
| Compartilhamento | jornadas com result_shared ÷ jornadas com result_viewed |
| Fallback | chamadas com fallback ÷ chamadas registradas em api_usage |
| Custo por diagnóstico | custo total (preço oficial configurado) ÷ conclusões |
| Abandono por bloco | último bloco visto em jornadas que iniciaram e não concluíram |

Jornadas são deduplicadas. Com menos de 20 inícios no período, o painel avisa que os dados ainda são insuficientes.
