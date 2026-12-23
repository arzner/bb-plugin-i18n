/**
 * The labels that bb 0.52.0's plugin servers and host daemons build from a
 * template literal and that a screen of bb shows (#273, tier 3): the Modal
 * plugin's steps in a machine's status line and its settings check, the
 * Account Pooler's Codex sign-in, the toast of a provider CLI's install or
 * update that is no longer offered, bb harness's sign-in, the MCP
 * gateway's sign-in and key cards, GitHub PR Status's action toast, a
 * thread start the checkout refuses,
 * Tailscale Funnel's warning, Storage & retention's failed cleanup, the
 * GitHub plugin's settings check, bb cloud's error and the Docs and Git
 * plugins' path errors. Each template is matched by a label bb builds,
 * names and counts come out as bb wrote them, a `{message}` that is none
 * of bb's stays as written, the exact entries per value are there, and the
 * labels left English (#375, a server's own reply after bb's words, the
 * review of #420: a label led by a free name, the usage note's provider
 * message, a sign-in no provider registers) stay as written.
 */
import { describe, expect, it } from "vitest";

import { DICTIONARIES, type DictionaryLocale } from "./dictionaries/index.js";
import { patternsFor, REGISTRY } from "./engine.js";
import { translateValue } from "./translate.js";

/** A message no dictionary has: it passes through a `{message}` as written. */
const ERROR = "fatal: '/work/api-2' contains modified or untracked files, use --force to delete it";

/** Each template, a label bb builds with it, and the values that must come out as bb wrote them. */
const LABELS: readonly (readonly [template: string, english: string, keep: readonly string[]])[] = [
  // The Modal plugin's steps, a machine's lifecycle message.
  ["Building the {name} Modal image (first launch)…", "Building the Default Modal image (first launch)…", ["Default"]],
  ["Preparing the {name} Modal image…", "Preparing the Python 3.12 Modal image…", ["Python 3.12"]],
  ["Using the {name} Modal image…", "Using the Image 2 Modal image…", ["Image 2"]],
  // The Account Pooler's Codex sign-in, the usage panel's Codex error.
  ["Codex authorization failed (HTTP {n}). Start again.", "Codex authorization failed (HTTP 400). Start again.", ["400"]],
  ["Codex token exchange failed (HTTP {n}). Start again.", "Codex token exchange failed (HTTP 502). Start again.", ["502"]],
  // bb harness's sign-in dialog: OpenRouter's progress, a device sign-in that failed without a reply.
  [
    "Listening for OpenRouter OAuth callback on {name}",
    "Listening for OpenRouter OAuth callback on http://127.0.0.1:41923/oauth/callback/0f9c",
    ["http://127.0.0.1:41923/oauth/callback/0f9c"],
  ],
  ["Kimi Code device token request failed with status {n}", "Kimi Code device token request failed with status 503", ["503"]],
  ["Kimi Code device token request failed (status {n})", "Kimi Code device token request failed (status 400)", ["400"]],
  ["Meta device token request failed with status {n}", "Meta device token request failed with status 502", ["502"]],
  ["OpenAI Codex device auth failed with status {n}", "OpenAI Codex device auth failed with status 500", ["500"]],
  // The MCP gateway's cards in a thread.
  ["An agent in this thread wants to use {name}.", "An agent in this thread wants to use linear__create_issue.", ["linear__create_issue"]],
  ["It goes to {name} only; the agent never sees it.", "It goes to mcp.linear.app only; the agent never sees it.", ["mcp.linear.app"]],
  // A thread start that the project checkout refuses (a toast).
  [
    "This directory belongs to environment {name}; reuse that environment instead.",
    "This directory belongs to environment env_01JH3K8; reuse that environment instead.",
    ["env_01JH3K8"],
  ],
  // GitHub PR Status's action toast after its check of the pull request (`requireActionTarget`).
  ["Folder path no longer exists: {name}", "Folder path no longer exists: /work/api-2", ["/work/api-2"]],
  ["GitHub rate limit: retry after {name}", "GitHub rate limit: retry after 2026-12-23T07:15:00.000Z", ["2026-12-23T07:15:00.000Z"]],
  ["gh pr view timed out after {n}ms", "gh pr view timed out after 10000ms", ["gh pr view", "10000"]],
  ["gh api graphql timed out after {n}ms", "gh api graphql timed out after 10000ms", ["gh api graphql", "10000"]],
  // The Modal plugin's settings check, in the machine picker.
  ["idleMinutes must be a whole number between 0 and {n}, not {name}.", "idleMinutes must be a whole number between 0 and 1440, not 1500.", ["1440", "1500", "idleMinutes"]],
  // Tailscale's warning in Settings.
  [
    "Tailscale Funnel is on for this address, so anyone on the internet can reach bb. Turn it off with `tailscale funnel --https={n} off`.",
    "Tailscale Funnel is on for this address, so anyone on the internet can reach bb. Turn it off with `tailscale funnel --https=443 off`.",
    ["`tailscale funnel --https=443 off`"],
  ],
  // Storage & retention's cleanup of leftover checkouts.
  ["{n} checkouts couldn’t be removed. First error: {message}", `3 checkouts couldn’t be removed. First error: ${ERROR}`, ["3", ERROR]],
  // The GitHub plugin's settings field, bb cloud, the Docs and Git plugins.
  ['Use "owner/repo" for every entry. Invalid: {name}', 'Use "owner/repo" for every entry. Invalid: acme, bb/', ["acme, bb/"]],
  ["bb cloud answered HTTP {n}", "bb cloud answered HTTP 503", ["503"]],
  ["Path does not exist: {name}", "Path does not exist: notes/Q4 plan.md", ["notes/Q4 plan.md"]],
  ["Path is not a git repository: {name}", "Path is not a git repository: /home/me/scratch", ["/home/me/scratch"]],
  ["Environment not found: {name}", "Environment not found: env_01JH3K8", ["env_01JH3K8"]],
];

