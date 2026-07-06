import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SystemStatusPanel } from "./SystemStatusPanel";

describe("SystemStatusPanel", () => {
  it("shows deployed contract metadata and explorer link", () => {
    render(
      <SystemStatusPanel
        backendStatus="online"
        contractConfigured
        contractAddress="0x56e39f3fea48c10896799f8f3d23e1b91749090b"
        network="eth-sepolia"
        chainId={11155111}
        explorerUrl="https://sepolia.etherscan.io/address/0x56e39f3fea48c10896799f8f3d23e1b91749090b"
      />
    );

    expect(screen.getByText("Contract configured")).toBeInTheDocument();
    expect(screen.getByText(/Network: eth-sepolia \(11155111\)/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /view contract/i })).toHaveAttribute(
      "href",
      "https://sepolia.etherscan.io/address/0x56e39f3fea48c10896799f8f3d23e1b91749090b"
    );
  });
});
