import type { Address, Hex } from "viem";
import { assertNoPrivateAiPayload } from "./validation";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3001";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${BACKEND_URL}${path}`, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(init?.headers ?? {})
    }
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.message || `Request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export async function fetchHealth() {
  return request<{ ok: boolean; service: string; privacyCriticalPath: string }>("/health");
}

export async function createDealTag(input: {
  contractDealId: Hex;
  label: string;
  normalizedLabel?: string;
  creatorWallet: Address;
  threshold: number;
  maxPool: number;
}) {
  return request<{ deal: unknown }>("/api/deal-tags", {
    method: "POST",
    body: JSON.stringify(input)
  });
}

export async function joinDealTag(dealId: Hex, walletAddress: Address) {
  return request<{ deal: unknown }>(`/api/deal-tags/${dealId}/join`, {
    method: "POST",
    body: JSON.stringify({ walletAddress })
  });
}

export async function normalizeTag(newLabel: string, existingLabels: string[]) {
  const payload = { newLabel, existingLabels };
  assertNoPrivateAiPayload(payload);
  return request<{
    suggestedMatch: string | null;
    confidence: "low" | "medium" | "high";
    reason: string;
    sanitizedPayload: typeof payload;
  }>("/api/ai/normalize-tag", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export async function interpretResult(input: { resultType: "rank" | "percentile"; value: number; category: string }) {
  assertNoPrivateAiPayload(input);
  return request<{ interpretation: string; sanitizedPayload: typeof input }>("/api/ai/interpret-result", {
    method: "POST",
    body: JSON.stringify(input)
  });
}