/** Every language's own words for some of them. */
const EXPECTED: Record<DictionaryLocale, Record<string, string>> = {
  ru: {
    "Preparing the Default Modal image…": "Подготовка образа Modal «Default»…",
    "Meta device token request failed with status 502": "Запрос токена устройства Meta не удался, статус 502",
    "4 checkouts couldn’t be removed. First error: Permission denied": "Не удалось удалить рабочие копии (4). Первая ошибка: Доступ запрещён",
  },
  de: {
    "Using the Default Modal image…": "Modal-Image Default wird verwendet…",
    "gh pr view timed out after 10000ms": "gh pr view: Zeitüberschreitung nach 10000 ms",
  },
  es: {
    'Use "owner/repo" for every entry. Invalid: acme': "Usa «owner/repo» en cada entrada. No válidas: acme",
    "Codex authorization failed (HTTP 400). Start again.": "La autorización de Codex falló (HTTP 400). Empieza de nuevo.",
  },
  ja: {
    "idleMinutes must be a whole number between 0 and 1440, not 2000.": "idleMinutes は 0 から 1440 までの整数にしてください。現在の値：2000",
    "Environment not found: env_1": "環境が見つかりません：env_1",
  },
  uk: {
    "Preparing the Default Modal image…": "Підготовка образу Modal «Default»…",
    "Path does not exist: a.md": "Шлях не існує: a.md",
  },
  ko: {
    "Folder path no longer exists: /a": "폴더 경로가 더 이상 없습니다: /a",
    "bb cloud answered HTTP 503": "bb cloud 응답: HTTP 503",
  },
  "pt-BR": {
    "An agent in this thread wants to use search.": "Um agente nesta conversa quer usar search.",
    'Use "owner/repo" for every entry. Invalid: acme': "Use “owner/repo” em todas as entradas. Inválidas: acme",
  },
  "zh-CN": {
    "Using the Default Modal image…": "正在使用 Modal 镜像 Default…",
    "An agent in this thread wants to use search.": "此对话中的智能体想要使用 search。",
  },
  "zh-TW": {
    "Using the Default Modal image…": "正在使用 Modal 映像 Default…",
    "An agent in this thread wants to use search.": "此對話中的代理程式想要使用 search。",
  },
};

/**
 * Labels led by a free name before bb's words, or bb's colon after a name:
 * the templates of main read them as before (review of #420). A connection
 * named "Studio:" keeps its colon in "Sign in to {name}".
 */
const MAIN_READINGS: readonly (readonly [english: string, template: string])[] = [
  ["Project: SDK install is not available on this host.", "Project: {name}"],
  ["Project: SDK update is not available on this host.", "Project: {name}"],
  ["Project: SDK isn't available. Start the machine and try again.", "Project: {name}"],
  ["Sign in to Studio:", "Sign in to {name}"],
];

/** Exact entries for the values bb puts in the slots of the shapes it excludes. */
const EXACT_PER_VALUE: readonly string[] = [
  ...["Claude Code", "Codex", "Pi"].flatMap((provider) =>
    ["install", "update"].map((action) => `${provider} ${action} is no longer available on this host.`),
  ),
  "This ACP agent install is not available on this host.",
  "This ACP agent update is not available on this host.",
  "Set tokenId in the plugin's settings.",
  "Set tokenSecret in the plugin's settings.",
  "Set tokenId and tokenSecret in the plugin's settings.",
  "Codex token exchange returned an invalid ID token. Start again.",
  "Codex ID token does not include a ChatGPT account id. Start again.",
];

