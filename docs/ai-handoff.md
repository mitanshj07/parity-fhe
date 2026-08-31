# Parity AI Handoff

Last updated from local workspace scan: 2026-09-01.

This document is for future AI agents, maintainers, and reviewers who need to understand what has been built so far, why the code is shaped this way, and which privacy guarantees must not be weakened. If this document and source code ever disagree, source code wins, but update this document in the same change.

## One-sentence summary

Parity NFT is a private NFT analytics room: holders submit encrypted valuation signals for the same collection and learn only their own encrypted rank or percentile after a threshold is reached.

## Product intent

The user-facing problem is that NFT holders want to benchmark private collection valuation or floor-conviction signals without revealing the raw signal to other holders, the app operator, the backend, the database, or an AI service.

The repo implements the hackathon MVP for FHE BUIDL Mumbai:

- Public collection tags let holders coordinate around the same opportunity.
- Raw valuation signals are encrypted in the browser with `@cofhe/sdk/web`.
- The contract stores and compares encrypted input values with CoFHE.
- Ranking output remains encrypted.
- Each wallet can fetch and decrypt only its own result handle.
- Backend and Supabase store metadata only.
- AI endpoints accept only public labels or the caller's already-revealed own result.

## Current status

The project is a monorepo MVP with Sepolia contract metadata configured. Hosted frontend/backend URLs and final live demo rehearsal are still pending.

Known current state:

- Root workspace scripts exist for build, test, lint, typecheck, contract compile/export, deployment, and preflight.
- Contract tests use Hardhat plus CoFHE mocks.
- Backend tests use Fastify injection and the in-memory Supabase fallback.
- Frontend tests cover key privacy/demo UI states with mocked callbacks.
- Frontend tests include Room-tab empty setup, ready create action, active-room behavior, and room progress checklist states.
- `docs/progress.md` records the latest verification pass as passing for `npm run preflight`, `npm run build`, `npm run test`, `npm run typecheck`, and `npm run lint`.
- `frontend/src/lib/generated/deployment.ts` currently points at Sepolia (`eth-sepolia`, chain id `11155111`) with address `0x56e39f3fea48c10896799f8f3d23e1b91749090b`.
- The frontend system panel surfaces contract readiness, backend health, chain id, and the explorer link.
- Frontend write actions are disabled until the connected wallet matches the configured deployment chain.
- The focused Room page can create or join a public collection room when none is selected, then switches into the encrypted signal workflow.
- The Room join form validates pasted public room ids as complete 32-byte hex values before wallet or contract logic runs.
- The encrypted NFT signal form validates and normalizes positive whole-number `uint64` inputs in the browser, with demo presets for common judge-flow scores.
- The focused Room page shows a privacy-safe demo progress checklist from public room counts and the caller-owned reveal state.
- The focused Room page generates a copyable privacy receipt from public room metadata and the caller-owned revealed result only.
- Hosted live URLs, explorer verification status, live timing measurements, and final judge rehearsal remain pending.

## Repository map

```text
.
|-- README.md
|-- package.json
|-- scripts/
|   `-- preflight.mjs
|-- docs/
|   |-- ai-handoff.md
|   |-- benchmarks.md
|   |-- deployment.md
|   |-- demo-runbook.md
|   |-- hackathon-presentation-guide.md
|   |-- hackathon-speech-script.md
|   |-- progress.md
|   |-- submission-checklist.md
|   `-- supabase.sql
|-- contracts/
|   |-- contracts/Parity.sol
|   |-- scripts/deploy.ts
|   |-- scripts/export-frontend-artifacts.ts
|   |-- test/Parity.test.ts
|   |-- test/benchmark.test.ts
|   `-- hardhat.config.ts
|-- backend/
|   |-- src/server.ts
|   |-- src/routes/
|   |-- src/lib/
|   `-- test/server.test.ts
`-- frontend/
    |-- src/App.tsx
    |-- src/pages/
    |-- src/components/
    |-- src/lib/
    |-- src/hooks/
    `-- src/lib/generated/
```

## Architecture

