# Demo Runbook

## Five-beat judge demo

1. Open three isolated browser profiles or wallet sessions.
2. Connect all three to the selected CoFHE-supported testnet.
3. Create or join `Acme Corp - CRM Renewal - Q3`.
4. Encrypt and submit three bids from three wallets.
5. Trigger ranking, reveal only each wallet's own percentile, then attempt a cross-wallet read and show `Access Denied`.

## Narration anchors

- "The backend never receives a bid."
- "The database schema has no bid, rank, percentile, median, average, or spread columns."
- "The contract compares ciphertext with `FHE.gte` and `FHE.select`; there is no plaintext branch."
- "The result handle is granted only to the result owner; another wallet cannot fetch or decrypt it."
- "Not UI theater: the unauthorized read fails at the contract/ACL boundary."

## Latency fallback

If `triggerRanking` takes more than 20-30 seconds, switch narration to the Privacy Proof page while the transaction confirms:

- show the Who Sees What table
- show the metadata-only schema
- show the sanitized AI payload panel
- return to the result reveal after confirmation

## Video checklist

- Record the same five-beat flow as the live demo.
- Keep the browser address bar visible enough to show the deployed frontend.
- Show the contract address/explorer link at least once.
- Show the unauthorized read failure clearly.
- Keep the final video between 2 and 3 minutes.
