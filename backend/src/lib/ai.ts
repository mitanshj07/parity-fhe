import { z } from "zod";
import { normalizeTagSchema, interpretResultSchema } from "./validation.js";

export type NormalizeTagInput = z.infer<typeof normalizeTagSchema>;
export type InterpretResultInput = z.infer<typeof interpretResultSchema>;

function words(value: string) {
  return new Set(
    value
      .toLowerCase()
      .replace(/[^a-z0-9 ]/g, " ")
      .split(/\s+/)
      .filter(Boolean)
  );
}

function similarity(a: string, b: string) {
  const aw = words(a);
  const bw = words(b);
  const intersection = [...aw].filter((word) => bw.has(word)).length;
  const union = new Set([...aw, ...bw]).size || 1;
  return intersection / union;
}

export async function normalizeTag(input: NormalizeTagInput) {
  const ranked = input.existingLabels
    .map((label) => ({ label, score: similarity(input.newLabel, label) }))
    .sort((a, b) => b.score - a.score);

  const best = ranked[0];
  if (!best || best.score < 0.35) {
    return {
      suggestedMatch: null,
      confidence: "low" as const,
      reason: "No close public label match found",
      sanitizedPayload: input
    };
  }

  return {
    suggestedMatch: best.label,
    confidence: best.score > 0.65 ? ("high" as const) : ("medium" as const),
    reason: "Likely same NFT collection signal based only on public label text",
    sanitizedPayload: input
  };
}

export async function interpretResult(input: InterpretResultInput) {
  const noun = input.resultType === "percentile" ? "percentile" : "rank score";
  const interpretation =
    input.value >= 75
      ? `Your own revealed ${noun} is high for ${input.category}. Treat this as strong private floor conviction before moving higher.`
      : input.value >= 40
        ? `Your own revealed ${noun} is in the middle band for ${input.category}. Compare traits, liquidity, and wallet strategy before changing exposure.`
        : `Your own revealed ${noun} is low for ${input.category}. You may have room to revisit floor assumptions or collection conviction.`;

  return {
    interpretation,
    sanitizedPayload: input
  };
}
