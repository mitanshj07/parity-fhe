import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EncryptionVisualizer } from "./EncryptionVisualizer";

describe("EncryptionVisualizer", () => {
  it("shows encryption progress and ciphertext handles", () => {
    render(
      <EncryptionVisualizer
        ciphertextPreview="123456..."
        steps={[
          { label: "Plaintext local", status: "complete" },
          { label: "Encrypting input", status: "active", detail: "worker running" }
        ]}
      />
    );

    expect(screen.getByText("Plaintext local")).toBeInTheDocument();
    expect(screen.getByText("Encrypting input")).toBeInTheDocument();
    expect(screen.getByText("123456...")).toBeInTheDocument();
  });
});
