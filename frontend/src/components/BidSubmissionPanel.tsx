import { LockKeyhole, Send } from "lucide-react";
import { useState } from "react";
import { GlowCard } from "../components/GlowCard";

type Props = {
  disabled?: boolean;
  onSubmitBid: (value: string) => Promise<void>;
};

export function BidSubmissionPanel({ disabled, onSubmitBid }: Props) {
  const [value, setValue] = useState("5150");

  return (
    <GlowCard>
      <section className="panel">
        <div className="sectionHeader">
          <div>
            <p className="eyebrow">Encrypted NFT signal</p>
            <h2>Submit Fhenix ciphertext</h2>
          </div>
          <LockKeyhole size={20} />
        </div>
        <label>
          <span>Local-only valuation score</span>
          <input inputMode="numeric" value={value} onChange={(event) => setValue(event.target.value)} />
        </label>
        <p className="muted">This holder signal is encrypted in the browser before any transaction is sent.</p>
        <button className="fullButton" disabled={disabled || !value} onClick={() => onSubmitBid(value)}>
          <Send size={18} />
          Encrypt NFT signal
        </button>
      </section>
    </GlowCard>
  );
}
