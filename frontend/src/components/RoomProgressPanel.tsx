import { CheckCircle2, Circle, Gauge, Radio } from "lucide-react";
import type { DealInfo, RevealedResult } from "../types";
import { GlowCard } from "./GlowCard";

type ProgressState = "complete" | "active" | "pending";

type ProgressStep = {
  label: string;
  detail: string;
  state: ProgressState;
};

type Props = {
  deal?: DealInfo;
  result?: RevealedResult;
};

function stepIcon(state: ProgressState) {
  if (state === "complete") return <CheckCircle2 size={18} />;
  if (state === "active") return <Radio size={18} />;
  return <Circle size={18} />;
}

function buildRoomProgress(deal?: DealInfo, result?: RevealedResult): ProgressStep[] {
  return [
    {
      label: "Room selected",
      detail: deal ? "Public collection metadata is loaded." : "Create or join a public room first.",
      state: deal ? "complete" : "active"
    },
    {
      label: "Cohort threshold",
      detail: deal ? `${deal.participantCount}/${deal.threshold} holders joined.` : "Waiting for a room.",
      state: deal && deal.participantCount >= deal.threshold ? "complete" : deal?.participantCount ? "active" : "pending"
    },
    {
      label: "Encrypted signals",
      detail: deal ? `${deal.submittedCount}/${deal.threshold} encrypted signals submitted.` : "No signal can be submitted yet.",
      state: deal && deal.submittedCount >= deal.threshold ? "complete" : deal?.submittedCount ? "active" : "pending"
    },
    {
      label: "Ranking computed",
      detail: deal?.rankingTriggered ? "Encrypted rank and percentile handles are ready." : "Trigger after the signal threshold is met.",
      state: deal?.rankingTriggered ? "complete" : deal && deal.submittedCount >= deal.threshold ? "active" : "pending"
    },
    {
      label: "Own result revealed",
      detail: result ? `Caller-owned ${result.type} is revealed locally.` : "Reveal only the connected wallet's result.",
      state: result ? "complete" : deal?.rankingTriggered ? "active" : "pending"
    },
    {
      label: "Receipt ready",
      detail: result ? "Judge receipt includes the caller-owned result." : "Receipt is sanitized and improves after reveal.",
      state: result ? "complete" : deal ? "active" : "pending"
    }
  ];
}

export function RoomProgressPanel({ deal, result }: Props) {
  const steps = buildRoomProgress(deal, result);
  const completed = steps.filter((step) => step.state === "complete").length;
  const progress = Math.round((completed / steps.length) * 100);
  const nextStep = steps.find((step) => step.state !== "complete");

  return (
    <GlowCard>
      <section className="panel roomProgressPanel">
        <div className="sectionHeader">
          <div>
            <p className="eyebrow">Demo progress</p>
            <h2>Know the next safe action</h2>
          </div>
          <Gauge size={20} />
        </div>
        <p className="muted">
          This checklist uses only public room counts and the connected wallet's own reveal state.
        </p>
        <div
          className="progressTrack"
          role="progressbar"
          aria-label="Room demo progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          data-empty={progress === 0 ? "true" : "false"}
        >
          <span style={{ width: `${progress}%` }} />
        </div>
        <p className="roomProgressSummary">
          <strong>{completed}/{steps.length}</strong>
          <span>{nextStep ? `Next: ${nextStep.label}` : "All demo milestones complete"}</span>
        </p>
        <ol className="roomProgressList">
          {steps.map((step) => (
            <li className={`roomProgressStep ${step.state}`} key={step.label}>
              {stepIcon(step.state)}
              <div>
                <strong>{step.label}</strong>
                <span>{step.detail}</span>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </GlowCard>
  );
}
