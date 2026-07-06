# AI Agent Guide

Start with `docs/ai-handoff.md`. It explains the product, architecture, privacy invariants, current implementation status, and safe-change rules for this repo.

Non-negotiable constraints:

- Do not send raw bids, ciphertext, cross-vendor results, medians, averages, or spreads to the backend or AI routes.
- Do not add `FHE.allowPublic` for bids, ranks, percentiles, or result handles.
- Do not add bid/result columns to Supabase.
- Regenerate frontend ABI/deployment artifacts after contract changes.
- Update `docs/progress.md` and related docs when behavior, deployment status, or test status changes.

Useful commands:

```bash
npm run compile:contracts
npm run export:frontend
npm run preflight
npm run build
npm test
npm run typecheck
npm run lint
```
