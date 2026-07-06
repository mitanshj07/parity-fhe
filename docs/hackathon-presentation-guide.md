# Parity Hackathon Presentation Guide

This document is the full presentation companion for Parity. Use it to prepare the pitch deck, live demo, judge answers, and technical explanation.

## One-line pitch

Parity lets vendors compare whether their bid is competitive for the same enterprise contract without revealing any vendor's actual bid to Parity, the buyer, other vendors, the backend, the database, or public chain observers.

## 30-second pitch

Enterprise vendors often want pricing signal before submitting a bid, but sharing raw numbers creates a trust problem. Parity solves that with a private bid benchmarking room. Vendors create or join a public deal tag, encrypt their bid locally in the browser with CoFHE, submit only ciphertext on-chain, and receive only their own encrypted rank or percentile after enough vendors participate. The smart contract computes comparisons over encrypted bids, and the result can be decrypted only by the wallet that owns it.

## 2-minute pitch

Parity is a privacy-preserving bid benchmark for B2B procurement.

The problem is simple: vendors bidding on the same deal want to know if they are too high, too low, or in a reasonable band. But nobody wants to reveal the actual price. If they use a normal marketplace or backend, an operator has to see the numbers. If they use a normal smart contract, the bids become public. In both cases, the core business data leaks.

Parity changes the trust model. The bid is entered locally in the browser and encrypted before it leaves the user's machine. The contract receives an `InEuint64` encrypted value, not a plaintext number. When at least three vendors submit, the contract uses CoFHE operations like encrypted greater-than-or-equal comparisons and encrypted selection to compute each participant's relative rank. The contract grants the encrypted result handle only to the wallet that owns that result. The frontend then uses `decryptForView` so each vendor sees only their own percentile.

The backend is intentionally not in the privacy-critical path. It only stores public deal labels and participant metadata. The AI helper also receives only public label text or a user's own already revealed percentile. A privacy guard rejects fields like bid, price, ciphertext, median, average, and spread before route logic runs.

The demo proves the full path: three wallets join the same deal, each submits an encrypted bid, ranking is triggered, each wallet reveals only its own result, and a cross-wallet read attempt fails with access denied.

## Product narrative

### Problem

Vendors need competitive pricing intelligence, but raw bid data is too sensitive to share.

### Current bad options

- Trust a marketplace or SaaS operator with all bids.
- Use a normal smart contract and expose bids publicly.
- Use manual backchannels, which are risky, unverifiable, and not scalable.
- Avoid sharing entirely and lose useful market signal.

### Parity's answer

Parity gives each vendor private relative signal without central custody of bid data.

### Why this matters

The product creates a new kind of coordination surface: participants can benefit from collective benchmarking without turning the operator into a data honeypot.

## What Parity does

Parity supports this end-to-end workflow:

1. A vendor connects an EVM wallet.
2. A vendor creates or joins a public deal tag, such as `Acme Corp - CRM Renewal - Q3`.
3. Vendors enter bids locally in their own browsers.
4. The browser obtains a CoFHE self permit and encrypts the bid.
5. The frontend submits ciphertext to `Parity.sol`.
6. The contract stores encrypted bids and non-sensitive metadata.
7. After the threshold is reached, any joined participant can trigger encrypted ranking.
8. The contract grants each encrypted result only to the corresponding result owner.
9. Each wallet reveals only its own percentile locally.
10. A cross-wallet read attempt is blocked by contract authorization and CoFHE permissions.

## What is private and what is public

| Data | Private or public | Why |
| --- | --- | --- |
| Raw bid amount | Private | It is encrypted in the browser before being sent anywhere. |
| Encrypted bid handle | Public on-chain ciphertext/handle | The chain sees ciphertext, not the underlying number. |
| Rank and percentile | Private until owner reveal | Stored as encrypted values and permitted only to the owner. |
| Deal label | Public | Participants need a shared coordination tag. |
| Wallet addresses | Public | Normal EVM transaction metadata. |
| Participant and submission counts | Public | Needed to show room progress and threshold status. |
| Contract events | Public | Events are limited to non-sensitive lifecycle data. |
| Backend database | Public metadata only | No bid, rank, percentile, median, average, or spread columns exist. |
| AI endpoint | Sanitized input only | It handles public labels or the caller's already revealed own result. |

