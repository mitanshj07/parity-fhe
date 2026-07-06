import { Wallet, LoaderCircle } from "lucide-react";
import type { WalletState } from "../types";
import { formatAddress } from "../lib/validation";
import { GlowCard } from "../components/GlowCard";

type Props = {
  wallet: WalletState;
  onConnect: () => Promise<void>;
  error?: string | null;
};

export function WalletConnect({ wallet, onConnect, error }: Props) {
  return (
    <GlowCard>
      <section className="panel compact">
        <div>
          <p className="eyebrow">Wallet</p>
          <h2>
            <span className={`statusDot ${wallet.connected ? "statusDot--connected" : "statusDot--disconnected"}`} />
            {wallet.connected ? formatAddress(wallet.address) : "Connect holder wallet"}
          </h2>
          {error ? <p className="error">{error}</p> : <p className="muted">Fhenix permits stay scoped to this wallet and chain.</p>}
        </div>
        <button className="iconButton primary" onClick={onConnect} aria-label="Connect wallet" title="Connect wallet">
          {wallet.connected ? <Wallet size={18} /> : <LoaderCircle size={18} />}
        </button>
      </section>
    </GlowCard>
  );
}
