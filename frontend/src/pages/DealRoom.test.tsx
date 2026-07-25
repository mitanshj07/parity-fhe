import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DealRoomPage } from "./DealRoom";
import type { DealInfo } from "../types";

const baseProps = {
  defaultLabel: "Pudgy Penguins - Floor Confidence - Q3",
  operation: { state: "idle" as const, title: "Ready", detail: "Test idle state" },
  steps: [],
  auditEvents: [],
  onCreateDeal: vi.fn(),
  onNormalizeTag: vi.fn(),
  onJoinDeal: vi.fn(),
  onSubmitBid: vi.fn(),
  onTriggerRanking: vi.fn(),
  onReveal: vi.fn(),
  onInterpret: vi.fn(),
  onUnauthorizedAttempt: vi.fn(),
  onRefreshAudit: vi.fn()
};

describe("DealRoomPage", () => {
  const activeDeal: DealInfo = {
    dealId: "0xabc0000000000000000000000000000000000000000000000000000000000000",
    label: "Pudgy Penguins - Floor Confidence - Q3",
    threshold: 3,
    maxPool: 5,
    participantCount: 2,
    submittedCount: 1,
    rankingTriggered: false
  };

  it("shows room setup actions before a deal is selected", () => {
    render(
      <DealRoomPage
        {...baseProps}
        disabled
        setupDisabledReason="Connect a wallet to create or join a room"
      />
    );

    expect(screen.getByRole("heading", { level: 1, name: "No collection selected" })).toBeInTheDocument();
    expect(screen.getByText("Pick a collection room before the private flow starts")).toBeInTheDocument();
    expect(screen.getByText("Connect a wallet to create or join a room")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Create NFT room" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Join NFT room" })).toBeDisabled();
  });

  it("lets a ready wallet create the default public room from the Room tab", async () => {
    const user = userEvent.setup();
    const onCreateDeal = vi.fn().mockResolvedValue(undefined);

    render(
      <DealRoomPage
        {...baseProps}
        disabled={false}
        onCreateDeal={onCreateDeal}
      />
    );

    await user.click(screen.getByRole("button", { name: "Create NFT room" }));

    expect(onCreateDeal).toHaveBeenCalledWith("Pudgy Penguins - Floor Confidence - Q3", 3, 5);
  });

  it("hides setup actions after a room is active", () => {
    render(<DealRoomPage {...baseProps} deal={activeDeal} disabled={false} />);

    expect(screen.getByRole("heading", { level: 1, name: activeDeal.label })).toBeInTheDocument();
    expect(screen.queryByText("Pick a collection room before the private flow starts")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Create NFT room" })).not.toBeInTheDocument();
  });

  it("shows a sanitized privacy receipt for the active room", () => {
    render(<DealRoomPage {...baseProps} deal={activeDeal} disabled={false} />);

    expect(screen.getByRole("heading", { level: 2, name: "Share the proof, not the signal" })).toBeInTheDocument();
    expect(screen.getByLabelText("Privacy receipt text")).toHaveTextContent("Collection: Pudgy Penguins - Floor Confidence - Q3");
    expect(screen.getByLabelText("Privacy receipt text")).toHaveTextContent("Own result: not revealed");
    expect(screen.getByLabelText("Privacy receipt text")).toHaveTextContent("Omitted: raw NFT signal, ciphertext");
  });

  it("includes only the caller-owned revealed result in the copied receipt", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(globalThis.navigator, "clipboard", {
      value: { writeText },
      configurable: true
    });

    render(
      <DealRoomPage
        {...baseProps}
        deal={{ ...activeDeal, rankingTriggered: true }}
        result={{ type: "percentile", value: 73 }}
        disabled={false}
      />
    );

    await user.click(screen.getByRole("button", { name: "Copy privacy receipt" }));

    expect(writeText).toHaveBeenCalledWith(expect.stringContaining("Own percentile: 73"));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining("Omitted: raw NFT signal, ciphertext"));
    expect(writeText).toHaveBeenCalledWith(expect.not.stringContaining("median:"));
    expect(writeText).toHaveBeenCalledWith(expect.not.stringContaining("average:"));
    expect(writeText).toHaveBeenCalledWith(expect.not.stringContaining("spread:"));
    expect(screen.getByRole("button", { name: "Receipt copied" })).toBeInTheDocument();
  });

  it("shows clipboard fallback copy when browser permissions block receipt copy", async () => {
    const user = userEvent.setup();
    Object.defineProperty(globalThis.navigator, "clipboard", {
      value: { writeText: vi.fn().mockRejectedValue(new Error("denied")) },
      configurable: true
    });

    render(<DealRoomPage {...baseProps} deal={activeDeal} disabled={false} />);

    await user.click(screen.getByRole("button", { name: "Copy privacy receipt" }));

    expect(screen.getByRole("status")).toHaveTextContent("Clipboard access is unavailable in this browser.");
  });
});
