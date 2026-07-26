import { LogIn } from "lucide-react";
import { useMemo, useState } from "react";
import type { Hex } from "viem";
import { GlowCard } from "../components/GlowCard";
import { normalizeRoomIdInput } from "../lib/validation";

type Props = {
  disabled?: boolean;
  onJoin: (dealId: Hex) => Promise<void>;
};

export function DealTagJoiner({ disabled, onJoin }: Props) {
  const [dealId, setDealId] = useState("");
  const roomId = useMemo(() => normalizeRoomIdInput(dealId), [dealId]);
  const joinDisabled = Boolean(disabled || !roomId.value);

  return (
    <GlowCard>
      <section className="panel">
        <p className="eyebrow">Join</p>
        <h2>Join collection room</h2>
        <label>
          <span>Room ID</span>
          <input
            value={dealId}
            aria-invalid={Boolean(roomId.error)}
            aria-describedby="room-id-validation"
            onChange={(event) => setDealId(event.target.value)}
            placeholder="0x..."
          />
        </label>
        {roomId.error ? (
          <p className="error" id="room-id-validation">{roomId.error}</p>
        ) : (
          <p className="muted" id="room-id-validation">
            Paste the public 32-byte room id. It contains no private valuation signal.
          </p>
        )}
        <button className="fullButton secondary" disabled={joinDisabled} onClick={() => roomId.value ? onJoin(roomId.value as Hex) : undefined}>
          <LogIn size={18} />
          Join NFT room
        </button>
      </section>
    </GlowCard>
  );
}
