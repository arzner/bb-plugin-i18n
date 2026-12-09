// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LOCALES, NATIVE_NAMES } from "./locale.js";
import { messagesFor } from "./messages.js";
import { UserDictionaryEditor } from "./user-dictionary-editor.js";

afterEach(cleanup);

const textarea = () => screen.getByRole("textbox") as HTMLTextAreaElement;

describe.each([null, ...LOCALES])("the user dictionary editor in %s", (locale) => {
  const t = messagesFor(locale);
  const saveButton = () => screen.getByRole("button", { name: t.ownSave });

  function show(saved: string, onSave = vi.fn(async (_text: string) => null as string | null)) {
    render(<UserDictionaryEditor t={t} active={locale} saved={saved} onSave={onSave} />);
    return onSave;
  }

  it("shows the saved text and offers nothing to save until it changes", () => {
    show(`{"ru": {"Settings": "Опции"}}`);
    expect(textarea().value).toBe(`{"ru": {"Settings": "Опции"}}`);
    expect((saveButton() as HTMLButtonElement).disabled).toBe(true);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("reports broken JSON inline and does not save it", () => {
    const onSave = show("");
    fireEvent.change(textarea(), { target: { value: `{"de": {"Settings": "Optionen",}}` } });
    expect(screen.getByRole("alert").textContent).toContain("JSON");
    expect((saveButton() as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(saveButton());
    expect(onSave).not.toHaveBeenCalled();
  });

  it("saves valid text", async () => {
    const onSave = show("");
    const text = `{"de": {"Settings": "Optionen"}}`;
    fireEvent.change(textarea(), { target: { value: text } });
    expect(screen.queryByRole("alert")).toBeNull();
    fireEvent.click(saveButton());
    await waitFor(() => expect(onSave).toHaveBeenCalledWith(text));
  });

  it("shows why saving failed", async () => {
    show("", vi.fn(async () => "disk full"));
    fireEvent.change(textarea(), { target: { value: `{"de": {"Settings": "Optionen"}}` } });
    fireEvent.click(saveButton());
    expect(await screen.findByText(t.ownSaveFailed("disk full"))).toBeTruthy();
  });

  it("says that a saved text with problems is ignored", () => {
    show(`{"de": {"Settings": ""}}`);
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toContain(t.ownStoredIgnored);
    expect(alert.textContent).toContain(t.problemValue("de", "Settings"));
  });

  it("names languages that have no dictionary yet", () => {
    show(`{"xx": {"Settings": "Zettings"}}`);
    expect(screen.getByText(t.ownWaiting("xx"))).toBeTruthy();
  });

  if (locale !== null) {
    it("counts the entries the active language uses", () => {
      show(JSON.stringify({ [locale]: { Settings: "A", Send: "B" } }));
      expect(screen.getByText(t.ownInUse(2, NATIVE_NAMES[locale]))).toBeTruthy();
    });
  }
});
