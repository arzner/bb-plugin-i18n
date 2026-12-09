/**
 * The editor of the user dictionary in the settings section: a JSON textarea,
 * checked as the user types, saved with a button. Problems are listed inline
 * and block saving; the engine would ignore such text anyway.
 */
import { useMemo, useState } from "react";
import { Button } from "../components/ui/button";
import { isLocale, NATIVE_NAMES, type Locale } from "./locale";
import { describeProblem, type Messages } from "./messages";
import { overridesFor, parseUserDictionary } from "./user-dictionary";

/** More problems than this are cut off: the first ones are what to fix. */
const SHOWN_PROBLEMS = 8;

export interface UserDictionaryEditorProps {
  t: Messages;
  /** The language bb is shown in, or `null` for English. */
  active: Locale | null;
  /** The text as saved. */
  saved: string;
  /** Saves the text; resolves to `null` or to the reason it was not saved. */
  onSave: (text: string) => Promise<string | null>;
}

function placeholderFor(active: Locale | null): string {
  return `{\n  "${active ?? "de"}": {\n    "English text": "…"\n  }\n}`;
}

export function UserDictionaryEditor({ t, active, saved, onSave }: UserDictionaryEditorProps) {
  // `null`: not edited, the textarea follows the saved text.
  const [draft, setDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const text = draft ?? saved;
  const dirty = draft !== null && draft !== saved;
  const parsed = useMemo(() => parseUserDictionary(text), [text]);
  const savedParsed = useMemo(() => parseUserDictionary(saved), [saved]);

  const waiting = Object.keys(parsed.overrides).filter((code) => !isLocale(code));
  const inUse = active === null ? undefined : overridesFor(savedParsed.overrides, active);

  const save = () => {
    if (draft === null) return;
    setSaving(true);
    setError(null);
    void onSave(draft).then((reason) => {
      setSaving(false);
      if (reason === null) setDraft(null);
      else setError(t.ownSaveFailed(reason));
    });
  };

  return (
    <div className="space-y-2">
      <div className="font-medium">{t.ownLabel}</div>
      <p className="text-muted-foreground">{t.ownHint}</p>
      <textarea
        aria-label={t.ownLabel}
        className="min-h-28 w-full rounded-md border border-input bg-transparent px-3 py-2 font-mono text-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        rows={6}
        spellCheck={false}
        autoComplete="off"
        placeholder={placeholderFor(active)}
        value={text}
        onChange={(event) => {
          setDraft(event.target.value);
          setError(null);
        }}
      />
      {parsed.problems.length > 0 ? (
        <div className="space-y-1 text-destructive" role="alert">
          {!dirty ? <p>{t.ownStoredIgnored}</p> : null}
          <ul className="space-y-1">
            {parsed.problems.slice(0, SHOWN_PROBLEMS).map((problem, index) => (
              <li key={index}>{describeProblem(t, problem)}</li>
            ))}
            {parsed.problems.length > SHOWN_PROBLEMS ? <li>…</li> : null}
          </ul>
        </div>
      ) : null}
      {waiting.length > 0 ? (
        <p className="text-muted-foreground">{t.ownWaiting(waiting.join(", "))}</p>
      ) : null}
      {error !== null ? <p className="text-destructive">{error}</p> : null}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant="outline"
          disabled={!dirty || saving || parsed.problems.length > 0}
          onClick={save}
        >
          {t.ownSave}
        </Button>
        {active !== null && inUse !== undefined ? (
          <span className="text-muted-foreground">
            {t.ownInUse(Object.keys(inUse).length, NATIVE_NAMES[active])}
          </span>
        ) : null}
      </div>
    </div>
  );
}
