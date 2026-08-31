# Progress

## Docs and package re-verification

### What now works

- Current Fhenix docs and npm package versions were checked before coding.
- Version drift is documented in the README under **Live re-verification log**.
- Architecture and build choices are pinned: Hardhat 2, viem, `@cofhe/sdk/web`, Fastify, Supabase metadata-only schema.

### What is still broken

- Nothing known for this milestone.

### What is still mocked

- No deployment addresses or live URLs are available yet.

### What is live

- Local repository only.

### Deviations from the original prompt

- Docs list CoFHE `0.5.2` packages and contracts `0.1.3`, while npm publishes `0.6.0` CoFHE packages and contracts `0.1.4`. The repo uses the newer npm `latest` versions.

### Risks before next milestone

- CoFHE package APIs may have minor compile-time differences from docs; contract/test implementation must be verified against installed packages.

## Contract scaffold

### What now works

- `Parity.sol` compiles against `@fhenixprotocol/cofhe-contracts@0.1.4`.
- Deals can be created and joined.
- Bids are accepted only as `InEuint64` encrypted inputs.
- Stored bids, ranks, and percentiles receive `FHE.allowThis`; rank and percentile handles are granted to the result owner.
- The contract never calls `FHE.allowPublic`.

### What is still broken

- No public testnet deployment yet because no funded deployer key/RPC was configured in this workspace.

### What is still mocked

- Contract tests run on Hardhat with CoFHE mock contracts.

### What is live

- Local Hardhat compile and mock tests.

### Deviations from the original prompt

- Added a `submitters` array so ranking loops only over wallets that actually submitted encrypted bids, not wallets that joined but never bid.
- Cross-wallet handle access is account-gated in view functions instead of calling `FHE.isAllowed` there, because the installed CoFHE library does not mark `FHE.isAllowed` as `view`.

### Risks before next milestone

- Public testnet latency for `triggerRanking` still needs live measurement.

## Encrypted bid submission

### What now works

- Tests encrypt bids through the current `hre.cofhe.createClientWithBatteries(signer)` helper.
- Duplicate submissions are rejected.
- Non-joined submissions are rejected.
- Sensitive plaintext bid values are not emitted in logs.

### What is still broken

- Browser transaction flow needs a deployed contract address before it can be tested against a public network.

### What is still mocked

- Encryption/decryption in automated tests uses CoFHE Hardhat mocks.

### What is live

- Local contract tests.

### Deviations from the original prompt

- None for this milestone.

### Risks before next milestone

- Frontend encrypted input ABI may need final adjustment after testing against a deployed contract if SDK tuple encoding changes.

## Ranking implementation

### What now works

- Encrypted pairwise `FHE.gte` comparisons are used.
- Encrypted `FHE.select` is used instead of branching on encrypted values.
- Percentiles are computed on-chain from encrypted ranks with encrypted multiplication/division and narrowing back to `euint8`.
- Ties are preserved in tests.

### What is still broken

- No live network benchmark yet.

### What is still mocked

- Ranking tests run against the local CoFHE mock runtime.

### What is live

- Local Hardhat ranking tests.

### Deviations from the original prompt

- The three-vendor rank formula naturally yields `0/50/100` percentiles for strict low/mid/high bids; the deck's illustrative `41/73/92` numbers are not mathematically produced by the implemented `rank * 100 / (N - 1)` formula at `N=3`.

### Risks before next milestone

- Live `N=5` and `N=8` costs are still unmeasured.

## ACL/unauthorized-read proof

### What now works

- Another participant cannot fetch another vendor's result handle through `getPercentileHandleFor`.
- Tests assert the wrong wallet receives `NotAuthorized`.
- Frontend includes an unauthorized-read debugger panel.

### What is still broken

- Public wallet/permit failure needs rehearsal after deployment.

### What is still mocked

- Automated ACL proof uses local Hardhat mocks.

### What is live

- Local tests.

### Deviations from the original prompt

- The debugger proves failure at the contract handle-read boundary before attempting `decryptForView`. This is stricter than returning another user's handle and then failing permit decryption.

### Risks before next milestone

- A live browser test should still confirm the UX copy maps cleanly to the wallet/provider error.

## Frontend result reveal

### What now works

- React/Vite app builds successfully.
- UI uses viem for wallet/public clients and `@cofhe/sdk/web` directly.
- `@cofhe/react` is not used because official docs still mark it in development.
- Required pages and panels exist: Home, Deal Room, Privacy Proof, Demo Mode, encryption visualizer, computation status, result reveal, unauthorized-read debugger, audit timeline, AI payload inspector, three-wallet demo, and system status.

### What is still broken

- Real wallet interactions require `VITE_CONTRACT_ADDRESS` and a deployed supported-testnet contract.

### What is still mocked

