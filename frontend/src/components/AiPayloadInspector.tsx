import { FileSearch } from "lucide-react";
import { GlowCard } from "./GlowCard";

type Props = {
  payload?: unknown;
};

export function AiPayloadInspector({ payload }: Props) {
  return (
    <GlowCard>
      <section className="panel">
        <div className="sectionHeader">
          <div>
            <p className="eyebrow">AI payload proof</p>
            <h2>Sanitized only</h2>
          </div>
          <FileSearch size={20} />
        </div>
        <pre className="payload">{JSON.stringify(payload ?? { status: "No AI call made yet" }, null, 2)}</pre>
      </section>
    </GlowCard>
  );
}