## Main features, with how, where, and why

| Feature | What it does | Where to show it | How it works | Why it matters |
| --- | --- | --- | --- | --- |
| Wallet connect | Connects the vendor's EVM wallet. | Home page, top left wallet panel. | `useWallet` requests wallet access and stores connected account/network state. | Every private result is tied to a wallet identity and permit. |
| Network/system gate | Shows whether the app is ready for the target contract/network. | Home page status cards. | Frontend reads generated deployment metadata and checks backend health. | Judges can see whether the demo is live, local, or pending deployment. |
| Deal tag creation | Creates a public benchmark room. | Home page, `Create benchmark room` panel. | Calls `createDeal(label, threshold, maxPool, deadline)` on `Parity.sol`; also stores metadata in Supabase if configured. | Vendors need to coordinate on the same deal without exposing bids. |
| Deal tag normalization | Suggests whether a public label matches an existing label. | Wand button in the deal tag panel. | Backend compares public label words only; sanitized payload is shown in the AI inspector. | Helps vendors avoid duplicate rooms while proving AI never sees private bid data. |
| Join deal | Lets another vendor enter the same benchmark room. | Home page, `Join deal` panel. | Calls `joinDeal(bytes32 dealId)` and records public participant metadata. | Benchmarking only works when multiple vendors join the same deal. |
| Local bid input | Lets a vendor type their price. | `Submit ciphertext` panel. | The value is kept in frontend state and converted to `BigInt` only for local encryption. | The raw number exists only in the user's browser input. |
| Browser encryption | Turns the bid into an encrypted CoFHE input. | `Encryption proof` panel. | `@cofhe/sdk/web` creates a client, gets a self permit, and encrypts `Encryptable.uint64`. | This is the privacy boundary: plaintext does not leave the browser. |
| Ciphertext submission | Sends encrypted bid to the contract. | `Submit ciphertext` and audit timeline. | Frontend calls `submitEncryptedBid(dealId, encryptedBid)`. Contract converts `InEuint64` using `FHE.asEuint64`. | The contract can compute over the value without seeing the value. |
| Threshold gating | Waits until enough vendors submit. | `Computation status` panel. | Contract requires `submittedCount >= threshold` before ranking. | Prevents a one-person or two-person room from revealing too much. |
| Encrypted ranking | Computes relative position without plaintext. | After pressing `Trigger ranking`. | Contract loops over submitters and uses `FHE.gte`, `FHE.select`, `FHE.add`, `FHE.mul`, and `FHE.div`. | This is the core Fhenix/CoFHE value: private computation on encrypted inputs. |
| Owner-only reveal | Shows only the connected wallet's own percentile. | `Caller-owned reveal` panel. | Contract returns only `getMyPercentileHandle`; frontend calls `decryptForView`. | Vendors get useful signal without learning other vendors' numbers. |
| Unauthorized-read proof | Attempts to read another wallet's result. | `Try to break it` panel. | `getPercentileHandleFor` reverts unless `msg.sender == account`. If a handle is not permitted, decrypt fails. | Proves the privacy model is enforced by contract/ACL, not just hidden UI. |
| Privacy proof page | Shows who can see what. | Top nav, `Proof` page. | Static explanation backed by contract events, schema, and sanitized AI payload. | Gives judges a fast privacy audit surface during demo latency. |
| Metadata-only database | Stores public coordination data. | `Proof` page database proof. | Supabase schema has deal tags and participants only. | Avoids creating a centralized bid database. |
| AI payload inspector | Shows exactly what the backend AI helper received. | Home and Proof pages. | Backend returns `sanitizedPayload`; privacy guard rejects private fields. | Makes the AI feature safe and inspectable. |
| Audit timeline | Shows non-sensitive lifecycle events. | Home and Room pages. | Frontend indexes contract events like `DealCreated`, `VendorJoined`, `BidSubmitted`, `RankingTriggered`. | Judges can follow the transaction story without exposing bid data. |
| Demo mode | Loads the judge scenario label. | Top nav, `Demo` page. | Prefills `Acme Corp - CRM Renewal - Q3` without faking encryption or transactions. | Helps run a clean live presentation under time pressure. |

