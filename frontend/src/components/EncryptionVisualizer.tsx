import { Check, Circle, LoaderCircle, X } from "lucide-react";
import type { EncryptionStep } from "../types";
import { GlowCard } from "../components/GlowCard";
import { ParticleExplosion } from "../components/ParticleExplosion";

type Props = {
  steps: EncryptionStep[];
  ciphertextPreview?: string;
};

function StepIcon({ status }: { status: EncryptionStep["status"] }) {
  if (status === "complete") return <Check size={16} />;
  if (status === "active") return <LoaderCircle className="spin" size={16} />;
  if (status === "error") return <X size={16} />;
  return <Circle size={16} />;
}

export function EncryptionVisualizer({ steps, ciphertextPreview }: Props) {
  const allComplete = steps.length > 0 && steps.every((step) => step.status === "complete");

  return (
    <GlowCard>
      <section className="panel">
        <p className="eyebrow">cofhejs-style encryption via @cofhe/sdk</p>
        <h2>Encryption proof</h2>
        <div className="steps">
          {steps.map((step) => (
            <div className={`step ${step.status}`} key={step.label}>
              <StepIcon status={step.status} />
              <div>
                <strong>{step.label}</strong>
                {step.detail ? <span>{step.detail}</span> : null}
              </div>
            </div>
          ))}
        </div>
        <ParticleExplosion trigger={allComplete} />
        {ciphertextPreview ? (
          <div className="cipherBox">
            <span>Submitted handle</span>
            <code>{ciphertextPreview}</code>
          </div>
        ) : null}
      </section>
    </GlowCard>
  );
}
