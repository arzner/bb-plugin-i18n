// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock("sonner", () => ({ toast }));

import { LOCALES, type Locale } from "./locale.js";
import { messagesFor } from "./messages.js";
import { MAX_COLLECTED_PER_LOCALE, missingTemplate } from "./missing-report.js";
import { SETTING_ANCHORS } from "./bb-settings-form.js";
import {
  CollectSwitch,
  ENABLE_COMMAND,
  MISSING_LIMIT,
  MISSING_POLL_MS,
  MissingStrings,
  type MissingStringsProps,
} from "./missing-strings.js";
import { PLUGIN_VERSION, REPOSITORY_URL } from "./plugin-info.js";
import type { MissingRow } from "./runtime.js";

afterEach(cleanup);
beforeEach(() => {
  toast.success.mockClear();
  toast.error.mockClear();
});

function row(locale: string, text: string, count: number): MissingRow {
  return { locale, text, count, firstSeenAt: "2026-12-01T00:00:00.000Z", lastSeenAt: "2026-12-02T00:00:00.000Z" };
}

describe.each(LOCALES)("the untranslated strings in %s", (locale) => {
  const t = messagesFor(locale);
  // As the server lists them: most frequent first.
  const rows = [row(locale, "Merge base", 7), row(locale, "Worktree setup", 3), row(locale, "Open folder", 1)];

  function show(props: Partial<MissingStringsProps> = {}) {
    const all: MissingStringsProps = {
      t,
      active: locale,
      collecting: true,
      bbVersion: "0.60.1",
      load: vi.fn(
        async (_locale: Locale, _limit: number): Promise<{ rows: MissingRow[]; total: number } | null> => ({
          rows,
          total: rows.length,
        }),
      ),
      clear: vi.fn(async (): Promise<number | null> => rows.length),
      setCollecting: vi.fn(async () => null),
      copy: vi.fn(async () => true),
      ...props,
    };
    const view = render(<MissingStrings {...all} />);
    return { ...all, view };
  }

  const checkbox = () => screen.getByRole("checkbox", { name: t.collectLabel }) as HTMLInputElement;

  it("explains how to turn collecting on while it is off", async () => {
    const { load } = show({ collecting: false, load: vi.fn(async () => ({ rows: [], total: 0 })) });
    expect(checkbox().checked).toBe(false);
    expect(screen.getByText(ENABLE_COMMAND)).toBeTruthy();
    expect(screen.getByText(t.collectingOff, { exact: false })).toBeTruthy();
    await waitFor(() => expect(load).toHaveBeenCalledTimes(1));
    expect(screen.queryByText(t.nothingCollected)).toBeNull();
    expect(screen.queryByRole("button", { name: t.copyJson })).toBeNull();
  });

  it("keeps what was collected earlier at hand while collecting is off, without polling", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const { load, clear } = show({ collecting: false });
      expect(screen.getByText(ENABLE_COMMAND)).toBeTruthy();
      await screen.findByText("Merge base");
      await vi.advanceTimersByTimeAsync(MISSING_POLL_MS * 3);
      expect(load).toHaveBeenCalledTimes(1);
      fireEvent.click(screen.getByRole("button", { name: t.clearButton }));
      await waitFor(() => expect(clear).toHaveBeenCalledWith(locale));
    } finally {
      vi.useRealTimers();
    }
  });

  it("turns collecting on with the setting itself", async () => {
    const { setCollecting } = show({ collecting: false });
    fireEvent.click(checkbox());
    await waitFor(() => expect(setCollecting).toHaveBeenCalledWith(true));
    expect(toast.error).not.toHaveBeenCalled();
  });

  it("says why the setting could not be changed", async () => {
    show({ collecting: false, setCollecting: vi.fn(async () => "no luck") });
    fireEvent.click(checkbox());
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(t.collectFailed("no luck")));
  });

  it("lists the active language's strings in the server's order", async () => {
    const { load } = show();
    expect(checkbox().checked).toBe(true);
    await screen.findByText("Merge base");
    expect(load).toHaveBeenCalledWith(locale, MISSING_LIMIT);
    const items = screen.getAllByRole("listitem").map((item) => item.textContent);
    expect(items).toEqual(["7Merge base", "3Worktree setup", "1Open folder"]);
    expect(screen.getByText(t.missingSummary(3, 3))).toBeTruthy();
    expect(screen.queryByText(ENABLE_COMMAND)).toBeNull();
  });

  it("says when nothing is collected yet", async () => {
    show({ load: vi.fn(async () => ({ rows: [], total: 0 })) });
    expect(await screen.findByText(t.nothingCollected)).toBeTruthy();
    expect(screen.queryByRole("button", { name: t.copyJson })).toBeNull();
  });

  it("copies the strings as a core.json template", async () => {
    const { copy } = show();
    fireEvent.click(await screen.findByRole("button", { name: t.copyJson }));
    await waitFor(() =>
      expect(copy).toHaveBeenCalledWith(
        missingTemplate(locale, ["Merge base", "Worktree setup", "Open folder"]),
        expect.anything(),
      ),
    );
    await waitFor(() => expect(toast.success).toHaveBeenCalledWith(t.copied(3)));
  });

  it("copies the whole collection, not just the strings shown", async () => {
    const shownRows = [row(locale, "Merge base", 7)];
    const load = vi.fn(async (_code: Locale, limit: number) =>
      limit === MAX_COLLECTED_PER_LOCALE ? { rows, total: rows.length } : { rows: shownRows, total: rows.length },
    );
    const { copy } = show({ load });
    expect(await screen.findByText(t.missingSummary(1, 3))).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: t.copyJson }));
    await waitFor(() =>
      expect(copy).toHaveBeenCalledWith(
        missingTemplate(locale, ["Merge base", "Worktree setup", "Open folder"]),
        expect.anything(),
      ),
    );
    expect(load).toHaveBeenCalledWith(locale, MAX_COLLECTED_PER_LOCALE);
    await waitFor(() => expect(toast.success).toHaveBeenCalledWith(t.copied(3)));
  });

  it("copies nothing when the whole collection cannot be read", async () => {
    const load = vi.fn(async (_code: Locale, limit: number) =>
      limit === MAX_COLLECTED_PER_LOCALE ? null : { rows: rows.slice(0, 1), total: rows.length },
    );
    const { copy } = show({ load });
    fireEvent.click(await screen.findByRole("button", { name: t.copyJson }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(t.loadFailed));
    expect(copy).not.toHaveBeenCalled();
  });

  it("says when copying failed", async () => {
    show({ copy: vi.fn(async () => false) });
    fireEvent.click(await screen.findByRole("button", { name: t.copyJson }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(t.copyFailed));
  });

  it("links to a prefilled GitHub issue", async () => {
    show();
    const link = (await screen.findByRole("link", { name: t.reportIssue })) as HTMLAnchorElement;
    expect(link.target).toBe("_blank");
    const url = new URL(link.href);
    expect(`${url.origin}${url.pathname}`).toBe(`${REPOSITORY_URL}/issues/new`);
    expect(url.searchParams.get("title")).toContain(locale);
    const body = url.searchParams.get("body") ?? "";
    expect(body).toContain("- bb: 0.60.1");
    expect(body).toContain(`- Plugin: ${PLUGIN_VERSION}`);
    expect(body).toContain(`- Locale: ${locale}`);
    expect(body).toContain(`"en": "Worktree setup"`);
    expect(screen.queryByText(t.reportPartial(3))).toBeNull();
  });

  it("says when the link carries only the most frequent strings", async () => {
    const many = Array.from({ length: MISSING_LIMIT }, (_, index) => row(locale, `Some long untranslated label ${index}`, 1));
    show({ load: vi.fn(async () => ({ rows: many, total: 2000 })) });
    expect(await screen.findByText(t.missingSummary(MISSING_LIMIT, 2000))).toBeTruthy();
    const link = screen.getByRole("link", { name: t.reportIssue }) as HTMLAnchorElement;
    const body = new URL(link.href).searchParams.get("body") ?? "";
    const included = (body.match(/"en":/g) ?? []).length;
    expect(included).toBeGreaterThan(0);
    expect(included).toBeLessThan(MISSING_LIMIT);
    expect(screen.getByText(t.reportPartial(included))).toBeTruthy();
  });

  it("clears the language's collection", async () => {
    const { clear } = show();
    fireEvent.click(await screen.findByRole("button", { name: t.clearButton }));
    await waitFor(() => expect(clear).toHaveBeenCalledWith(locale));
    expect(await screen.findByText(t.nothingCollected)).toBeTruthy();
    expect(toast.success).toHaveBeenCalledWith(t.cleared(3));
  });

  it("does not clear the list when the server does not confirm clearing", async () => {
    show({ clear: vi.fn(async () => null) });
    fireEvent.click(await screen.findByRole("button", { name: t.clearButton }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(t.clearFailed));
    expect(screen.getByText("Merge base")).toBeTruthy();
    expect(toast.success).not.toHaveBeenCalled();
  });

  it("keeps the shown strings when a later read fails, and says so when none was read", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const answers: ({ rows: MissingRow[]; total: number } | null)[] = [{ rows, total: rows.length }, null];
      const load = vi.fn(async () => answers.shift() ?? null);
      show({ load });
      await screen.findByText("Merge base");
      await vi.advanceTimersByTimeAsync(MISSING_POLL_MS + 10);
      await waitFor(() => expect(load).toHaveBeenCalledTimes(2));
      expect(screen.getByText("Merge base")).toBeTruthy();
      cleanup();
      show({ load: vi.fn(async () => null) });
      expect(await screen.findByText(t.loadFailed)).toBeTruthy();
    } finally {
      vi.useRealTimers();
    }
  });

  it("starts the next read only after the previous one answered", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      let answer: () => void = () => {};
      const load = vi.fn(
        () =>
          new Promise<{ rows: MissingRow[]; total: number }>((resolve) => {
            answer = () => resolve({ rows, total: rows.length });
          }),
      );
      show({ load });
      await vi.advanceTimersByTimeAsync(MISSING_POLL_MS * 4);
      expect(load).toHaveBeenCalledTimes(1);
      answer();
      // A slow answer is still shown: no newer read overtook it.
      expect(await screen.findByText("Merge base")).toBeTruthy();
      await vi.advanceTimersByTimeAsync(MISSING_POLL_MS + 10);
      expect(load).toHaveBeenCalledTimes(2);
    } finally {
      vi.useRealTimers();
    }
  });

  it("reads again after a language switch and never shows the old language's rows", async () => {
    const other = LOCALES.find((code) => code !== locale);
    if (other === undefined) return;
    let release: (value: { rows: MissingRow[]; total: number }) => void = () => {};
    const load = vi.fn(async (code: Locale) =>
      code === locale ? { rows, total: rows.length } : new Promise<{ rows: MissingRow[]; total: number }>((resolve) => (release = resolve)),
    );
    const { view } = show({ load });
    await screen.findByText("Merge base");
    view.rerender(
      <MissingStrings
        t={messagesFor(other)}
        active={other}
        collecting
        bbVersion={null}
        load={load}
        clear={vi.fn(async () => 0)}
        setCollecting={vi.fn(async () => null)}
      />,
    );
    expect(load).toHaveBeenLastCalledWith(other, MISSING_LIMIT);
    expect(screen.queryByText("Merge base")).toBeNull();
    release({ rows: [row(other, "Other label", 2)], total: 1 });
    expect(await screen.findByText("Other label")).toBeTruthy();
  });
});

describe("the collect switch without a translated language", () => {
  const t = messagesFor(null);

  it("turns collecting off in English too, and is where bb's settings search lands", async () => {
    const setCollecting = vi.fn(async () => null);
    render(<CollectSwitch t={t} collecting={true} setCollecting={setCollecting} />);
    const checkbox = screen.getByRole("checkbox", { name: t.collectLabel }) as HTMLInputElement;
    expect(checkbox.closest("[data-settings-anchor]")?.getAttribute("data-settings-anchor")).toBe(
      SETTING_ANCHORS.collectMissing,
    );
    fireEvent.click(checkbox);
    await waitFor(() => expect(setCollecting).toHaveBeenCalledWith(false));
    await waitFor(() => expect(checkbox.disabled).toBe(false));
    expect(toast.error).not.toHaveBeenCalled();
  });
});
