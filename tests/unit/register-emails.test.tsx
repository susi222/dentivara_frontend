import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

import { RegisterForm } from "@/components/auth/register-form";

describe("sign-up email choice", () => {
  // Consent to marketing emails must be given, not assumed (GDPR / UK PECR): the box starts
  // unticked (QA regulatory report, Dec 2026).
  it("starts unticked, and the user can tick it", async () => {
    render(<RegisterForm />);
    const box = screen.getByRole("checkbox", {
      name: /Send me tips and updates by email/,
    });
    expect(box).not.toBeChecked();
    await userEvent.click(box);
    expect(box).toBeChecked();
  });
});
