import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { BidSubmissionPanel } from "./BidSubmissionPanel";

describe("BidSubmissionPanel", () => {
  it("submits the normalized default signal", async () => {
    const user = userEvent.setup();
    const onSubmitBid = vi.fn().mockResolvedValue(undefined);

    render(<BidSubmissionPanel onSubmitBid={onSubmitBid} />);

    await user.click(screen.getByRole("button", { name: "Encrypt NFT signal" }));

    expect(onSubmitBid).toHaveBeenCalledWith("5150");
  });

  it("normalizes separators before submission", async () => {
    const user = userEvent.setup();
    const onSubmitBid = vi.fn().mockResolvedValue(undefined);

    render(<BidSubmissionPanel onSubmitBid={onSubmitBid} />);

    const input = screen.getByLabelText("Local-only valuation score");
    await user.clear(input);
    await user.type(input, "9,250");
    await user.click(screen.getByRole("button", { name: "Encrypt NFT signal" }));

    expect(onSubmitBid).toHaveBeenCalledWith("9250");
  });

  it("blocks invalid scores before encryption", async () => {
    const user = userEvent.setup();
    const onSubmitBid = vi.fn().mockResolvedValue(undefined);

    render(<BidSubmissionPanel onSubmitBid={onSubmitBid} />);

    const input = screen.getByLabelText("Local-only valuation score");
    await user.clear(input);
    await user.type(input, "12.5");

    expect(screen.getByText("Use whole-number NFT valuation scores only.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Encrypt NFT signal" })).toBeDisabled();
  });

  it("applies a preset signal", async () => {
    const user = userEvent.setup();
    const onSubmitBid = vi.fn().mockResolvedValue(undefined);

    render(<BidSubmissionPanel onSubmitBid={onSubmitBid} />);

    await user.click(screen.getByRole("button", { name: /Bullish/i }));

    expect(screen.getByLabelText("Local-only valuation score")).toHaveValue("7400");
  });
});
