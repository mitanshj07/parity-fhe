import type { AuditEvent, DealInfo, EncryptionStep, OperationStatus, RevealedResult, WalletState } from "../types";
import { problemStatement } from "../app/copy";
import { AiPayloadInspector } from "../components/AiPayloadInspector";
import { AuditTimeline } from "../components/AuditTimeline";
import { BidSubmissionPanel } from "../components/BidSubmissionPanel";
import { BlockchainCube } from "../components/BlockchainCube";
import { ComputationStatus } from "../components/ComputationStatus";
import { DealInfoCard } from "../components/DealInfoCard";
import { DealTagCreator } from "../components/DealTagCreator";
import { DealTagJoiner } from "../components/DealTagJoiner";
import { EncryptionVisualizer } from "../components/EncryptionVisualizer";
import { GlitchText } from "../components/GlitchText";
import { NetworkGate } from "../components/NetworkGate";
import { OperationStatusPanel } from "../components/OperationStatusPanel";
import { PulseRings } from "../components/PulseRings";
import { ResultReveal } from "../components/ResultReveal";
import { ScrollReveal } from "../components/ScrollReveal";
import { SystemStatusPanel } from "../components/SystemStatusPanel";
import { ThreeWalletDemo } from "../components/ThreeWalletDemo";
import { TypeWriter } from "../components/TypeWriter";
import { UnauthorizedReadDebugger } from "../components/UnauthorizedReadDebugger";
import { WalletConnect } from "../components/WalletConnect";
import { appChain, walletMatchesAppChain } from "../lib/viem";

type Props = {
  wallet: WalletState;
  walletError?: string | null;
  backendStatus: "unknown" | "online" | "offline";
  contractConfigured: boolean;
  contractAddress?: `0x${string}`;
  contractNetwork?: string;
  contractChainId?: number | null;
  contractExplorerUrl?: string | null;
  defaultLabel: string;
  deal?: DealInfo;
  steps: EncryptionStep[];
  ciphertextPreview?: string;
  auditEvents: AuditEvent[];
  aiPayload?: unknown;
  result?: RevealedResult;
  interpretation?: string;
  busy: boolean;
  operation: OperationStatus;
  onConnectWallet: () => Promise<void>;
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

export function HomePage({
  wallet, walletError, backendStatus, contractConfigured, contractAddress, contractNetwork,
  contractChainId, contractExplorerUrl, defaultLabel, deal, steps, ciphertextPreview, auditEvents, aiPayload, result, interpretation,
  busy, operation, onConnectWallet, onCreateDeal, onNormalizeTag, onJoinDeal, onSubmitBid,
  onTriggerRanking, onReveal, onInterpret, onUnauthorizedAttempt, onRefreshAudit
}: Props) {
  const targetChain = appChain();
  const walletOnTargetChain = walletMatchesAppChain(wallet.chainId);
  const disabled = busy || !wallet.connected || !contractConfigured || !walletOnTargetChain;
  const readinessLabel = contractConfigured
    ? wallet.connected && !walletOnTargetChain
      ? `Switch wallet to ${targetChain.name}`
      : `${contractNetwork ?? "Testnet"} contract ready`
    : "Contract address needed";

  return (
    <main className="screen">
      <section className="heroBand">
        <div>
          <div className="heroBadge">
            <span className="heroBadge__dot" />
            <span>{readinessLabel}</span>
          </div>
          <p className="eyebrow">Parity NFT / FHE BUIDL Mumbai / Encrypted Analytics</p>
          <GlitchText text="Private NFT floor analytics" className="heroTitle" />
          <p className="problem">{problemStatement}</p>
          <div className="heroChips">
            <span className="chip chip--accent">Fhenix FHE encrypted</span>
            <span className="chip chip--pink">CoFHE NFT signals</span>
            <span className="chip chip--cyan">
              <TypeWriter words={["Private floor conviction", "Encrypted holder analytics", "Owner-only percentiles", "On-chain FHE ranking"]} />
            </span>
          </div>
        </div>
        <div className="heroVisual">
          <PulseRings />
          <BlockchainCube />
        </div>
      </section>

      <section className="topGrid stagger">
        <ScrollReveal delay={0}>
          <WalletConnect wallet={wallet} onConnect={onConnectWallet} error={walletError} />
        </ScrollReveal>
        <ScrollReveal delay={70}>
          <NetworkGate wallet={wallet} />
        </ScrollReveal>
        <ScrollReveal delay={140}>
          <SystemStatusPanel
            backendStatus={backendStatus}
            contractConfigured={contractConfigured}
            contractAddress={contractAddress}
            network={contractNetwork}
            chainId={contractChainId}
            explorerUrl={contractExplorerUrl}
          />
        </ScrollReveal>
        <ScrollReveal delay={210}>
          <OperationStatusPanel operation={operation} />
        </ScrollReveal>
      </section>

      <section className="mainGrid stagger">
        <ScrollReveal delay={0}>
          <DealTagCreator
            key={defaultLabel}
            defaultLabel={defaultLabel}
            disabled={disabled}
            onCreate={onCreateDeal}
            onNormalize={onNormalizeTag}
          />
        </ScrollReveal>
        <ScrollReveal delay={70}>
          <DealTagJoiner disabled={disabled} onJoin={onJoinDeal} />
        </ScrollReveal>
        <ScrollReveal delay={140}>
          <DealInfoCard deal={deal} />
        </ScrollReveal>
        <ScrollReveal delay={210}>
          <BidSubmissionPanel disabled={disabled || !deal} onSubmitBid={onSubmitBid} />
        </ScrollReveal>
        <ScrollReveal delay={280}>
          <EncryptionVisualizer steps={steps} ciphertextPreview={ciphertextPreview} />
        </ScrollReveal>
        <ScrollReveal delay={350}>
          <ComputationStatus
            submitted={deal?.submittedCount ?? 0}
            threshold={deal?.threshold ?? 3}
            rankingTriggered={deal?.rankingTriggered ?? false}
            disabled={disabled || !deal}
            onTrigger={onTriggerRanking}
          />
        </ScrollReveal>
        <ScrollReveal delay={420}>
          <ResultReveal
            result={result}
            interpretation={interpretation}
            disabled={disabled || !deal?.rankingTriggered}
            onReveal={onReveal}
            onInterpret={onInterpret}
          />
        </ScrollReveal>
        <ScrollReveal delay={490}>
          <UnauthorizedReadDebugger disabled={disabled || !deal?.rankingTriggered} onAttempt={onUnauthorizedAttempt} />
        </ScrollReveal>
        <ScrollReveal delay={560}>
          <AiPayloadInspector payload={aiPayload} />
        </ScrollReveal>
        <ScrollReveal delay={630}>
          <AuditTimeline events={auditEvents} disabled={disabled || !deal} onRefresh={onRefreshAudit} />
        </ScrollReveal>
        <ScrollReveal delay={700}>
          <ThreeWalletDemo />
        </ScrollReveal>
      </section>
    </main>
  );
}
