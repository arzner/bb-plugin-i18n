// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LOCALES, NATIVE_NAMES } from "./locale.js";
import { messagesFor } from "./messages.js";
import { UserDictionaryEditor, type SaveFailure } from "./user-dictionary-editor.js";

afterEach(cleanup);

const textarea = () => screen.getByRole("textbox") as HTMLTextAreaElement;

describe.each([null, ...LOCALES])("the user dictionary editor in %s", (locale) => {
  const t = messagesFor(locale);
  const saveButton = () => screen.getByRole("button", { name: t.ownSave });

  function show(
    saved: string,
    onSave = vi.fn(async (_text: string, _base: string): Promise<SaveFailure> => null),
    loaded = true,
  ) {
    const view = render(
      <UserDictionaryEditor t={t} active={locale} saved={saved} loaded={loaded} onSave={onSave} />,
    );
    return Object.assign(onSave, { view });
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
    await waitFor(() => expect(onSave).toHaveBeenCalledWith(text, ""));
  });

  it("shows why saving failed", async () => {
    show("", vi.fn(async () => ({ conflict: false, error: "disk full" })));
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

  it("stays read-only until the saved text has arrived", () => {
    show("", undefined, false);
    expect(textarea().readOnly).toBe(true);
    expect((saveButton() as HTMLButtonElement).disabled).toBe(true);
  });

  it("sends the text the edit started from, even when the saved one changed since", async () => {
    const onSave = show(`{"ru": {"Settings": "A"}}`);
    fireEvent.change(textarea(), { target: { value: `{"ru": {"Settings": "B"}}` } });
    onSave.view.rerender(
      <UserDictionaryEditor t={t} active={locale} saved={`{"ru": {"Settings": "C"}}`} loaded onSave={onSave} />,
    );
    fireEvent.click(saveButton());
    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith(`{"ru": {"Settings": "B"}}`, `{"ru": {"Settings": "A"}}`),
    );
  });

  it("reports a conflict, keeps the draft, and lets Discard show the saved text", async () => {
    show(`{"ru": {"Settings": "A"}}`, vi.fn(async () => ({ conflict: true, error: "changed" })));
    fireEvent.change(textarea(), { target: { value: `{"ru": {"Settings": "B"}}` } });
    fireEvent.click(saveButton());
    expect(await screen.findByText(t.ownConflict)).toBeTruthy();
    expect(textarea().value).toBe(`{"ru": {"Settings": "B"}}`);
    fireEvent.click(screen.getByRole("button", { name: t.ownDiscard }));
    expect(textarea().value).toBe(`{"ru": {"Settings": "A"}}`);
  });

  it("keeps text typed while a save was on its way", async () => {
    let finish!: (failure: SaveFailure) => void;
    const onSave = show(
      "",
      vi.fn((_text: string, _base: string) => new Promise<SaveFailure>((resolve) => (finish = resolve))),
    );
    fireEvent.change(textarea(), { target: { value: `{"de": {"Settings": "A"}}` } });
    fireEvent.click(saveButton());
    fireEvent.change(textarea(), { target: { value: `{"de": {"Settings": "B"}}` } });
    onSave.view.rerender(
      <UserDictionaryEditor t={t} active={locale} saved={`{"de": {"Settings": "A"}}`} loaded onSave={onSave} />,
    );
    finish(null);
    await waitFor(() => expect((saveButton() as HTMLButtonElement).disabled).toBe(false));
    expect(textarea().value).toBe(`{"de": {"Settings": "B"}}`);
    fireEvent.click(saveButton());
    await waitFor(() =>
      expect(onSave).toHaveBeenLastCalledWith(`{"de": {"Settings": "B"}}`, `{"de": {"Settings": "A"}}`),
    );
  });

  if (locale !== null) {
    it("counts the entries the active language uses", () => {
      show(JSON.stringify({ [locale]: { Settings: "A", Send: "B" } }));
      expect(screen.getByText(t.ownInUse(2, NATIVE_NAMES[locale]))).toBeTruthy();
    });
  }
});
