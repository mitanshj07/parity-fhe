import { keccak256, toBytes, type Hex } from "viem";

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
