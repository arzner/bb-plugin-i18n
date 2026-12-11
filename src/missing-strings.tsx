/**
 * The untranslated strings in the settings section: the switch of the setting
 * `collectMissing`, and what was collected for the active language (read
 * again while collecting), most frequent first, the way `bb i18n missing --locale <code>`
 * lists it (same server query, nothing filtered again here). The strings go
 * out as dictionary entries on the clipboard or in a prefilled GitHub issue
 * (missing-report.ts: templates for `patterns.json`, the rest for
 * `core.json`).
 */
import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { toast } from "sonner";
import { Button } from "../components/ui/button";
import type { Locale } from "./locale";
import type { Messages } from "./messages";
import { issueUrl, MAX_COLLECTED_PER_LOCALE, missingTemplate } from "./missing-report";
import { SETTING_ANCHORS } from "./bb-settings-form";
import { PLUGIN_VERSION, REPOSITORY_URL } from "./plugin-info";
import type { MissingRow } from "./runtime";

/** How many of the most frequent strings the list shows. */
export const MISSING_LIMIT = 500;
/** How often the open list reads the collection again while collecting. */
export const MISSING_POLL_MS = 5000;
export const ENABLE_COMMAND = "bb plugin config i18n set collectMissing true";

/**
 * Copies `text`. The Clipboard API needs a secure context, and bb is often
 * opened over plain HTTP on another machine; there the selection of a
 * temporary text area is copied instead. It goes into `container`, not the
 * body, so a dialog's focus trap does not stop the selection.
 */