```mermaid
flowchart TD
    Browser["Vendor browser"] --> Wallet["Injected wallet"]
    Browser --> CofheSdk["@cofhe/sdk/web"]
    CofheSdk --> Permit["Self permit"]
    CofheSdk --> Ciphertext["Encrypted InEuint64 bid"]
    Wallet --> Chain["Supported public testnet RPC"]
    Ciphertext --> Chain
    Chain --> Contract["Parity.sol"]
    Contract --> Cofhe["CoFHE ACL + coprocessor"]
    Contract --> Events["Non-sensitive events"]
    Contract --> Handle["Owner-only encrypted result handle"]
    Handle --> ViewDecrypt["decryptForView"]
    ViewDecrypt --> Browser
    Browser --> Backend["Fastify backend"]
    Backend --> Supabase["Supabase metadata only"]
    Backend --> Ai["Deterministic sanitized AI helpers"]
```

The privacy-critical path is:

```text
browser plaintext input -> @cofhe/sdk/web encryption -> encrypted contract input -> CoFHE ranking -> owner-only encrypted handle -> local decryptForView
```

The backend is deliberately outside that path.

## Technology choices and why

| Area | Choice | Why |
| --- | --- | --- |
| Smart contracts | Solidity `0.8.28`, Hardhat 2, `@fhenixprotocol/cofhe-contracts@0.1.4` | CoFHE package compatibility and documented `FHE.sol` import path. |
| CoFHE app tooling | `@cofhe/sdk@0.6.0` | Current npm release used by frontend and tests. |
| Browser chain clients | `viem` | CoFHE web SDK docs use viem-shaped public and wallet clients. |
| React integration | Direct `@cofhe/sdk/web` usage, not `@cofhe/react` | The React helper existed but official docs still treated it as in development when this was built. |
| Backend | Fastify + Zod | Small, strict, easy to test, explicit privacy guard. |
| Storage | Supabase metadata tables with in-memory fallback | Real deployment can use Supabase, while local dev/test works without credentials. |
| Generated artifacts | Contract ABI and deployment metadata exported to `frontend/src/lib/generated` | Keeps frontend ABI aligned with encrypted input and handle types. |
| Current generated network | Sepolia | `frontend/src/lib/generated/deployment.ts` points at the Sepolia deployment; Arbitrum Sepolia and Base Sepolia remain supported alternatives. |

## Privacy invariants

Do not merge changes that break these constraints:

1. Raw private inputs, including NFT valuation signals, must never leave the browser as plaintext.
2. `Parity.sol` must not call `FHE.allowPublic` on bids, ranks, percentiles, or result handles.
3. The backend must not accept bid, price, ciphertext, median, average, spread, or cross-vendor result fields.
4. Supabase must not store bids, encrypted bids, ranks, percentiles, averages, medians, spreads, or result handles.
5. Events must not emit raw bids, ranks, percentiles, plaintext comparisons, or aggregates.
6. A wallet must not be able to fetch another wallet's rank or percentile handle.
7. AI routes may receive public label text or the connected user's already-revealed own result only.
8. Generated frontend ABI must preserve `submitEncryptedBid` as an `InEuint64` tuple and encrypted result handles as `bytes32`.

The contract, backend, frontend, preflight script, and tests all encode parts of these invariants.

## Public versus private data

| Data | Visibility | Notes |
| --- | --- | --- |
| Deal label | Public | Used to derive `dealId = keccak256(bytes(label))`. |
| Deal id | Public | Bytes32 hash of canonical label in frontend and raw label in contract. |
| Creator address | Public | Stored and emitted. |
| Participant addresses | Public | Stored in contract arrays and displayed in UI. |
| Submitter addresses | Public | Stored in contract arrays and displayed in UI. |
| Threshold and max pool | Public | Needed for coordination and UX. |
| Submission count | Public | Needed to know when ranking can run. |
| Raw bid | Private | Exists only in browser input before encryption. |
| Encrypted valuation signal | On-chain encrypted value | Contract can compute over it via CoFHE; plaintext is not visible. |
| Rank and percentile | Encrypted | Contract stores encrypted values and grants result owner access. |
| Own revealed result | Local to caller after permit decrypt | May optionally be sent to AI interpretation after local reveal. |
| Cross-vendor result | Private | Not fetchable through contract view functions. |

## Contract layer

Main file: `contracts/contracts/Parity.sol`.

Important constants:

- `MIN_THRESHOLD = 3`
- `DEFAULT_MAX_POOL = 5`
- `ABSOLUTE_MAX_POOL = 8`

Important storage:

