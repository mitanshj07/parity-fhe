import type { Address, Hex } from "viem";

export type WalletState = {
  address?: Address;
  chainId?: number;
  connected: boolean;
};

export type DealInfo = {
  dealId: Hex;
  label: string;
  threshold: number;
  maxPool: number;
  participantCount: number;
  submittedCount: number;
  rankingTriggered: boolean;
  participants?: readonly Address[];
  submitters?: readonly Address[];
};

export type EncryptionStep = {
  label: string;
  status: "pending" | "active" | "complete" | "error";
  detail?: string;
};

export type AuditEvent = {
  name: string;
  detail: string;
  timestamp: string;
  txHash?: Hex;
};

export type RevealedResult = {
  type: "percentile" | "rank";
  value: number;
};

export type OperationStatus = {
  state: "idle" | "running" | "success" | "error";
  title: string;
  detail: string;
  txHash?: Hex;
};
