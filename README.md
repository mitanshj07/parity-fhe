# Parity NFT

## Executive summary

Parity NFT is a private NFT analytics room built for FHE BUIDL Mumbai by team primeT. Holders submit encrypted collection valuation signals and learn only their own percentile without anyone, including Parity, seeing the raw number.

## Current status

- Contract metadata is configured for Sepolia (`chainId 11155111`).
- Contract address: `0x56e39f3fea48c10896799f8f3d23e1b91749090b`.
- Explorer: https://sepolia.etherscan.io/address/0x56e39f3fea48c10896799f8f3d23e1b91749090b.
- Hosted frontend and backend URLs are still pending.
- The local app shows contract readiness, configured network id, backend health, and a contract explorer link in the system panel.
- Wallet write actions stay locked until the connected wallet matches the configured contract chain.
- The encrypted NFT signal form now validates positive whole-number `uint64` inputs before browser encryption and includes quick demo score presets.
- The Room join form validates pasted room ids as public 32-byte hex values before any wallet or contract call.
- The Room view now includes a privacy-safe demo progress checklist that points judges to the next action using only public room counts and the caller-owned reveal state.
- The Room view can generate a copyable privacy receipt with public room metadata plus only the caller's locally revealed result.

## What Parity does

Holders create or join a public collection signal, encrypt their private NFT valuation in the browser with the current `@cofhe/sdk` client, submit only ciphertext to a Fhenix-compatible smart contract, and receive only their own encrypted rank or percentile after the threshold is reached.

The app has two working entry points:

- **Home** is the full judge-facing walkthrough with wallet, network, system status, proof panels, and demo helpers.
- **Room** is the focused execution view. It now includes room setup controls when no collection is active, validates pasted public room ids before joining, then switches into bid submission, encrypted computation, result reveal, unauthorized-read proof, audit refresh, and a sanitized privacy receipt.
- The Room progress checklist gives the demo operator a live next-step cue without reading or exporting raw valuation signals, ciphertext, cross-holder results, or aggregates.

## What is encrypted

- Raw NFT valuation signals submitted as `InEuint64`.
- Pairwise comparisons between encrypted holder signals.
- Per-vendor ranks.
- Per-vendor percentiles before local user-only decryption.

## What is not encrypted

- Deal labels.
- Participant addresses.
- Participant and submission counts.
- Non-sensitive events.
- Deployment metadata.

## NFT signal guardrails

The signal field stays local until encryption. The UI now offers cautious, base, and bullish demo presets, normalizes separators such as commas or spaces, and blocks empty, fractional, zero, non-numeric, or greater-than-`uint64` values before the CoFHE encryption step. The same validation also runs inside the CoFHE helper before creating `Encryptable.uint64`, so non-UI callers cannot bypass the browser form guard.

## Privacy receipts

The Room view now produces a judge-friendly receipt after a room is selected. It includes only public coordination metadata, ranking status, and the connected wallet's own revealed rank or percentile when available. The receipt explicitly omits raw NFT signals, ciphertext, cross-holder results, medians, averages, and spreads, and it is copied from the browser UI only.

## Demo progress checklist

The Room view shows six milestones for a live judge flow: room selection, cohort threshold, encrypted signal threshold, ranking, own-result reveal, and receipt readiness. The progress state is derived from public room metadata plus the connected wallet's own local reveal state; it does not introduce any backend call, database column, AI payload, or public contract read for private bid/result data.

## Room join guardrails

Room ids are public `bytes32` identifiers derived from public collection labels. The join form trims pasted values, requires a `0x` prefix, rejects non-hex characters, and blocks short or long ids before a wallet prompt or contract call can start. This keeps demo recovery predictable without adding any private signal data to the UI, backend, or database.

## Architecture

```mermaid
flowchart TD
    U["Holder Wallet Browser"] --> SDK["@cofhe/sdk/web"]
    SDK --> ENC["Client-side encryption and permits"]
    ENC --> RPC["Public testnet RPC"]
    RPC --> C["Parity.sol using FHE.sol"]
    C --> ACL["CoFHE ACL and permit checks"]
    C --> COP["CoFHE coprocessor and threshold network"]
    C --> EVT["Non-sensitive events"]
    U --> UI["React UI"]
    UI --> B["Fastify backend"]
    B --> S["Supabase metadata only"]
    B --> AI["AI endpoint with strict sanitization"]
    UI --> VIEW["decryptForView for caller-owned handle"]
    VIEW --> U
```

The privacy-critical path is independent of the backend: wallet -> `@cofhe/sdk/web` -> encrypted input -> contract -> encrypted ranking -> ACL-permitted handle -> `decryptForView` -> local UI.