- Frontend unit tests mock callbacks and do not run browser wallet encryption.

### What is live

- Local build and test suite.

### Deviations from the original prompt

- The app uses Vite `worker.format = "es"` to make the current CoFHE web SDK worker bundle build cleanly.

### Risks before next milestone

- FHE web SDK assets are large, so production hosting should be checked for WASM/static asset support.

## Backend metadata and AI

### What now works

- Fastify backend exposes `/health`, deal-tag metadata routes, and AI normalize/interpret routes.
- Supabase integration is implemented with an in-memory fallback for local development.
- Request schemas are strict.
- A pre-validation privacy guard rejects bid/price/ciphertext/cross-vendor aggregate fields before route logic.
- AI endpoints return and expose sanitized payloads only.

### What is still broken

- Supabase credentials are not configured, so local development uses the in-memory fallback.

### What is still mocked

- AI is deterministic local logic rather than a provider call, by design, to avoid sending sensitive data anywhere during the MVP.

### What is live

- Local backend build and tests.

### Deviations from the original prompt

- The AI client is intentionally providerless in this pass; the rubric-critical privacy path does not depend on AI.

### Risks before next milestone

- Supabase RLS policies should be applied manually from `docs/supabase.sql` before any hosted backend writes to a real project.

## Verification pass

### What now works

- `npm run build` passes.
- `npm run test` passes.
- `npm run typecheck` passes.
- `npm run lint` passes.
- `npm run preflight` passes.

### What is still broken

- Public deployment, live URLs, contract verification, and demo video are pending.

### What is still mocked

- Contract tests use CoFHE mocks.
- Frontend tests use mocked callbacks.

### What is live

- Local monorepo.

### Deviations from the original prompt

- None beyond the deviations documented above.

### Risks before next milestone

- `npm install` reported dependency audit findings in transitive packages. Do not force upgrades until CoFHE/Hardhat compatibility is checked.

## Wrong-chain action guard

### What now works

- Frontend write and contract-event actions are disabled unless the connected wallet is on the configured deployment chain.
- The network panel now shows the configured target chain and explains when browser network switching is unavailable.
- Home page readiness copy changes to a chain-switch prompt when a wallet is connected to a different chain.

### What is still broken

- Hosted frontend and backend URLs are still pending.

### What is still mocked

- Frontend tests mock wallet state and do not exercise a real injected wallet network switch.

### What is live

- Local frontend guardrail and documentation.

### Deviations from the original prompt

- None for this milestone.

## Room demo progress checklist

### What now works

- The Room page shows a six-step progress checklist for room selection, cohort threshold, encrypted signal threshold, ranking, own-result reveal, and receipt readiness.
- The checklist exposes an accessible progressbar and next-action cue for demo operators.
- Progress derives only from public room counts and the connected wallet's own revealed result state.

### What is still broken

- Hosted frontend and backend URLs are still pending.

### What is still mocked

- Frontend tests mock room state and revealed-result state; they do not run a real wallet or CoFHE browser decrypt.

### What is live

- Local frontend component and tests.

### Deviations from the original prompt

- None for this milestone.

### Risks before next milestone

- A live three-wallet rehearsal should confirm the checklist timing and copy match real Sepolia transaction latency.

## Focused Room setup flow

### What now works

- The Room tab is usable before a deal is selected.
- It shows setup blockers for disconnected wallets, missing contract configuration, wrong wallet chain, or an in-flight operation.
- It exposes the public collection create/join controls directly in the focused room view.
- After a deal is active, the Room tab hides setup controls and keeps the encrypted bid, ranking, own-result reveal, unauthorized-read proof, and audit panels focused on that room.
- Frontend tests cover the empty-room setup state, ready-wallet room creation, and active-room state.
- Verified on 2026-07-20 with `npm run preflight`, `npm run build`, `npm test`, `npm run typecheck`, and `npm run lint`.

### What is still broken

- Hosted frontend and backend URLs are still pending.

### What is still mocked

- Frontend tests mock callbacks and do not exercise a real injected wallet, CoFHE browser encryption, or public network transaction.

### What is live

- Local frontend implementation and tests.

### Deviations from the original prompt

- None for this milestone.

### Risks before next milestone

- A live browser rehearsal should confirm wallet provider error copy for rejected or unsupported chain switches.

## Deployment readiness and generated artifacts

### What now works

- `contracts/scripts/deploy.ts` writes `contracts/deployments/<network>.json`.
- `contracts/scripts/export-frontend-artifacts.ts` exports the compiled ABI and deployment metadata into `frontend/src/lib/generated`.
- The frontend now uses the generated ABI, including correct `bytes32` encrypted result handles.
- `npm run preflight` checks package pins, generated artifacts, encrypted handle ABI shape, `InEuint64` input shape, absence of `allowPublic`, and deployment readiness.
- Deployment, demo, and submission runbooks exist in `docs/deployment.md`, `docs/demo-runbook.md`, and `docs/submission-checklist.md`.

