import { Clock3 } from "lucide-react";
import type { AuditEvent } from "../types";
import { GlowCard } from "./GlowCard";

type Props = {
  events: AuditEvent[];
  disabled?: boolean;
  onRefresh?: () => Promise<void>;
};

export function AuditTimeline({ events, disabled, onRefresh }: Props) {
  return (
    <GlowCard>
      <section className="panel">
        <div className="sectionHeader">
          <div>
            <p className="eyebrow">Audit timeline</p>
            <h2>Non-sensitive events</h2>
          </div>
          <Clock3 size={20} />
        </div>
        {onRefresh ? (
          <button className="fullButton secondary" disabled={disabled} onClick={onRefresh}>
            Refresh on-chain events
          </button>
        ) : null}
        <div className="timeline">
          {events.length === 0 ? <p className="muted">No local or indexed events loaded yet.</p> : null}
          {events.map((event, index) => (
            <div
              key={`${event.name}-${event.timestamp}`}
              className="timelineItem"
              style={{ animationDelay: `${index * 0.08}s` }}
            >
              <strong>{event.name}</strong>
              <span>{event.detail}</span>
              {event.txHash ? <code>{event.txHash}</code> : null}
              <time>{event.timestamp}</time>
            </div>
          ))}
        </div>
      </section>
    </GlowCard>
  );
}
