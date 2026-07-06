import { Ban, Bug } from "lucide-react";
import { useEffect, useState } from "react";
import type { Address, Hex } from "viem";
import { GlowCard } from "./GlowCard";

type Props = {
  disabled?: boolean;
  onAttempt: (target: Address) => Promise<string>;
};

export function UnauthorizedReadDebugger({ disabled, onAttempt }: Props) {
  const [target, setTarget] = useState("");
  const [status, setStatus] = useState<string>("Ready to attempt cross-holder result read.");
  const [shaking, setShaking] = useState(false);

  useEffect(() => {
    if (status.toLowerCase().includes("denied")) {
      const startTimer = setTimeout(() => setShaking(true), 0);
      const endTimer = setTimeout(() => setShaking(false), 500);
      return () => {
        clearTimeout(startTimer);
        clearTimeout(endTimer);
      };
    }
  }, [status]);

  async function attempt() {
    try {
      const message = await onAttempt(target as Hex);
      setStatus(message);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Access denied");
    }
  }

  return (
    <GlowCard>
      <section className={`panel dangerPanel${shaking ? " shakeAnim" : ""}`}>
        <div className="sectionHeader">
          <div>
            <p className="eyebrow">Try to break it</p>
            <h2>Unauthorized read proof</h2>
          </div>
          <Bug size={20} />
        </div>
        <label>
          <span>Target holder address</span>
          <input value={target} onChange={(event) => setTarget(event.target.value)} placeholder="0x..." />
        </label>
        <button className="fullButton danger" disabled={disabled || !target.startsWith("0x")} onClick={attempt}>
          <Ban size={18} />
          Attempt read
        </button>
        <p className="callout">{status}</p>
      </section>
    </GlowCard>
  );
}
