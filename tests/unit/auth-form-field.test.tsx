import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { FormField } from "@/components/auth/form-field";
import { PasswordChecklist } from "@/components/auth/password-checklist";

describe("FormField", () => {
  it("shows only the first error and marks the input invalid", () => {
    render(
      <FormField
        id="name"
        label="Full name"
        errors={["Name is required.", "Name must be at least 2 characters."]}
      />,
    );
    const input = screen.getByLabelText("Full name");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("Name is required.")).toBeInTheDocument();
    expect(
      screen.queryByText("Name must be at least 2 characters."),
    ).not.toBeInTheDocument();
  });

  it("toggles password visibility", async () => {
    render(<FormField id="password" label="Password" type="password" />);
    const input = screen.getByLabelText("Password", { selector: "input" });
    expect(input).toHaveAttribute("type", "password");

    await userEvent.click(
      screen.getByRole("button", { name: "Show password" }),
    );
    expect(input).toHaveAttribute("type", "text");
    await userEvent.click(
      screen.getByRole("button", { name: "Hide password" }),
    );
    expect(input).toHaveAttribute("type", "password");
  });

  it("warns when Caps Lock is on in a password field", () => {
    render(<FormField id="password" label="Password" type="password" />);
    const input = screen.getByLabelText("Password", { selector: "input" });

    fireEvent.keyUp(input, { key: "A", modifierCapsLock: true });
    expect(screen.getByText("Caps Lock is on")).toBeInTheDocument();
    expect(input.getAttribute("aria-describedby")).toContain("password-caps");

    fireEvent.keyUp(input, { key: "a", modifierCapsLock: false });
    expect(screen.queryByText("Caps Lock is on")).not.toBeInTheDocument();
  });
});

describe("PasswordChecklist", () => {
  it("marks each rule as met or unmet", () => {
    render(<PasswordChecklist id="rules" value="dental" showUnmet />);
    const items = screen.getAllByRole("listitem");
    expect(items.map((item) => item.dataset.state)).toEqual([
      "unmet",
      "met",
      "unmet",
    ]);
  });
});
