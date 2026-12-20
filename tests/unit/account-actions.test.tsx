import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AccountActions } from "@/components/admin/account-actions";

const account = {
  id: "u1",
  name: "Priya Shah",
  email: "priya@mailbox.org",
  suspended: false,
};

afterEach(() => vi.restoreAllMocks());

async function typeNewPassword() {
  render(<AccountActions account={account} onChange={() => {}} />);
  await userEvent.click(screen.getByRole("button", { name: "Reset password" }));
  await userEvent.type(
    screen.getByLabelText(/^Temporary password for Priya Shah/),
    "TempPass2026",
  );
  await userEvent.click(screen.getByRole("button", { name: "Set password" }));
}

describe("Reset password asks before setting a new password", () => {
  it("does nothing when the admin cancels", async () => {
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
    const fetchMock = vi.spyOn(globalThis, "fetch");
    await typeNewPassword();
    expect(confirm).toHaveBeenCalledWith(
      expect.stringMatching(/^Set a new password for Priya Shah\?/),
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sets it and says so when the admin confirms", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response("{}", { status: 200 }));
    await typeNewPassword();
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/admin/accounts/u1/password",
      expect.objectContaining({ method: "POST" }),
    );
    expect(
      await screen.findByText(/^New password set for Priya Shah\./),
    ).toBeInTheDocument();
  });
});
