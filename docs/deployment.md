# Deployment Guide

## Current default

- Target network for your current funds: Ethereum Sepolia (`eth-sepolia`)
- Alternate target: Arbitrum Sepolia (`arb-sepolia`)
- Contract script: `contracts/scripts/deploy.ts`
- Generated frontend metadata: `frontend/src/lib/generated/deployment.ts`
- Generated frontend ABI: `frontend/src/lib/generated/parityAbi.ts`

## 1. Prepare env

Create `contracts/.env`:

```env
PRIVATE_KEY=0x...
RPC_URL=https://...
CHAIN_NAME=sepolia
```

Do not put funded private keys in frontend env files or commit any `.env` file.

## 2. Compile and export ABI

```bash
npm run compile:contracts
npm run export:frontend
```

The export step copies the compiled `Parity` ABI into the frontend. This matters because encrypted handles are ABI-encoded as `bytes32`.

## 3. Deploy

```bash
npm run deploy:eth-sepolia
npm run export:frontend
```

The deploy script writes `contracts/deployments/eth-sepolia.json`. The second command writes the address and explorer URL into `frontend/src/lib/generated/deployment.ts`.

## 4. Configure hosted apps

Frontend:

```env
VITE_CHAIN_ID=11155111
VITE_CHAIN_NAME=sepolia
VITE_PUBLIC_RPC_URL=https://...
VITE_BACKEND_URL=https://...
```

Backend:

```env
CONTRACT_ADDRESS=0x...
CHAIN_ID=11155111
PUBLIC_RPC_URL=https://...
SUPABASE_URL=...
SUPABASE_SERVICE_ROLE_KEY=...
CORS_ORIGIN=https://...
```

`VITE_CONTRACT_ADDRESS` is optional if generated deployment metadata is committed after deploy; it can still override the generated address in an emergency.

## 5. Preflight

```bash
npm run preflight
npm run build
npm run test
```

`preflight` warns if no public contract address is configured. With the current Sepolia generated metadata, that warning should not appear unless deployment metadata is removed or overridden with an empty address.
