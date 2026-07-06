import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { WalletConnect } from "./WalletConnect";

describe("WalletConnect", () => {
  it("shows disconnected wallet state", () => {
    render(<WalletConnect wallet={{ connected: false }} onConnect={vi.fn()} />);
    expect(screen.getByText("Connect holder wallet")).toBeInTheDocument();
  });
});
