import { Plus, Wand2 } from "lucide-react";
import { useState } from "react";
import { canonicalLabel } from "../lib/validation";
import { GlowCard } from "../components/GlowCard";

type Props = {
  defaultLabel: string;
  disabled?: boolean;
  onCreate: (label: string, threshold: number, maxPool: number) => Promise<void>;
  onNormalize: (label: string) => Promise<void>;
};

export function DealTagCreator({ defaultLabel, disabled, onCreate, onNormalize }: Props) {
  const [label, setLabel] = useState(defaultLabel);
  const [threshold, setThreshold] = useState(3);
  const [maxPool, setMaxPool] = useState(5);

  return (
    <GlowCard>
      <section className="panel">
        <div className="sectionHeader">
          <div>
            <p className="eyebrow">NFT collection</p>
            <h2>Create analytics room</h2>
          </div>
          <button className="iconButton" onClick={() => onNormalize(canonicalLabel(label))} disabled={disabled} aria-label="Normalize tag" title="Normalize tag">
            <Wand2 size={18} />
          </button>
        </div>
        <label>
          <span>Public collection signal</span>
          <input value={label} onChange={(event) => setLabel(event.target.value)} />
        </label>
        <div className="formGrid">
          <label>
            <span>Min holders</span>
            <input type="number" min={3} max={8} value={threshold} onChange={(event) => setThreshold(Number(event.target.value))} />
          </label>
          <label>
            <span>Max cohort</span>
            <input type="number" min={3} max={8} value={maxPool} onChange={(event) => setMaxPool(Number(event.target.value))} />
          </label>
        </div>
        <button className="fullButton" disabled={disabled} onClick={() => onCreate(canonicalLabel(label), threshold, maxPool)}>
          <Plus size={18} />
          Create NFT room
        </button>
      </section>
    </GlowCard>
  );
}
