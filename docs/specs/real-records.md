# Prontuário com registros reais

## Contexto
A tela `/records` gera dados de amostra (`services/sample-records.ts`), mostra um aviso de demonstração e mantém a exportação desabilitada. `calculateClinicalStats` devolve três valores fixos: `totalInsulinAvg: 29`, `basalBolusRatio: "45/55"` e `avgCarbs: 235`. Só o primeiro aparece na tela.

Os dados reais já existem em `user_glucose`, `insulin_records`, `meals` e `meal_items`, com RLS por dono. `user_glucose` guarda só leituras digitadas: a leitura do sensor é consultada na Home e não é gravada.

## Objetivo
Mostrar e exportar em CSV somente o que o usuário registrou, sem nenhum número inventado.

## Fora de escopo
- Gravar o histórico do sensor, editar ou apagar registros.
- Sugerir ou calcular dose de insulina.
- PDF ou envio direto ao médico.

## Requisitos
- **R1** A tela lê glicose, insulina e refeições do usuário no período escolhido. O gerador de amostras e o aviso de demonstração saem.
- **R2** Os períodos cobrem dias locais inteiros: 1D é o dia escolhido; 7D e 30D são exatamente 7 e 30 dias, contando hoje. Hoje a conta começa no último milissegundo do dia anterior e toca um dia a mais.
- **R3** Nenhum registro some por limite de linhas da API (o padrão do Supabase é 1000 por consulta).
- **R4** Carregando, vazio e erro são estados diferentes. Em erro, a tela não mostra zeros nem os dados do período anterior.
- **R5** Insulina e refeições aparecem mesmo sem nenhuma glicose no período.
- **R6** "Insulina Total" é a soma das unidades dividida pelos dias com pelo menos uma dose registrada. A tela diz que é a média dos dias com registro. Sem dose, mostra `--`.
- **R7** `basalBolusRatio` e `avgCarbs` são removidos: nenhuma tela os usa, e dose do tipo `mixed` não permite separar basal de rápida.
- **R8** O gráfico de 30 dias agrupa e rotula pelo dia local, não por UTC.
- **R9** As métricas clínicas seguem a tabela abaixo. GMI fica oculto, porque só há leituras digitadas (P1). CV exige ao menos 2 leituras.
- **R10** O botão Exportar gera o CSV do período visível: no navegador baixa o arquivo; no app nativo grava no cache e abre o compartilhamento. Cada linha tem 4 colunas, com escape de vírgula, aspas e quebra de linha; `#` e acentos são preservados; a data não contém vírgula; tipo e motivo da insulina saem em português. Sem registros, o botão fica desabilitado.
- **R11** O guia da tela deixa de prometer "ajustes seguros" e "ajustes de doses" e descreve as métricas como ficaram.

| Métrica | Regra | Fonte |
|---|---|---|
| Faixas | <54, 54 a 69, 70 a 180, 181 a 250, >250 mg/dL | Consenso internacional de tempo no alvo, Battelino 2019, [doi 10.2337/dci19-0028](https://doi.org/10.2337/dci19-0028) |
| CV | desvio padrão / média; alvo ≤36% (o código usa <36) | mesmo consenso |
| GMI | 3,31 + 0,02392 x média em mg/dL, derivada de sensor contínuo | Bergenstal 2018, [doi 10.2337/dc18-1581](https://doi.org/10.2337/dc18-1581) |

O consenso recomenda 14 dias de sensor com 70% dos dados ativos. As fontes foram conferidas por resumos e buscas; o texto completo não abriu e precisa ser lido antes de reativar o GMI.

## Critérios de aceitação
- **CA1 (R1)** Dado um usuário com 1 glicose, 1 dose e 1 refeição hoje, quando abre a tela, então vê os três registros e nenhum outro.
- **CA2 (R1)** Dados dois usuários, quando um abre a tela, então não vê registros do outro.
- **CA3 (R2)** Dado hoje = 10/03, quando escolhe 7D, então o período começa em 04/03 às 00:00; em 30D, em 09/02 às 00:00.
- **CA4 (R3)** Dadas 1001 leituras no período, quando a tela carrega, então as 1001 entram na conta.
- **CA5 (R4)** Dada uma falha em qualquer das três consultas, quando a tela carrega, então mostra erro e nenhuma métrica.
- **CA6 (R5, R6)** Dadas doses de 10 e 20 UI em dois dias de 7 e nenhuma glicose, quando escolhe 7D, então mostra 15 UI por dia com registro.
- **CA7 (R6, R7)** Dado um período sem insulina, quando carrega, então mostra `--` e nunca 29.
- **CA8 (R8)** Dadas leituras às 20h e às 22h do mesmo dia em São Paulo, quando escolhe 30D, então há um ponto, com a data daquele dia.
- **CA9 (R9)** Dada uma leitura, quando carrega, então CV é `--` e GMI não aparece; com CV igual a 36, a cor é a de dentro do alvo.
- **CA10 (R10)** Dada uma refeição com `Arroz, "feijão" #2`, quando exporta e lê o CSV com um parser, então há 4 colunas e o texto volta idêntico.
- **CA11 (R11)** Dado o guia aberto, quando o usuário lê, então não há texto sugerindo ajuste de dose.

## Casos de borda
- Trocar de período com a consulta anterior em andamento: vale a última escolha.
- Refeição não tem descrição no banco: detalhes e CSV usam os nomes dos alimentos.
- O título "Visão Geral (Hoje)" aparece também para outro dia: deve refletir o dia escolhido.
- A média de insulina de hoje é parcial.

## Plano de testes
`npm run test:cov`, `npm run test:typecheck`, `npm run lint`, `npm run build`. Os três `it.fails` de `tests/features/records.test.tsx` viram testes normais. RLS: `npx supabase test db`.

## Riscos e perguntas em aberto
- **P1** GMI e tempo no alvo foram definidos para sensor contínuo. Padrão adotado: ocultar GMI e trocar "Tempo no Alvo (TIR)" por "Leituras no alvo". Confirmar com um profissional de saúde.
- **P2** Decidido: exportar também no app nativo com `@capacitor/filesystem` e `@capacitor/share`. Os testes substituem os plugins; nada foi testado em aparelho. Antes de publicar no iOS, o plugin de arquivos pede a declaração em `PrivacyInfo.xcprivacy`. O CSV com dados de saúde fica no cache do app até o sistema limpar.
- O separador é vírgula, como nos testes atuais. O Excel em português pode exigir "importar dados".
