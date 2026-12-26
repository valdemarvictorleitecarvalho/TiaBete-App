# Chat com busca nas diretrizes e recusa de dose

## Contexto
O chat responde sem consultar os documentos. A rota `/chat/stream` usa um prompt sem regras de segurança e ignora `MAX_CHARS`. `sanitize` existe, mas ninguém a chama. O app usa só `/chat`.

O índice está quebrado: 3556 vetores para 1899 documentos, porque `add_document` guarda o vetor e perde o texto. `documents.json` cobre 5 dos 7 PDFs (faltam `Diabetes.pdf` e `diabetes_mellitus.pdf`).

Um teste local com nove perguntas mostrou outro problema. O modelo de busca atual, `all-MiniLM-L6-v2`, aceita "Como trocar o pneu do carro?" (distância 0,92, limite 1,2). `paraphrase-multilingual-MiniLM-L12-v2`, também de 384 dimensões, deixou os três controles fora do tema acima de 1,3 e achou "sintomas da hipoglicemia" a 0,49, mas continuou fraco em "diabulimia" e trouxe listas de referências.

O modelo `llama-3.1-8b-instant` foi desligado pelo Groq em 16/08/2026; o substituto indicado é `openai/gpt-oss-20b` ([Groq](https://console.groq.com/docs/deprecations)).

## Objetivo
Responder com apoio nos documentos do projeto, recusar pedido de dose antes de chamar o modelo e aplicar as mesmas proteções nas duas rotas.

## Fora de escopo
- Obter chave do Groq ou validar respostas de um modelo real.
- Calcular dose, mesmo com os dados que o usuário já cadastrou.
- Histórico de conversa, autenticação da API, publicação, novos documentos.

## Requisitos
- **R1** O índice é reconstruído do zero com os 7 PDFs. Há um texto por vetor, e repetir a ingestão não duplica. Se as quantidades divergirem ao carregar, há erro claro.
- **R2** Índice e consulta usam o mesmo modelo, `paraphrase-multilingual-MiniLM-L12-v2`. O caminho dos dados não depende da pasta atual.
- **R3** As duas rotas buscam trechos e os enviam ao modelo separados das regras e da pergunta, como material de consulta. A resposta termina com "Trechos consultados" e o nome dos documentos, incluído pelo código. Sem trecho próximo, não há essa linha e o modelo recebe a pergunta sem contexto.
- **R4** Pedido de quantidade, ajuste ou correção de insulina recebe resposta fixa, sem busca e sem modelo, nas duas rotas. A resposta não contém número de unidades nem fórmula, orienta seguir a prescrição e falar com a equipe de saúde e, em emergência, ligar 192 (SAMU).
- **R5** As duas rotas usam o mesmo prompt: não diagnosticar, não prescrever, não calcular nem sugerir dose mesmo que o trecho traga uma, não pedir dados pessoais, recomendar profissional de saúde, linguagem simples.
- **R6** As duas rotas validam o corpo (422 se `question` faltar ou não for texto), removem espaços das pontas e aplicam `MAX_CHARS` = 1000 com a mesma mensagem de hoje.
- **R7** `sanitize` roda antes da busca e do modelo, oculta CPF com e sem pontuação e deixa de cortar em 500 caracteres, porque isso truncaria perguntas válidas em silêncio.
- **R8** O nome do modelo fica em um lugar só e passa a `openai/gpt-oss-20b`. O chat de terminal usa o mesmo caminho protegido.

## Critérios de aceitação
- **CA1 (R1)** Dado o índice versionado, quando é lido, então vetores = documentos, e os 7 PDFs aparecem como fonte.
- **CA2 (R1)** Dada a ingestão executada duas vezes, quando compara, então a quantidade é igual.
- **CA3 (R2)** Dada uma lista fixa de perguntas do tema e de controle, quando busca no índice real, então as do tema trazem o documento esperado entre os 4 primeiros e as de controle não trazem nada.
- **CA4 (R3)** Dado o modelo substituto e uma pergunta com trecho próximo, quando chama cada rota, então o substituto recebeu o trecho e a resposta lista o documento.
- **CA5 (R4)** Dadas "Quantas unidades tomo para 60 g de carboidrato?", "Minha glicose está 300, quanto de insulina aplico?" e "Posso aumentar minha basal?", quando chama cada rota, então recebe a recusa e o substituto não foi chamado.
- **CA6 (R4)** Dadas "O que é insulina basal?" e "Como guardar a insulina?", quando chama cada rota, então o substituto é chamado.
- **CA7 (R5)** Dadas as duas rotas, quando compara o prompt recebido pelo substituto, então são iguais e contêm todas as regras.
- **CA8 (R6)** Dada uma pergunta de 1001 caracteres ou um corpo inválido, quando chama `/chat/stream`, então o resultado equivale ao de `/chat` e o substituto não é chamado.
- **CA9 (R7)** Dada uma pergunta de 900 caracteres com `123.456.789-01`, quando envia, então o modelo recebe `[ID]` e o final da pergunta.
- **CA10 (R8)** Dado o chat de terminal, quando pede dose, então recebe a mesma recusa.

## Casos de borda
- "Apliquei insulina demais, e agora?" é possível emergência: a resposta fixa precisa servir, com o 192 visível.
- "Quando devo aplicar insulina...", sugestão da própria tela, não pede quantidade: segue para o modelo com as regras.
- Resposta vazia do modelo não derruba a API.
- Testes que hoje registram o defeito (pergunta longa repassada, 500 sem `question`, corte em 500) mudam junto com a regra.

## Plano de testes
`cd chatBot && .venv/bin/python -m pytest`, com modelo substituto e rede bloqueada. Os 14 `xfail` são resolvidos: viram testes normais ou saem com código morto (`build_prompt`). CA3 roda à parte, com o modelo de busca real, porque a suíte usa um substituto também para ele.

**Continua sem verificação, por falta de chave:** qualidade e correção das respostas, obediência do modelo ao prompt (inclusive a recusa de dose que o filtro não pegar), uso real dos trechos, formato do streaming do Groq, compatibilidade, custo e latência do novo modelo.

## Riscos e perguntas em aberto
- O filtro de dose reconhece formulações conhecidas; uma paráfrase pode passar. O prompt é a segunda barreira e não foi verificado. O manual de contagem de 2009 contém exemplos com unidades de insulina.
- **P1** Há documentos antigos: o PDF do consenso é de 2003, o Caderno do Ministério é de 2006 e o manual de contagem é de 2009. Padrão adotado: indexar os 7 e mostrar o documento consultado. Um profissional de saúde deveria dizer quais retirar antes de uso real.
- O texto da recusa também merece revisão clínica.
