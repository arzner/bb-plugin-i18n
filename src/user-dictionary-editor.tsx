/**
 * The editor of the user dictionary in the settings section: a JSON textarea,
 * checked as the user types, saved with a button. Problems are listed inline
 * and block saving; the engine would ignore such text anyway.
 *
 * A save names the text the edit started from (`base`), and the server
 * refuses it when the saved text has changed since, so a stale draft never
 * wipes entries saved in another window. The field stays read-only until the
 * saved text has arrived, so an edit never starts from a blank it mistook for
 * "nothing saved".
 */
import { useMemo, useState } from "react";
import { Button } from "../components/ui/button";
import { SETTING_ANCHORS } from "./bb-settings-form";
import { isLocale, NATIVE_NAMES, type Locale } from "./locale";
import { describeProblem, type Messages } from "./messages";
import { overridesFor, parseUserDictionary } from "./user-dictionary";

/** More problems than this are cut off: the first ones are what to fix. */
const SHOWN_PROBLEMS = 8;

/** `null`: saved. `conflict`: the saved text is no longer the edit's base. */
export type SaveFailure = { conflict: boolean; error: string } | null;

export interface UserDictionaryEditorProps {
  t: Messages;
  /** The language bb is shown in, or `null` for English. */
  active: Locale | null;
  /** The text as saved. */
  saved: string;
  /** Whether `saved` has come from the server yet. */
  loaded: boolean;
  /** Saves `text` if the saved text is still `base`. */
  onSave: (text: string, base: string) => Promise<SaveFailure>;
}

function placeholderFor(active: Locale | null): string {
  return `{\n  "${active ?? "de"}": {\n    "English text": "…"\n  }\n}`;
}

export function UserDictionaryEditor({ t, active, saved, loaded, onSave }: UserDictionaryEditorProps) {
  // `null`: not edited, the textarea follows the saved text.
  const [draft, setDraft] = useState<string | null>(null);
  // The saved text the draft started from; `null` follows `saved` (after a
  // conflict, saving again deliberately replaces what is saved now).
  const [base, setBase] = useState<string | null>(null);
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
    const sent = draft;
    setSaving(true);
    setError(null);
    void onSave(sent, base ?? saved).then((failure) => {
      setSaving(false);
      if (failure === null) {
        // Text typed while the save was on its way stays, based on what was saved.
        setDraft((current) => (current === sent ? null : current));
        setBase(sent.trim().length === 0 ? "" : sent);
      } else if (failure.conflict) {
        setBase(null);
        setError(t.ownConflict);
      } else {
        setError(t.ownSaveFailed(failure.error));
      }
    });
  };

  const discard = () => {
    setDraft(null);
    setBase(null);
    setError(null);
  };

  return (
    // bb's settings search lands here (bb-settings-form.ts).
    <div className="space-y-2" data-settings-anchor={SETTING_ANCHORS.userDictionary}>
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
        readOnly={!loaded}
        onChange={(event) => {
          if (draft === null) setBase(saved);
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
          disabled={!loaded || !dirty || saving || parsed.problems.length > 0}
          onClick={save}
        >
          {t.ownSave}
        </Button>
        {dirty ? (
          <Button size="sm" variant="ghost" disabled={saving} onClick={discard}>
            {t.ownDiscard}
          </Button>
        ) : null}
        {active !== null && inUse !== undefined ? (
          <span className="text-muted-foreground">
            {t.ownInUse(Object.keys(inUse).length, NATIVE_NAMES[active])}
          </span>
        ) : null}
      </div>
    </div>
  );
}
