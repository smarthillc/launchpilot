# LaunchPilot — APQP & Automotive Launch Management Platform

## Overview

Full-stack automotive APQP (Advanced Product Quality Planning) and program launch management platform. Features AI-powered chat agent (Claude), three-tab workspace (Navigator, 6-view Dashboard, React Flow Process Builder), full BOM management with Make/Buy split and tooling/sourcing pipelines, PPAP tracking matrix, and a seeded J78 Platform demo program. Dark navy "mission control" UI.

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM (11 tables)
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Frontend**: React + Vite, TailwindCSS, Zustand, React Flow, Recharts, Framer Motion
- **AI**: Anthropic Claude (claude-sonnet-4-6) via Replit integrations proxy, SSE streaming
- **Build**: esbuild (CJS bundle)

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server (35+ endpoints)
│   └── launchpilot/        # React + Vite frontend (dark mission-control UI)
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   ├── db/                 # Drizzle ORM schema + DB connection
│   └── integrations-anthropic-ai/  # Anthropic AI client
├── scripts/                # Utility scripts
│   └── src/seed.ts         # J78 Platform demo data seeder
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Database Schema (11 tables)

- `programs` — Program metadata (name, customer OEM, plant, SOP date, APQP phase)
- `bom_items` — Bill of Materials (MAKE/BUY parts, commodity groups)
- `tooling` — Tool progression tracking (T1/T2/T3 trials, design release, steel cut)
- `suppliers` — Supplier directory with quality/delivery scores
- `supplier_sourcing` — Sourcing pipeline (RFQ, quotes, award, PPAP submission)
- `process_flows` — Process flow diagram definitions
- `process_nodes` — Flow diagram nodes (9 types: RECEIVE, OPERATION, INSPECTION, etc.)
- `process_edges` — Flow diagram connections
- `ppap_packages` — PPAP 18-element tracking matrix
- `open_issues` — Issue tracker with severity/status
- `milestones` — Program timing milestones (PKO → TKO → T1 → SOP)
- `documents` — Document references
- `chat_messages` — Chat history with workspace actions

## API Routes (mounted at `/api`)

- Programs: CRUD at `/programs`, `/programs/:id`
- BOM: `/programs/:id/bom`, `/bom/:id`
- Tooling: `/bom/:id/tooling`, `/tooling/:id`
- Sourcing: `/bom/:id/sourcing`, `/sourcing/:id`
- Suppliers: `/suppliers`, `/suppliers/:id`
- Process Flows: `/programs/:id/process-flows`, `/process-flows/:id`
- Process Nodes: `/process-flows/:id/nodes`, `/process-flows/:flowId/nodes/:nodeId`
- Process Edges: `/process-flows/:id/edges`
- PPAP: `/bom/:id/ppap`, `/ppap/:id`
- Issues: `/programs/:id/issues`, `/issues/:id`
- Milestones: `/programs/:id/milestones`, `/milestones/:id`
- Documents: `/programs/:id/documents`
- Chat: `GET/POST /programs/:id/chat` (POST returns SSE stream)
- Dashboards: `/programs/:id/dashboard/health|ppap-matrix|timing|bom-status`

## Frontend Architecture

- **Home page** (`/`): Program selector with cards
- **Workspace** (`/workspace`): Split layout with Chat Panel (left) and Workspace Panel (right)
  - **Chat Panel**: SSE streaming via fetch + ReadableStream, parses `<workspace_action>` blocks
  - **Navigator Tab**: File tree auto-generated from BOM data
  - **Dashboard Tab**: 6 sub-views (Health, BOM Tracker, PPAP Matrix, Timing, Issues, Suppliers)
  - **Process Flow Tab**: React Flow with 9 custom node types, dagre auto-layout, minimap, zoom
- **Status Bar**: Program name, APQP phase, SOP date, weeks remaining
- **State**: Zustand store for workspace tab/view switching, chat-to-workspace commands

## Key Commands

- `pnpm --filter @workspace/api-spec run codegen` — regenerate API client + Zod schemas
- `pnpm --filter @workspace/db run push` — push schema to database
- `pnpm --filter @workspace/scripts run seed` — seed J78 demo data
- `pnpm --filter @workspace/api-server run dev` — start API server
- `pnpm --filter @workspace/launchpilot run dev` — start frontend

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

- **Always typecheck from the root** — run `pnpm run typecheck`
- **`emitDeclarationOnly`** — only emit `.d.ts` files during typecheck
- **Project references** — package A depending on B must list B in `references`

## Seeded Demo Data (J78 Platform)

- Program: J78 Platform, General Motors, Springfield Assembly, SOP 2027-03-15, Phase 3
- 13 BOM parts (7 MAKE, 6 BUY) with tooling and sourcing records
- 5 suppliers (Magna, Continental, Toyoda Gosei, Gentex, Flex-N-Gate)
- Process flow with 10 nodes and 10 edges (body assembly flow)
- 13 PPAP packages with mixed statuses
- 5 open issues (1 critical T1 failure)
- 10 milestones (PKO through SOP)