/**
 * Labels left English: the frames of #375 around a free name, a sign-in
 * server's reply after bb's words, a reason joined with ids, the MCP
 * gateway's results to the agent and the words of a person or an agent of
 * the same frames.
 */
const LEFT_OUT: readonly string[] = [
  "Add Linear?",
  "Change Linear?",
  "Import Linear?",
  "Keys for Linear",
  "OpenAI account",
  "Enter OpenAI API key",
  "Enter GitHub Copilot token",
  "gh pr merge https://github.com/acme/api/pull/12 --squash failed: Pull request is not mergeable",
  "Kimi Code device token request failed with status 500: upstream timeout",
  "Device flow failed: expired_token: The device code has expired",
  "a retry (rate limit) is queued in thread thr_01",
  "Linear is asking for a response.",
  // Left English on review of #420: the agent's reason is quoted unprotected in the same card,
  // Radius's sign-in is never registered, the usage note reads bb's own notes only (#219),
  // and a machine's name leads the PR Status toast.
  "This project (phase two)",
  "Listening for OAuth callback on http://localhost:1455/auth/callback",
  "Studio isn't available. Start the machine and try again.",
  "npx acme-agent install is not available on this host.",
  // Review round 2: only the two commands GitHub PR Status times out (`_k`).
  "gh pr checks timed out after 2000ms",
  "gh pr view failed: request timed out after 30000ms",
  "Found 3 MCP servers on studio. Import some by calling again with names; the person approves first.",
  "The person declined to add Linear. Nothing changed.",
  // The same words on the screen without bb's frame.
  "Read on Studio",
  "Building the parser",
  "Using the new parser",
  "This project is late",
];

describe("labels of bb 0.52.0's plugin servers and host daemons (#273, tier 3)", () => {
  it("covers every language", () => {
    expect(Object.keys(EXPECTED).sort()).toEqual([...REGISTRY].sort());
  });

  for (const locale of REGISTRY) {
    const dictionary = DICTIONARIES[locale];
    const templates = patternsFor(locale);
    const translate = (english: string) => translateValue(dictionary, english, templates);

    it(`${locale}: reads each label by its template, names and counts as bb wrote them`, () => {
      for (const [template, english, keep] of LABELS) {
        const translated = translate(english) ?? english;
        expect(templates.match(english)?.template, english).toBe(template);
        expect(translated, english).not.toBe(english);
        for (const part of keep) expect(translated, english).toContain(part);
      }
      for (const [english, expected] of Object.entries(EXPECTED[locale])) {
        expect(translate(english) ?? english, english).toBe(expected);
      }
    });

    it(`${locale}: keeps a name that reads like one of bb's labels as written`, () => {
      for (const [english, name] of [
        ["Using the Settings Modal image…", "Settings"],
        ["Path does not exist: Settings", "Settings"],
        ["Folder path no longer exists: Settings", "Settings"],
      ] as const) {
        const translated = translate(english) ?? english;
        expect(translated, english).not.toBe(english);
        expect(translated, english).toContain(name);
        if (dictionary[name] !== undefined && dictionary[name] !== name) expect(translated, english).not.toContain(dictionary[name]!);
      }
    });

    it(`${locale}: keeps a message that is none of bb's, and translates one of bb's`, () => {
      expect(translate(`2 checkouts couldn’t be removed. First error: ${ERROR}`)).toContain(ERROR);
      const own = translate("2 checkouts couldn’t be removed. First error: Permission denied")!;
      expect(own).toContain(dictionary["Permission denied"]!);
      expect(own).not.toContain("Permission denied");
    });

    it(`${locale}: has an exact entry for each value bb puts in the slots it excludes`, () => {
      for (const english of EXACT_PER_VALUE) {
        expect(Object.hasOwn(dictionary, english), english).toBe(true);
        expect(dictionary[english], english).not.toBe(english);
        expect(translate(english), english).toBe(dictionary[english]);
      }
      // bb's fallback for an ACP agent without a command is the exact entry, not the template.
      expect(dictionary["This ACP agent install is not available on this host."]).not.toContain("This ACP agent");
    });

    it(`${locale}: leaves labels led by a free name, and a name's own colon, to the templates of main (review of #420)`, () => {
      for (const [english, template] of MAIN_READINGS) expect(templates.match(english)?.template, english).toBe(template);
      expect(translate("Sign in to Studio:"), "Sign in to Studio:").toContain("Studio:");
    });

    it(`${locale}: leaves the labels of #375, a server's own reply and the texts for an agent as written`, () => {
      for (const english of LEFT_OUT) expect(translate(english), english).toBeNull();
    });
  }
});
