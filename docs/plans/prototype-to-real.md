# Plano: do protótipo às funções reais

Specs: [prontuário](../specs/real-records.md) (PR), [rede de apoio](../specs/support-network-contacts.md) (RA), [conquistas e avatar](../specs/real-achievements-and-avatar.md) (CO), [chat](../specs/chat-guideline-search.md) (CH).

Todas as fatias são `delegado`, por decisão do usuário. Cada uma termina com testes verdes e vira um commit. O README fica para o fim do projeto.

**APP** = `npm run test:cov && npm run test:typecheck && npm run lint && npm run build`
**DB** = `npx supabase start && npx supabase db reset && npx supabase test db` (só no banco local; `db reset` apaga os dados locais)
**BOT** = `cd chatBot && .venv/bin/python -m pytest`

- [x] F1: prontuário calcula certo: períodos, dia local e métricas sem valores fixos
      Cobre: PR R2, R6 a R9 / CA3, CA7, CA8, CA9        Teste: APP
      Arquivos prováveis: `src/features/records/domain/*`, `records/@types`, `components/clinical-metrics`, `components/tir-chart`, `tests/features/records*.test.*`
      Trilha: delegado
- [x] F2: prontuário mostra os registros do usuário e remove a amostra
      Cobre: PR R1, R3 a R5, R11 / CA1, CA2, CA4 a CA6, CA11        Teste: APP e DB
      Arquivos prováveis: `records/services/get-records.ts`, apagar `sample-records.ts`, `hooks/use-records-data.ts`, `records-page.tsx`, `@constants`, `tests/support/fake-supabase.ts`, `supabase/tests/`
      Trilha: delegado
- [x] F3: exportação em CSV habilitada
      Cobre: PR R10 / CA10        Teste: APP
      Arquivos prováveis: `records/scripts/export-record-csv.ts`, `records-page.tsx`, `tests/features/records.test.tsx`
      Trilha: delegado
- [x] F4: contatos da rede de apoio salvos na conta
      Cobre: RA R1 a R6 / CA1 a CA7        Teste: APP e DB
      Arquivos prováveis: `supabase/migrations/20261226000700_support_contacts.sql`, `src/features/config/support-network/**`, `supabase/tests/`, `tests/features/config.test.tsx`, `support-network-domain.test.ts`
      Trilha: delegado
- [x] F5: conquistas calculadas pelo uso real
      Cobre: CO R1 a R6 / CA1 a CA8        Teste: APP e DB
      Arquivos prováveis: `supabase/migrations/20261226000800_achievements.sql`, `community/components/achievements/**`, `community/services/achievement-catalog.ts`, `tests/features/community*.test.*`, `tests/shared/services.test.ts`
      Trilha: delegado
- [x] F6: avatar só de origem confiável
      Cobre: CO R7, R8 / CA9 a CA11        Teste: APP e DB
      Arquivos prováveis: `supabase/migrations/20261226000900_trusted_avatars.sql`, `community/services/community.service.ts`, `supabase/tests/`
      Trilha: delegado
- [x] F7: índice das diretrizes íntegro e reconstruído
      Cobre: CH R1, R2 / CA1 a CA3        Teste: BOT, mais a lista de perguntas de CA3 com o modelo de busca real
      Arquivos prováveis: `chatBot/rag.py`, `utils.py`, `ingest_pdfs.py`, `data/faiss.index`, `data/documents.json`, `tests/`
      Trilha: delegado
- [x] F8: duas rotas e terminal com as mesmas proteções e recusa de dose
      Cobre: CH R4 a R8 / CA5 a CA10        Teste: BOT
      Arquivos prováveis: `chatBot/api.py`, `llm.py`, `prompt.py`, `security.py`, `chat.py`, `main.py`, `tests/`
      Trilha: delegado
- [x] F9: respostas consultam as diretrizes e citam os documentos
      Cobre: CH R3 / CA4        Teste: BOT
      Arquivos prováveis: `chatBot/llm.py`, `rag.py`, `prompt.py`, `tests/`
      Trilha: delegado

## Ordem
F1, F2, F3 em sequência: assim os registros reais nunca aparecem ao lado de valores fixos. F7, F8, F9 em sequência. F5 antes de F6 (mesma feature). Os quatro grupos podem andar em paralelo, mas `fake-supabase.ts` e o banco local são compartilhados: rode DB em um grupo por vez.

## Cuidados
- F2: o Supabase falso não tem `gte`, `lte` nem `range`. As leituras dos testes hoje entram por `givenReadingsAt` e `statsFor`; troque os dois.
- F3: o teste das 4 colunas separa por vírgula de forma ingênua, então a data exportada não pode ter vírgula.
- F7: hoje os testes isolam os dados mudando de pasta. Quando `DATA_DIR` virar absoluto, redirecione-o na fixture, senão a suíte grava no índice real.
- F7: a `.venv` atual não tem `sentence-transformers`. Reconstruir exige instalá-lo e baixar o modelo (cerca de 460 MB em disco).
- F7: listas de referências poluíram a busca no teste local. Se CA3 falhar, trate isso antes de mexer no limite de distância.
- F8: carregar o modelo de busca não pode acontecer em cada pergunta.
- Migrações: `20261226000600` já é de `save_pantry`. Aplicar no projeto remoto é passo do usuário.

## Decisões tomadas no caminho
- Banco testado com pgTAP em `supabase/tests/`, pelo comando que já vem no Supabase CLI: RLS e gatilhos não são cobertos pelo cliente falso.
- Um plano para quatro specs, porque dividem banco de testes e ordem de migração.
- As perguntas em aberto das specs seguem o padrão adotado até o usuário decidir outra coisa.