## Why Fhenix CoFHE is required

Parity needs encrypted comparison and selective reveal. Normal smart contracts can compare NFT valuation signals only after numbers become public; normal backend systems require a trusted operator. CoFHE lets the contract compute rank and percentile over ciphertext and grant decryption access only to the wallet that owns a result.

## Live re-verification log

Checked on July 1, 2026.

| Item | Live result | Implementation choice |
| --- | --- | --- |
| Official compatibility table | Docs list `@fhenixprotocol/cofhe-contracts@0.1.3`, `@cofhe/sdk@0.5.2`, and plugin packages at `0.5.2`. | npm has newer stable versions, so this repo pins current npm `latest` releases. |
| npm packages | `@fhenixprotocol/cofhe-contracts@0.1.4`, `@cofhe/sdk@0.6.0`, `@cofhe/hardhat-plugin@0.6.0`, `@cofhe/foundry-plugin@0.6.0`, `@cofhe/mock-contracts@0.6.0`. | Contracts use `@fhenixprotocol/cofhe-contracts@0.1.4`; app/test tooling uses CoFHE `0.6.0`. |
| `FHE.sol` import | Current docs still show `import '@fhenixprotocol/cofhe-contracts/FHE.sol';`. | Contract uses that import. |
| Supported public testnets | Sepolia, Arbitrum Sepolia, and Base Sepolia with API version `v1`. | Generated deployment metadata currently targets Sepolia. |
| `@cofhe/react` | A package exists at `0.6.0`, but the official React quick start still says the React helper is in development. | Frontend does not depend on `@cofhe/react`; it uses `@cofhe/sdk/web` directly. |
| Browser examples | Current client setup docs connect the SDK to viem-shaped `PublicClient` and `WalletClient`; adapters exist for other stacks. | Frontend uses viem directly. |
| Hardhat plugin | `@cofhe/hardhat-plugin@0.6.0` peers on `hardhat@^2`. | Contracts use Hardhat 2, not Hardhat 3. |

Sources re-checked:

- https://cofhe-docs.fhenix.zone/get-started/introduction/compatibility
- https://cofhe-docs.fhenix.zone/client-sdk/introduction/overview
- https://cofhe-docs.fhenix.zone/client-sdk/quick-start/hardhat
- https://cofhe-docs.fhenix.zone/client-sdk/quick-start/react
- https://cofhe-docs.fhenix.zone/client-sdk/guides/client-setup
- https://cofhe-docs.fhenix.zone/client-sdk/guides/decrypt-to-view
- https://cofhe-docs.fhenix.zone/fhe-library/reference/fhe-sol/overview
- https://cofhe-docs.fhenix.zone/fhe-library/reference/fhe-sol/type-conversion
- https://cofhe-docs.fhenix.zone/fhe-library/reference/fhe-sol/arithmetic
- https://cofhe-docs.fhenix.zone/fhe-library/reference/fhe-sol/comparison
- https://cofhe-docs.fhenix.zone/fhe-library/reference/fhe-sol/access-control
- https://github.com/FhenixProtocol/cofhe-hardhat-starter
- https://github.com/FhenixProtocol/cofhe-foundry-starter
- https://github.com/FhenixProtocol/cofhesdk

## Smart contract

- Network: Sepolia (`eth-sepolia`, chain id `11155111`).
- Contract address: `0x56e39f3fea48c10896799f8f3d23e1b91749090b`.
- Explorer link: https://sepolia.etherscan.io/address/0x56e39f3fea48c10896799f8f3d23e1b91749090b.

## Frontend

- Live URL: pending deployment.
- Local URL: `http://localhost:5173`.

## Backend

- Live URL: pending deployment.
- Local URL: `http://localhost:3001`.

## Supabase privacy model

Supabase stores deal-tag metadata and participant membership only. There are no bid, encrypted bid, rank, percentile, average, median, spread, or result columns in the schema.

## AI privacy model

AI routes accept public label strings or the requester's already-revealed own rank or percentile. The backend rejects request bodies containing bid, price, ciphertext, cross-vendor result, median, average, or spread fields before any optional AI call.

## Demo flow

1. Open three isolated wallet sessions for Holder A, Holder B, and Holder C.
2. Connect all three to the selected supported testnet.
3. Create or join `Pudgy Penguins - Floor Confidence - Q3`.
4. Enter each NFT valuation signal locally in its own browser session.
5. Watch client-side encryption progress and submit ciphertext on-chain.
6. Trigger ranking when the threshold reaches `3/3`.
7. Reveal only each wallet's own percentile.
8. Copy the Room privacy receipt to show a shareable summary without private signal data.
9. Run the unauthorized-read panel from Holder B against Holder A and show the ACL/permit failure.
10. Show the Supabase and AI proof panels to demonstrate no private valuation data entered those layers.

