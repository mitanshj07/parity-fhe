import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { sepolia } from "viem/chains";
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
});
