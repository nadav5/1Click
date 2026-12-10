# Decisions log

Autonomous build; the owner was away. Each decision: what and why.

## M1 – Scaffold
- **Package manager pnpm, Node 22, ESM TypeScript** (per spec). `onlyBuiltDependencies` allows native build of `better-sqlite3`.
- **TypeScript pinned to 6.0.x**: latest is 7.0 but `typescript-eslint` refuses to run on it. Revisit when supported.
- **Config via zod** (`src/config.ts`); all credentials optional at load time so the app degrades gracefully.
- Tests: vitest. Lint: eslint 10 flat config + typescript-eslint.
