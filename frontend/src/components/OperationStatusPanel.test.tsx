import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { OperationStatusPanel } from "./OperationStatusPanel";

describe("OperationStatusPanel", () => {
  it("shows visible error details", () => {
    render(
      <OperationStatusPanel
        operation={{
          state: "error",
          title: "Submit encrypted NFT signal",
          detail: "User rejected the transaction"
        }}
      />
    );

    expect(screen.getByText("Submit encrypted NFT signal")).toBeInTheDocument();
    expect(screen.getByText("User rejected the transaction")).toBeInTheDocument();
  });

  it("shows transaction hashes during pending operations", () => {
    render(
      <OperationStatusPanel
        operation={{
          state: "running",
          title: "Compute encrypted analytics",
          detail: "Waiting for encrypted ranking transaction.",
          txHash: "0x1111111111111111111111111111111111111111111111111111111111111111"
        }}
      />
    );

    expect(screen.getByText("Compute encrypted analytics")).toBeInTheDocument();
    expect(screen.getByText("0x1111111111111111111111111111111111111111111111111111111111111111")).toBeInTheDocument();
  });
});