## Architecture explanation

```mermaid
flowchart TD
    A["Vendor browser"] --> B["Wallet and CoFHE permit"]
    B --> C["@cofhe/sdk/web encryptInputs"]
    C --> D["Encrypted bid InEuint64"]
    D --> E["Parity.sol"]
    E --> F["Encrypted pairwise ranking"]
    F --> G["Owner-permitted result handle"]
    G --> H["decryptForView in browser"]
    A --> I["Fastify backend"]
    I --> J["Supabase metadata only"]
    I --> K["AI helper with privacy guard"]
```

### Privacy-critical path

The privacy-critical path is:

`browser input -> CoFHE browser encryption -> encrypted contract input -> encrypted ranking -> owner-permitted encrypted handle -> local decryptForView`

The backend is outside this path.

### Why a normal smart contract is not enough

A normal Solidity contract would need plaintext bids to compare them. Once a plaintext bid enters a public chain, it is visible to everyone. Parity uses CoFHE so the contract can compare encrypted values instead.

### Why a normal backend is not enough

A backend can keep numbers hidden from the public, but the operator still becomes trusted infrastructure. Parity removes that trust requirement from the bid and result path.

### Why CoFHE is the right tool

Parity needs three things at the same time:

- Encrypted user inputs.
- Computation over encrypted values.
- Selective reveal of only the result owner's output.

CoFHE provides all three.

## Smart contract explanation

Contract: `contracts/contracts/Parity.sol`

### Deal creation

`createDeal` creates a room with a public label, threshold, and max pool.

Important checks:

- Empty labels are rejected.
- Threshold must be at least 3.
- Max pool must be at least threshold and no more than 8.
- Optional submission deadline must be in the future.
- Deal ID is `keccak256(bytes(label))`.

Why this exists: the public label is the coordination anchor, and threshold/max pool prevent weak privacy pools.

### Joining

`joinDeal` adds a wallet to the participants list.

Important checks:

- Deal must exist.
- Ranking must not already be triggered.
- Wallet cannot join twice.
- Pool cannot be full.
- Deadline cannot be passed.

Why this exists: only joined vendors can submit and trigger ranking.

### Encrypted bid submission

`submitEncryptedBid` accepts `InEuint64`.

Flow:

1. Require the wallet to have joined.
2. Reject duplicate submissions.
3. Reject late submissions.
4. Convert input with `FHE.asEuint64`.
5. Store encrypted bid.
6. Grant contract access with `FHE.allowThis`.
7. Emit `BidSubmitted` without the amount.

Why this exists: the contract receives encrypted input only and emits no sensitive data.

### Ranking

`triggerRanking` runs after the threshold is reached.

For each submitter, the contract compares that vendor's encrypted bid against every other submitted encrypted bid:

```solidity
ebool ge = FHE.gte(d.encryptedBids[pi], d.encryptedBids[pj]);
euint8 inc = FHE.select(ge, one, zero);
rank = FHE.add(rank, inc);
```

Then it computes percentile:

```solidity
euint16 pct16 = FHE.div(FHE.mul(rank16, hundred), denominator);
```

The result is stored as encrypted rank and encrypted percentile.

Why this exists: the contract can produce a useful competitive signal without opening the underlying bids.

### Result permission

For each result:

- `FHE.allowThis` lets the contract keep the encrypted value.
- `FHE.allow(result, pi)` grants the result owner access.
- `getPercentileHandleFor` reverts if `msg.sender != account`.

Why this exists: another wallet cannot fetch and decrypt your result.

## Frontend explanation

Frontend: `frontend/src`

### Home page

Use the Home page for the main demo. It shows:

- Wallet connect.
- Network gate.
- System status.
- Create benchmark room.
- Join room.
- Deal information.
- Encrypted bid submission.
- Encryption proof.
- Computation status.
- Caller-owned reveal.
- Unauthorized-read proof.
- AI payload inspector.
- Audit timeline.
- Three-wallet demo guidance.

