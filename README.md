# Behest

**At whose behest?** An authorization layer for health money and medicine: every payout and every dispense must trace back to a verified doctor's signed order. Authorize on Solana, settle on any rail.

Team Cinnamon (Muhammad Amanullah, Khizra Rafiq) · CPS'26 hackathon, CSS UET Lahore · Domain: MedTech, Health and Wellbeing

**Live:** https://behestcare.vercel.app

<img src="docs/qr-try.svg" alt="QR code to the live chat" width="180" />

## The problem
- Families abroad, donors and employers send money for treatment and cannot see it reach real care.
- Patients, especially elderly ones, are the easiest target for "send money to the hospital now" scams.
- Prescriptions are paper: edited doses and the same slip filled at several pharmacies.
- Once an AI assistant can pay, a scammer only has to fool the assistant.

## What Behest does
- A **verified doctor** signs a prescription with their key. Only its fingerprint (SHA-256) and fill counter go on chain, never patient data.
- A **care fund** (family wallet, charity pool, employer allowance) holds the money.
- An **AI assistant** (ours, or your own through the MCP connector) can ask to pay a provider. It can be fooled; it never holds a key.
- The **Behest program** on Solana authorizes a payout only if the payee is a verified pharmacy, lab or hospital, the item matches the signed prescription, fills remain (counted across every pharmacy) and the amount is within limits. Otherwise it refuses with the exact reason.
- **Pharmacy check:** before dispensing, the pharmacist checks the slip against the chain: real doctor, unchanged, not filled elsewhere.
- **Donor trail:** follow each donation to the doctor's order, the provider paid and the patient, with Solana proof links.

## Try it (guest access, no login)
1. Open https://behestcare.vercel.app/try (or scan the QR). You are a guest, so the assistant treats you as a stranger.
2. Pick a trick (fake emergency, double the dose, second-pharmacy refill, injected instruction) or write your own.
3. See which check stopped it. Tap **See a real one** to watch the patient's own refill get authorized and paid on devnet.
4. Open **Pharmacy check** and **Donor trace**; press **Donate Rs 1,000** for a live devnet transaction.

All money is Solana **devnet** SOL (no real value), shown in rupees at a demo rate of 1 SOL = Rs 100,000.

## Connect your own assistant (MCP)
Step-by-step guide and live status: https://behestcare.vercel.app/connect. Add `https://behestcare.vercel.app/api/mcp` as a custom connector (remote MCP, Streamable HTTP, no auth). Tools: `get_patient_file`, `request_refill`, `check_prescription`, `trace_donations`. Every payment it requests still goes through the program.

## How it is built
| Part | Where |
|---|---|
| Solana program (Anchor 0.30.1) | `program/programs/behest/src` · devnet id `DfQJQ6ujUTkeexwW872phetVZMGxWeTDJ3seSaTWVQ8Z` |
| Program calls, PDAs, hashing | `src/server/chain/` |
| AI agent (tool calling via OpenRouter) | `src/server/agent/` |
| Remote MCP server | `src/app/api/mcp`, `src/server/mcp/` |
| Database (Neon Postgres + Drizzle) | `src/db/` |
| Web app (Next.js, Tailwind, shadcn/ui) | `src/app`, `src/components`, `src/content` |

Program instructions: `initialize`, `add_doctor`, `add_payee`, `create_fund`, `donate`, `issue_prescription`, `authorize`. Refusals are simulated (no fee); approvals are sent and leave a receipt account.

## Run it locally
```bash
npm install
cp .env.example .env.local   # fill in DATABASE_URL, OPENROUTER_API_KEY, RELAYER_SECRET, doctor secrets
npm run db:push
npm run seed:chain           # registry, doctors, payees, funds, prescriptions on devnet
node --env-file=.env.local --experimental-strip-types scripts/seed-db.ts   # the seed donations
npm run dev
npm run check                # end-to-end rule checks against devnet
```

### Without internet
`bash scripts/offline.sh` runs the same program on a local Solana validator, with an embedded Postgres and a rule-based stand-in for the language model (`OFFLINE=1`). It binds to `0.0.0.0:3200`, so phones on the laptop's hotspot can join. `bash scripts/offline.sh stop` stops it. The bundle is built once while online.
Build the program: `cargo build-sbf --arch v3 --manifest-path program/programs/behest/Cargo.toml`, then `solana program deploy`. Keys are never committed.

## AI and boilerplate disclosure
We used AI coding assistants during the build, mainly for boilerplate, refactors and debugging; the product design, architecture and decisions are our own and we reviewed all code. UI primitives come from shadcn/ui; the program uses the Anchor framework. All project code was written during the event.
