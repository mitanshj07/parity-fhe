import { ExternalLink, ServerCog } from "lucide-react";
import type { Address } from "viem";
import { GlowCard } from "./GlowCard";

type Props = {
  backendStatus: "unknown" | "online" | "offline";
  contractConfigured: boolean;
  contractAddress?: Address;
  network?: string;
  chainId?: number | null;
  explorerUrl?: string | null;
};

export function SystemStatusPanel({
  backendStatus,
  contractConfigured,
  contractAddress,
  network,
  chainId,
  explorerUrl
}: Props) {
  const backendLabel = backendStatus === "unknown" ? "checking" : backendStatus;
  const panelClass = contractConfigured && backendStatus !== "offline" ? "okPanel" : "warnPanel";

  return (
    <GlowCard>
      <section className={`panel compact ${panelClass}`}>
        <div>
          <p className="eyebrow">System</p>
          <h2>{contractConfigured ? "Contract configured" : "Contract address pending"}</h2>
          <p className="muted">
            <span
              className={`statusDot ${backendStatus === "online" ? "statusDot--online" : "statusDot--offline"}`}
            />
            Backend is {backendLabel}. {network ? `Network: ${network}${chainId ? ` (${chainId})` : ""}.` : "Network pending."}
          </p>
          {contractAddress ? <code className="miniCode">{contractAddress}</code> : null}
          {explorerUrl ? (
            <a className="miniLink" href={explorerUrl} target="_blank" rel="noreferrer">
              <ExternalLink size={14} />
              View contract
            </a>
          ) : null}
        </div>
        <ServerCog size={20} />
      </section>
    </GlowCard>
  );
}