### Deal room page

Use the Room page when you want a focused view of one selected room. It removes some setup panels and keeps:

- Deal info.
- Current operation status.
- Bid submission.
- Encryption proof.
- Ranking trigger.
- Result reveal.
- Unauthorized-read proof.
- Audit timeline.

### Proof page

Use the Proof page when the transaction is waiting or judges ask about privacy. It shows:

- Who sees what.
- Metadata-only schema.
- No sensitive contract events.
- AI payload inspector.

### Demo page

Use the Demo page before the live flow. It loads the standard scenario:

`Acme Corp - CRM Renewal - Q3`

It does not fake encryption or transactions. It only helps you avoid mistyping the scenario.

## Backend explanation

Backend: `backend/src`

The backend exists for public coordination and safe helper UX. It is not trusted with private bid data.

### Routes

| Route | Purpose | Private data allowed? |
| --- | --- | --- |
| `GET /health` | Health check | No body |
| `GET /api/deal-tags` | List public deal tags | No |
| `POST /api/deal-tags` | Store public deal metadata | No |
| `POST /api/deal-tags/:dealId/join` | Store public participant metadata | No |
| `POST /api/ai/normalize-tag` | Compare public label text | No |
| `POST /api/ai/interpret-result` | Interpret caller's own revealed result | Only user's own already revealed rank/percentile |

### Privacy guard

Before route validation, the server scans request bodies and rejects forbidden private fields. Examples of rejected keys:

- `bid`
- `amount`
- `price`
- `encryptedBid`
- `ciphertext`
- `median`
- `average`
- `spread`
- `allPercentiles`
- `otherUserPercentile`

Why this exists: even accidental private payloads are blocked before business logic.

## Database explanation

Database: `docs/supabase.sql`

Tables:

- `deal_tags`
- `deal_tag_participants`

There are intentionally no columns for:

- bid
- encrypted bid
- rank
- percentile
- median
- average
- spread
- all participant results

Why this exists: Supabase is only a discovery and coordination layer, not a private data store.

## Demo story

Use three wallets:

- Vendor A: `1250000`
- Vendor B: `980000`
- Vendor C: `1780000`

Expected relative outcome:

- Vendor B sees a low percentile.
- Vendor A sees a middle percentile.
- Vendor C sees a high percentile.

Do not promise exact illustrative values unless you know the deployed formula and pool size. With three strict values, the implemented rank formula naturally produces low/middle/high style percentiles.

## Live demo steps

1. Open Parity.
2. Connect Wallet A.
3. Load or type `Acme Corp - CRM Renewal - Q3`.
4. Create benchmark room with threshold `3` and max pool `5`.
5. Open Wallet B and Wallet C in separate browser profiles or sessions.
6. Join the same deal ID from each wallet.
7. Submit Vendor A bid.
8. Show the encryption proof steps.
9. Submit Vendor B and Vendor C bids.
10. Show `3/3` threshold reached.
11. Trigger ranking.
12. Reveal Wallet A's own result.
13. Switch wallets and reveal each wallet's own result.
14. Paste Vendor A's address into Wallet B's unauthorized-read panel.
15. Click `Attempt read`.
16. Show `Access Denied`.
17. Open Proof page and summarize who sees what.

## Five-beat fast demo

Use this if the judging slot is short:

1. Three wallets join the same public deal tag.
2. Each bid is encrypted locally before transaction submission.
3. The contract receives ciphertext and computes encrypted ranking after threshold.
4. Each wallet reveals only its own percentile.
5. A cross-wallet read attempt fails.

## Slide-by-slide deck outline

### Slide 1: Title

Title: `Parity`

Subtitle: `Private B2B bid benchmarking with Fhenix CoFHE`

Say:

Parity helps vendors learn whether their bid is competitive without revealing the bid itself.

Show:

- Product logo/name.
- One-line pitch.
- Team `primeT`.
- Event `FHE BUIDL Mumbai`.

### Slide 2: Problem

Title: `Bids are too sensitive to benchmark`

Message:

Vendors need market signal, but raw pricing data is confidential.

Say:

