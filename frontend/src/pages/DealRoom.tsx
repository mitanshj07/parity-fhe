import type { AuditEvent, DealInfo, EncryptionStep, OperationStatus, RevealedResult } from "../types";
import { AuditTimeline } from "../components/AuditTimeline";
import { BidSubmissionPanel } from "../components/BidSubmissionPanel";
import { ComputationStatus } from "../components/ComputationStatus";
import { DealInfoCard } from "../components/DealInfoCard";
import { EncryptionVisualizer } from "../components/EncryptionVisualizer";
import { OperationStatusPanel } from "../components/OperationStatusPanel";
import { ResultReveal } from "../components/ResultReveal";
import { ScrollReveal } from "../components/ScrollReveal";
import { UnauthorizedReadDebugger } from "../components/UnauthorizedReadDebugger";

type Props = {
  deal?: DealInfo;
  steps: EncryptionStep[];
  ciphertextPreview?: string;
  auditEvents: AuditEvent[];
  result?: RevealedResult;
  interpretation?: string;
  disabled?: boolean;
  operation: OperationStatus;
  onSubmitBid: (value: string) => Promise<void>;
  onTriggerRanking: () => Promise<void>;
  onReveal: () => Promise<void>;
  onInterpret: () => Promise<void>;
  onUnauthorizedAttempt: (target: `0x${string}`) => Promise<string>;
  onRefreshAudit: () => Promise<void>;
};

export function DealRoomPage({
  deal, steps, ciphertextPreview, auditEvents, result, interpretation,
  disabled, operation, onSubmitBid, onTriggerRanking, onReveal, onInterpret,
  onUnauthorizedAttempt, onRefreshAudit
}: Props) {
  return (
    <main className="screen">
      <section className="pageHeader">
        <p className="eyebrow">NFT analytics room</p>
        <h1>{deal?.label ?? "No collection selected"}</h1>
      </section>
      <section className="mainGrid stagger">
        <ScrollReveal delay={0}>
          <DealInfoCard deal={deal} />
        </ScrollReveal>
        <ScrollReveal delay={70}>
          <OperationStatusPanel operation={operation} />
        </ScrollReveal>
        <ScrollReveal delay={140}>
          <BidSubmissionPanel disabled={disabled || !deal} onSubmitBid={onSubmitBid} />
        </ScrollReveal>
        <ScrollReveal delay={210}>
          <EncryptionVisualizer steps={steps} ciphertextPreview={ciphertextPreview} />
        </ScrollReveal>
        <ScrollReveal delay={280}>
          <ComputationStatus
            submitted={deal?.submittedCount ?? 0}
            threshold={deal?.threshold ?? 3}
            rankingTriggered={deal?.rankingTriggered ?? false}
            disabled={disabled || !deal}
            onTrigger={onTriggerRanking}
          />
        </ScrollReveal>
        <ScrollReveal delay={350}>
          <ResultReveal
            result={result}
            interpretation={interpretation}
            disabled={disabled || !deal?.rankingTriggered}
            onReveal={onReveal}
            onInterpret={onInterpret}
          />
        </ScrollReveal>
        <ScrollReveal delay={420}>
          <UnauthorizedReadDebugger disabled={disabled || !deal?.rankingTriggered} onAttempt={onUnauthorizedAttempt} />
        </ScrollReveal>
        <ScrollReveal delay={490}>
          <AuditTimeline events={auditEvents} disabled={disabled || !deal} onRefresh={onRefreshAudit} />
        </ScrollReveal>
      </section>
    </main>
  );
}
