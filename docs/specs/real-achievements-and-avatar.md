# Conquistas por uso real e avatar seguro

## Contexto
O catálogo (`MOCK_ACHIEVEMENTS`) tem 14 conquistas com progresso fixo no código. O desbloqueio vem de `user_metadata.unlocked_badges`, que o próprio usuário pode alterar, inclusive para "Médico Parceiro".

`sync_profile` copia `avatar_url` dos metadados para `profiles`, e a comunidade carrega essa imagem. Quem apontar o avatar para um servidor próprio registra o IP de quem abre o feed.

## Objetivo
Mostrar só conquistas merecidas, calculadas pelo uso ou concedidas pela equipe do TiaBete, e carregar avatares só de origens confiáveis.

## Fora de escopo
- Anúncios da comunidade: são fictícios de propósito e não mudam.
- Conquistas novas, ranking, notificações.
- Tela de administração: a equipe concede pelo SQL Editor. Conferir CRM, mentoria e afins continua sendo trabalho dela.

## Requisitos
- **R1** As 14 conquistas ficam. Cada uma é de um de dois tipos: calculada no servidor a partir das linhas do próprio usuário (R2) ou concedida pela equipe (R4). `unlocked_badges` deixa de ser lido.
- **R2** Calculadas:

| Id | Conta | Meta |
|---|---|---|
| `streak-master` | maior sequência de dias com glicose | 60 |
| `glucose-logger` | glicoses registradas | 200 |
| `meal-master` | maior sequência de dias com refeição | 7 |
| `carb-counter` | refeições registradas | 100 |
| `insulin-tracker` | maior sequência de dias com insulina | 30 |
| `time-in-range` | maior sequência de dias com 4 ou mais glicoses, 70% delas entre 70 e 180 mg/dL | 14 |
| `data-analyst` | dias com o prontuário aberto, no melhor mês | 4 |
| `safety-first` | glicose abaixo de 70 mg/dL seguida, em até 1 hora, de outra entre 70 e 180 | 1 |
| `community-helper` | curtidas de outras pessoas nos comentários do usuário | 500 |

- **R3** Sequência conta dias no fuso do usuário e usa a maior já alcançada: falhar um dia não retira conquista. O dia é o do registro, pelo relógio do servidor (`created_at`), que o usuário não pode escrever. Assim, lançar doses com datas passadas não cria sequência.
- **R4** Concedidas pela equipe, na tabela `granted_achievements`:

| Id | Por que não é calculada |
|---|---|
| `top-contributor` | "quem mais ajuda" é julgamento, e as curtidas não têm data para montar um ranking do mês |
| `beta-tester` | não há data registrada que defina "primeiras versões" |
| `mentor` | reconhecimento da equipe |
| `medical-partner` | exige conferir o CRM |
| `app-developer` | só a equipe sabe quem é do time |

- **R4a** O usuário lê as próprias concessões, e nada mais: não insere, altera nem apaga, por tabela, função, view ou metadados. Só a chave `service_role` e o SQL Editor escrevem.
- **R4b** A tela diz quais conquistas são concedidas pela equipe.
- **R5** O usuário continua escolhendo até três para exibir. Só as desbloqueadas contam, mesmo que `equipped_badges` diga outra coisa.
- **R5a** As escolhidas aparecem nos posts e comentários para todos os membros. A escolha fica em `profiles.badges`, escrita só por `set_shown_badges`, que recusa conquista bloqueada; uma concessão retirada some do feed. `equipped_badges` nos metadados deixa de ser lido.
- **R6** Falha ao calcular mostra erro, nunca progresso zerado.
- **R7** `profiles` só guarda avatar vindo do Google (`https://lh<n>.googleusercontent.com/`) ou do bucket `avatars`, em arquivo do próprio usuário. Do bucket guarda o caminho, não o host, e o app monta a URL. Qualquer outro valor vira nulo e a tela mostra o ícone padrão.
- **R8** A migração aplica R7 aos perfis existentes.

