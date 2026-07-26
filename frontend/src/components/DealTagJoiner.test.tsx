import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DealTagJoiner } from "./DealTagJoiner";

describe("DealTagJoiner", () => {
  it("blocks malformed room ids before the wallet call", async () => {
    const user = userEvent.setup();
    const onJoin = vi.fn().mockResolvedValue(undefined);

    render(<DealTagJoiner onJoin={onJoin} />);

    await user.type(screen.getByLabelText("Room ID"), "0xabc");

    expect(screen.getByText("Room ID must be a 32-byte hex value.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Join NFT room" })).toBeDisabled();
    expect(onJoin).not.toHaveBeenCalled();
  });

  it("trims and submits a valid public room id", async () => {
    const user = userEvent.setup();
    const onJoin = vi.fn().mockResolvedValue(undefined);
    const roomId = "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";

    render(<DealTagJoiner onJoin={onJoin} />);

    await user.type(screen.getByLabelText("Room ID"), ` ${roomId} `);
    await user.click(screen.getByRole("button", { name: "Join NFT room" }));

    expect(onJoin).toHaveBeenCalledWith(roomId);
  });
});