- `mapping(bytes32 => Deal) internal deals`
- `Deal.participants`: wallets that joined.
- `Deal.submitters`: wallets that actually submitted encrypted bids.
- `Deal.encryptedBids`: `address -> euint64`.
- `Deal.encryptedRanks`: `address -> euint8`.
- `Deal.encryptedPercentiles`: `address -> euint8`.

Why there are both `participants` and `submitters`:

- A wallet can join but never submit.
- Ranking should only loop over wallets that submitted ciphertext.
- This avoids counting empty/default bid slots.

Key functions:

- `createDeal(label, threshold, maxPool, submissionDeadline)`
  - Rejects empty labels.
  - Rejects threshold below 3.
  - Uses default max pool of 5 when max pool is `0`.
  - Requires max pool to be at least threshold and at most 8.
  - Rejects past deadlines.
  - Computes `dealId = keccak256(bytes(label))`.

- `joinDeal(dealId)`
  - Requires existing deal.
  - Rejects joins after ranking or deadline.
  - Rejects duplicate joins.
  - Rejects pool overflow.
  - Adds sender to public participants.

- `submitEncryptedBid(dealId, InEuint64 encryptedBid)`
  - Requires sender to have joined.
  - Rejects duplicate submissions.
  - Rejects after ranking or deadline.
  - Converts input with `FHE.asEuint64(encryptedBid)`.
  - Stores encrypted bid and calls `FHE.allowThis`.
  - Adds sender to public submitters.
  - Emits only `BidSubmitted(dealId, vendor)`.

- `triggerRanking(dealId)`
  - Requires caller to be a participant.
  - Requires ranking not already triggered.
  - Requires submitted count to meet threshold.
  - Loops over submitters, not all participants.
  - Computes encrypted rank by pairwise `FHE.gte`.
  - Uses `FHE.select` rather than branching on encrypted values.
  - Computes percentile as `rank * 100 / (n - 1)`.
  - Stores encrypted rank and percentile.
  - Calls `FHE.allowThis` and `FHE.allow(..., resultOwner)` for each result.
  - Emits `ResultPermissionGranted` per result and `RankingTriggered`.

- `getMyPercentileHandle(dealId)` and `getMyRankHandle(dealId)`
  - Convenience wrappers for the connected caller.

- `getPercentileHandleFor(dealId, account)` and `getRankHandleFor(dealId, account)`
  - Revert until ranking is done.
  - Revert if the account did not submit.
  - Revert with `NotAuthorized` unless `msg.sender == account`.
  - This account gate is intentionally stricter than returning a handle and letting decrypt fail later.

Why account-gated view functions exist:

- The installed CoFHE library did not expose `FHE.isAllowed` as a `view` helper.
- The contract therefore enforces `msg.sender == account` in view functions.
- Result values still also receive CoFHE owner permissions via `FHE.allow`.

Ranking behavior:

- Rank is the count of submitted bids that the bidder is greater than or equal to.
- With three strict bids, percentiles are naturally `0`, `50`, and `100`.
- Equal high bids tie at the high rank because each equal bid satisfies `gte`.
- The formula is intentionally simple and auditable for the MVP.

Events:

- `DealCreated`
- `VendorJoined`
- `BidSubmitted`
- `RankingTriggered`
- `ResultPermissionGranted`

Events are allowed to reveal labels, addresses, counts, thresholds, deadlines, and transaction timing. They must not reveal bid values or result values.

## Contract scripts

`contracts/scripts/deploy.ts`

- Deploys `Parity`.
- Writes `contracts/deployments/<network>.json`.
- Includes address, network, chain id, deployment timestamp, and explorer URL when known.

`contracts/scripts/export-frontend-artifacts.ts`

- Reads Hardhat artifact `contracts/artifacts/contracts/Parity.sol/Parity.json`.
- Writes `frontend/src/lib/generated/parityAbi.ts`.
- Writes `frontend/src/lib/generated/deployment.ts`.
- If no deployment file exists for the current network, writes null deployment metadata.

Run export after contract compile and after deployment.

## Backend layer

Main files:

- `backend/src/server.ts`
- `backend/src/routes/health.ts`
- `backend/src/routes/dealTags.ts`
- `backend/src/routes/ai.ts`
- `backend/src/lib/validation.ts`
- `backend/src/lib/supabase.ts`
- `backend/src/lib/ai.ts`

Server behavior:

- Builds a Fastify instance.
- Registers CORS for `CORS_ORIGIN` or `http://localhost:5173`.
- Runs `privacyGuard` as a global `preValidation` hook.
- Returns safe error messages for server errors.

