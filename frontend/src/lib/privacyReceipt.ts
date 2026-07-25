import type { DealInfo, RevealedResult } from "../types";

function resultLine(result?: RevealedResult) {
  if (!result) return "Own result: not revealed";
  const label = result.type === "percentile" ? "percentile" : "rank";
  return `Own ${label}: ${result.value}`;
}

export function buildPrivacyReceipt(deal: DealInfo, result?: RevealedResult) {
  return [
    "Parity NFT privacy receipt",
    `Collection: ${deal.label}`,
    `Deal ID: ${deal.dealId}`,
    `Threshold: ${deal.threshold}`,
    `Max pool: ${deal.maxPool}`,
    `Participants: ${deal.participantCount}`,
    `Encrypted submissions: ${deal.submittedCount}`,
    `Ranking status: ${deal.rankingTriggered ? "complete" : "pending"}`,
    resultLine(result),
    "Omitted: raw NFT signal, ciphertext, cross-holder results, medians, averages, and spreads"
  ].join("\n");
}
