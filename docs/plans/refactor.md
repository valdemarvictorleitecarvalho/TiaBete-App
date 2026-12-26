# Plan: behaviour-preserving refactor

Goal (Martin Fowler's sense of refactoring): make the code readable and leave a clean seam for each prototype gap, without changing behaviour. The characterization suites are the safety net.

## Rules of every slice

- R1: no behaviour change. If an existing assertion has to change, stop: that is not a refactor. Import paths in tests may change.
- R2: `shared/` never imports `features/`. Pure rules go to `features/<x>/domain/`, data access to `features/<x>/services/`.
- R3: one commit per slice, green on `npm run test:cov`, `npm run test:typecheck`, `npm run lint`, `npm run build` (app) or `pytest` (chatbot).

All slices are delegated.

## Slices

- [x] F1: remove dead code and stop tracking generated files
      Test: npm run build && npm run test:cov && (cd chatBot && pytest)
- [x] F2: move services and types to the feature that owns them (R2)
- [ ] F3: records: `calculateClinicalStats` and `buildChartData` as pure functions, `getRecords(range)` hides the sample generator
- [ ] F4: home: `resolveGlucoseStatus`, `fetchCurrentGlucose`, `homeCache`
- [ ] F5: community: one post mapper, one tier table, `getAchievementCatalog()` and `getAds()`
- [ ] F6: support network: `contactsRepository` (in memory) and `notifyContact`
- [ ] F7: onboarding: `requireUser` in the services, one hook for the save/load state
- [ ] F8: libre-reader: split login, terms and reading into `libre-client.ts`
- [x] F9: chatbot: `ask_llm` and `stream_llm` share `build_messages(question, context=None)`, same prompts as today

F1 and F2 run in this order. F3 to F9 touch different folders and can run in parallel.

## Decisions taken on the way
