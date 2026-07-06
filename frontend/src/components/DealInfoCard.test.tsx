import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DealInfoCard } from "./DealInfoCard";

describe("DealInfoCard", () => {
  it("shows public holders and submitters without valuations", () => {
    render(
      <DealInfoCard
        deal={{
          dealId: "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
          label: "Pudgy Penguins - Floor Confidence - Q3",
          threshold: 3,
          maxPool: 5,
          participantCount: 2,
          submittedCount: 1,
          rankingTriggered: false,
          participants: ["0x1111111111111111111111111111111111111111"],
          submitters: ["0x2222222222222222222222222222222222222222"]
        }}
      />
    );

    expect(screen.getByText("Holders")).toBeInTheDocument();
    expect(screen.getByText("Signal submitters")).toBeInTheDocument();
    expect(screen.getByText("0x1111111111111111111111111111111111111111")).toBeInTheDocument();
    expect(screen.queryByText("5150")).not.toBeInTheDocument();
  });
});
