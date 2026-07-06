import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { UnauthorizedReadDebugger } from "./UnauthorizedReadDebugger";

describe("UnauthorizedReadDebugger", () => {
  it("renders the access-denied failure state", async () => {
    const user = userEvent.setup();
    const onAttempt = vi.fn().mockResolvedValue("Access Denied. ACL blocked this wallet.");
    render(<UnauthorizedReadDebugger onAttempt={onAttempt} />);

    await user.type(screen.getByLabelText("Target holder address"), "0x1111111111111111111111111111111111111111");
    await user.click(screen.getByRole("button", { name: /attempt read/i }));

    expect(await screen.findByText(/Access Denied/)).toBeInTheDocument();
  });
});
