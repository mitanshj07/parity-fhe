import type { Address } from "viem";
import { PARITY_ABI } from "./generated/parityAbi";
import { PARITY_DEPLOYMENT } from "./generated/deployment";

const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000" as const;

function isAddress(value: string | null | undefined): value is Address {
  return Boolean(value && /^0x[a-fA-F0-9]{40}$/.test(value));
}

function configuredAddress(): Address {
  const envAddress = import.meta.env.VITE_CONTRACT_ADDRESS as Address | undefined;
  return isAddress(envAddress) ? envAddress : PARITY_DEPLOYMENT.address || ZERO_ADDRESS;
}

export { PARITY_ABI, PARITY_DEPLOYMENT };

export const CONTRACT_ADDRESS = configuredAddress();

export function contractIsConfigured(address = CONTRACT_ADDRESS) {
  return address !== ZERO_ADDRESS;
}
