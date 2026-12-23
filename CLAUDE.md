# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

A GraphQL gateway (Koa + Apollo Server v5 via `@as-integrations/koa`, TypeScript) that wraps a downstream REST API (posts/authors) behind a single `/graphql` endpoint. There is no test suite (`npm test` is a placeholder) and ESLint is configured (`.eslintrc.json`, airbnb-base) but has no npm script.

## Commands

- `npm run dev` — regenerates schema + types, then runs `tsx watch index.ts`
- `npm run build` — `build:schema` → `codegen` → `tsc` (output in `dist/`)
- `npm start` — runs `node dist/index.js` (requires a prior build)
- `npm run build:schema` / `npm run codegen` — run each generation step separately

Config comes from `.env` (gitignored): `PORT`, `URL_API`, `POSTS`, `AUTHORS` (downstream base URL and path segments, concatenated directly with the ID — see `config/postServiceConfiguration.ts`).

## Architecture

**Schema is generated, not loaded at runtime.** Two generation steps produce files under `graphql/generated/`; re-run them after editing any `.graphql` file (`npm run dev` does this automatically, but `tsx watch` does not re-run them on `.graphql` changes):
1. `scripts/buildSchema.ts` merges every `graphql/**/*.graphql` (except `generated/`) with `mergeTypeDefs` and emits `schemaTypeDefs.ts`, a string constant used as Apollo's `typeDefs`.
2. `codegen.ts` (graphql-codegen) emits `graphql.ts` with schema types and the `Resolvers` type that resolver modules are annotated with.

**Modular slices.** Each domain lives in `graphql/<domain>/` as a `.graphql` file plus `resolvers.ts`. `graphql/resolvers.ts` combines them with `mergeResolvers` — a new domain's resolvers must be registered there manually (schema files are auto-discovered, resolvers are not). `base.graphql` defines the empty root `Query`/`Mutation`/`Subscription` types that domain files extend; `graphql/resolvers.ts` supplies the matching `_empty` stubs.

**Resolvers → use cases → REST.** Resolvers stay thin and delegate to `useCases/<domain>/*UseCase.ts`, which call the downstream API with axios using URLs from `config/`. Nested fields (e.g. `Post.author`) are resolved by calling another domain's use case.

**Config.** `config/index.ts` loads dotenv and re-exports the `*Configuration` singletons; import from `config`, not the individual files.

**Entry point.** `index.ts` wires Koa (cors, bodyparser, `@koa/router` `/graphql`) to an `ApolloServer` with the HTTP drain plugin. Logging uses winston via `logger.ts` (`loggerCreator(__filename)`); logs go to `app.log`.

## Notes

- The repo was recently migrated from JS to TS (CommonJS, `tsc` with `rootDir: ./`, so build output keeps the `dist/<path>` layout). `.cursor/plans/` holds prior migration plans (Node 18, Koa 3, Apollo 5) for historical context.
- `README.md` still describes the old JS layout and runtime autoloaders (`artifactsLoader.js`, `configurationLoader.js`); those no longer exist.
