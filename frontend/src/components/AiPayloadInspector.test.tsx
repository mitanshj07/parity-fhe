import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AiPayloadInspector } from "./AiPayloadInspector";

describe("AiPayloadInspector", () => {
  it("shows sanitized payload only", () => {
    render(<AiPayloadInspector payload={{ resultType: "percentile", value: 73, category: "NFT holder signal" }} />);
    expect(screen.getByText(/percentile/)).toBeInTheDocument();
    expect(screen.queryByText(/5150/)).not.toBeInTheDocument();
  });
});
