/**
 * Frontend of the plugin.
 *
 * The content script mounts the translator into the app shell; the settings
 * section picks the language, edits the user's own translations and shows the
 * untranslated strings. React and the SDK come from bb itself;
 * `bb plugin build` bundles this file into dist/app.js.
 */
import { useEffect, useRef, useState } from "react";
import { definePluginApp, useRealtime } from "@get-bb/plugin-sdk/app";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { LOCALES, NATIVE_NAMES, type LanguagePreference } from "./src/locale";
import { messagesFor, SECTION_TITLE } from "./src/messages";
import { PLUGIN_NAMES_CHANNEL } from "./src/plugin-names";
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
  refreshPluginNames,
  refreshStatus,
  saveUserDictionary,
  setCollecting,
  setPreference,
  stats,
  subscribe,
} from "./src/runtime";
import { hideBbSettingsForm } from "./src/bb-settings-form";
import { useBbVersion } from "./src/bb-version";
import { CollectSwitch, MissingStrings } from "./src/missing-strings";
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
  const bbVersion = useBbVersion(collecting && active !== null);
  const root = useRef<HTMLDivElement>(null);

  // On the plugin's details page this section is the one place to edit the
  // settings: bb's own form of them above it is hidden, and its search anchors
  // move here (src/bb-settings-form.ts).
  useEffect(() => (root.current === null ? undefined : hideBbSettingsForm(root.current)), []);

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

  return (
    // The section is already in the right language; the translator stays out.
    <div ref={root} className="space-y-4 text-sm" data-bb-i18n-skip="">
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

      {active === null ? (
        // No collection to list in English; the switch stays (bb-settings-form.ts).
        <div className="space-y-2">
          <div className="font-medium">{t.missingButton}</div>
          <CollectSwitch t={t} collecting={collecting} setCollecting={setCollecting} />
        </div>
      ) : (
        <MissingStrings
          t={t}
          active={active}
          collecting={collecting}
          bbVersion={bbVersion}
          load={fetchMissing}
          clear={clearMissing}
          setCollecting={setCollecting}
        />
      )}
    </div>
  );
}

/**
 * Renders nothing: it hears the server announce that bb's plugins changed
 * and has the names of third-party plugins read again, so a plugin installed
 * in this window keeps its name at once. The content script has no realtime
 * hook of its own, so this lives in an app overlay, mounted once per window.
 */
function PluginNamesWatcher(): null {
  useRealtime(PLUGIN_NAMES_CHANNEL, () => void refreshPluginNames());
  return null;
}

export default definePluginApp((app) => {
  app.contentScripts.register({
    id: "translate",
    mount: () => mount(),
  });

  // Older bb versions have neither; there the names are read again on focus.
  if (typeof app.slots.experimental_appOverlay === "function" && typeof useRealtime === "function") {
    app.slots.experimental_appOverlay({ id: "plugin-names", component: PluginNamesWatcher });
  }

  app.slots.settingsSection({
    id: "i18n",
    title: SECTION_TITLE,
    description: "Translation of bb's interface labels. Switches in place, without reloading the window.",
    component: SettingsSection,
  });
});
