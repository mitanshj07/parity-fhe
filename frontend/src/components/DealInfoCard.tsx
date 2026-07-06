import { Hash, Users } from "lucide-react";
import type { DealInfo } from "../types";
import { GlowCard } from "../components/GlowCard";
import { AnimatedCounter } from "../components/AnimatedCounter";

type Props = {
  deal?: DealInfo;
};

export function DealInfoCard({ deal }: Props) {
  return (
    <GlowCard>
      <section className="panel">
        <div className="sectionHeader">
          <div>
            <p className="eyebrow">Active NFT room</p>
            <h2>{deal?.label ?? "No collection selected"}</h2>
          </div>
          <Hash size={20} />
        </div>
        {deal ? (
          <>
            <code className="hash">{deal.dealId}</code>
            <div className="metricGrid">
              <div>
                <span>Threshold</span>
                <strong><AnimatedCounter value={deal.threshold} /></strong>
              </div>
              <div>
                <span>Cohort</span>
                <strong><AnimatedCounter value={deal.participantCount} suffix={`/${deal.maxPool}`} /></strong>
              </div>
              <div>
                <span>Signals</span>
                <strong><AnimatedCounter value={deal.submittedCount} suffix={`/${deal.threshold}`} /></strong>
              </div>
              <div>
                <span>Ranking</span>
                <strong>{deal.rankingTriggered ? "Done" : "Pending"}</strong>
              </div>
            </div>
          </>
        ) : (
          <p className="muted">Create or join a public collection tag before submitting encrypted NFT signals.</p>
        )}
        <div className="inlineNote">
          <Users size={16} />
          Holder addresses are public. Valuation signals are not.
        </div>
        {deal?.participants?.length ? (
          <div className="addressList">
            <span>Holders</span>
            {deal.participants.map((participant) => (
              <code key={participant}>{participant}</code>
            ))}
          </div>
        ) : null}
        {deal?.submitters?.length ? (
          <div className="addressList">
            <span>Signal submitters</span>
            {deal.submitters.map((submitter) => (
              <code key={submitter}>{submitter}</code>
            ))}
          </div>
        ) : null}
      </section>
    </GlowCard>
  );
}
