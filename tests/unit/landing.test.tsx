import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import Home from "@/app/page";
import { siteConfig } from "@/content/site";
import { faqs } from "@/content/landing";

describe("landing page", () => {
  it("renders landmarks and a single h1", () => {
    render(<Home />);
    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });

  it("renders every planned section", () => {
    render(<Home />);
    for (const name of [
      /Built for internationally trained dentists/i,
      /From scattered tasks/i,
      /Start free/i,
      /Built on trust/i,
      /Frequently asked/i,
    ]) {
      expect(screen.getByRole("heading", { name })).toBeInTheDocument();
    }
  });

  it("shows the required disclaimer in the footer", () => {
    render(<Home />);
    const footer = screen.getByRole("contentinfo");
    expect(within(footer).getByText(siteConfig.disclaimer)).toBeInTheDocument();
  });

  it("lists the plans and single services with prices", () => {
    render(<Home />);
    const plans = screen.getByRole("region", { name: /Start free/i });
    for (const name of ["Free", "Yearly", "Pro", "Premium"]) {
      expect(within(plans).getByRole("heading", { name })).toBeInTheDocument();
    }
    for (const price of ["$0", "$1,499", "$2,799"]) {
      expect(within(plans).getByText(price)).toBeInTheDocument();
    }
    const yearly = within(plans)
      .getByRole("heading", { name: "Yearly" })
      .closest("li")!;
    expect(within(yearly).getByText("$200")).toBeInTheDocument();
    expect(
      within(plans).getByText("Mock interview and review (90 min)"),
    ).toBeInTheDocument();
    expect(
      within(plans).getByText(
        "A full practice interview with a mentor, then written feedback.",
      ),
    ).toBeInTheDocument();
    expect(
      within(plans).getByText(/use within 1 month of buying/),
    ).toBeInTheDocument();
  });

  it("gives every plan card a button, and says the refund rules next to the prices", () => {
    render(<Home />);
    const plans = screen.getByRole("region", { name: /Start free/i });
    expect(
      within(plans).getByRole("link", { name: "Start free" }),
    ).toHaveAttribute("href", "/register");
    for (const name of ["Yearly", "Pro", "Premium"]) {
      expect(
        within(plans).getByRole("link", { name: `Choose ${name}` }),
      ).toHaveAttribute("href", "/plan");
    }
    expect(
      within(plans).getByText(/refunded in full if you cancel within 7 days/),
    ).toBeInTheDocument();
    expect(
      within(plans).getByRole("link", { name: "Payment and refund terms" }),
    ).toHaveAttribute("href", "/terms#payments");
  });

  it("switches the plan price between yearly and monthly", async () => {
    render(<Home />);
    const plans = screen.getByRole("region", { name: /Start free/i });
    expect(within(plans).getByRole("radio", { name: /Yearly/ })).toBeChecked();
    expect(within(plans).getByText("Save $40")).toBeInTheDocument();
    await userEvent.click(
      within(plans).getByRole("radio", { name: "Monthly" }),
    );
    expect(
      within(plans).getByRole("heading", { name: "Monthly" }),
    ).toBeInTheDocument();
    const monthly = within(plans)
      .getByRole("heading", { name: "Monthly" })
      .closest("li")!;
    expect(within(monthly).getByText("$20")).toBeInTheDocument();
    expect(within(monthly).getByText("a month")).toBeInTheDocument();
    expect(
      within(plans).queryByRole("heading", { name: "Yearly" }),
    ).not.toBeInTheDocument();
  });

  it("renders all FAQ entries", () => {
    render(<Home />);
    for (const f of faqs) {
      expect(screen.getByText(f.q)).toBeInTheDocument();
    }
  });

  it("does not make admission guarantees or predictions", () => {
    const { container } = render(<Home />);
    expect(container.textContent).not.toMatch(
      /guaranteed admission|100% success/i,
    );
  });

  it("toggles the mobile menu with correct aria state", async () => {
    const user = userEvent.setup();
    render(<Home />);
    const toggle = screen.getByRole("button", { name: /open menu/i });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await user.click(toggle);
    expect(screen.getByRole("button", { name: /close menu/i })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(
      screen.getByRole("navigation", { name: "Mobile" }),
    ).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(
      screen.queryByRole("navigation", { name: "Mobile" }),
    ).not.toBeInTheDocument();
  });
});