Today, a vendor has to choose between flying blind or trusting an intermediary with sensitive pricing data.

Show:

- Vendor A, B, C.
- Same deal, different private prices.
- A red "do not reveal raw bid" signal.

### Slide 3: Why Existing Systems Fail

Title: `Public chains reveal too much. Backends require trust.`

Message:

Normal smart contracts cannot compare private values. Normal SaaS tools become data custodians.

Say:

The reason this is hard is that comparison usually needs plaintext. Parity keeps the comparison useful while keeping the input encrypted.

Show:

- Public chain: transparent but leaks bids.
- Backend: private from public but trusted operator sees data.
- Parity: encrypted computation and selective reveal.

### Slide 4: Solution

Title: `A private benchmark room`

Message:

Create a deal tag, submit encrypted bids, reveal only your own result.

Say:

The deal tag is public because vendors need coordination. The bid and result stay private.

Show:

- Create/join room.
- Encrypt bid.
- Trigger ranking.
- Reveal mine.

### Slide 5: User Flow

Title: `From bid to private percentile`

Message:

The raw bid never leaves the browser.

Say:

When the user enters a bid, the browser gets a CoFHE permit, encrypts the value, and sends only the encrypted input to the contract.

Show:

`Browser -> CoFHE encryption -> Parity.sol -> encrypted rank -> decryptForView`

### Slide 6: Contract Core

Title: `Encrypted comparison on-chain`

Message:

The contract ranks bids with encrypted comparisons.

Say:

For each pair of submitted bids, the contract uses `FHE.gte` and `FHE.select` instead of branching on plaintext.

Show:

Small code snippet:

```solidity
ebool ge = FHE.gte(d.encryptedBids[pi], d.encryptedBids[pj]);
euint8 inc = FHE.select(ge, one, zero);
rank = FHE.add(rank, inc);
```

### Slide 7: Selective Reveal

Title: `Only the owner can reveal`

Message:

Each encrypted result handle is permitted only for its wallet owner.

Say:

This is not just hiding UI. The contract refuses cross-wallet handle reads, and CoFHE permissions prevent unauthorized decryption.

Show:

- Wallet A can reveal Wallet A.
- Wallet B cannot reveal Wallet A.
- Unauthorized-read panel screenshot.

### Slide 8: Backend Privacy

Title: `The backend is metadata only`

Message:

The backend never receives bids.

Say:

Supabase stores deal labels and participant membership. The schema has no bid, rank, percentile, median, average, or spread columns.

Show:

- `deal_tags`
- `deal_tag_participants`
- No sensitive columns.

### Slide 9: AI Safety

Title: `AI helper, sanitized by design`

Message:

AI receives public labels or the caller's own revealed result only.

Say:

The AI endpoint is deliberately small. It helps normalize public deal labels and explain your own percentile, but request bodies with private fields are rejected before route logic.

Show:

- AI payload inspector.
- Rejected field examples.

### Slide 10: Live Demo

Title: `Demo: three vendors, one private benchmark`

Message:

Show the actual product.

Say:

I will create a deal room, submit three encrypted bids, trigger ranking, reveal only my result, and then attempt an unauthorized read.

Show:

- Live app.
- Browser profiles/wallets ready.

### Slide 11: Impact

Title: `Private collaboration without a trusted operator`

Message:

Parity turns sensitive commercial data into useful private signal.

Say:

This pattern is bigger than bid benchmarking. The same primitive can support private auctions, salary bands, supplier pricing, risk pools, and confidential analytics.

Show:

- Procurement.
- Vendor intelligence.
- Private analytics.
- Marketplace trust.

### Slide 12: Roadmap

Title: `What comes next`

Message:

From hackathon MVP to production-grade private benchmarking.

Say:

Next steps are public testnet hardening, larger pool analysis, better anti-collusion controls, stronger identity gates, and buyer/vendor workflow integrations.

Show:

- Live deployment.
- Benchmarks.
- Anti-sybil checks.
- Organization accounts.
- Compliance exports with no private bid leakage.

## Full speaker notes by section

### Opening

Hello everyone, I am presenting Parity, a private B2B bid benchmarking room built with Fhenix CoFHE.

