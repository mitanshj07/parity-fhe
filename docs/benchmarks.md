# Benchmarks

Live timings are pending until a funded testnet deployment is configured.

| Participants | Network | Encryption time | Submission time | Ranking trigger | Decryption polling | Total UX time | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 3 | Hardhat CoFHE mock | 43 ms | 2 ms | 24 ms | 2 ms | 75 ms | Full local flow: deploy, create, join, encrypt, submit, rank, reveal. |
| 5 | Hardhat CoFHE mock | 38 ms | 3 ms | 65 ms | 2 ms | 110 ms | Full local flow; useful for relative O(N^2) smoke only. |
| 3 | Arbitrum Sepolia | pending | pending | pending | pending | pending | Required before live judging. |

Local mock timings do not predict public testnet latency. They only prove the benchmark script exercises the end-to-end flow and that the ranking path scales directionally with participant count.

## Live-demo latency plan

If `triggerRanking` has not resolved after roughly 20-30 seconds during judging, narrate the privacy proof and ACL table while the transaction confirms in the background. The mandatory recorded demo video remains the fallback for venue network or RPC failures.
