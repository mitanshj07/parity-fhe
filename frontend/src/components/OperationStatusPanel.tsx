import { CheckCircle2, LoaderCircle, OctagonAlert, Radio } from "lucide-react";
import type { OperationStatus } from "../types";
import { GlowCard } from "./GlowCard";

type Props = {
  operation: OperationStatus;
};

function Icon({ state }: { state: OperationStatus["state"] }) {
  if (state === "running") return <LoaderCircle className="spin" size={18} />;
  if (state === "success") return <CheckCircle2 size={18} />;
  if (state === "error") return <OctagonAlert size={18} />;
  return <Radio size={18} />;
}

export function OperationStatusPanel({ operation }: Props) {
  return (
    <GlowCard>
      <section className={`panel compact operationPanel ${operation.state}`}>
        <div>
          <p className="eyebrow">Operation</p>
          <h2>{operation.title}</h2>
          <p className="muted">{operation.detail}</p>
          {operation.txHash ? <code className="miniCode">{operation.txHash}</code> : null}
        </div>
        <Icon state={operation.state} />
      </section>
    </GlowCard>
  );
}
