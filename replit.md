# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Mobile app**: Expo SDK 54, React Native, Expo Router

## BarberMetrics

Created `artifacts/barbermetrics` as a personal mobile app for a single barber. It includes:

- Timer-first workflow with start, pause reason, resume, finish, and attendance save sheet
- Offline-first local persistence using AsyncStorage and SQLite mirroring
- Supabase client and manual backup/sync utilities
- Tabs for Cronômetro, Horas, Despesas, Relatórios, and Configurações
- PDF A4 report generation via Expo Print with pdf-lib initialized
- Dark premium theme using #0F0F0F, #A3E635, and #FACC15
- Supabase SQL schema stored at `artifacts/barbermetrics/supabase/schema.sql`

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/barbermetrics run dev` — run BarberMetrics Expo app

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
