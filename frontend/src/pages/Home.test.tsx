import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { baseSepolia } from "viem/chains";
import { HomePage } from "./Home";
import { problemStatement } from "../app/copy";

describe("HomePage", () => {
  it("states the rubric-critical problem statement", () => {
    render(
      <HomePage
        wallet={{ connected: false }}
        backendStatus="offline"
        contractConfigured={false}
        defaultLabel="Pudgy Penguins - Floor Confidence - Q3"
        operation={{ state: "idle", title: "Ready", detail: "Test idle state" }}
        steps={[]}
        auditEvents={[]}
        busy={false}
        onConnectWallet={vi.fn()}
        onCreateDeal={vi.fn()}
        onNormalizeTag={vi.fn()}
        onJoinDeal={vi.fn()}
        onSubmitBid={vi.fn()}
        onTriggerRanking={vi.fn()}
        onReveal={vi.fn()}
        onInterpret={vi.fn()}
        onUnauthorizedAttempt={vi.fn()}
        onRefreshAudit={vi.fn()}
      />
    );

    expect(screen.getByText(problemStatement)).toBeInTheDocument();
    expect(screen.getByText(/Private NFT floor analytics/i)).toBeInTheDocument();
    expect(screen.getByText("Contract address needed")).toBeInTheDocument();
  });

  it("keeps write actions disabled when the wallet is on the wrong chain", () => {
    render(
      <HomePage
        wallet={{ connected: true, chainId: baseSepolia.id }}
        backendStatus="online"
        contractConfigured
        contractAddress="0x56e39f3fea48c10896799f8f3d23e1b91749090b"
        contractNetwork="eth-sepolia"
        contractChainId={11155111}
        defaultLabel="Pudgy Penguins - Floor Confidence - Q3"
        operation={{ state: "idle", title: "Ready", detail: "Test idle state" }}
        steps={[]}
        auditEvents={[]}
        busy={false}
        onConnectWallet={vi.fn()}
        onCreateDeal={vi.fn()}
        onNormalizeTag={vi.fn()}
        onJoinDeal={vi.fn()}
        onSubmitBid={vi.fn()}
        onTriggerRanking={vi.fn()}
        onReveal={vi.fn()}
        onInterpret={vi.fn()}
        onUnauthorizedAttempt={vi.fn()}
        onRefreshAudit={vi.fn()}
      />
    );

    expect(screen.getByText("Switch wallet to Sepolia")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Create NFT room" })).toBeDisabled();
  });
});