## Local development

```bash
npm install
npm run compile:contracts
npm run preflight
npm run build
npm test
```

Recommended full local check before a demo or PR:

```bash
npm run preflight
npm run build
npm test
npm run typecheck
npm run lint
```

To run the app locally, start the backend and frontend in separate terminals:

```bash
npm run dev:backend
npm run dev:frontend
```

Open `http://localhost:5173`, connect a browser wallet, and switch it to the configured chain shown in the network panel before creating or joining a room.

Fast demo path:

1. Start the backend and frontend.
2. Use **Home** to confirm backend health, contract address, and target chain.
3. Open **Room** and create or join a collection room while following the demo progress checklist.
4. Paste only a full public `bytes32` room id when joining an existing room.
5. Pick a demo score preset or enter a positive whole-number NFT signal after the wallet is connected to the configured chain.
6. Trigger ranking at the threshold, reveal the connected wallet's own result, copy the privacy receipt, then run the unauthorized-read proof.

Contracts:

```bash
cd contracts
npm run compile
npm test
```

Backend:

```bash
cd backend
npm run dev
npm test
```

Frontend:

```bash
cd frontend
npm run dev
npm test
```

## Testing

The repo includes contract tests for deal lifecycle, encrypted bid acceptance, ranking, tie handling, ACL intent, and event privacy; backend tests for schema validation and forbidden private fields; and frontend tests for the wallet gate, room-id validation, NFT signal input validation, encryption progress, reveal, unauthorized-read, backend fallback, and sanitized AI inspector states.

## Benchmarks

See [docs/benchmarks.md](docs/benchmarks.md). Local mock timings are recorded; live Sepolia timings still need a full three-wallet rehearsal.

## Deployment and demo readiness

- AI/codebase handoff: [docs/ai-handoff.md](docs/ai-handoff.md)
- Deployment steps: [docs/deployment.md](docs/deployment.md)
- Demo runbook: [docs/demo-runbook.md](docs/demo-runbook.md)
- Hackathon presentation guide: [docs/hackathon-presentation-guide.md](docs/hackathon-presentation-guide.md)
- Read-aloud speech script: [docs/hackathon-speech-script.md](docs/hackathon-speech-script.md)
- Submission checklist: [docs/submission-checklist.md](docs/submission-checklist.md)

## Known limitations

- Deal labels are public metadata.
- Participant addresses and counts are public.
- Event emissions and transaction timing are public.
- Revealing your own result leaks your own ordinal position to you.
- Small pools leak more relative information than large pools.
- Browser permit storage is sensitive and must be treated like a secret.
- This is a hackathon MVP and is not production-grade.

## What "live" means here

The current live contract target is Sepolia. The target submission build still needs hosted frontend/backend URLs plus a rehearsed three-wallet flow using real encrypted transactions. It is not a mainnet or production compliance system.

## Runtime guardrails

- Contract writes are disabled when the wallet is disconnected, the contract address is missing, or the wallet chain does not match the configured deployment chain.
- Existing-room joins are disabled until the pasted room id is a complete public `bytes32` hex value.
- Local NFT signal input is normalized and rejected before encryption unless it is a positive whole-number value that fits the contract's `uint64` encrypted input.
- The frontend submits only encrypted `InEuint64` inputs to the contract.
- Privacy receipts include only public room metadata and the caller-owned revealed result; they do not include raw signals, ciphertext, aggregates, or cross-holder results.
- Backend metadata routes and AI routes remain outside the privacy-critical encrypted ranking path.
- The AI payload inspector should show only public labels or the caller's already-revealed own result.

## Security notes

The contract never accepts plaintext valuation signals, never calls `FHE.allowPublic` on private inputs/ranks/percentiles, and grants result permissions only to the contract and the result owner. Backend and AI are deliberately outside the privacy-critical path.

## Hackathon submission info

- Event: FHE BUIDL Mumbai, powered by Fhenix and organized by SponFest.
- Track: DeFi / Analytics.
- Team: primeT.
- Mandatory deliverables: GitHub repository link, demo video, and pitch deck.
- Current deviation from the submitted prompt: package versions moved forward from the docs compatibility table baseline. The implementation follows npm `latest` while preserving documented imports, SDK entrypoints, viem client setup, and supported networks.
