import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { beforeAll, describe, expect, it } from "vitest";
import { PhoneFields } from "@/components/auth/phone-fields";

function Phone({ start = "" }: { start?: string }) {
  const [country, setCountry] = useState(start);
  const [number, setNumber] = useState("");
  return (
    <form>
      <PhoneFields
        id="phone"
        country={country}
        number={number}
        onCountryChange={setCountry}
        onNumberChange={setNumber}
      />
    </form>
  );
}

// The test page (jsdom) has no scrolling; browsers do.
beforeAll(() => {
  Element.prototype.scrollIntoView ??= () => {};
});

const box = () => screen.getByLabelText("Phone number") as HTMLInputElement;
const countryButton = () => screen.getByRole("button", { name: /^Country:/ });
const frame = () => new Promise((r) => requestAnimationFrame(() => r(null)));

describe("PhoneFields: the Country button and the number box", () => {
  it("starts with no country, then picks one from the searchable list", async () => {
    render(<Phone />);
    expect(countryButton()).toHaveAccessibleName(
      "Country: choose your country",
    );
    await userEvent.click(countryButton());
    const search = screen.getByRole("combobox", { name: "Search country" });
    expect(search).toHaveFocus();
    await userEvent.type(search, "ind");
    expect(screen.getAllByRole("option")[0]).toHaveTextContent("India+91");
    await userEvent.keyboard("{Enter}");
    expect(countryButton()).toHaveAccessibleName(
      "Country: India (+91). Change",
    );
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    // Focus moves on the next frame, once the list has closed.
    await waitFor(() => expect(box()).toHaveFocus());
    expect(document.querySelector('input[name="phoneCountry"]')).toHaveValue(
      "IN",
    );
  });

  it("formats the number as it is typed", async () => {
    render(<Phone start="IN" />);
    await userEvent.type(box(), "9876543210");
    expect(box()).toHaveValue("98765 43210");
  });

  it("keeps the cursor where they type, even in the middle", async () => {
    render(<Phone start="IN" />);
    await userEvent.type(box(), "987653210");
    // Put the cursor after "98765" and type the missing 4.
    box().setSelectionRange(5, 5);
    await userEvent.type(box(), "4", {
      initialSelectionStart: 5,
      initialSelectionEnd: 5,
    });
    await frame();
    expect(box()).toHaveValue("98765 43210");
    expect(box().selectionStart).toBe(7);
  });

  it("Backspace just after a space removes the digit before it", async () => {
    render(<Phone start="IN" />);
    await userEvent.type(box(), "9876543210");
    // Cursor right after the space: "98765 |43210".
    await userEvent.type(box(), "{Backspace}", {
      initialSelectionStart: 6,
      initialSelectionEnd: 6,
    });
    expect(box()).toHaveValue("98764 3210");
  });

  it("a number pasted with its + code picks the country", async () => {
    render(<Phone />);
    await userEvent.click(box());
    await userEvent.paste("+44 7400 123456");
    expect(countryButton()).toHaveAccessibleName(
      "Country: United Kingdom (+44). Change",
    );
    expect(box()).toHaveValue("7400 123456");
  });

  it("Escape closes the list and returns to the Country button", async () => {
    render(<Phone />);
    await userEvent.click(countryButton());
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(countryButton()).toHaveFocus();
  });

  it("arrow keys move through the list; searching by code puts the main country first", async () => {
    render(<Phone />);
    await userEvent.click(countryButton());
    await userEvent.type(
      screen.getByRole("combobox", { name: "Search country" }),
      "+1",
    );
    expect(screen.getAllByRole("option")[0]).toHaveTextContent("United States");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(countryButton()).not.toHaveAccessibleName(/United States/);
  });
});