The idea is simple: if three vendors are bidding on the same enterprise deal, each vendor wants to know whether their price is competitive. But the exact bid is sensitive. Parity gives them relative signal without revealing the underlying numbers.

### Problem

In procurement, pricing is one of the most sensitive pieces of commercial data. Vendors do not want competitors, buyers, marketplaces, or infrastructure providers to see the actual bid. But without any benchmark, vendors are often guessing.

The usual approaches are not satisfying. A normal backend can hide data from the public, but the operator still sees everything. A normal public smart contract is transparent, but that transparency leaks the bids. Parity is built to avoid both problems.

### Solution

Parity uses a public deal tag for coordination and encrypted computation for bids. The deal label is public, because participants need to find the same room. But the bid is encrypted in the browser before it leaves the user's machine.

The contract receives encrypted bids, computes encrypted ranks and percentiles, and grants each result only to its owner. The user decrypts only their own result locally.

### Technical core

The key contract function is `triggerRanking`. After at least three vendors submit, the contract compares encrypted bids pairwise. It uses `FHE.gte` to compare encrypted bid values and `FHE.select` to update encrypted rank without exposing a plaintext branch.

The result is still encrypted. The contract grants access to the result owner with CoFHE permissions. A different wallet cannot fetch another vendor's handle through the public view function, and even if it could get a handle, it would not have the right permit to decrypt it.

### Backend and AI

The backend is intentionally boring from a privacy perspective. It stores public metadata only: deal tags and participant records. The database schema does not contain bid or result columns.

The AI helper is also constrained. It can normalize public label text and interpret the user's own already revealed result. The backend has a privacy guard that rejects private field names before route logic.

### Demo setup

For the demo, I use three vendors bidding on `Acme Corp - CRM Renewal - Q3`. Each wallet submits a different bid. The UI shows the encryption steps, the ciphertext handle, the threshold status, the ranking trigger, and the local reveal.

The most important proof is the unauthorized-read panel. I try to read another wallet's result, and the app returns access denied. That shows the privacy model is enforced by contract and permissions, not by presentation.

### Closing

Parity demonstrates a real FHE use case where the value comes directly from private computation. We are not just hiding data after collection. We are designing the system so the sensitive bid never has to be collected in plaintext at all.

## Judge Q&A prep

### What exactly is encrypted?

Raw bids are encrypted as `InEuint64`. The contract stores encrypted bids, encrypted ranks, and encrypted percentiles. Only the owner can reveal their own result.

### What is not encrypted?

Deal labels, wallet addresses, participant counts, submission counts, event names, and transaction timing are public.

### Can Parity see the bids?

No. The frontend encrypts the bid before submission. The backend does not receive the bid, and the contract receives only encrypted input.

### Can another vendor see my result?

No. The result handle getter checks `msg.sender == account`, and CoFHE permissions are granted only to the result owner.

### Why is the threshold minimum 3?

A one-person or two-person room leaks too much relative information. A threshold of at least three gives a basic privacy floor for a hackathon MVP.

### Why max pool 8?

The current ranking algorithm is pairwise and scales roughly with `N^2`. The MVP caps the pool to keep demo complexity and computation predictable.

### Why not reveal averages or medians?

Aggregates can leak more than users expect, especially in small pools. Parity reveals only each user's own relative result.

### Why use percentiles instead of exact ranks?

Percentiles are easier for vendors to interpret and can be framed as commercial guidance. The contract also stores encrypted rank if needed.

### Is this production-ready?

No. It is a hackathon MVP. Production would need deeper economic design, identity controls, anti-collusion protections, live latency hardening, audits, and compliance review.

### What happens if a vendor lies about being in the deal?

The MVP uses wallet participation and public deal tags. A production version would add organization verification, invite controls, buyer attestation, or credential gating.

### Could vendors collude to infer someone else's bid?

Small pools always carry inference risk. Parity reduces direct data leakage, but production versions should increase thresholds, limit repeat probing, use identity gates, and add anti-collusion rules.

### Why use Fhenix?

The use case requires encrypted inputs, encrypted comparison, encrypted result storage, and selective reveal. Fhenix CoFHE supports this pattern directly.

