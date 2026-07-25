import { ClipboardCheck, Copy, ShieldCheck } from "lucide-react";
import { useMemo, useState } from "react";
import type { DealInfo, RevealedResult } from "../types";
import { GlowCard } from "./GlowCard";
import { buildPrivacyReceipt } from "../lib/privacyReceipt";

type Props = {
  deal?: DealInfo;
  result?: RevealedResult;
};

export function PrivacyReceiptPanel({ deal, result }: Props) {
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "unavailable">("idle");
  const [copiedReceipt, setCopiedReceipt] = useState("");
  const receipt = useMemo(() => deal ? buildPrivacyReceipt(deal, result) : "", [deal, result]);
  const receiptIsCopied = copyStatus === "copied" && copiedReceipt === receipt;

  async function copyReceipt() {
    if (!receipt || !globalThis.navigator?.clipboard?.writeText) {
      setCopyStatus("unavailable");
      setCopiedReceipt("");
      return;
    }

    try {
      await globalThis.navigator.clipboard.writeText(receipt);
      setCopiedReceipt(receipt);
      setCopyStatus("copied");
    } catch {
      setCopiedReceipt("");
      setCopyStatus("unavailable");
    }
  }

  return (
    <GlowCard>
      <section className="panel privacyReceiptPanel">
        <div className="sectionHeader">
          <div>
            <p className="eyebrow">Privacy receipt</p>
            <h2>Share the proof, not the signal</h2>
          </div>
          <ShieldCheck size={20} />
        </div>
        {deal ? (
          <>
            <p className="muted">
              Copy a judge-ready summary that includes only public room metadata and your locally revealed result when available.
            </p>
            <pre className="receiptBox" aria-label="Privacy receipt text">{receipt}</pre>
            <button className="fullButton secondary" type="button" onClick={copyReceipt}>
              {receiptIsCopied ? <ClipboardCheck size={18} /> : <Copy size={18} />}
              {receiptIsCopied ? "Receipt copied" : "Copy privacy receipt"}
            </button>
            {copyStatus === "unavailable" ? (
              <p className="error" role="status">Clipboard access is unavailable in this browser.</p>
            ) : null}
          </>
        ) : (
          <p className="muted">Create or join a room to generate a sanitized receipt for the demo.</p>
        )}
      </section>
    </GlowCard>
  );
}
