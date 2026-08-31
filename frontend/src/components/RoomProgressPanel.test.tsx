import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RoomProgressPanel } from "./RoomProgressPanel";
import type { DealInfo } from "../types";

const activeDeal: DealInfo = {
  dealId: "0xabc0000000000000000000000000000000000000000000000000000000000000",
  label: "Pudgy Penguins - Floor Confidence - Q3",
  threshold: 3,
  maxPool: 5,
  participantCount: 2,
  submittedCount: 1,
  rankingTriggered: false
};

describe("RoomProgressPanel", () => {
  it("starts at room selection without private inputs", () => {
    render(<RoomProgressPanel />);

    expect(screen.getByRole("heading", { name: "Know the next safe action" })).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Room demo progress" })).toHaveAttribute("aria-valuenow", "0");
    expect(screen.getByText("Next: Room selected")).toBeInTheDocument();
    expect(screen.getByText("Create or join a public room first.")).toBeInTheDocument();
    expect(screen.getByText("No signal can be submitted yet.")).toBeInTheDocument();
  });

  it("marks joined and submitted counts as the active milestones", () => {
    render(<RoomProgressPanel deal={activeDeal} />);

    expect(screen.getByRole("progressbar", { name: "Room demo progress" })).toHaveAttribute("aria-valuenow", "17");
    expect(screen.getByText("Next: Cohort threshold")).toBeInTheDocument();
    expect(screen.getByText("2/3 holders joined.")).toBeInTheDocument();
    expect(screen.getByText("1/3 encrypted signals submitted.")).toBeInTheDocument();
  });

  it("points judges to ranking once the encrypted threshold is met", () => {
    render(<RoomProgressPanel deal={{ ...activeDeal, participantCount: 3, submittedCount: 3 }} />);

    expect(screen.getByRole("progressbar", { name: "Room demo progress" })).toHaveAttribute("aria-valuenow", "50");
    expect(screen.getByText("Next: Ranking computed")).toBeInTheDocument();
    expect(screen.getByText("Trigger after the signal threshold is met.")).toBeInTheDocument();
  });

  it("finishes after the caller-owned result is revealed", () => {
    render(
      <RoomProgressPanel
        deal={{ ...activeDeal, participantCount: 3, submittedCount: 3, rankingTriggered: true }}
        result={{ type: "percentile", value: 73 }}
      />
    );

    expect(screen.getByRole("progressbar", { name: "Room demo progress" })).toHaveAttribute("aria-valuenow", "100");
    expect(screen.getByText("All demo milestones complete")).toBeInTheDocument();
    expect(screen.getByText("Caller-owned percentile is revealed locally.")).toBeInTheDocument();

    const list = screen.getByRole("list");
    expect(within(list).getAllByRole("listitem")).toHaveLength(6);
  });
});
