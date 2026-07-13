import { useState } from "react";
import { ShieldCheck, TriangleAlert } from "lucide-react";
import type { WalletState } from "../types";
import { appChain, switchToAppChain, walletMatchesAppChain } from "../lib/viem";
import { GlowCard } from "../components/GlowCard";

type Props = {
  wallet: WalletState;
};

export function NetworkGate({ wallet }: Props) {
  const [error, setError] = useState<string | null>(null);
  const chain = appChain();
  const supported = walletMatchesAppChain(wallet.chainId);
  const canSwitch = wallet.connected && Boolean(window.ethereum);
  const statusText = supported
    ? `Configured target: ${chain.name} (${chain.id}).`
    : canSwitch
      ? `Configured target: ${chain.name} (${chain.id}). Switch before submitting encrypted transactions.`
      : wallet.connected
        ? `Configured target: ${chain.name} (${chain.id}). Network switch is unavailable in this browser.`
        : "Connect a browser wallet before switching networks.";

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
            <p className="muted">{statusText}</p>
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