### Why is AI included?

Only as a safe helper: public label normalization and explanation of a user's own revealed result. It is not part of the private computation path.

### What is the main innovation?

Parity turns private commercial bids into useful relative benchmarks without requiring a trusted operator or public plaintext disclosure.

## Suggested demo narration

Use this while clicking:

1. "I am creating a public deal tag. This label is public because vendors need to coordinate."
2. "Now I enter the bid. This is the last moment the number exists as plaintext, and it is local to this browser."
3. "The CoFHE SDK creates or loads a self permit and encrypts the value."
4. "The transaction sends ciphertext to the contract. Notice that the audit event says bid submitted, but it does not include the amount."
5. "After three vendors submit, the threshold is reached."
6. "Now the contract runs encrypted pairwise ranking. It compares ciphertext to ciphertext."
7. "I reveal my own result using `decryptForView`."
8. "Now I will try to read another wallet's result."
9. "Access denied. That is the core proof: privacy is enforced by contract authorization and CoFHE permissions."
10. "Finally, the Proof page shows that the backend and database only contain public metadata."

## Backup narration if the network is slow

If ranking or decryption takes longer than expected:

"While this transaction confirms, I will show the privacy proof surface. The important thing to notice is that the backend is not in the sensitive path. The database only stores public deal metadata and participant membership. There are no bid or result columns. The AI payload inspector also shows the exact sanitized data sent to helper endpoints."

Then return to the result reveal after confirmation.

## What to emphasize to judges

- This is an FHE-native use case, not a generic app with encryption added at the edge.
- The raw bid does not leave the browser.
- The contract computes over encrypted bids.
- Results are owner-permitted.
- The backend is deliberately kept out of the privacy-critical path.
- The demo includes an adversarial unauthorized-read attempt.

## What not to overclaim

- Do not claim production readiness.
- Do not claim the system prevents all inference in tiny pools.
- Do not claim deal labels or wallet addresses are private.
- Do not claim AI sees encrypted data or performs the ranking.
- Do not claim exact public testnet timing until measured.

## Roadmap

### Near-term

- Deploy and verify on a supported public testnet.
- Record live timings for 3, 5, and 8 participants.
- Polish demo video and pitch deck.
- Rehearse the unauthorized-read flow.

### Product hardening

- Organization-level accounts.
- Invite-only rooms.
- Buyer or third-party deal attestations.
- Minimum pool size policies by deal category.
- Anti-sybil and anti-collusion controls.
- Safer result buckets for small pools.

### Technical hardening

- Contract audit.
- Better retry and progress handling for CoFHE latency.
- Production Supabase RLS policies and write restrictions.
- Deployment monitoring.
- Error analytics that never log private fields.

## File map for technical questions

| Topic | File |
| --- | --- |
| Main contract | `contracts/contracts/Parity.sol` |
| Contract deploy script | `contracts/scripts/deploy.ts` |
| Frontend app orchestration | `frontend/src/App.tsx` |
| Browser CoFHE client | `frontend/src/lib/cofhe.ts` |
| Deal creation UI | `frontend/src/components/DealTagCreator.tsx` |
| Bid submission UI | `frontend/src/components/BidSubmissionPanel.tsx` |
| Encryption proof UI | `frontend/src/components/EncryptionVisualizer.tsx` |
| Result reveal UI | `frontend/src/components/ResultReveal.tsx` |
| Unauthorized-read UI | `frontend/src/components/UnauthorizedReadDebugger.tsx` |
| Privacy proof UI | `frontend/src/components/PrivacyProofPanel.tsx` |
| Backend server and privacy hook | `backend/src/server.ts` |
| Request validation and privacy guard | `backend/src/lib/validation.ts` |
| AI helper logic | `backend/src/lib/ai.ts` |
| Supabase schema | `docs/supabase.sql` |
| Demo runbook | `docs/demo-runbook.md` |
| Deployment steps | `docs/deployment.md` |
| Benchmarks | `docs/benchmarks.md` |

## Final closing line

Parity shows how FHE can make competitive collaboration possible in markets where the raw data is too sensitive to ever centralize.