## Critérios de aceitação
- **CA1 (R1, R2)** Dado um usuário com 7 dias seguidos de refeição, quando abre a tela, então `meal-master` mostra 7/7 desbloqueada.
- **CA2 (R1)** Dado um usuário que grava todos os ids em `unlocked_badges`, quando abre a tela, então nada além do calculado e do concedido aparece desbloqueado.
- **CA3 (R3)** Dada uma sequência de 7 dias, um dia sem registro e mais 2 dias, quando calcula, então o valor é 7.
- **CA4 (R3)** Dadas refeições às 22h e às 23h em São Paulo, quando calcula, então contam como o mesmo dia.
- **CA5 (R2)** Dado um usuário que curte o próprio comentário, quando calcula, então a curtida não conta.
- **CA6 (R1, R4)** Dada uma concessão de `medical-partner` feita pela equipe, quando o usuário abre a tela, então ela aparece desbloqueada para ele e bloqueada para os outros. As 14 aparecem na tela.
- **CA6a (R4a)** Dado um usuário comum, quando tenta inserir, alterar ou apagar uma concessão, sua ou de outro, então o banco recusa.
- **CA6b (R3)** Dado um usuário, quando tenta gravar `created_at` em glicose, insulina ou refeição, ou a data de uma visita ao prontuário, então o banco recusa.
- **CA7 (R5)** Dado um id bloqueado, quando o usuário tenta exibi-lo, então o banco recusa.
- **CA8 (R6)** Dada uma falha no cálculo, quando abre a tela, então vê erro.
- **CA9 (R7)** Dados `https://evil.example/a.png`, `https://lh3.googleusercontent.com.evil.example/a` e um arquivo do bucket de outro usuário, quando grava nos metadados, então `profiles.avatar_url` fica nulo.
- **CA10 (R7)** Dado um avatar do Google ou enviado pelo app, quando outro usuário abre o feed, então a imagem aparece.
- **CA11 (R8)** Dado um perfil antigo com URL externa, quando a migração roda, então o valor vira nulo.

## Casos de borda
- Vários registros no mesmo dia contam um dia na sequência.
- Fuso inválido é erro, não UTC silencioso.
- A foto trocada sob o mesmo nome de arquivo precisa aparecer atualizada (hoje o cadastro usa `?t=`).

## Como a equipe concede uma conquista
No SQL Editor do projeto Supabase, trocando o e-mail e o id (um dos cinco de R4):

```sql
insert into public.granted_achievements (user_id, achievement_id)
select id, 'medical-partner'
from auth.users
where email = lower('pessoa@exemplo.com') and email_confirmed_at is not null
on conflict do nothing
returning *;
```

Uma linha de volta é a concessão feita. Nenhuma linha quer dizer que o e-mail não existe, não foi confirmado, ou que a pessoa já tinha a conquista. Um id fora da lista é recusado.

Para retirar (por exemplo, `top-contributor` na virada do mês):

```sql
delete from public.granted_achievements
where achievement_id = 'medical-partner'
  and user_id = (select id from auth.users where email = lower('pessoa@exemplo.com'))
returning *;
```

A chave `service_role` também escreve nessa tabela. Ela nunca pode ir para o app.

## Plano de testes
pgTAP em `supabase/tests/` (`npx supabase test db`) para cálculo, isolamento entre usuários, tentativas de se conceder conquistas, gatilho e migração dos perfis; `npm run test:cov` para telas e montagem da URL.

## Riscos e perguntas em aberto
- **P1** As regras de `time-in-range` (mínimo de 4 glicoses por dia, faixa fixa de 70 a 180) e de `safety-first` (volta à faixa em 1 hora) são padrões adotados para o texto do catálogo virar conta. Um profissional de saúde deve confirmar. A faixa é fixa porque a meta pessoal é editável pelo próprio usuário.
- `time-in-range` premia resultado clínico e pode incentivar a não registrar valores altos. O mínimo por dia reduz isso, mas não elimina.
- O login com Google real não é testado; a regra se apoia no formato de URL conhecido e deve ser conferida em uma conta real.
- O usuário ainda pode inventar valores e desbloquear as calculadas, no ritmo de um dia por dia nas sequências. Aceito: só ele vê. As concedidas não têm esse caminho.
