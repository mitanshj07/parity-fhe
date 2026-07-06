import { useState } from "react";
import { ShieldCheck, TriangleAlert } from "lucide-react";
import type { WalletState } from "../types";
import { appChain, switchToAppChain } from "../lib/viem";
import { GlowCard } from "../components/GlowCard";

type Props = {
  wallet: WalletState;
};

export function NetworkGate({ wallet }: Props) {
  const [error, setError] = useState<string | null>(null);
  const chain = appChain();
  const supported = wallet.chainId === chain.id;
  const canSwitch = wallet.connected && Boolean(window.ethereum);

  async function handleSwitch() {
    if (!canSwitch || supported) return;
    setError(null);
    try {
      await switchToAppChain();
    } catch (switchError) {
      setError(switchError instanceof Error ? switchError.message : "Network switch failed");
    }
  }

  return (
    <GlowCard>
      <section className={`panel compact ${supported ? "okPanel" : "warnPanel"}`}>
        <div>
          <p className="eyebrow">Network</p>
          <h2>
            <span className={`statusDot ${supported ? "statusDot--connected" : "statusDot--disconnected"}`} />
            {supported ? chain.name : `Switch to ${chain.name}`}
          </h2>
          {error ? (
            <p className="error">{error}</p>
          ) : (
            <p className="muted">
              {supported || canSwitch
                ? "Supported CoFHE testnets: Arbitrum Sepolia, Sepolia, Base Sepolia."
                : "Connect a browser wallet before switching networks."}
            </p>
          )}
        </div>
        <button
          className="iconButton"
          disabled={!canSwitch || supported}
          onClick={handleSwitch}
          aria-label="Switch network"
          title="Switch network"
        >
          {supported ? <ShieldCheck size={18} /> : <TriangleAlert size={18} />}
        </button>
      </section>
    </GlowCard>
  );
}
