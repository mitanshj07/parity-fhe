import { Activity, Play } from "lucide-react";
import { GlowCard } from "../components/GlowCard";
import { AnimatedCounter } from "../components/AnimatedCounter";

type Props = {
  submitted: number;
  threshold: number;
  rankingTriggered: boolean;
  disabled?: boolean;
  onTrigger: () => Promise<void>;
};

export function ComputationStatus({ submitted, threshold, rankingTriggered, disabled, onTrigger }: Props) {
  const ready = submitted >= threshold;
  return (
    <GlowCard>
      <section className={`panel ${ready ? "okPanel" : ""}`}>
        <div className="sectionHeader">
          <div>
            <p className="eyebrow">Fhenix computation</p>
            <h2>{rankingTriggered ? "Encrypted NFT percentile complete" : ready ? "Holder threshold reached" : "Waiting for holder threshold"}</h2>
          </div>
          <Activity size={20} />
        </div>
        <div className="progressTrack">
          <span style={{ width: `${Math.min(100, (submitted / threshold) * 100)}%` }} />
        </div>
        <p className="muted"><AnimatedCounter value={submitted} suffix={`/${threshold}`} /> encrypted valuation signals submitted.</p>
        <button className="fullButton" disabled={disabled || !ready || rankingTriggered} onClick={onTrigger}>
          <Play size={18} />
          Compute encrypted analytics
        </button>
      </section>
    </GlowCard>
  );
}
