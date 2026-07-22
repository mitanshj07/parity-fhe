import { keccak256, toBytes, type Hex } from "viem";

const UINT64_MAX = (1n << 64n) - 1n;

export function canonicalLabel(label: string) {
  return label.trim().replace(/\s+/g, " ");
}

export function dealIdForLabel(label: string): Hex {
  return keccak256(toBytes(canonicalLabel(label)));
}

export function formatAddress(address?: string) {
  if (!address) return "Not connected";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function assertNoPrivateAiPayload(payload: Record<string, unknown>) {
  const serialized = JSON.stringify(payload).toLowerCase();
  const forbidden = ["bid", "amount", "price", "encryptedbid", "ciphertext", "median", "average", "spread"];
  const hit = forbidden.find((field) => serialized.includes(field));
  if (hit) throw new Error(`Private field blocked from AI payload: ${hit}`);
}

export function normalizeNftSignalInput(input: string) {
  const normalized = input.replace(/[,_\s]/g, "");

  if (!normalized) {
    return { value: undefined, error: "Enter a local valuation score before encryption." };
  }

  if (!/^\d+$/.test(normalized)) {
    return { value: undefined, error: "Use whole-number NFT valuation scores only." };
  }

  const numericValue = BigInt(normalized);

  if (numericValue === 0n) {
    return { value: undefined, error: "Signal must be greater than zero." };
  }

  if (numericValue > UINT64_MAX) {
    return { value: undefined, error: "Signal must fit in a uint64 encrypted input." };
  }

  return { value: numericValue.toString(), error: undefined };
}
