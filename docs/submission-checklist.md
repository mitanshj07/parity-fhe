# Submission Checklist

## Mandatory

- [ ] GitHub repository link is public or accessible to judges.
- [ ] Demo video is uploaded and accessible.
- [ ] Pitch deck link is accessible.
- [ ] Frontend live URL is accessible.
- [ ] Backend health URL returns `ok: true`.
- [ ] Contract address is deployed on a supported public testnet.

## Privacy Proof

- [x] Contract accepts encrypted bids as `InEuint64`.
- [x] Contract computes rank with encrypted comparisons.
- [x] Contract does not call `FHE.allowPublic`.
- [x] Backend rejects private bid/result fields.
- [x] Supabase schema contains metadata only.
- [ ] Live unauthorized-read attempt rehearsed with two wallets.

## Live Rehearsal

- [ ] Three-wallet create/join flow rehearsed.
- [ ] Three encrypted bid submissions confirmed.
- [ ] Ranking trigger timing recorded in `docs/benchmarks.md`.
- [ ] Own-result reveal succeeds from each wallet.
- [ ] Cross-wallet read fails.
- [ ] Mobile hotspot or backup network is ready.
