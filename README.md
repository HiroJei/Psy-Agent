# Psy Agent (AutoAgent)

AI-powered recurring payments secured by SDKeys and ZK proofs, built for Psy Protocol.

Creators: HiroJei & SyntaxSurge
Repository: https://github.com/HiroJei/Psy-Agent

## Overview

Psy Agent automates on-chain recurring payments from SDKey-based identities. Policies enforce limits, recipients, tokens, and frequency. A scheduler triggers due payments; proofs record compliance; integrations can forward execution to a real Psy agent/testnet.

## Features

- Payment identities with SDKeys and policy configs
- Agent delegation with permission checks
- Manual and scheduled payment execution
- Proof explorer for payment compliance artifacts
- Supabase auth and data store with RLS
- Rust core for policy validation and mock proving

## Architecture

- Frontend: Next.js + TypeScript + Tailwind (`src/app/**`)
- API routes: Next.js Route Handlers (`src/app/api/**`) using Supabase server client
- Rust core: Tauri library (`src-tauri/src/**`) for SDKey/policy/prover/agent executor
- ZK circuits: Circom scaffold (`zk/policy.circom`) with build docs (`zk/README.md`)
- Scheduler: Vercel cron (`vercel.json`) hits `/api/scheduler/run`

Key files:
- `src-tauri/src/policy.rs` policy validation and tests
- `src-tauri/src/sdkey.rs` SDKey model, registry, delegation rules
- `src-tauri/src/prover.rs` mock prover/verifier
- `src-tauri/src/psy.rs` Psy SDK trait + mock
- `src-tauri/src/agent_executor.rs` execution orchestration
- `src/middleware.ts` route gating
- `src/lib/psy.ts` HTTP client for real Psy agent
- `src/lib/supabase-server.ts` server-side Supabase client (cookie session)

## Environment

Create `psy-autoagent/.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=your-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_DEV_ALLOW_ANON=true

PSY_API_URL=https://your-psy-endpoint
PSY_API_KEY=your-psy-api-key
PSY_TESTNET_RPC=https://your-testnet-rpc
```

Notes:
- `SUPABASE_SERVICE_ROLE_KEY` is required only for dev utilities (e.g., email verify endpoint). Do not expose client-side.
- `NEXT_PUBLIC_DEV_ALLOW_ANON=true` allows local navigation but does not bypass RLS; writes still require auth.

## Setup

Install and run:

```
npm install
npm run dev
```

Open `http://localhost:3001` (if 3000 busy).

Auth:
- Register and confirm email (SMTP) or use the dev verify button on login (requires `SUPABASE_SERVICE_ROLE_KEY`).

Seed demo data:
- On `/dashboard`, click “Seed Demo” to create an identity and an agent.

## API Endpoints

- `POST /api/identities/create` create identity
- `POST /api/agents/delegate` create agent for an identity
- `POST /api/payments/execute` execute via Psy and record payment
- `POST /api/scheduler/run` run due payments (used by Vercel cron)
- `POST /api/auth/confirm` dev-only email confirmation (service role key)

## Scheduler

`vercel.json` configures a daily cron:

```
{
  "crons": [{ "path": "/api/scheduler/run", "schedule": "0 9 * * *" }]
}
```

## ZK Circuit

- Circom scaffold: `zk/policy.circom`
- Build docs: `zk/README.md`
- Replace mock prover in Rust with wasm witness and Groth16 proof once finalized.

## Rust Core

Run tests:

```
cargo test
```

All unit tests pass in `src-tauri` for policy, SDKey, delegation, and hashing.

## Security

- Never expose the service role key to the browser.
- RLS requires authenticated writes; dev bypass is UI-only.
- Store API keys in `.env.local`; do not commit secrets.

## License

MIT

## Credits

Built by HiroJei & SyntaxSurge. Repository: https://github.com/HiroJei/Psy-Agent