### What is still broken

- Public deployment address remains pending until a funded deployer key/RPC is configured.

### What is still mocked

- Generated deployment metadata currently represents local `hardhat` with no deployed address.

### What is live

- Local generated ABI/deployment import path and local preflight script.

### Deviations from the original prompt

- None. This hardens the prompt's public deployment requirement.

### Risks before next milestone

- After testnet deployment, rerun `npm run export:frontend`, `npm run preflight`, and the frontend build before recording the demo.

## Benchmark script

### What now works

- `npm run benchmark -w contracts` runs a real local mock full flow for `N=3` and `N=5`.
- `docs/benchmarks.md` now includes measured local mock timings.

### What is still broken

- Public testnet benchmark values are still pending.

### What is still mocked

- Benchmark timings are from Hardhat CoFHE mocks.

### What is live

- Local benchmark script and docs.

### Deviations from the original prompt

- None.

### Risks before next milestone

- Local mock timings are not live network timing estimates; they must not be used in judging narration as public testnet performance claims.

## Demo resilience UI

### What now works

- The frontend has an operation console that shows idle, running, success, and error states for wallet/contract actions.
- Transaction hashes are surfaced while create/join/submit/rank transactions wait for confirmation.
- Async action failures are caught and rendered in the UI instead of disappearing into the console.
- Deal metadata refresh now loads public participant and submitter addresses from the contract.
- Audit timeline can refresh non-sensitive contract events from chain logs.
- Additional frontend tests cover operation error/tx hash rendering and participant/submitter display without bid leakage.

### What is still broken

- Chain-log refresh is untested against a public RPC until deployment exists.

### What is still mocked

- Frontend tests still mock callbacks and do not use a browser wallet.

### What is live

- Local dev UI at `http://localhost:5173`.

### Deviations from the original prompt

- None.

### Risks before next milestone

- Some public RPC providers may limit `fromBlock: 0` event queries. If that happens after deployment, add a deployment block number to generated metadata and query from that block.

## AI handoff documentation

### What now works

- `docs/ai-handoff.md` documents the product intent, architecture, privacy invariants, contract/backend/frontend flows, generated artifacts, testing surface, deployment flow, known limitations, and safe-change rules for future AI agents.
- `AGENTS.md` gives AI coding agents a short entrypoint with non-negotiable privacy constraints and common validation commands.
- `README.md` links the AI/codebase handoff from the deployment and demo readiness section.

### What is still broken

- Nothing known for this documentation milestone.

### What is still mocked

- The documented public deployment state is still pending and generated frontend deployment metadata still points at local `hardhat` with no address.

### What is live

- Local repository documentation.

### Deviations from the original prompt

- None. This milestone directly addresses the request for documentation that explains what has been made and why.

### Risks before next milestone

- Future code changes should update `docs/ai-handoff.md` in the same change so downstream agents do not follow stale architecture or privacy guidance.

## NFT analytics pivot

### What now works

- The frontend is now presented as Parity NFT, a Fhenix-powered private NFT analytics room.
- The live flow uses encrypted holder valuation signals instead of B2B bid copy.
- The same deployed contract and ABI are reused so no redeploy is needed before the hackathon deadline.
- Frontend typecheck, lint, tests, and production build pass after the pivot.
- Backend tests pass after updating sanitized AI interpretation copy for NFT holder signals.

### What is still broken

- A full three-wallet live NFT scenario still needs rehearsal on Sepolia.

### What is still mocked

- Automated tests still mock wallet/browser encryption and use local contract mocks where applicable.

### What is live

- Local frontend at `http://localhost:5173`.
- Local backend at `http://localhost:3001`.
- Sepolia contract metadata is configured in the generated frontend deployment file.

### Deviations from the original prompt

- Contract and ABI function names still use the original deal/bid terminology internally to preserve the already-deployed contract. The UI and demo narrative now map that encrypted `uint64` input to an NFT valuation signal.

### Risks before next milestone

- Judges may see legacy event names such as `BidSubmitted` in the raw ABI or explorer, so narrate them as the deployed primitive carrying encrypted NFT valuation signals.

## Demo readiness status panel

### What now works

- The home hero no longer claims generic testnet readiness when no contract address is configured.
- The system panel now shows backend health, generated deployment network, chain id, deployed contract address, and an explorer link when available.
- Frontend tests cover the readiness fallback and deployed metadata display.
- README status now matches the generated Sepolia deployment metadata.
- `npm run preflight`, `npm run lint`, `npm run typecheck`, `npm run build`, and `npm test` pass after the change.
- `docs/benchmarks.md` records the latest local Hardhat CoFHE mock timings from this verification run.

