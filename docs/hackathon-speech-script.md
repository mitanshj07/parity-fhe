# Parity Hackathon Speech Script

Use this as your read-aloud script. It is written for a 3 to 4 minute pitch plus a live demo.

## Short opener

Hi everyone, I am presenting Parity, a private B2B bid benchmarking room built for FHE BUIDL Mumbai.

The problem is that vendors bidding on the same enterprise contract want to know if their price is competitive, but their actual bid is highly sensitive. They do not want competitors, the buyer, a SaaS operator, a backend, or a public chain observer to see the number.

Parity gives vendors relative pricing signal without revealing the raw bid.

## Main pitch

Here is the flow.

A vendor connects a wallet and creates or joins a public deal tag, for example `Acme Corp - CRM Renewal - Q3`. The tag is public because participants need a way to coordinate on the same deal.

The private part is the bid. The vendor types the bid locally in the browser. Before it leaves the browser, the frontend uses the CoFHE SDK to create a permit and encrypt the value as an encrypted `uint64`. The smart contract receives only ciphertext.

After enough vendors submit, the contract triggers ranking. This is where Fhenix matters. A normal smart contract would need plaintext bids to compare them. Parity instead uses encrypted comparison with CoFHE. The contract compares encrypted bid to encrypted bid and computes an encrypted rank and percentile.

Then the contract grants each encrypted result only to the wallet that owns it. The user calls reveal, and the frontend uses `decryptForView` so the result is decrypted locally for that wallet only.

The backend is not trusted with private bid data. It stores only public deal metadata and participant records. The database has no bid columns, no rank columns, no percentile columns, and no average or median columns.

The AI helper is also privacy-scoped. It can normalize public deal labels and explain the caller's own already revealed result, but the backend rejects fields like bid, price, ciphertext, median, average, and spread before route logic runs.

So the core promise is this: Parity can tell a vendor whether their bid is low, middle, or high in a private benchmark room, without anyone else seeing the bid.

## Live demo narration

Now I will show the product.

First, I connect a wallet. This wallet represents Vendor A.

Next, I create a benchmark room with the public label `Acme Corp - CRM Renewal - Q3`. I am using a threshold of 3, which means ranking cannot happen until three vendors submit.

Now I enter Vendor A's bid. This number is still local to the browser. When I click encrypt and submit, the CoFHE SDK gets a self permit, encrypts the input, and sends only ciphertext to the contract.

Here in the encryption proof panel, you can see the steps: plaintext local, permit ready, encrypting input, ciphertext ready, and transaction submitted.

I repeat the same flow for Vendor B and Vendor C in separate wallet sessions.

Now the room has reached 3 out of 3 submissions, so I trigger ranking. The contract runs encrypted pairwise comparisons. It uses encrypted operations rather than opening the bids.

Now I reveal my own result. This uses `decryptForView`, and it only works for the connected wallet's permitted result handle.

The key proof is the next step. I will try to read another vendor's result. I paste the target wallet address into the unauthorized-read panel and click attempt read.

It returns access denied. That means this is not just hidden in the UI. The read fails at the contract and permission boundary.

Finally, I will open the Proof page. This table shows who sees what. Vendors see their own percentile, but not raw bids or all percentiles. The Parity operator sees only metadata and ciphertext. The public chain sees addresses, events, and ciphertext only.

## 60-second version

Parity is a private B2B bid benchmark. Vendors bidding on the same enterprise deal can learn whether their price is competitive without revealing their actual bid.

The user joins a public deal tag, enters a bid locally, and the browser encrypts it with the CoFHE SDK before anything is sent. The contract receives encrypted bids as `InEuint64`, computes encrypted ranks with CoFHE comparisons, and grants each encrypted result only to its owner.

The backend never receives bids. Supabase stores only public deal metadata. AI helpers are sanitized and can only use public labels or a user's own already revealed result.

The demo proves the privacy model with three wallets: submit encrypted bids, trigger ranking, reveal only your own percentile, then attempt to read another wallet's result and get access denied.

## 30-second version

Parity lets vendors privately benchmark bids for the same enterprise contract. The bid is encrypted in the browser, submitted as ciphertext to a Fhenix-compatible contract, ranked with encrypted comparisons, and revealed only to the wallet that owns the result. The backend stores metadata only, and the demo includes an unauthorized-read attempt to prove another wallet cannot reveal your result.

## Q&A answers to memorize

Q: What does Parity hide?

A: Raw bids, encrypted ranks, and encrypted percentiles. Each vendor can reveal only their own result.

Q: What remains public?

A: Deal labels, wallet addresses, participant counts, submission counts, events, and transaction timing.

Q: Why use Fhenix?

A: We need computation over encrypted values, especially comparison and selective reveal. Fhenix CoFHE supports that directly.

Q: Can the backend see bids?

A: No. The bid is encrypted in the browser and sent to the contract as ciphertext. The backend stores only public metadata.

Q: Can another vendor read my percentile?

A: No. The contract checks the caller, and CoFHE permissions are granted only to the result owner.

Q: Why not reveal averages or medians?

A: In small pools, aggregates can leak sensitive information. The MVP reveals only each user's own relative signal.

Q: Is this production-ready?

A: It is a hackathon MVP. Production would need audits, identity controls, anti-collusion design, larger privacy thresholds, and live operational hardening.

## Closing

Parity shows a practical FHE use case: competitive collaboration without centralizing the sensitive data. Vendors get useful market signal, but the raw bids never have to become public or trusted to an operator.
