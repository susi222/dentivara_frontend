import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CodeInput } from "@/components/auth/code-input";

function setup(errors?: string[]) {
  const onComplete = vi.fn();
  const { container } = render(
    <form>
      <CodeInput id="code" errors={errors} onComplete={onComplete} />
    </form>,
  );
  const boxes = () => screen.getAllByRole("textbox") as HTMLInputElement[];
  const values = () =>
    boxes()
      .map((b) => b.value)
      .join("");
  const sent = () =>
    (container.querySelector('input[name="code"]') as HTMLInputElement).value;
  return { boxes, values, sent, onComplete };
}

describe("CodeInput (the 6 code boxes)", () => {
  it("shows six labelled boxes; the first takes the phone's code from the email", () => {
    const { boxes } = setup();
    expect(boxes()).toHaveLength(6);
    expect(screen.getByLabelText("6-digit code")).toBe(boxes()[0]);
    expect(boxes()[0]).toHaveAttribute("autocomplete", "one-time-code");
    expect(screen.getByLabelText("Digit 6 of 6")).toBe(boxes()[5]);
    for (const b of boxes()) expect(b).toHaveAttribute("inputmode", "numeric");
  });

  it("moves to the next box as you type, skips letters and spaces, and sends the digits", async () => {
    const { boxes, values, sent } = setup();
    await userEvent.type(boxes()[0], "48a 29");
    expect(values()).toBe("4829");
    expect(boxes()[4]).toHaveFocus();
    await userEvent.keyboard("13");
    expect(sent()).toBe("482913");
  });

  it("Backspace on an empty box clears the one before and goes back", async () => {
    const { boxes, values } = setup();
    await userEvent.type(boxes()[0], "123");
    expect(boxes()[3]).toHaveFocus();
    await userEvent.keyboard("{Backspace}");
    expect(values()).toBe("12");
    expect(boxes()[2]).toHaveFocus();
  });

  it("pasting the code into any box fills all six", async () => {
    const { boxes, sent, onComplete } = setup();
    await userEvent.click(boxes()[3]);
    await userEvent.paste("Your code: 287 387");
    expect(sent()).toBe("287387");
    // Complete: handed over to be checked straight away, once.
    expect(onComplete).toHaveBeenCalledExactlyOnceWith("287387");
  });

  it("the whole code arriving in the first box at once (phone autofill) fills all six", () => {
    const { boxes, sent } = setup();
    fireEvent.change(boxes()[0], { target: { value: "246810" } });
    expect(sent()).toBe("246810");
  });

  it("typing over a filled box replaces its digit", async () => {
    const { boxes, values, onComplete } = setup();
    fireEvent.change(boxes()[0], { target: { value: "111111" } });
    expect(onComplete).toHaveBeenCalledTimes(1);
    await userEvent.click(boxes()[2]);
    await userEvent.keyboard("9");
    expect(values()).toBe("119111");
    // Fixing one digit in the middle doesn't send it again; you stay in the boxes.
    expect(boxes()[3]).toHaveFocus();
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("typing a new code over an old one works, even where a digit is the same", async () => {
    const { boxes, values, onComplete } = setup();
    fireEvent.change(boxes()[0], { target: { value: "111111" } });
    await userEvent.click(boxes()[0]);
    await userEvent.keyboard("246810");
    expect(values()).toBe("246810");
    // Typing the last box sends the new code.
    expect(onComplete).toHaveBeenLastCalledWith("246810");
    expect(onComplete).toHaveBeenCalledTimes(2);
  });

  it("typing digit by digit sends the code when the last box is filled, not before", async () => {
    const { boxes, onComplete } = setup();
    await userEvent.type(boxes()[0], "48291");
    expect(onComplete).not.toHaveBeenCalled();
    await userEvent.keyboard("3");
    expect(onComplete).toHaveBeenCalledExactlyOnceWith("482913");
  });

  it("shows the error and links it to every box", () => {
    const { boxes } = setup(["The code is 6 digits."]);
    expect(screen.getByText("The code is 6 digits.")).toBeInTheDocument();
    for (const b of boxes()) {
      expect(b).toHaveAttribute("aria-invalid", "true");
      expect(b).toHaveAttribute("aria-describedby", "code-error");
    }
  });
});
