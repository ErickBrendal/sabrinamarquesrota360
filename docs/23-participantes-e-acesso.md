# Participantes da mentoria e acesso restrito

## O que é
- **Cadastro público** em `/cadastro` ("Quero participar"): nome, e-mail, WhatsApp e @ do TikTok (opcionais), momento no TikTok, objetivo, interesse, como conheceu e mensagem opcional. Consentimento de contato obrigatório; novidades e vínculo com o resultado da Bússola são opcionais. Não há campos de CPF, endereço, documentos ou senha.
- **Quem pede contato na Sessão Zero** (após a Bússola) com e-mail também entra na lista, como "Interessado".
- **Área restrita** no painel (`/admin`, aba **Participantes**): só Erick e Sabrina.

## Fluxo de CRM dos participantes
| Status | Quando usar |
|---|---|
| Interessado | Cadastro recebido |
| Em contato | Conversa iniciada |
| Aguardando ativação | Decidiu entrar; falta confirmar acordo e pagamento (fora do sistema) |
| Cliente ativo | Só pelo botão **Ativar como cliente**: exige plano/programa e data de início (turma e término opcionais). Registra quem ativou e quando |
| Pausado | Cliente parou por um tempo (motivo obrigatório) |
| Encerrado | Concluiu ou saiu (motivo obrigatório) |
| Não seguiu | Não virou cliente (motivo obrigatório). Se a pessoa voltar pedindo mentoria ou consultoria, reabre como Interessado |

Também há: responsável (Erick ou Sabrina), próximo passo com data (vencidos aparecem em destaque), histórico de contatos e notas, busca, filtros, visão em quadro ou lista, exportação CSV e exclusão definitiva a pedido da pessoa (digitar EXCLUIR).

Cadastro repetido com o mesmo e-mail atualiza os dados, sem criar duplicado e sem rebaixar o status. A resposta do site é sempre igual (não revela se o e-mail já existia).

## Quem acessa
Regra no servidor (`src/lib/supabase/server.ts`):
1. A pessoa entra com e-mail e senha do Supabase Auth.
2. O e-mail precisa estar em `ADMIN_EMAILS`. Fora da lista, ninguém entra, mesmo tendo conta.
3. Em produção, sem `ADMIN_EMAILS`, o painel fica fechado para todos.
Todas as ações de participantes exigem administrador e ficam registradas em auditoria (sem dados pessoais).

No banco, as tabelas `participants` e `participant_activities` têm RLS e só aceitam leitura/escrita direta de administradores da tabela `staff`. O site grava pelo servidor.

## Como configurar (uma vez)
1. Aplique `supabase/migrations/0003_rota360_participantes.sql` (depois da 0001 e 0002). É somente aditiva.
2. No Supabase: **Authentication → Users → Add user** para o e-mail do Erick e o da Sabrina, cada um com sua senha (cada um define a própria; não envie senha por chat).
3. Em **Authentication → Sign In / Providers**, desligue "Allow new users to sign up" (ninguém mais cria conta).
4. Na Vercel, cadastre `ADMIN_EMAILS=email-do-erick,email-da-sabrina`.
5. Recomendado (defesa em profundidade no banco), no SQL Editor:
   ```sql
   insert into public.staff (user_id, role)
   select id, 'admin' from auth.users where lower(email) in ('email-do-erick', 'email-da-sabrina')
   on conflict (user_id) do update set role = 'admin';
   ```
6. Acesse `/admin`, entre e abra a aba **Participantes**.

## Fora do escopo (próximos passos possíveis)
- Login do próprio participante (área do aluno). Hoje o cadastro não cria conta para o participante.
- Cobrança: o site não processa pagamentos; a ativação é registrada manualmente depois de confirmar o pagamento.
- Aviso automático (e-mail/WhatsApp) para a equipe a cada cadastro novo.
