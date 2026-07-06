import { Eye, Sparkles } from "lucide-react";
import type { RevealedResult } from "../types";
import { GlowCard } from "./GlowCard";
import { AnimatedCounter } from "./AnimatedCounter";
import { ParticleExplosion } from "./ParticleExplosion";

type Props = {
  result?: RevealedResult;
  interpretation?: string;
  disabled?: boolean;
  onReveal: () => Promise<void>;
  onInterpret: () => Promise<void>;
};

export function ResultReveal({ result, interpretation, disabled, onReveal, onInterpret }: Props) {
  return (
    <GlowCard>
      <section className="panel resultPanel">
        <ParticleExplosion trigger={Boolean(result)} />
        <p className="eyebrow">Caller-owned reveal</p>
        <h2>
          {result ? (
            <>
              <AnimatedCounter
                value={result.value}
                suffix={result.type === "percentile" ? "th percentile" : " rank score"}
              />
            </>
          ) : (
            "Hidden until permit decrypt"
          )}
        </h2>
        <p className="muted">`decryptForView` reveals only the connected wallet's permitted handle locally.</p>
        <div className="buttonRow">
          <button className="fullButton" disabled={disabled} onClick={onReveal}>
            <Eye size={18} />
            Reveal mine
          </button>
          <button className="fullButton secondary" disabled={!result} onClick={onInterpret}>
            <Sparkles size={18} />
            Interpret mine
          </button>
        </div>
        {interpretation ? <p className="callout">{interpretation}</p> : null}
      </section>
    </GlowCard>
  );
}
