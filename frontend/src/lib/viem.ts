import { createPublicClient, createWalletClient, custom, http, type Address } from "viem";
import { arbitrumSepolia, baseSepolia, sepolia } from "viem/chains";

export const SUPPORTED_CHAINS = [arbitrumSepolia, sepolia, baseSepolia] as const;

export function appChain() {
  const chainId = Number(import.meta.env.VITE_CHAIN_ID || sepolia.id);
  return SUPPORTED_CHAINS.find((chain) => chain.id === chainId) ?? sepolia;
}

export function walletMatchesAppChain(chainId?: number) {
  return chainId === appChain().id;
}

export function publicClient() {
  const chain = appChain();
  const rpcUrl = import.meta.env.VITE_PUBLIC_RPC_URL || chain.rpcUrls.default.http[0];
  return createPublicClient({
    chain,
    transport: http(rpcUrl)
  });
}

export function walletClient(account: Address) {
  if (!window.ethereum) {
    throw new Error("No injected wallet found");
  }

  return createWalletClient({
    account,
    chain: appChain(),
    transport: custom(window.ethereum)
  });
}

export async function requestWallet() {
  if (!window.ethereum) throw new Error("No injected wallet found");
  const accounts = (await window.ethereum.request({ method: "eth_requestAccounts" })) as Address[];
  const chainIdHex = (await window.ethereum.request({ method: "eth_chainId" })) as string;
  return {
    address: accounts[0],
    chainId: Number.parseInt(chainIdHex, 16)
  };
}

export async function switchToAppChain() {
  if (!window.ethereum) throw new Error("No injected wallet found");
  const chain = appChain();
  await window.ethereum.request({
    method: "wallet_switchEthereumChain",
    params: [{ chainId: `0x${chain.id.toString(16)}` }]
  });
}