export async function copyText(text: string, container: HTMLElement = document.body): Promise<boolean> {
  try {
    if (typeof navigator.clipboard?.writeText === "function") {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Refused (no permission, no focus): try the selection.
  }
  const area = document.createElement("textarea");
  try {
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    container.appendChild(area);
    area.select();
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    area.remove();
  }
}

export interface CollectSwitchProps {
  t: Messages;
  /** The setting `collectMissing`. */
  collecting: boolean;
  /** Writes the setting; returns why it failed, or `null`. */
  setCollecting: (next: boolean) => Promise<string | null>;
}

/**
 * The switch of the setting `collectMissing`, in every language: it is the
 * only one on the details page, where bb's own form is hidden, and it also
 * turns collecting off for the windows shown in another language. It carries
 * the setting's search anchor (bb-settings-form.ts).
 */
export function CollectSwitch({ t, collecting, setCollecting }: CollectSwitchProps) {
  const [switching, setSwitching] = useState(false);
  const toggle = (next: boolean) => {
    setSwitching(true);
    void setCollecting(next).then((error) => {
      setSwitching(false);
      if (error !== null) toast.error(t.collectFailed(error));
    });
  };
  return (
    <label
      className="flex w-fit cursor-pointer items-center gap-2"
      data-settings-anchor={SETTING_ANCHORS.collectMissing}
    >
      <input
        type="checkbox"
        checked={collecting}
        disabled={switching}
        onChange={(event) => toggle(event.currentTarget.checked)}
      />
      <span>{t.collectLabel}</span>
    </label>
  );
}

export interface MissingStringsProps {
  t: Messages;
  /** The language bb is shown in; its collection is listed. */
  active: Locale;
  /** The setting `collectMissing`. */
  collecting: boolean;
  /** bb's version for the issue, `null` while unknown. */
  bbVersion: string | null;
  /** `null`: the plugin server did not answer. */
  load: (locale: Locale, limit: number) => Promise<{ rows: MissingRow[]; total: number } | null>;
  /** How many were removed; `null`: the plugin server did not answer. */
  clear: (locale: Locale) => Promise<number | null>;
  /** Writes the setting; returns why it failed, or `null`. */
  setCollecting: (next: boolean) => Promise<string | null>;
  copy?: (text: string, container?: HTMLElement) => Promise<boolean>;
}

interface Collected {
  locale: Locale;
  rows: MissingRow[];
  total: number;
}

export function MissingStrings({
  t,
  active,
  collecting,
  bbVersion,
  load,
  clear,
  setCollecting,
  copy = copyText,
}: MissingStringsProps) {
  const [collected, setCollected] = useState<Collected | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  // Answers of reads started before a newer read or a clear are dropped.
  const reads = useRef(0);

  const read = useCallback(async () => {
    const id = ++reads.current;
    const result = await load(active, MISSING_LIMIT);
    if (id !== reads.current) return;
    // A failed read keeps what was shown.
    setLoadFailed(result === null);
    if (result !== null) setCollected({ locale: active, ...result });
  }, [active, load]);

  // Read once, and again after each answer while collecting: a slow server
  // never has its answers overtaken by the next read. While collecting is off
  // what was collected earlier stays visible, to copy or clear.
  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    setLoadFailed(false);
    const tick = () => {
      void read().finally(() => {
        if (!stopped && collecting) timer = setTimeout(tick, MISSING_POLL_MS);
      });
    };
    tick();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [collecting, read]);

  const shown = collected !== null && collected.locale === active ? collected : null;
  const texts = useMemo(() => shown?.rows.map((row) => row.text) ?? [], [shown]);

  const report = useMemo(
    () =>
      texts.length === 0 || shown === null
        ? null
        : issueUrl(REPOSITORY_URL, {
            locale: active,
            texts,
            total: shown.total,
            bbVersion,
            pluginVersion: PLUGIN_VERSION,
          }),
    [active, texts, shown, bbVersion],
  );

  const copyJson = (event: MouseEvent<HTMLButtonElement>) => {
    if (shown === null) return;
    const container = event.currentTarget.parentElement ?? undefined;
    // The list shows the most frequent; the copy takes the whole collection.
    const all: Promise<readonly string[] | null> =
      shown.rows.length >= shown.total
        ? Promise.resolve(texts)
        : load(active, MAX_COLLECTED_PER_LOCALE).then((result) => result?.rows.map((row) => row.text) ?? null);
    void all.then(async (list) => {
      if (list === null) {
        toast.error(t.loadFailed);
        return;
      }
      if (await copy(missingTemplate(active, list), container)) toast.success(t.copied(list.length));
      else toast.error(t.copyFailed);
    });
  };

  const clearAll = () => {
    reads.current += 1;
    void clear(active).then((removed) => {
      if (removed === null) {
        toast.error(t.clearFailed);
        return;
      }
      setCollected({ locale: active, rows: [], total: 0 });
      toast.success(t.cleared(removed));
    });
  };

  return (
    <div className="space-y-2">
      <div className="font-medium">{t.missingButton}</div>
      <CollectSwitch t={t} collecting={collecting} setCollecting={setCollecting} />
      {collecting ? null : (
        <p className="text-muted-foreground">
          {t.collectingOff}
          {t.codeGap}
          <span className="font-mono text-xs">{ENABLE_COMMAND}</span>
        </p>
      )}
      {shown === null ? (
        loadFailed ? (
          <p className="text-muted-foreground">{t.loadFailed}</p>
        ) : null
      ) : shown.rows.length === 0 ? (
        collecting ? (
          <p className="text-muted-foreground">{t.nothingCollected}</p>
        ) : null
      ) : (
        <>
          <p className="text-muted-foreground">{t.missingSummary(shown.rows.length, shown.total)}</p>
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="outline" onClick={copyJson}>
              {t.copyJson}
            </Button>
            {report === null ? null : (
              <Button size="sm" variant="outline" asChild>
                <a href={report.url} target="_blank" rel="noopener noreferrer">
                  {t.reportIssue}
                </a>
              </Button>
            )}
            <Button size="sm" variant="outline" onClick={clearAll}>
              {t.clearButton}
            </Button>
          </div>
          {report !== null && report.included < shown.total ? (
            <p className="text-muted-foreground">{t.reportPartial(report.included)}</p>
          ) : null}
          <ul className="max-h-80 space-y-1 overflow-y-auto">
            {shown.rows.map((row) => (
              <li key={row.text} className="flex gap-2">
                <span className="w-10 shrink-0 text-right text-muted-foreground">{row.count}</span>
                <span className="font-mono text-xs">{row.text}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