Routes:

- `GET /health`
  - Returns `{ ok: true, service: "parity-backend", privacyCriticalPath: "contract-only" }`.

- `GET /api/deal-tags`
  - Lists public metadata-only deal tags.

- `POST /api/deal-tags`
  - Creates a metadata-only deal tag.
  - Validates contract deal id, label, creator wallet, threshold, and max pool.

- `POST /api/deal-tags/:dealId/join`
  - Adds a wallet to metadata-only participants.
  - Updates metadata participant count.

- `POST /api/ai/normalize-tag`
  - Accepts a new public label and public existing labels.
  - Uses deterministic word-overlap similarity.
  - Returns the sanitized payload.

- `POST /api/ai/interpret-result`
  - Accepts only result type, value, and category.
  - Intended for the caller's already-revealed own percentile or rank.
  - Uses deterministic local copy, not a provider call.

Privacy guard:

- Implemented in `backend/src/lib/validation.ts`.
- Recursively scans request bodies before route logic.
- Rejects forbidden exact keys such as `bid`, `amount`, `price`, `encryptedbid`, `ciphertext`, `otheruserpercentile`, `allpercentiles`, `median`, `average`, and `spread`.
- Also rejects key names containing `bid`, `ciphertext`, `median`, `average`, or `spread`.

Supabase:

