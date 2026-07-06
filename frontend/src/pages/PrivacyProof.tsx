import { AiPayloadInspector } from "../components/AiPayloadInspector";
import { GlowCard } from "../components/GlowCard";
import { PrivacyProofPanel } from "../components/PrivacyProofPanel";
import { ScrollReveal } from "../components/ScrollReveal";

type Props = {
  aiPayload?: unknown;
};

export function PrivacyProofPage({ aiPayload }: Props) {
  return (
    <main className="screen">
      <section className="pageHeader">
        <p className="eyebrow">Proof surface</p>
        <h1>Privacy is structural</h1>
        <p className="muted">Not UI theater - Parity NFT relies on CoFHE ACLs and permit-scoped `decryptForView`.</p>
      </section>
      <section className="mainGrid stagger">
        <ScrollReveal delay={0}>
          <PrivacyProofPanel />
        </ScrollReveal>
        <ScrollReveal delay={70}>
          <GlowCard>
            <section className="panel">
              <p className="eyebrow">Database proof</p>
              <h2>Metadata-only schema</h2>
              <pre className="payload">{`deal_tags(
  contract_deal_id,
  label,
  normalized_label,
  creator_wallet,
  threshold,
  max_pool,
  participant_count,
  ranking_triggered,
  created_at
)

deal_tag_participants(
  deal_tag_id,
  wallet_address,
  joined_at
)`}</pre>
            </section>
          </GlowCard>
        </ScrollReveal>
        <ScrollReveal delay={140}>
          <GlowCard>
            <section className="panel">
              <p className="eyebrow">Contract proof</p>
              <h2>No sensitive events</h2>
              <p className="muted">Events include room creation, holder joins, encrypted signal submission, ranking, and result permission grants. They never emit raw valuations, ranks, percentiles, aggregates, or plaintext comparisons.</p>
            </section>
          </GlowCard>
        </ScrollReveal>
        <ScrollReveal delay={210}>
          <AiPayloadInspector payload={aiPayload} />
        </ScrollReveal>
      </section>
    </main>
  );
}
