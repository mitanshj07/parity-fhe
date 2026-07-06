import { LogIn } from "lucide-react";
import { useState } from "react";
import type { Hex } from "viem";
import { GlowCard } from "../components/GlowCard";

type Props = {
  disabled?: boolean;
  onJoin: (dealId: Hex) => Promise<void>;
};

export function DealTagJoiner({ disabled, onJoin }: Props) {
  const [dealId, setDealId] = useState("");

  return (
    <GlowCard>
      <section className="panel">
        <p className="eyebrow">Join</p>
        <h2>Join collection room</h2>
        <label>
          <span>Room ID</span>
          <input value={dealId} onChange={(event) => setDealId(event.target.value)} placeholder="0x..." />
        </label>
        <button className="fullButton secondary" disabled={disabled || !dealId.startsWith("0x")} onClick={() => onJoin(dealId as Hex)}>
          <LogIn size={18} />
          Join NFT room
        </button>
      </section>
    </GlowCard>
  );
}