- Real client is used only when `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are configured.
- Otherwise, backend uses in-memory maps for local development and tests.
- Schema is in `docs/supabase.sql`.
- Tables are `deal_tags` and `deal_tag_participants`.
- There are no bid or result columns.

## Frontend layer

Main orchestration file: `frontend/src/App.tsx`.

Pages:

- `frontend/src/pages/Home.tsx`
  - Main interactive screen.
  - Wallet, network, system status, deal creation/joining, encrypted bid submission, computation status, reveal, unauthorized read proof, AI payload proof, audit timeline, and demo card.

- `frontend/src/pages/DealRoom.tsx`
  - Focused room view.
  - Before a deal is selected, it shows setup blockers plus create/join controls for public collection metadata.
  - After a deal is selected, it shows room progress, encrypted bid, computation, result reveal, unauthorized-read, audit, and privacy receipt panels.

- `frontend/src/pages/PrivacyProof.tsx`
  - Explains who sees what, metadata-only schema, event privacy, and sanitized AI payloads.

- `frontend/src/pages/DemoMode.tsx`
  - Judge-facing scenario with three-wallet run script.
  - Does not fake encryption or transactions.

Important libraries:

- `frontend/src/lib/viem.ts`
  - Defines supported chains: Arbitrum Sepolia, Sepolia, Base Sepolia.
  - Builds public and wallet clients.
  - Requests wallet accounts and network switching.

- `frontend/src/lib/cofhe.ts`
  - Builds the CoFHE client with `createCofheConfig` and `createCofheClient`.
  - Connects CoFHE to viem public/wallet clients.
  - Calls `permits.getOrCreateSelfPermit()`.
  - Validates and encrypts bid/signal strings into `Encryptable.uint64`.
  - Decrypts percentile handles with `decryptForView(..., FheTypes.Uint8)`.

- `frontend/src/lib/contract.ts`
  - Exports generated `PARITY_ABI` and `PARITY_DEPLOYMENT`.
  - Resolves `CONTRACT_ADDRESS` from `VITE_CONTRACT_ADDRESS`, generated metadata, or zero address.
  - `contractIsConfigured()` disables live actions until an address exists.

- `frontend/src/lib/api.ts`
  - Wraps backend calls.
  - Runs frontend-side `assertNoPrivateAiPayload` before AI calls.

- `frontend/src/lib/validation.ts`
  - Canonicalizes labels.
  - Computes deal ids with `keccak256(toBytes(canonicalLabel(label)))`.
  - Formats addresses.
  - Normalizes pasted public room ids and rejects non-`bytes32` values before joining.
  - Normalizes NFT signal input separators and rejects empty, fractional, zero, or greater-than-`uint64` values before encryption.
  - Blocks private AI payload fields on the frontend.

Important components:

- `DealTagCreator`
  - Creates public deal rooms and calls public-label normalization.

- `DealTagJoiner`
  - Joins by public deal id.
  - Requires a complete `0x`-prefixed 32-byte hex value before enabling the join action.

- `BidSubmissionPanel`
  - Holds the local-only NFT signal input and demo presets.
  - Shows inline validation before the encryption action is enabled.
  - The plaintext value is passed into encryption flow, not backend.

- `EncryptionVisualizer`
  - Shows local encryption progress and ciphertext handle preview.

- `ComputationStatus`
  - Shows submitted count against threshold and triggers ranking.

- `ResultReveal`
  - Reveals only the connected wallet's own result.
  - Can call AI interpretation after reveal.

- `UnauthorizedReadDebugger`
  - Attempts to fetch another wallet's result handle.
  - Expected outcome is `Access Denied`.

- `AiPayloadInspector`
  - Displays the sanitized payload used by AI helpers.

- `PrivacyReceiptPanel`
  - Builds a copyable demo receipt from public room metadata and the caller's own revealed result.
  - Explicitly omits raw NFT signals, ciphertext, cross-holder results, medians, averages, and spreads.

- `AuditTimeline`
  - Displays local audit entries and optional non-sensitive contract events.

- `SystemStatusPanel`
  - Shows backend health and contract deployment status.

Frontend flow details:

1. `useWallet` connects an injected wallet and listens for account/chain changes.
2. `NetworkGate` checks whether the wallet is on the configured app chain.
3. `createDeal` writes `createDeal` on-chain, waits for receipt, then best-effort stores metadata in backend.
4. `joinDeal` receives only a locally validated public bytes32 room id, writes `joinDeal` on-chain, waits for receipt, then best-effort stores metadata in backend.
5. `submitBid` calls `encryptBid`, which revalidates the local score, sends only `encryptedBid` to `submitEncryptedBid`, then refreshes public deal info.
6. `triggerRanking` writes `triggerRanking` and refreshes public deal info.
7. `revealMine` reads `getMyPercentileHandle` with the connected account and calls `decryptPercentile`.
8. `interpretMine` sends only the local result type/value/category to backend AI.
9. `unauthorizedAttempt` tries `getPercentileHandleFor(dealId, target)` using the connected wallet as `account`; expected failure is caught and shown as access denied.

## Generated frontend artifacts

Generated files:

- `frontend/src/lib/generated/parityAbi.ts`
- `frontend/src/lib/generated/deployment.ts`

These are produced by:

```bash
npm run compile:contracts
npm run export:frontend
```

or after deployment:

```bash
npm run deploy:eth-sepolia
```

The generated ABI matters because CoFHE encrypted inputs and encrypted handles must be represented with the exact ABI shapes expected by viem:

- `submitEncryptedBid` accepts `InEuint64`.
- `getMyPercentileHandle` and `getMyRankHandle` return encrypted handles encoded as `bytes32`.

## Environment files

Examples exist at:

- `contracts/.env.example`
- `backend/.env.example`
- `frontend/.env.example`

Do not commit real `.env` files or funded private keys.

Contract env:

```env
PRIVATE_KEY=
RPC_URL=
ETHERSCAN_API_KEY=
CHAIN_NAME=sepolia
```

Backend env:

```env
PORT=3001
NODE_ENV=development
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
AI_API_KEY=
AI_MODEL=
CONTRACT_ADDRESS=
CHAIN_ID=
PUBLIC_RPC_URL=
CORS_ORIGIN=http://localhost:5173
```

Frontend env:

```env
VITE_CONTRACT_ADDRESS=
VITE_CHAIN_ID=11155111
VITE_CHAIN_NAME=sepolia
VITE_PUBLIC_RPC_URL=https://...
VITE_BACKEND_URL=http://localhost:3001
```

`VITE_CONTRACT_ADDRESS` can override generated metadata, but the normal path is to deploy, export metadata, then build the frontend.

## Validation and test coverage

Root scripts:

```bash
npm install
npm run compile:contracts
npm run preflight
npm run build
npm test
npm run typecheck
npm run lint
```

Contract tests cover:

- Deal creation.
- Threshold and max-pool validation.
- Join duplicates and pool overflow.
- Rejection of non-joined submissions.
- Duplicate bid rejection.
- Threshold gating before ranking.
- Encrypted rank and percentile computation.
- Tie behavior.
- Unauthorized cross-wallet handle read.
- No sensitive plaintext values in emitted logs.
- No `allowPublic` in contract source.

Backend tests cover:

- Health route.
- Metadata-only deal tag create/list.
- Join metadata.
- Privacy guard rejection before route logic.
- Public-label normalization.
- Caller-owned result interpretation.
- Strict schema rejection.

Frontend tests cover:

- Wallet disconnected state.
- Deal info display without bid leakage.
- AI payload inspector without private values.
- Room-id normalization and invalid join blocking.
- Focused Room setup and active-room states.
- Focused Room progress checklist milestones and accessible progressbar values.
- Focused Room sanitized privacy receipt rendering, copy contents, and clipboard fallback.
- Encryption progress UI.
- Operation status error and transaction hash display.
- Unauthorized read denied state.
- Home page problem statement.

Preflight checks:

- Workspace package structure.
- Pinned CoFHE package versions.
- Contract artifact existence.
- Generated ABI/deployment existence.
- Encrypted handle ABI shape.
- Encrypted input ABI shape.
- Absence of `allowPublic` in contract source.
- Presence of encrypted comparison and selection.
- Deployment address readiness warning.

## CI

`.github/workflows/ci.yml` runs separate jobs for:

- Contract compile and tests.
- Backend build and tests.
- Frontend build and tests.
- Secret scan for committed `.env` or `.env.local` files.

The secret scan is intentionally simple. Do not treat it as a complete secret scanner.

## Deployment flow

Detailed steps are in `docs/deployment.md`.

Short version:

1. Configure `contracts/.env` with funded deployer key and RPC.
2. Run:

   ```bash
   npm run compile:contracts
   npm run deploy:eth-sepolia
   ```

3. Confirm `contracts/deployments/eth-sepolia.json` exists.
4. Confirm `frontend/src/lib/generated/deployment.ts` contains the deployed address.
5. Configure hosted frontend/backend env.
6. Run:

   ```bash
   npm run preflight
   npm run build
   npm test
   ```

7. Update README, `docs/progress.md`, `docs/benchmarks.md`, and `docs/submission-checklist.md` with live URLs, address, explorer link, and measured timings.

## Demo flow

Detailed runbook is in `docs/demo-runbook.md`.

Judge-facing path:

1. Open three isolated wallet sessions.
2. Connect all three to the configured CoFHE-supported testnet.
3. Create or join `Pudgy Penguins - Floor Confidence - Q3`.
4. Each wallet encrypts and submits one private NFT valuation signal.
5. Show submitted count reaching `3/3`.
6. Trigger encrypted ranking.
7. Reveal each wallet's own percentile locally.
8. Attempt cross-wallet read and show access denied.
9. Show Supabase/AI proof panels to demonstrate metadata-only and sanitized-only boundaries.

## Known limitations and pending work

- Sepolia contract metadata is configured, but hosted frontend/backend URLs are not configured yet.
- Live Sepolia timings are pending.
- Final three-wallet public testnet rehearsal is pending.
- Supabase credentials are not configured locally; backend uses in-memory fallback.
- AI is deterministic local logic by design in the MVP. Adding a real provider requires preserving sanitized-only payloads.
- Frontend tests do not run real wallet encryption in a browser.
- Contract tests use CoFHE mocks, not public network CoFHE latency.
- Small participant pools inherently reveal more relative information to each participant after they decrypt their own result.
- Deal labels, participant addresses, counts, events, and transaction timing are public metadata.
- Browser permit storage is sensitive and should be treated like wallet-adjacent secret material.

## How to make future changes safely

Before changing contracts:

- Read `contracts/contracts/Parity.sol`.
- Preserve encrypted input and result types.
- Preserve `FHE.allowThis` for stored encrypted values.
- Preserve owner-only `FHE.allow` for result handles.
- Do not introduce `FHE.allowPublic`.
- Update contract tests.
- Run contract compile/tests.
- Export frontend artifacts.

Before changing backend routes:

- Keep Zod schemas strict.
- Keep the global privacy guard enabled.
- Do not accept private bid/result fields, even if the endpoint ignores them.
- Add or update backend tests for rejected private payloads.
- Keep Supabase schema metadata-only.

Before changing frontend AI behavior:

- Keep `assertNoPrivateAiPayload` or a stronger equivalent.
- Do not send raw bid strings, encrypted bid objects, ciphertext previews, other users' results, medians, averages, spreads, or full result tables.
- Display sanitized payloads when useful for demo proof.

Before changing frontend contract behavior:

- Use generated ABI from `frontend/src/lib/generated/parityAbi.ts`.
- Avoid hand-editing generated ABI unless debugging.
- Make chain/address behavior explicit in env or deployment metadata.
- Keep `contractIsConfigured()` gating live actions.

Before changing docs:

- Update `docs/progress.md` with what now works, what is broken, what is mocked, what is live, deviations, and risks.
- Update `docs/benchmarks.md` when timings change.
- Update `docs/submission-checklist.md` when public deployment/demo steps are completed.

## Common failure modes

Contract address pending:

- `frontend/src/lib/generated/deployment.ts` has `address: null`.
- Deploy and export artifacts, or set `VITE_CONTRACT_ADDRESS`.

Frontend ABI mismatch:

- Re-run `npm run compile:contracts` and `npm run export:frontend`.
- Check that handle returns are `bytes32`.

Backend rejects a request:

- Check whether the payload has keys containing forbidden private fragments such as `bid`, `ciphertext`, `median`, `average`, or `spread`.
- The rejection may be intentional.

Unauthorized read unexpectedly succeeds:

- Treat as a release blocker.
- Inspect `getPercentileHandleFor` and `getRankHandleFor`.
- Confirm they enforce `msg.sender == account`.
- Confirm frontend calls read functions with the connected wallet account.

Ranking cannot trigger:

- Confirm caller joined the deal.
- Confirm `submittedCount >= threshold`.
- Confirm ranking was not already triggered.
- Confirm deadline has not passed for earlier phases.

No wallet connection:

- The app expects `window.ethereum`.
- Tests do not cover real wallet browser setup.

CoFHE web worker or asset build issue:

- Keep Vite `worker.format = "es"` unless the SDK build requirements change.

## File-by-file quick reference

| File | Purpose |
| --- | --- |
| `README.md` | Project overview, architecture, commands, demo state, known limitations. |
| `docs/progress.md` | Milestone-by-milestone implementation status and deviations. |
| `docs/deployment.md` | Deployment steps and env setup. |
| `docs/demo-runbook.md` | Judge demo script and latency fallback. |
| `docs/hackathon-presentation-guide.md` | Pitch, feature explanation, and judge Q&A guide. |
| `docs/hackathon-speech-script.md` | Read-aloud pitch and live demo narration. |
| `docs/benchmarks.md` | Local mock timings and pending live timing table. |
| `docs/supabase.sql` | Metadata-only database schema. |
| `scripts/preflight.mjs` | Static readiness and privacy invariant checks. |
| `contracts/contracts/Parity.sol` | Core encrypted deal, bid, ranking, reveal, and ACL logic. |
| `contracts/test/Parity.test.ts` | Contract behavior and privacy tests. |
| `contracts/test/benchmark.test.ts` | Local mock benchmark path. |
| `contracts/scripts/deploy.ts` | Deploy contract and write deployment JSON. |
| `contracts/scripts/export-frontend-artifacts.ts` | Export ABI/deployment into frontend. |
| `backend/src/server.ts` | Fastify setup, CORS, global privacy guard, route registration. |
| `backend/src/lib/validation.ts` | Zod schemas and recursive private-field blocker. |
| `backend/src/lib/supabase.ts` | Supabase client plus memory fallback. |
| `backend/src/lib/ai.ts` | Deterministic sanitized AI helper logic. |
| `frontend/src/App.tsx` | Main app state machine and contract/backend orchestration. |
| `frontend/src/lib/cofhe.ts` | CoFHE client, encryption, and decrypt-for-view helpers. |
| `frontend/src/lib/viem.ts` | Chain config, public/wallet clients, wallet requests. |
| `frontend/src/lib/api.ts` | Backend calls with frontend-side AI payload guard. |
| `frontend/src/lib/contract.ts` | Generated ABI/deployment exports and configured address gate. |
| `frontend/src/lib/validation.ts` | Label canonicalization, deal id hashing, frontend AI payload guard. |
| `frontend/src/components/UnauthorizedReadDebugger.tsx` | UI proof for cross-wallet access failure. |
| `frontend/src/components/AiPayloadInspector.tsx` | UI proof for sanitized AI payloads. |
| `frontend/src/components/PrivacyProofPanel.tsx` | Who-sees-what table. |

## Maintenance rule

This repo is a privacy demo first and a UI demo second. When in doubt, preserve the privacy story even if it makes the interface less convenient.
