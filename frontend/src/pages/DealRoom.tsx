import type { AuditEvent, DealInfo, EncryptionStep, OperationStatus, RevealedResult } from "../types";
import { AuditTimeline } from "../components/AuditTimeline";
import { BidSubmissionPanel } from "../components/BidSubmissionPanel";
import { ComputationStatus } from "../components/ComputationStatus";
import { DealInfoCard } from "../components/DealInfoCard";
import { DealTagCreator } from "../components/DealTagCreator";
import { DealTagJoiner } from "../components/DealTagJoiner";
import { EncryptionVisualizer } from "../components/EncryptionVisualizer";
import { GlowCard } from "../components/GlowCard";
import { OperationStatusPanel } from "../components/OperationStatusPanel";
import { PrivacyReceiptPanel } from "../components/PrivacyReceiptPanel";
import { ResultReveal } from "../components/ResultReveal";
import { RoomProgressPanel } from "../components/RoomProgressPanel";
import { ScrollReveal } from "../components/ScrollReveal";
import { UnauthorizedReadDebugger } from "../components/UnauthorizedReadDebugger";

type Props = {
  deal?: DealInfo;
  defaultLabel: string;
  steps: EncryptionStep[];
  ciphertextPreview?: string;
  auditEvents: AuditEvent[];
  result?: RevealedResult;
  interpretation?: string;
  disabled?: boolean;
  setupDisabledReason?: string;
  operation: OperationStatus;
  onCreateDeal: (label: string, threshold: number, maxPool: number) => Promise<void>;
  onNormalizeTag: (label: string) => Promise<void>;
  onJoinDeal: (dealId: `0x${string}`) => Promise<void>;
  onSubmitBid: (value: string) => Promise<void>;
  onTriggerRanking: () => Promise<void>;
  onReveal: () => Promise<void>;
  onInterpret: () => Promise<void>;
  onUnauthorizedAttempt: (target: `0x${string}`) => Promise<string>;
  onRefreshAudit: () => Promise<void>;
};

export function DealRoomPage({
  deal, defaultLabel, steps, ciphertextPreview, auditEvents, result, interpretation,
  disabled, setupDisabledReason, operation, onCreateDeal, onNormalizeTag, onJoinDeal,
  onSubmitBid, onTriggerRanking, onReveal, onInterpret,
  onUnauthorizedAttempt, onRefreshAudit
}: Props) {
  const setupDisabled = Boolean(disabled || deal);

  return (
    <main className="screen">
      <section className="pageHeader">
        <p className="eyebrow">NFT analytics room</p>
        <h1>{deal?.label ?? "No collection selected"}</h1>
        <p className="problem">
          {deal
            ? "Submit an encrypted signal, wait for the threshold, then reveal only your own result."
            : "Create or join a public collection room here before any encrypted NFT valuation signal can be submitted."}
        </p>
      </section>
      <section className="mainGrid stagger">
        <ScrollReveal delay={0}>
          <DealInfoCard deal={deal} />
        </ScrollReveal>
        <ScrollReveal delay={70}>
          <OperationStatusPanel operation={operation} />
        </ScrollReveal>
        <ScrollReveal delay={100}>
          <RoomProgressPanel deal={deal} result={result} />
        </ScrollReveal>
        {!deal ? (
          <>
            <ScrollReveal delay={140} className="wideReveal">
              <GlowCard>
                <section className="panel roomSetupPanel">
                  <p className="eyebrow">Room setup</p>
                  <h2>Pick a collection room before the private flow starts</h2>
                  <p className="muted">
                    Room labels, ids, holder addresses, and counts are public coordination metadata.
                    Valuation signals stay local until browser encryption produces an encrypted input.
                  </p>
                  <div className="roomSetupChecklist" aria-label="Room setup checklist">
                    <span className={setupDisabledReason ? "pending" : "ready"}>
                      {setupDisabledReason ?? "Wallet, contract, and network are ready"}
                    </span>
                    <span>Create or join a room</span>
                    <span>Submit encrypted NFT signal</span>
                    <span>Reveal only your own result</span>
                  </div>
                </section>
              </GlowCard>
            </ScrollReveal>
            <ScrollReveal delay={210}>
              <DealTagCreator
                key={defaultLabel}
                defaultLabel={defaultLabel}
                disabled={setupDisabled}
                onCreate={onCreateDeal}
                onNormalize={onNormalizeTag}
              />
            </ScrollReveal>
            <ScrollReveal delay={280}>
              <DealTagJoiner disabled={setupDisabled} onJoin={onJoinDeal} />
            </ScrollReveal>
          </>
        ) : null}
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
        <ScrollReveal delay={560}>
          <PrivacyReceiptPanel deal={deal} result={result} />
        </ScrollReveal>
      </section>
    </main>
  );
}
