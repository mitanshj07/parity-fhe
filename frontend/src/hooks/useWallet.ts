import { useCallback, useEffect, useState } from "react";
import type { WalletState } from "../types";
import { requestWallet } from "../lib/viem";

export function useWallet() {
  const [wallet, setWallet] = useState<WalletState>({ connected: false });
  const [error, setError] = useState<string | null>(null);

  const connect = useCallback(async () => {
    setError(null);
    try {
      const next = await requestWallet();
      setWallet({ ...next, connected: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Wallet connection failed");
    }
  }, []);

  useEffect(() => {
    if (!window.ethereum?.on) return;

    const onAccounts = (accounts: unknown) => {
      const [address] = accounts as string[];
      setWallet((current) => ({ ...current, address: address as WalletState["address"], connected: Boolean(address) }));
    };
    const onChain = (chainId: unknown) => {
      setWallet((current) => ({ ...current, chainId: Number.parseInt(String(chainId), 16) }));
    };

    window.ethereum.on("accountsChanged", onAccounts);
    window.ethereum.on("chainChanged", onChain);

    return () => {
      window.ethereum?.removeListener?.("accountsChanged", onAccounts);
      window.ethereum?.removeListener?.("chainChanged", onChain);
    };
  }, []);

  return { wallet, connect, error };
}
