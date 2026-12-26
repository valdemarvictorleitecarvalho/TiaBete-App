<!-- Title: type(scope): description -->

## 🎯 Context & Objective

<!-- What was wrong or missing, and what this PR changes for the person with diabetes who uses the app. -->

## 🏗️ Technical Implementation

<!-- The decisions that are not obvious from the diff, and what was left out. -->

## 🧪 TDD & Quality Assurance

- [ ] I wrote failing tests first (TDD) before implementing the logic.
- [ ] `npm run lint`, `npm run test:typecheck`, `npm run test:cov` and `npm run build` pass locally.
- [ ] `python -m pytest chatBot -c chatBot/pytest.ini` passes (if the chatbot changed).
- [ ] `npx supabase test db` passes (if the database changed).
- [ ] I have verified edge cases and handled potential errors.

<!-- What was run and what it said. Say what was not verified, such as on a real phone. -->

## 👣 Reviewer Instructions

1.
2.
3.

> **⚠️ MERGE STRATEGY:** use **Rebase and merge**, so each commit keeps its own message and `main` stays linear. Merge only with every CI job green.

## ✅ Pre-Merge Checklist

- [ ] My PR title and commits follow the `type(scope): description` format.
- [ ] `shared` does not import from `features`.
- [ ] TSDoc on the exported symbols, and comments in English.
- [ ] Schema changes are new migrations, and new tables have row level security with tests.
- [ ] Nothing here lets the app or the chatbot suggest an insulin dose.
- [ ] Clinical limits and formulas name their source.
- [ ] Nothing private is published: no secrets, keys or real patient data.
- [ ] I have removed all unnecessary `console.log` and debugging artifacts.
