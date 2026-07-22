import { LockKeyhole, Send } from "lucide-react";
import { useMemo, useState } from "react";
import { GlowCard } from "../components/GlowCard";
import { normalizeNftSignalInput } from "../lib/validation";

type Props = {
  disabled?: boolean;
  onSubmitBid: (value: string) => Promise<void>;
};

const signalPresets = [
  { label: "Cautious", value: "3200" },
  { label: "Base", value: "5150" },
  { label: "Bullish", value: "7400" }
];

export function BidSubmissionPanel({ disabled, onSubmitBid }: Props) {
  const [value, setValue] = useState("5150");
  const signal = useMemo(() => normalizeNftSignalInput(value), [value]);
  const submitDisabled = Boolean(disabled || signal.error || !signal.value);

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
          <input
            inputMode="numeric"
            value={value}
            aria-invalid={Boolean(signal.error)}
            aria-describedby="nft-signal-validation"
            onChange={(event) => setValue(event.target.value)}
          />
        </label>
        <div className="signalPresets" aria-label="NFT signal presets">
          {signalPresets.map((preset) => (
            <button
              key={preset.value}
              type="button"
              className={value === preset.value ? "active" : ""}
              disabled={disabled}
              onClick={() => setValue(preset.value)}
            >
              <span>{preset.label}</span>
              <strong>{preset.value}</strong>
            </button>
          ))}
        </div>
        {signal.error ? (
          <p className="error" id="nft-signal-validation">{signal.error}</p>
        ) : (
          <p className="muted" id="nft-signal-validation">
            This positive whole-number score is encrypted in the browser before any transaction is sent.
          </p>
        )}
        <button className="fullButton" disabled={submitDisabled} onClick={() => signal.value ? onSubmitBid(signal.value) : undefined}>
          <Send size={18} />
          Encrypt NFT signal
        </button>
      </section>
    </GlowCard>
  );
}
