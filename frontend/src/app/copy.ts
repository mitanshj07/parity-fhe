export const problemStatement =
  "NFT holders submit private valuation signals for the same collection, then learn only their own encrypted percentile without leaking wallet strategy, floor conviction, or portfolio numbers.";

export const seededJudgeScenario = {
  label: "Pudgy Penguins - Floor Confidence - Q3",
  bids: ["5150", "3200", "8700"],
  expected: ["middle holder signal", "low holder signal", "high holder signal"]
};
