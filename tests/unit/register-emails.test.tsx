import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

import { RegisterForm } from "@/components/auth/register-form";

describe("sign-up email choice", () => {
  it("starts ticked, and the user can untick it", async () => {
    render(<RegisterForm />);
    const box = screen.getByRole("checkbox", {
      name: /Send me tips and updates by email/,
    });
    expect(box).toBeChecked();
    await userEvent.click(box);
    expect(box).not.toBeChecked();
  });
});
