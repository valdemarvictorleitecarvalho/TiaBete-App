# Conquistas por uso real e avatar seguro

## Contexto
O catálogo (`MOCK_ACHIEVEMENTS`) tem 14 conquistas com progresso fixo no código. O desbloqueio vem de `user_metadata.unlocked_badges`, que o próprio usuário pode alterar, inclusive para "Médico Parceiro".

`sync_profile` copia `avatar_url` dos metadados para `profiles`, e a comunidade carrega essa imagem. Quem apontar o avatar para um servidor próprio registra o IP de quem abre o feed.

## Objetivo
Calcular as conquistas pelos registros do usuário e carregar avatares só de origens confiáveis.

## Fora de escopo
- Anúncios da comunidade: são fictícios de propósito e não mudam.
- Conquistas novas, ranking, notificações e mostrar conquistas nos posts (`author_badges` continua nulo).
- Verificação de papéis (médico, mentor, equipe).

## Requisitos
- **R1** Progresso e desbloqueio são calculados no servidor a partir das linhas do próprio usuário. `unlocked_badges` deixa de ser lido.
- **R2** Ficam as seis conquistas que têm dado real, com as metas do catálogo atual:

| Id | Conta | Meta |
|---|---|---|
| `streak-master` | maior sequência de dias com glicose | 60 |
| `glucose-logger` | glicoses registradas | 200 |
| `meal-master` | maior sequência de dias com refeição | 7 |
| `carb-counter` | refeições registradas | 100 |
| `insulin-tracker` | maior sequência de dias com insulina | 30 |
| `community-helper` | curtidas de outras pessoas nos comentários do usuário | 500 |

- **R3** Sequência conta dias no fuso do usuário e usa a maior já alcançada: falhar um dia não retira conquista.
- **R4** Saem da tela as oito sem dado confiável: `time-in-range`, `data-analyst`, `safety-first`, `top-contributor`, `beta-tester`, `mentor`, `medical-partner` e `app-developer` (P1).
- **R5** O usuário continua escolhendo até três para exibir. Só as desbloqueadas contam, mesmo que `equipped_badges` diga outra coisa.
- **R6** Falha ao calcular mostra erro, nunca progresso zerado.
- **R7** `profiles` só guarda avatar vindo do Google (`https://lh<n>.googleusercontent.com/`) ou do bucket `avatars`, em arquivo do próprio usuário. Do bucket guarda o caminho, não o host, e o app monta a URL. Qualquer outro valor vira nulo e a tela mostra o ícone padrão.
- **R8** A migração aplica R7 aos perfis existentes.

## Critérios de aceitação
- **CA1 (R1, R2)** Dado um usuário com 7 dias seguidos de refeição, quando abre a tela, então `meal-master` mostra 7/7 desbloqueada.
- **CA2 (R1)** Dado um usuário que grava todos os ids em `unlocked_badges`, quando abre a tela, então nada além do calculado aparece desbloqueado.
- **CA3 (R3)** Dada uma sequência de 7 dias, um dia sem registro e mais 2 dias, quando calcula, então o valor é 7.
- **CA4 (R3)** Dadas refeições às 22h e às 23h em São Paulo, quando calcula, então contam como o mesmo dia.
- **CA5 (R2)** Dado um usuário que curte o próprio comentário, quando calcula, então a curtida não conta.
- **CA6 (R4)** Dada a tela aberta, quando o usuário a percorre, então as oito conquistas removidas não aparecem.
- **CA7 (R5)** Dado `equipped_badges` com um id bloqueado, quando abre a tela, então ele não ocupa um dos três espaços.
- **CA8 (R6)** Dada uma falha no cálculo, quando abre a tela, então vê erro.
- **CA9 (R7)** Dados `https://evil.example/a.png`, `https://lh3.googleusercontent.com.evil.example/a` e um arquivo do bucket de outro usuário, quando grava nos metadados, então `profiles.avatar_url` fica nulo.
- **CA10 (R7)** Dado um avatar do Google ou enviado pelo app, quando outro usuário abre o feed, então a imagem aparece.
- **CA11 (R8)** Dado um perfil antigo com URL externa, quando a migração roda, então o valor vira nulo.

## Casos de borda
- Vários registros no mesmo dia contam um dia na sequência.
- Fuso inválido é erro, não UTC silencioso.
- A foto trocada sob o mesmo nome de arquivo precisa aparecer atualizada (hoje o cadastro usa `?t=`).

## Plano de testes
`npx supabase test db` para cálculo, isolamento entre usuários, gatilho e migração dos perfis; `npm run test:cov` para telas e montagem da URL.

## Riscos e perguntas em aberto
- **P1** Remover as oito é o padrão adotado. `time-in-range` premiaria resultado clínico com poucas leituras digitadas e poderia incentivar a não registrar valores altos. As de papel exigem verificação que não existe.
- O login com Google real não é testado; a regra se apoia no formato de URL conhecido e deve ser conferida em uma conta real.
- O usuário pode inventar os próprios registros e desbloquear conquistas. Aceito: só ele vê.
