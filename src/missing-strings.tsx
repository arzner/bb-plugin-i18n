/**
 * The untranslated strings in the settings section: the switch of the setting
 * `collectMissing`, and while it is on, what was collected for the active
 * language, most frequent first, the way `bb i18n missing --locale <code>`
 * lists it (same server query, nothing filtered again here). The strings go
 * out as a `core.json` template on the clipboard or in a prefilled GitHub
 * issue.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { toast } from "sonner";
import { Button } from "../components/ui/button";
import type { Locale } from "./locale";
import type { Messages } from "./messages";
import { issueUrl, missingTemplate } from "./missing-report";
import { PLUGIN_VERSION, REPOSITORY_URL } from "./plugin-info";
import type { MissingRow } from "./runtime";

/** The most rows the server hands out at once (`listMissing`'s limit). */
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

export interface MissingStringsProps {
  t: Messages;
  /** The language bb is shown in; its collection is listed. */
  active: Locale;
  /** The setting `collectMissing`. */
  collecting: boolean;
  /** bb's version for the issue, `null` while unknown. */
  bbVersion: string | null;
  load: (locale: Locale, limit: number) => Promise<{ rows: MissingRow[]; total: number }>;
  clear: (locale: Locale) => Promise<number>;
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
  const [switching, setSwitching] = useState(false);
  // Answers of older reads, or for another language, are dropped.
  const reads = useRef(0);

  const refresh = useCallback(() => {
    const read = ++reads.current;
    void load(active, MISSING_LIMIT).then(({ rows, total }) => {
      if (read === reads.current) setCollected({ locale: active, rows, total });
    });
  }, [active, load]);

  useEffect(() => {
    if (!collecting) {
      reads.current += 1;
      setCollected(null);
      return;
    }
    refresh();
    const timer = setInterval(refresh, MISSING_POLL_MS);
    return () => clearInterval(timer);
  }, [collecting, refresh]);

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

  const toggle = (next: boolean) => {
    setSwitching(true);
    void setCollecting(next).then((error) => {
      setSwitching(false);
      if (error !== null) toast.error(t.collectFailed(error));
    });
  };

  const copyJson = (event: MouseEvent<HTMLButtonElement>) => {
    const count = texts.length;
    void copy(missingTemplate(active, texts), event.currentTarget.parentElement ?? undefined).then((ok) => {
      if (ok) toast.success(t.copied(count));
      else toast.error(t.copyFailed);
    });
  };

  const clearAll = () => {
    reads.current += 1;
    void clear(active).then((removed) => {
      setCollected({ locale: active, rows: [], total: 0 });
      toast.success(t.cleared(removed));
    });
  };

  return (
    <div className="space-y-2">
      <div className="font-medium">{t.missingButton}</div>
      <label className="flex w-fit cursor-pointer items-center gap-2">
        <input
          type="checkbox"
          checked={collecting}
          disabled={switching}
          onChange={(event) => toggle(event.currentTarget.checked)}
        />
        <span>{t.collectLabel}</span>
      </label>
      {!collecting ? (
        <p className="text-muted-foreground">
          {t.collectingOff}
          {t.codeGap}
          <span className="font-mono text-xs">{ENABLE_COMMAND}</span>
        </p>
      ) : shown === null ? null : shown.rows.length === 0 ? (
        <p className="text-muted-foreground">{t.nothingCollected}</p>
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
