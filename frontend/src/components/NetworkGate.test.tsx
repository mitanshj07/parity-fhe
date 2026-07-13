import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { baseSepolia, sepolia } from "viem/chains";
import { NetworkGate } from "./NetworkGate";

describe("NetworkGate", () => {
  it("disables network switching until a wallet is connected", () => {
    render(<NetworkGate wallet={{ connected: false }} />);

    expect(screen.getByText("Connect a browser wallet before switching networks.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Switch network" })).toBeDisabled();
  });

  it("disables the switch action on the configured network", () => {
    render(<NetworkGate wallet={{ connected: true, chainId: sepolia.id }} />);

    expect(screen.getByRole("button", { name: "Switch network" })).toBeDisabled();
    expect(screen.getByText("Sepolia")).toBeInTheDocument();
  });

  it("warns when a connected wallet is on the wrong chain", () => {
    render(<NetworkGate wallet={{ connected: true, chainId: baseSepolia.id }} />);

    expect(screen.getByText(/Switch to Sepolia/i)).toBeInTheDocument();
    expect(screen.getByText(/Network switch is unavailable in this browser/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Switch network" })).toBeDisabled();
  });
});