### What is still broken

- Hosted frontend and backend URLs are still pending.
- A full three-wallet Sepolia rehearsal has not been recorded in this workspace.

### What is still mocked

- Frontend tests still mock wallet/browser encryption and do not exercise live wallet permits.

### What is live

- Sepolia contract metadata is configured for `0x56e39f3fea48c10896799f8f3d23e1b91749090b`.
- Local frontend readiness UI is updated.

### Deviations from the original prompt

- None. This improves public demo clarity without changing the encrypted contract path.

### Risks before next milestone

- Backend health can be offline while contract actions still work; demo narration should distinguish metadata helpers from the privacy-critical on-chain path.

## NFT signal input guardrails

### What now works

- The encrypted NFT signal panel now includes quick demo presets for cautious, base, and bullish holder scores.
- The form normalizes separators such as commas, underscores, and spaces before encryption.
- Empty, fractional, non-numeric, zero, and greater-than-`uint64` inputs are rejected in the browser before the encryption button can run.
- `frontend/src/lib/cofhe.ts` reuses the same validation before calling `Encryptable.uint64`, so non-UI callers get the same guard.
- Focused frontend tests cover preset selection, separator normalization, invalid input blocking, zero rejection, non-whole rejection, and `uint64` overflow rejection.
- Verified on 2026-07-22 with `npm run preflight`, `npm run build`, `npm test`, `npm run typecheck`, and `npm run lint`.

### What is still broken

- Hosted frontend and backend URLs are still pending.
- A full three-wallet Sepolia rehearsal has not been recorded in this workspace.

### What is still mocked

- Frontend tests mock callbacks and do not exercise a real injected wallet, browser CoFHE encryption, or public network transaction.

### What is live

- Local frontend implementation and tests.
- Sepolia contract metadata remains configured for `0x56e39f3fea48c10896799f8f3d23e1b91749090b`.

### Deviations from the original prompt

- None. This is a browser UX guard around the same encrypted `uint64` contract input.

### Risks before next milestone

- Live browser testing should still confirm the CoFHE SDK surfaces permit/encryption errors clearly after the local input passes validation.

## Privacy receipt demo artifact

### What now works

- The focused Room view now shows a privacy receipt after a room is selected.
- The receipt includes public room metadata, ranking status, and only the caller's own revealed rank or percentile when available.
- The receipt explicitly omits raw NFT signals, ciphertext, cross-holder results, medians, averages, and spreads.
- Clipboard copy has a visible fallback message when browser permissions block access.
- Frontend tests cover active-room receipt rendering, copied receipt contents, and clipboard failure feedback.

### What is still broken

- Hosted frontend and backend URLs are still pending.
- A full three-wallet Sepolia rehearsal has not been recorded in this workspace.

### What is still mocked

- Frontend tests use mocked room/result props and mocked clipboard access.
- Tests do not exercise live wallet permits, browser CoFHE encryption, or public network transactions.

### What is live

- Local frontend implementation and tests.
- Sepolia contract metadata remains configured for `0x56e39f3fea48c10896799f8f3d23e1b91749090b`.

### Deviations from the original prompt

- None. This adds a demo-sharing artifact without changing the encrypted contract path or backend/AI payloads.

### Risks before next milestone

- Live demo rehearsal should confirm the copied receipt text is readable in the target screen-share/chat surface.

## Room join id guardrails

### What now works

- The Room join form trims pasted ids and validates them before enabling the join action.
- Join now requires a public `0x`-prefixed 32-byte hex room id, matching the contract's `bytes32` deal id input.
- Malformed, non-hex, short, or long room ids are blocked in the browser before any wallet prompt or contract call.
- `frontend/src/lib/validation.ts` centralizes room-id validation alongside label and NFT signal validation.
- Focused frontend tests cover accepted trimmed ids, invalid room-id blocking, and the Room setup flow still rendering correctly.
- Verified on 2026-07-26 with `npm run preflight`, `npm run build`, `npm test`, `npm run typecheck`, and `npm run lint`.

### What is still broken

- Hosted frontend and backend URLs are still pending.
- A full three-wallet Sepolia rehearsal has not been recorded in this workspace.

### What is still mocked

- Frontend tests mock callbacks and do not exercise a real injected wallet or public network transaction.

### What is live

- Local frontend implementation and tests.
- Sepolia contract metadata remains configured for `0x56e39f3fea48c10896799f8f3d23e1b91749090b`.

### Deviations from the original prompt

- None. This is a browser UX guard around public room metadata and does not change the encrypted contract path.

### Risks before next milestone

- Live demo rehearsal should still confirm pasted room ids from explorer/log surfaces are easy for judges to copy without hidden formatting.
