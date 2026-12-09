/**
 * Frontend of the plugin.
 *
 * The content script mounts the translator into the app shell; the settings
 * section picks the language, edits the user's own translations and shows the
 * untranslated strings. React and the SDK come from bb itself;
 * `bb plugin build` bundles this file into dist/app.js.
 */
import { useCallback, useEffect, useState } from "react";
import { definePluginApp } from "@get-bb/plugin-sdk/app";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { LOCALES, NATIVE_NAMES, type LanguagePreference } from "./src/locale";
import { messagesFor, SECTION_TITLE } from "./src/messages";
import {
  autoLocale,
  clearMissing,
  DICTIONARY_SIZES,
  fetchMissing,
  getActiveLocale,
  getPreference,
  getUserDictionaryText,
  isCollecting,
  isUserDictionaryLoaded,
  mount,
  refreshStatus,
  saveUserDictionary,
  setPreference,
  stats,
  subscribe,
  type MissingRow,
} from "./src/runtime";
import { UserDictionaryEditor } from "./src/user-dictionary-editor";
import { HAS_UPDATE_API, VersionLine } from "./src/version-line";

/**
 * Re-renders when the language changes, and once a second so the counters of
 * translated labels keep up with the interface.
 */
function useTranslatorState(): void {
  const [, setRevision] = useState(0);
  useEffect(() => {
    const bump = () => setRevision((value) => value + 1);
    const unsubscribe = subscribe(bump);
    const timer = setInterval(bump, 1000);
    return () => {
      unsubscribe();
      clearInterval(timer);
    };
  }, []);
}

/** How often the open settings section reads the saved user dictionary. */
const USER_DICTIONARY_POLL_MS = 5000;

const PREFERENCES: readonly LanguagePreference[] = ["auto", ...LOCALES, "off"];

function SettingsSection() {
  useTranslatorState();
  const preference = getPreference();
  const active = getActiveLocale();
  const detected = autoLocale();
  const t = messagesFor(active);
  const current = stats();
  const collecting = isCollecting();
  const [rows, setRows] = useState<MissingRow[] | null>(null);

  // Rows belong to one language; a switch makes them stale.
  useEffect(() => setRows(null), [active]);

  // The user dictionary may change elsewhere: bb's own form field of the
  // setting on this page, `bb plugin config`, another window.
  useEffect(() => {
    void refreshStatus();
    const timer = setInterval(() => void refreshStatus(), USER_DICTIONARY_POLL_MS);
    return () => clearInterval(timer);
  }, []);

  const label = (option: LanguagePreference): string =>
    option === "auto" ? t.auto : option === "off" ? t.off : NATIVE_NAMES[option];

  const choose = (option: LanguagePreference) => {
    setPreference(option);
    const now = getActiveLocale();
    toast.success(
      now === null
        ? messagesFor(null).translationOff
        : messagesFor(now).languageSet(NATIVE_NAMES[now]),
    );
  };

  const loadMissing = useCallback(() => {
    if (active === null) return;
    void fetchMissing(active, 50).then(setRows);
  }, [active]);

  return (
    // The section is already in the right language; the translator stays out.
    <div className="space-y-4 text-sm" data-bb-i18n-skip="">
      <div className="space-y-2">
        <div className="font-medium">{t.languageLabel}</div>
        <div className="flex flex-wrap items-center gap-2">
          {PREFERENCES.map((option) => (
            <Button
              key={option}
              size="sm"
              variant={preference === option ? "default" : "outline"}
              onClick={() => choose(option)}
            >
              {label(option)}
            </Button>
          ))}
        </div>
        {preference === "auto" ? (
          <p className="text-muted-foreground">
            {detected === null ? t.autoFallsBack : t.autoResolvesTo(NATIVE_NAMES[detected])}
          </p>
        ) : null}
      </div>

      {active === null ? null : (
        <p className="text-muted-foreground">
          {NATIVE_NAMES[active]}
          {t.colon}
          {t.dictionarySize(DICTIONARY_SIZES[active])}
          {current === null ? "" : `${t.comma}${t.translatedNow(current.textNodes, current.attributes)}`}
        </p>
      )}

      <p className="text-muted-foreground">{t.scopeNote}</p>

      {HAS_UPDATE_API ? <VersionLine t={t} /> : null}

      <UserDictionaryEditor
        t={t}
        active={active}
        saved={getUserDictionaryText()}
        loaded={isUserDictionaryLoaded()}
        onSave={async (text, base) => {
          const outcome = await saveUserDictionary(text, base);
          if (outcome.ok) {
            toast.success(messagesFor(getActiveLocale()).ownSaved);
            return null;
          }
          return { conflict: outcome.conflict, error: outcome.error };
        }}
      />

      {active === null ? null : (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={loadMissing}>
              {t.missingButton}
            </Button>
            {rows !== null && rows.length > 0 ? (
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  void clearMissing(active).then((removed) => {
                    setRows([]);
                    toast.success(t.cleared(removed));
                  });
                }}
              >
                {t.clearButton}
              </Button>
            ) : null}
          </div>
          {collecting ? null : (
            <p className="text-muted-foreground">
              {t.collectingOff}
              {t.codeGap}
              <span className="font-mono text-xs">
                bb plugin config i18n set collectMissing true
              </span>
            </p>
          )}
          {rows === null ? null : rows.length === 0 ? (
            <p className="text-muted-foreground">{t.nothingCollected}</p>
          ) : (
            <ul className="space-y-1">
              {rows.map((row) => (
                <li key={row.text} className="flex gap-2">
                  <span className="w-10 shrink-0 text-right text-muted-foreground">
                    {row.count}
                  </span>
                  <span className="font-mono text-xs">{row.text}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export default definePluginApp((app) => {
  app.contentScripts.register({
    id: "translate",
    mount: () => mount(),
  });

  app.slots.settingsSection({
    id: "i18n",
    title: SECTION_TITLE,
    description: "Translation of bb's interface labels. Switches in place, without reloading the window.",
    component: SettingsSection,
  });
});
