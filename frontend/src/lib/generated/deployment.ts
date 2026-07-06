import type { Address } from "viem";

export type ParityDeployment = {
  contract: "Parity";
  address: Address | null;
  network: string;
  chainId: number | null;
  deployedAt: string | null;
  explorerUrl: string | null;
};

export const PARITY_DEPLOYMENT: ParityDeployment = {
  "contract": "Parity",
  "network": "eth-sepolia",
  "chainId": 11155111,
  "address": "0x56e39f3fea48c10896799f8f3d23e1b91749090b",
  "deployedAt": "2026-07-03T19:47:39Z",
  "explorerUrl": "https://sepolia.etherscan.io/address/0x56e39f3fea48c10896799f8f3d23e1b91749090b"
};
