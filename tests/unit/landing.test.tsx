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

  it("lists the three pilot offers with prices", () => {
    render(<Home />);
    const plans = screen.getByRole("region", { name: /Start free/i });
    expect(within(plans).getByText("Explorer")).toBeInTheDocument();
    expect(within(plans).getByText("$149")).toBeInTheDocument();
    expect(within(plans).getByText("$99")).toBeInTheDocument();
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
