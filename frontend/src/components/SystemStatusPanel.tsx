import { ServerCog } from "lucide-react";
import type { Address } from "viem";
import { GlowCard } from "./GlowCard";

type Props = {
  backendStatus: "unknown" | "online" | "offline";
  contractConfigured: boolean;
  contractAddress?: Address;
  network?: string;
};

export function SystemStatusPanel({ backendStatus, contractConfigured, contractAddress, network }: Props) {
  return (
    <GlowCard>
      <section className="panel compact">
        <div>
          <p className="eyebrow">System</p>
          <h2>{contractConfigured ? "Contract configured" : "Contract address pending"}</h2>
          <p className="muted">
            <span
              className={`statusDot ${backendStatus === "online" ? "statusDot--online" : "statusDot--offline"}`}
            />
            Backend is {backendStatus}. {network ? `Network: ${network}.` : "Network pending."}
          </p>
          {contractAddress ? <code className="miniCode">{contractAddress}</code> : null}
        </div>
        <ServerCog size={20} />
      </section>
    </GlowCard>
  );
}
