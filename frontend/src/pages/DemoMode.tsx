import { seededJudgeScenario } from "../app/copy";
import { GlowCard } from "../components/GlowCard";
import { ScrollReveal } from "../components/ScrollReveal";
import { ThreeWalletDemo } from "../components/ThreeWalletDemo";

type Props = {
  onUseScenario: () => void;
};

export function DemoModePage({ onUseScenario }: Props) {
  return (
    <main className="screen">
      <section className="pageHeader">
        <p className="eyebrow">NFT analytics demo</p>
        <h1>{seededJudgeScenario.label}</h1>
        <p className="muted">Prefills the judge-facing NFT collection scenario without faking encryption or transactions.</p>
      </section>
      <section className="mainGrid stagger">
        <ScrollReveal delay={0}>
          <ThreeWalletDemo />
        </ScrollReveal>
        <ScrollReveal delay={70}>
          <GlowCard>
            <section className="panel">
              <p className="eyebrow">Live 5-beat script</p>
              <ol className="scriptList">
                <li>Open three isolated holder wallet sessions under the same collection signal.</li>
                <li>Each holder encrypts a private NFT valuation locally in the browser.</li>
                <li>Submit ciphertext on-chain and show 3/3 signals submitted.</li>
                <li>Compute encrypted percentile analytics after threshold is reached.</li>
                <li>Reveal each wallet's own result, then show cross-holder access denied.</li>
              </ol>
              <button className="fullButton" onClick={onUseScenario}>Load scenario label</button>
            </section>
          </GlowCard>
        </ScrollReveal>
      </section>
    </main>
  );
}
