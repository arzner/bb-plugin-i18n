#!/usr/bin/env node
/**
 * The GitHub plugin's screens of the live check (#255), served from a
 * fixture on the check's throwaway bb: no account, no token, no request to
 * GitHub.
 *
 * bb 0.52's GitHub plugin (builtin-plugins/github) reads GitHub through the
 * GitHub CLI only: `gh` looked up on the PATH of bb's server, which puts
 * the PATH of the user's login shell first (bb's HostToolchain
 * `searchPath`: it runs `$SHELL -ilc` and reads `PATH` between its markers).
 * So the throwaway bb gets, from tools/livecheck.mjs `startBb`
 * (`standInEnv`):
 *
 * - a stand-in for `gh` first on its PATH (`ghScript`: this module, run
 *   with `gh` and the arguments), which answers the plugin's reads from
 *   GITHUB_FIXTURE (`ghAnswer`) and refuses everything else, any write
 *   above all: it never reaches the network, and it logs every call
 *   (LOG_ENV, `readCalls`), so the check sees that the plugin went through
 *   it and changed nothing (`callsVerdict`);
 * - a stand-in for the user's shell as SHELL (`shellScript`): the user's
 *   shell itself, run as it is, except for bb's read of the login PATH,
 *   where the stand-in for `gh` goes first too. A login shell's profile puts
 *   its own directories first (`~/.local/bin`, Homebrew), where a real `gh`
 *   may be signed in; without this one bb would find that `gh`;
 * - an empty GH_CONFIG_DIR and none of the variables that hold a GitHub
 *   token or host (TOKEN_VARIABLES), for bb's CLI too.
 *
 * Before bb starts, the check makes sure that the `gh` bb would run on each
 * of those PATHs is the stand-in and answers as it (`verifyStandIns`), and
 * starts no bb otherwise: nothing undoes what a real `gh` read or sent.
 *
 * The browser shows a person's avatar from github.com
 * (`https://github.com/<login>.png`): on the plugin's screens the check
 * answers every request to GitHub itself (`githubRequest`). Not on every
 * screen: bb's plugin catalog shows a publisher's GitHub avatar, and its
 * initials when that does not load, so those screens stay as they were.
 *
 * Nothing here imports more than Node's own modules: the stand-in for
 * `gh` runs this file as a program.
 */
import { spawnSync } from "node:child_process";
import { accessSync, appendFileSync, constants, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { homedir, userInfo } from "node:os";
import { basename, delimiter, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

/** The fixture's repository: the only one the stand-in knows (the plugin's setting `extraRepos`). */
export const GITHUB_REPO = "livecheck/demo";
/** The login the stand-in signs the plugin in as (`gh api user`): "(you)" in its menus, `@me` in its filter. */
export const GITHUB_VIEWER = "livecheck";
/** The variable that names the stand-in's log, one JSON line per call (`readCalls`). */
export const LOG_ENV = "LIVECHECK_GH_LOG";
/** What the stand-in says it is (`gh --version`). */
export const STAND_IN_VERSION = "gh version 2.63.0 (the live check's stand-in, #255)";
/**
 * The variables of a GitHub token or host the throwaway bb does not get
 * (`standInEnv`): a real `gh` would send the token, or ask another host.
 */
export const TOKEN_VARIABLES = Object.freeze([
  "GH_TOKEN",
  "GITHUB_TOKEN",
  "GH_ENTERPRISE_TOKEN",
  "GITHUB_ENTERPRISE_TOKEN",
  "GH_HOST",
]);
/**
 * Whether the browser's request for `url` goes to GitHub (github.com, its
 * subdomains, githubusercontent.com's): on the plugin's screens the check
 * answers it itself (`githubRequest`). An avatar is
 * `https://github.com/<login>.png`, which GitHub sends on to
 * avatars.githubusercontent.com.
 */
export function githubUrl(url) {
  try {
    const { hostname, protocol } = new URL(url);
    return /^(?:https?|wss?):$/.test(protocol) && /(?:^|\.)(?:github\.com|githubusercontent\.com)$/.test(hostname);
  } catch {
    return false;
  }
}

/** An image of a pixel no one sees (a PNG), for an avatar on the plugin's screens. */
export const AVATAR_STAND_IN = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  "base64",
);

/**
 * How the check answers the browser's request to GitHub on the plugin's
 * screens (Playwright's route `githubUrl`): an image gets AVATAR_STAND_IN
 * (a person's avatar keeps its round box, as on an avatar that loaded),
 * anything else fails. Nothing reaches GitHub.
 */
export async function githubRequest(route) {
  if (route.request().resourceType() === "image") {
    await route.fulfill({ status: 200, contentType: "image/png", body: AVATAR_STAND_IN });
  } else {
    await route.abort("blockedbyclient");
  }
}

const MINUTE = 60 * 1000;
const UNITS = { m: MINUTE, h: 60 * MINUTE, d: 24 * 60 * MINUTE, w: 7 * 24 * 60 * MINUTE };
/** An ISO time `ago` ("3h", "2d") before `now`: the fixture's times stay as old on every run. */
export function isoAgo(ago, now) {
  const [, count, unit] = /^(\d+)([mhdw])$/.exec(ago) ?? [];
  if (!unit) throw new Error(`not a fixture time: ${ago}`);
  return new Date(now - Number(count) * UNITS[unit]).toISOString();
}

/**
 * The fixture (#255): a repository with what each part of the plugin's
 * screens shows. Issues open and closed, with labels, one to three
 * assignees or none, an app as an author ("app/renovate", no user id);
 * pull requests open, merged and closed. Two issues are open, the list
 * the check opens: each row's state menu is a popup of the popover pass
 * (its label names the issue), so every open one costs time in every
 * layout. The issue the check opens
 * (GITHUB_ISSUE) has a body, comments and every kind of field its page
 * shows; the pull request GITHUB_PULL its checks, reviews, a review's
 * thread and files. Titles, bodies, labels and logins are people's words
 * and names (the plugin leaves them as written, #257), in English as on
 * GitHub.
 */
export const GITHUB_FIXTURE = Object.freeze({
  labels: ["bug", "dependencies", "documentation", "enhancement", "good first issue", "help wanted", "question"],
  assignable: ["ana-dev", "lee-ops", GITHUB_VIEWER, "sam-writes"],
  issues: [
    {
      number: 12,
      title: "Crash when the config file is empty",
      state: "OPEN",
      author: "lee-ops",
      labels: ["bug", "good first issue"],
      assignees: ["ana-dev"],
      created: "3d",
      updated: "2h",
      body:
        "Starting the app with an empty `config.toml` ends in a crash:\n\n```\nTypeError: cannot read properties of undefined (reading 'port')\n```\n\n" +
        "Steps:\n\n1. Create an empty `config.toml`.\n2. Run `demo start`.\n\nExpected: the defaults are used.",
      comments: [
        { author: "ana-dev", ago: "1d", body: "I can reproduce it on the main branch. I'll take it." },
        { author: GITHUB_VIEWER, ago: "5h", body: "Thanks! A test for the empty file would be great too." },
      ],
    },
    {
      number: 11,
      title: "Add a dark theme to the settings page",
      state: "OPEN",
      author: "sam-writes",
      labels: ["enhancement", "help wanted"],
      assignees: [GITHUB_VIEWER, "ana-dev", "lee-ops"],
      created: "6d",
      updated: "1d",
      body: "The settings page is always light. It should follow the system theme.",
      comments: [],
    },
    {
      number: 9,
      title: "Document the release process",
      state: "CLOSED",
      author: GITHUB_VIEWER,
      labels: ["documentation"],
      assignees: [],
      created: "2w",
      updated: "5d",
      body: "Write down how a release is tagged and published.",
      comments: [],
    },
    {
      number: 7,
      title: "Dependency Dashboard",
      state: "CLOSED",
      author: "renovate",
      app: true,
      labels: ["dependencies"],
      assignees: [],
      created: "5w",
      updated: "3w",
      body: "This issue lists the updates of the dependencies.",
      comments: [],
    },
    {
      number: 8,
      title: "Typo in the README",
      state: "CLOSED",
      author: "sam-writes",
      labels: ["documentation"],
      assignees: ["sam-writes"],
      created: "4w",
      updated: "2w",
      body: "\"recieve\" should be \"receive\".",
      comments: [],
    },
  ],
  pulls: [
    {
      number: 14,
      title: "Fix the crash on an empty config file",
      state: "OPEN",
      draft: false,
      author: "ana-dev",
      labels: ["bug"],
      assignees: ["ana-dev"],
      created: "20h",
      updated: "3h",
      base: "main",
      head: "fix/empty-config",
      body: "Fixes #12. An empty file now means the defaults.",
      reviewDecision: "REVIEW_REQUIRED",
      mergeStateStatus: "BLOCKED",
      reviewRequests: ["lee-ops"],
      checks: [
        { name: "test (ubuntu-latest)", conclusion: "SUCCESS", status: "COMPLETED" },
        { name: "lint", conclusion: "FAILURE", status: "COMPLETED" },
        { name: "build", conclusion: "", status: "IN_PROGRESS" },
      ],
      reviews: [
        { author: "lee-ops", state: "COMMENTED", ago: "4h", body: "One question about the defaults." },
        { author: GITHUB_VIEWER, state: "APPROVED", ago: "3h", body: "" },
      ],
      comments: [{ author: "sam-writes", ago: "6h", body: "Does this also cover a file with only comments?" }],
      reviewComments: [
        {
          id: 101,
          author: "lee-ops",
          ago: "4h",
          path: "src/config.ts",
          line: 18,
          hunk: "@@ -15,6 +15,9 @@ export function load(path: string) {\n   const text = readFileSync(path, \"utf8\");\n+  if (text.trim() === \"\") {\n+    return DEFAULTS;\n+  }",
          body: "Should a file with only whitespace count as empty too?",
        },
        { id: 102, replyTo: 101, author: "ana-dev", ago: "3h", body: "Yes, `trim()` covers it." },
      ],
      files: [
        { filename: "src/config.ts", status: "modified", additions: 3, deletions: 0, patch: "@@ -15,6 +15,9 @@\n   const text = readFileSync(path, \"utf8\");\n+  if (text.trim() === \"\") {\n+    return DEFAULTS;\n+  }" },
        { filename: "test/config.test.ts", status: "added", additions: 12, deletions: 0, patch: "@@ -0,0 +1,3 @@\n+test(\"an empty file\", () => {\n+  expect(load(empty)).toEqual(DEFAULTS);\n+});" },
      ],
    },
    {
      number: 13,
      title: "Follow the system theme",
      state: "OPEN",
      draft: true,
      author: "sam-writes",
      labels: ["enhancement"],
      assignees: [],
      created: "2d",
      updated: "1d",
      base: "main",
      head: "feat/system-theme",
      body: "Work in progress for #11.",
    },
    {
      number: 10,
      title: "Update the dependencies",
      state: "MERGED",
      author: "renovate",
      app: true,
      labels: ["dependencies"],
      assignees: [],
      created: "3w",
      updated: "2w",
      base: "main",
      head: "renovate/all",
      body: "Updates every dependency to its latest version.",
    },
    {
      number: 6,
      title: "Try a new parser",
      state: "CLOSED",
      author: "lee-ops",
      labels: [],
      assignees: [],
      created: "6w",
      updated: "5w",
      base: "main",
      head: "try/parser",
      body: "Closed: the old parser is fast enough.",
    },
  ],
});

/** The issue whose page the check opens (#255). */
export const GITHUB_ISSUE = 12;
/** The pull request the fixture describes in full. */
export const GITHUB_PULL = 14;

/** How many issues and pull requests the plugin's sync must find in the fixture. */
export const GITHUB_ITEMS = GITHUB_FIXTURE.issues.length + GITHUB_FIXTURE.pulls.length;

/**
 * The GitHub plugin's screens (#255): its panel (bb 0.52 navPanel
 * `github` of the plugin `github`) with the Issues tab, the Pull requests
 * tab, and the page of the issue GITHUB_ISSUE (the panel's sub-path
 * `issues/<owner>/<name>/<number>`).
 */
export const GITHUB_ROUTES = Object.freeze([
  "/plugins/github/github",
  "/plugins/github/github/pulls",
  `/plugins/github/github/issues/${GITHUB_REPO}/${GITHUB_ISSUE}`,
]);

/** The GitHub plugin's panel (bb 0.52 navPanel `github`), the start of every route of it, as path segments. */
const GITHUB_PANEL = Object.freeze(["plugins", "github", "github"]);

/**
 * The GitHub plugin's panel or page `route` opens (a route of the command
 * line, `/…` with a query or a fragment perhaps), as one of GITHUB_ROUTES
 * would name it, or null for any other route (#255). Read as the browser
 * reads the address (`new URL`: dot segments resolved), then with each
 * segment decoded, empty ones dropped and the case ignored, and through bb
 * 0.52's redirect of an old address (`/tools/plugins/<rest>` to
 * `/plugins/<rest>`), so that no spelling of the panel's address bb's
 * router may take escapes it: a route that only looks like it counts too,
 * which costs nothing. `/plugins/./github/github?q=1` is
 * `/plugins/github/github`.
 */
export function githubPath(route) {
  let path;
  try {
    path = new URL(route, "http://127.0.0.1/").pathname;
  } catch {
    return null;
  }
  let segments = path
    .split("/")
    .map((segment) => {
      try {
        return decodeURIComponent(segment);
      } catch {
        return segment;
      }
    })
    .join("/")
    .split("/")
    .filter(Boolean)
    .map((segment) => segment.toLowerCase());
  if (segments[0] === "tools" && segments[1] === "plugins") segments = segments.slice(1);
  return GITHUB_PANEL.every((segment, index) => segments[index] === segment) ? `/${segments.join("/")}` : null;
}

/** Whether `route` opens the GitHub plugin's panel or a page of it (`githubPath`): every route its screens may show GitHub's images on. */
export const githubRoute = (route) => githubPath(route) !== null;

const url = (kind, number) => `https://github.com/${GITHUB_REPO}/${kind === "pr" ? "pull" : "issues"}/${number}`;
/** An author as GitHub's GraphQL has it: a user has an id, an app does not (the plugin writes "app/<login>"). */
const author = (item) => (item.app ? { login: item.author } : { login: item.author, id: `U_${item.author}` });

/** The fields of an item the plugin's query asks for (bb 0.52 `Ee` of github/dist/server.js). */
const ITEM_FIELDS = `
  number title state author { login ... on User { id } }
  labels(first: 100) { nodes { name } }
  assignees(first: 100) { nodes { login } }
  url body updatedAt
`;

/**
 * The plugin's query of its lists (bb 0.52 `jo`, `fetchRepoItems`), as it
 * sends it. The stand-in answers this query only: one that asks for more
 * or other fields is refused, so the sync of a bb that changed it fails
 * and says so (`turnOnGithub`), rather than show lists without them.
 */
export const REPOSITORY_LISTS_QUERY = `query RepositoryLists($owner: String!, $name: String!) {
  repository(owner: $owner, name: $name) {
    hasIssuesEnabled
    openIssues: issues(first: 100, states: [OPEN], orderBy: {field: CREATED_AT, direction: DESC}) {
      nodes { ${ITEM_FIELDS} }
    }
    closedIssues: issues(first: 50, states: [CLOSED], orderBy: {field: CREATED_AT, direction: DESC}) {
      nodes { ${ITEM_FIELDS} }
    }
    openPrs: pullRequests(first: 50, states: [OPEN], orderBy: {field: CREATED_AT, direction: DESC}) {
      nodes { ${ITEM_FIELDS} }
    }
    closedPrs: pullRequests(first: 30, states: [CLOSED, MERGED], orderBy: {field: CREATED_AT, direction: DESC}) {
      nodes { ${ITEM_FIELDS} }
    }
  }
}`;

/** A query's text with its white space as one space: the same query, however it is indented. */
const squeezed = (text) => text.replace(/\s+/g, " ").trim();

/** The fixture's lists as `gh api graphql` answers the plugin's query `RepositoryLists` (bb 0.52 `fetchRepoItems`). */
export function repositoryLists(now) {
  const node = (kind) => (item) => ({
    number: item.number,
    title: item.title,
    state: item.state,
    author: author(item),
    labels: { nodes: item.labels.map((name) => ({ name })) },
    assignees: { nodes: item.assignees.map((login) => ({ login })) },
    url: url(kind, item.number),
    body: item.body,
    updatedAt: isoAgo(item.updated, now),
  });
  const { issues, pulls } = GITHUB_FIXTURE;
  // Newest first, as the plugin's query orders them (CREATED_AT, DESC).
  const sorted = (items) => [...items].sort((a, b) => b.number - a.number);
  return {
    data: {
      repository: {
        hasIssuesEnabled: true,
        openIssues: { nodes: sorted(issues.filter(({ state }) => state === "OPEN")).map(node("issue")) },
        closedIssues: { nodes: sorted(issues.filter(({ state }) => state !== "OPEN")).map(node("issue")) },
        openPrs: { nodes: sorted(pulls.filter(({ state }) => state === "OPEN")).map(node("pr")) },
        closedPrs: { nodes: sorted(pulls.filter(({ state }) => state !== "OPEN")).map(node("pr")) },
      },
    },
  };
}

/**
 * Only the fields `--json` asks for, as `gh` gives them; null when one of
 * them is not the fixture's: a bb that asks for a new field gets a refusal,
 * not a page without it.
 */
const pick = (record, fields) => {
  const names = fields.split(",").filter(Boolean);
  if (!names.length || names.some((field) => !Object.hasOwn(record, field))) return null;
  return Object.fromEntries(names.map((field) => [field, record[field]]));
};

/** An issue of the fixture as `gh issue view --json` has it, every field the plugin asks for. */
export function issueView(issue, now) {
  return {
    number: issue.number,
    title: issue.title,
    body: issue.body,
    state: issue.state,
    author: { login: issue.author },
    createdAt: isoAgo(issue.created, now),
    updatedAt: isoAgo(issue.updated, now),
    labels: issue.labels.map((name) => ({ name })),
    assignees: issue.assignees.map((login) => ({ login })),
    url: url("issue", issue.number),
    comments: (issue.comments ?? []).map((comment) => ({
      author: { login: comment.author },
      body: comment.body,
      createdAt: isoAgo(comment.ago, now),
    })),
  };
}

/** A pull request of the fixture as `gh pr view --json` has it, every field the plugin asks for. */
export function pullView(pull, now) {
  const files = pull.files ?? [];
  return {
    number: pull.number,
    title: pull.title,
    body: pull.body,
    state: pull.state,
    isDraft: Boolean(pull.draft),
    author: { login: pull.author },
    createdAt: isoAgo(pull.created, now),
    updatedAt: isoAgo(pull.updated, now),
    labels: pull.labels.map((name) => ({ name })),
    assignees: pull.assignees.map((login) => ({ login })),
    url: url("pr", pull.number),
    baseRefName: pull.base,
    headRefName: pull.head,
    additions: files.reduce((sum, file) => sum + file.additions, 0),
    deletions: files.reduce((sum, file) => sum + file.deletions, 0),
    changedFiles: files.length,
    reviewDecision: pull.reviewDecision ?? "",
    mergeStateStatus: pull.mergeStateStatus ?? "UNKNOWN",
    statusCheckRollup: (pull.checks ?? []).map((check) => ({
      __typename: "CheckRun",
      name: check.name,
      status: check.status,
      conclusion: check.conclusion,
      detailsUrl: `https://github.com/${GITHUB_REPO}/actions`,
    })),
    comments: (pull.comments ?? []).map((comment) => ({
      author: { login: comment.author },
      body: comment.body,
      createdAt: isoAgo(comment.ago, now),
    })),
    reviews: (pull.reviews ?? []).map((review) => ({
      author: { login: review.author },
      state: review.state,
      body: review.body,
      submittedAt: isoAgo(review.ago, now),
    })),
    reviewRequests: (pull.reviewRequests ?? []).map((login) => ({ __typename: "User", login })),
  };
}

/** A pull request's review comments as `gh api --paginate --slurp` gives them: one page. */
export function reviewComments(pull, now) {
  return [
    (pull.reviewComments ?? []).map((comment) => ({
      id: comment.id,
      ...(comment.replyTo ? { in_reply_to_id: comment.replyTo } : {}),
      user: { login: comment.author },
      body: comment.body,
      created_at: isoAgo(comment.ago, now),
      path: comment.path ?? null,
      line: comment.line ?? null,
      diff_hunk: comment.hunk ?? "",
    })),
  ];
}

/** A pull request's files as `gh api --paginate --slurp` gives them: one page. */
export const pullFiles = (pull) => [(pull.files ?? []).map((file) => ({ ...file }))];

/**
 * `gh api`'s options that take a value (gh 2.x `api`): the value is the
 * next argument, or after `=` (`--method=POST`), or right after a short
 * option (`-XPOST`, `-ftitle=x`), also at the end of a group of short
 * flags (`-iXDELETE`).
 */
const API_VALUE_OPTIONS = Object.freeze({
  "-X": "method",
  "--method": "method",
  "-f": "field",
  "--raw-field": "field",
  "-F": "field",
  "--field": "field",
  "--input": "input",
  "-H": "header",
  "--header": "header",
  "--hostname": "hostname",
  "-q": "jq",
  "--jq": "jq",
  "-t": "template",
  "--template": "template",
  "--cache": "cache",
  "-p": "preview",
  "--preview": "preview",
});

/**
 * A call of `gh api` (`args` without `api`) as gh reads it, whatever the
 * order of its options: `{ endpoint, method, fields, input, hostname,
 * flags }`. `method` is the one given, else POST with a field or an input
 * and GET without (gh's own rule); `fields` are `name=value` as given;
 * `flags` the options without a value (`--paginate`, `--slurp`).
 */
export function apiCall(args) {
  const call = { endpoint: null, method: null, fields: [], input: null, hostname: null, flags: [], other: [] };
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    let name = null;
    let value = null;
    if (Object.hasOwn(API_VALUE_OPTIONS, arg)) {
      name = API_VALUE_OPTIONS[arg];
      value = args[index + 1] ?? "";
      index += 1;
    } else if (/^--[a-z-]+=/.test(arg) && Object.hasOwn(API_VALUE_OPTIONS, arg.slice(0, arg.indexOf("=")))) {
      name = API_VALUE_OPTIONS[arg.slice(0, arg.indexOf("="))];
      value = arg.slice(arg.indexOf("=") + 1);
    } else if (/^-[A-Za-z]./.test(arg)) {
      // Short options grouped as gh reads them (pflag): flags without a
      // value, then perhaps one that takes the rest of the word (`-XPOST`,
      // `-iXDELETE`, `-X=PATCH`) or else the next argument (`-iX DELETE`).
      for (let at = 1; at < arg.length; at += 1) {
        const short = `-${arg[at]}`;
        if (!Object.hasOwn(API_VALUE_OPTIONS, short)) {
          call.flags.push(short);
          continue;
        }
        name = API_VALUE_OPTIONS[short];
        if (at + 1 < arg.length) value = arg.slice(arg[at + 1] === "=" ? at + 2 : at + 1);
        else {
          value = args[index + 1] ?? "";
          index += 1;
        }
        break;
      }
      if (name === null) continue;
    } else if (arg.startsWith("-")) {
      call.flags.push(arg);
      continue;
    } else if (call.endpoint === null) {
      call.endpoint = arg;
      continue;
    } else {
      call.other.push(arg);
      continue;
    }
    if (name === "method") call.method = value.toUpperCase();
    else if (name === "field") call.fields.push(value);
    else if (name === "input") call.input = value;
    else if (name === "hostname") call.hostname = value;
    else call.other.push(arg);
  }
  call.method ??= call.fields.length || call.input !== null ? "POST" : "GET";
  return call;
}

/** The value of the field `name` (`-f name=value`) of a call of `gh api` (`apiCall`), or null. */
const fieldOf = ({ fields }, name) => {
  const field = fields.find((item) => item.startsWith(`${name}=`));
  return field === undefined ? null : field.slice(name.length + 1);
};

/**
 * The text of a GraphQL call's query (`apiCall` of `gh api graphql`): its
 * field `query`, or the `query` of the JSON body its `--input` holds (""
 * where that cannot be read), or null without either.
 */
function graphqlQuery(call) {
  const query = fieldOf(call, "query");
  if (query !== null) return query;
  if (call.input === null) return null;
  try {
    const body = JSON.parse(readFileSync(call.input, "utf8"));
    return typeof body?.query === "string" ? body.query : "";
  } catch {
    return "";
  }
}

/** gh's options before or between a command's words that take a value (`gh -R <repo> issue close 12`). */
const COMMAND_VALUE_OPTIONS = new Set(["-R", "--repo", "--hostname", "-H", "--header", "-X", "--method", "-f", "--raw-field", "-F", "--field", "--input", "-q", "--jq", "-t", "--template", "--cache", "-p", "--preview", "--json", "-b", "--body", "-c", "--comment", "-t", "--title", "-a", "--add-assignee", "--remove-assignee", "-l", "--add-label", "--remove-label", "-B", "--base", "-m", "--milestone", "-s", "--state", "-L", "--limit", "-A", "--author", "--assignee", "--label", "--search", "-S"]);

/** The first two words of a call of `gh` that are not options or their values: its command and subcommand. */
function commandWords(args) {
  const words = [];
  for (let index = 0; index < args.length && words.length < 2; index += 1) {
    const arg = args[index];
    if (COMMAND_VALUE_OPTIONS.has(arg)) index += 1;
    else if (!arg.startsWith("-")) words.push(arg);
  }
  return words;
}

/** Each subcommand that only reads, of gh's commands that also change GitHub. */
const READ_ONLY = Object.freeze({
  issue: ["view", "list", "status"],
  pr: ["view", "list", "status", "diff", "checks"],
  repo: ["view", "list"],
  release: ["view", "list", "download"],
  label: ["list"],
  gist: ["view", "list"],
  secret: ["list"],
  variable: ["get", "list"],
  run: ["view", "list", "watch", "download"],
  workflow: ["view", "list"],
  cache: ["list"],
  project: ["view", "list", "field-list", "item-list"],
  ruleset: ["view", "list", "check"],
  "ssh-key": ["list"],
  "gpg-key": ["list"],
  org: ["list"],
  codespace: ["view", "list", "logs"],
  search: ["issues", "prs", "repos", "code", "commits"],
  browse: [],
});

/**
 * Whether a GraphQL document (`gh api graphql`'s query) holds queries and
 * fragments only. Read conservatively: strings, block strings and
 * comments go first (a `#` or a brace inside a string is text), commas
 * are blanks as GraphQL has them, and each definition at the top level
 * must start with `query`, `fragment` or a bare `{`; a variable's default
 * in parentheses is not a selection. Anything it cannot read so (no
 * definition, an unclosed brace) is not a query.
 */
export function queryOnly(document) {
  const LINE_END = /[\n\r]/;
  let text = "";
  for (let index = 0; index < document.length; ) {
    if (document.startsWith('"""', index)) {
      // A block string ends at three quotes not escaped (`\"""` is text).
      let end = index + 3;
      while (end < document.length && !document.startsWith('"""', end)) end += document.startsWith('\\"""', end) ? 4 : 1;
      if (end >= document.length) return false;
      text += " ";
      index = end + 3;
    } else if (document[index] === '"') {
      let end = index + 1;
      while (end < document.length && document[end] !== '"' && !LINE_END.test(document[end])) end += document[end] === "\\" ? 2 : 1;
      if (document[end] !== '"') return false;
      text += " ";
      index = end + 1;
    } else if (document[index] === "#") {
      // A comment ends at a line's end, as GraphQL has it: LF, CR or both.
      let end = index + 1;
      while (end < document.length && !LINE_END.test(document[end])) end += 1;
      index = end;
    } else {
      text += document[index] === "," ? " " : document[index];
      index += 1;
    }
  }
  const heads = [];
  let head = "";
  let braces = 0;
  let parens = 0;
  for (const char of text) {
    if (parens > 0) {
      if (char === "(") parens += 1;
      else if (char === ")") parens -= 1;
      continue;
    }
    if (char === "(" && braces === 0) {
      parens = 1;
      continue;
    }
    if (char === "{") {
      if (braces === 0) {
        heads.push(head.trim());
        head = "";
      }
      braces += 1;
    } else if (char === "}") {
      braces -= 1;
      if (braces < 0) return false;
    } else if (braces === 0) head += char;
  }
  if (braces !== 0 || parens !== 0 || head.trim() || !heads.length) return false;
  return heads.every((words) => words === "" || /^(?:query|fragment)(?:\s|$)/.test(words));
}

/**
 * Whether a call of `gh` would write or change something on GitHub: a
 * subcommand of a command that also changes GitHub (`issue`, `pr`,
 * `repo`, …) other than one that only reads, wherever gh's options stand
 * (`gh -R <repo> issue close 12`); `api` with a method other than GET or
 * HEAD (gh POSTs a call with a field or an input); a GraphQL call with a
 * method other than POST or GET, or whose document is not queries only
 * (`queryOnly`; one that cannot be read counts as a write). The stand-in
 * refuses it like any call it does not serve, and the check reports it
 * (`callsVerdict`).
 */
export function writes(args) {
  const [command, sub] = commandWords(args);
  if (command !== "api") return Object.hasOwn(READ_ONLY, command) && !READ_ONLY[command].includes(sub);
  const call = apiCall(args.slice(args.indexOf("api") + 1));
  if (call.endpoint === "graphql") {
    if (call.method !== "POST" && call.method !== "GET") return true;
    const query = graphqlQuery(call);
    return query === null ? call.method !== "GET" : !queryOnly(query);
  }
  return call.method !== "GET" && call.method !== "HEAD";
}

const json = (value) => ({ code: 0, stdout: `${JSON.stringify(value)}\n`, stderr: "", kind: "read" });
const refused = (args, kind = "refused") => ({
  code: 1,
  stdout: "",
  stderr: `the live check's stand-in for gh does not ${kind === "write" ? "change GitHub" : "serve this"}: gh ${args.slice(0, 3).join(" ")}\n`,
  kind,
});
const notFound = (what) => ({ code: 1, stdout: "", stderr: `GraphQL: Could not resolve to ${what}.\n`, kind: "read" });

/** The host bb 0.52's GitHub plugin names in its calls (`lt`). */
const HOST = "github.com";

/** Whether `args` are `expected` word for word. */
const exactly = (args, expected) => args.length === expected.length && expected.every((word, index) => args[index] === word);

/**
 * The stand-in's answer to `gh <args>` at `now` (ms): `{ code, stdout,
 * stderr, kind }`, `kind` "read" (served from GITHUB_FIXTURE), "refused"
 * (a call it does not serve) or "write" (a call that would change GitHub,
 * `writes`: refused too). It serves exactly the reads of bb 0.52's GitHub
 * plugin, each in the shape the plugin sends it, word for word (bb 0.52
 * github/dist/server.js): `--version`; its check of the sign-in (`auth
 * status --hostname github.com --active`); its lists (`api graphql
 * --hostname github.com -f query=<REPOSITORY_LISTS_QUERY> -f owner= -f
 * name=`, the query's blanks aside); the viewer (`api user`); a
 * repository's assignable users and labels (`api repos/<r>/assignees?
 * per_page=100`, `…/labels?per_page=100`); an issue's and a pull
 * request's page (`issue view <n> -R <r> --json <fields>`, `pr view …`,
 * `api --paginate --slurp repos/<r>/pulls/<n>/comments?per_page=100` and
 * `…/files?per_page=100`). Any other option, or another order, is
 * refused: a bb that asks otherwise is told by the run (`callsVerdict`).
 */
export function ghAnswer(args, now = Date.now()) {
  if (writes(args)) return refused(args, "write");
  const [command, sub] = args;
  const { issues, pulls, labels, assignable } = GITHUB_FIXTURE;
  if (exactly(args, ["--version"])) return { code: 0, stdout: `${STAND_IN_VERSION}\n`, stderr: "", kind: "read" };
  if (exactly(args, ["auth", "status", "--hostname", HOST, "--active"])) {
    return {
      code: 0,
      stdout: `${HOST}\n  ✓ Logged in to ${HOST} account ${GITHUB_VIEWER} (the live check's stand-in)\n`,
      stderr: "",
      kind: "read",
    };
  }
  if (command === "api") {
    if (exactly(args, ["api", "user"])) return json({ login: GITHUB_VIEWER, id: 1 });
    if (args[1] === "graphql") {
      // The plugin's query exactly, with its host and two variables and nothing else.
      const [query, owner, name] = [args[5], args[7], args[9]].map((field) => (typeof field === "string" ? field : ""));
      const shape = exactly(args, ["api", "graphql", "--hostname", HOST, "-f", query, "-f", owner, "-f", name]);
      if (!shape || !query.startsWith("query=") || !owner.startsWith("owner=") || !name.startsWith("name=")) return refused(args);
      if (squeezed(query.slice("query=".length)) !== squeezed(REPOSITORY_LISTS_QUERY)) return refused(args);
      const repo = `${owner.slice("owner=".length)}/${name.slice("name=".length)}`;
      if (repo !== GITHUB_REPO) return notFound(`a Repository with the name '${repo}'`);
      return json(repositoryLists(now));
    }
    const prefix = `repos/${GITHUB_REPO}/`;
    if (exactly(args, ["api", `${prefix}assignees?per_page=100`])) return json(assignable.map((login) => ({ login })));
    if (exactly(args, ["api", `${prefix}labels?per_page=100`])) return json(labels.map((label) => ({ name: label })));
    const endpoint = exactly(args, ["api", "--paginate", "--slurp", args[3] ?? ""]) ? args[3] : "";
    const [, number, what] = /^pulls\/(\d+)\/(comments|files)\?per_page=100$/.exec(endpoint.startsWith(prefix) ? endpoint.slice(prefix.length) : "") ?? [];
    const pull = pulls.find((item) => item.number === Number(number));
    if (!pull) return refused(args);
    return json(what === "comments" ? reviewComments(pull, now) : pullFiles(pull));
  }
  if ((command === "issue" || command === "pr") && sub === "view") {
    const [, , number, repoOption, repo, jsonOption, fields] = args;
    if (args.length !== 7 || repoOption !== "-R" || jsonOption !== "--json" || repo !== GITHUB_REPO || !/^\d+$/.test(number)) return refused(args);
    const list = command === "issue" ? issues : pulls;
    const item = list.find((entry) => entry.number === Number(number));
    if (!item) return notFound(`an ${command === "issue" ? "issue" : "PullRequest"} with the number of ${number}`);
    // The fixture describes one pull request in full; the others have no page.
    if (command === "pr" && item.number !== GITHUB_PULL) return refused(args);
    const picked = pick(command === "issue" ? issueView(item, now) : pullView(item, now), fields);
    return picked ? json(picked) : refused(args);
  }
  return refused(args);
}

/**
 * The calls the stand-in logged at `path` (LOG_ENV): `{ args, kind, code }`
 * each; [] when there is no log yet. A line that cannot be read counts as
 * a call it refused, so it is never lost.
 */
export function readCalls(path) {
  if (!existsSync(path)) return [];
  return readFileSync(path, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      try {
        return JSON.parse(line);
      } catch {
        return { args: ["(an unreadable line of the log)"], kind: "refused", code: 1 };
      }
    });
}

/** Whether a logged call (its arguments, each cut at 200 characters) asked for the lists of GITHUB_REPO. */
const listsOf = (args) => {
  if (args[0] !== "api") return false;
  const call = apiCall(args.slice(1));
  const [owner, name] = GITHUB_REPO.split("/");
  return call.endpoint === "graphql" && fieldOf(call, "owner") === owner && fieldOf(call, "name") === name;
};

/**
 * The calls the stand-in refuses on every run, as it should, each in the
 * exact shape bb 0.52 sends it: a token (`gh auth token --hostname
 * github.com`: bb's machine credentials, and the GitHub plugin after a
 * failed check of the sign-in), and bb's GitHub PR Status plugin asking for
 * the pull request of a checkout's branch (`gh pr view [<branch>] --json
 * url`): there is none on the throwaway bb.
 */
export function expectedRefusal(args) {
  if (exactly(args, ["auth", "token", "--hostname", HOST])) return true;
  if (args[0] !== "pr" || args[1] !== "view" || !exactly(args.slice(-2), ["--json", "url"])) return false;
  // The branch, where bb gives one, is a word of its own, never an option.
  return args.length === 4 || (args.length === 5 && args[2] !== "" && !args[2].startsWith("-"));
}

/**
 * What the stand-in's log says (`readCalls`): `served`, how many calls it
 * answered; `synced`, whether the plugin's lists of GITHUB_REPO came from
 * it; `writes`, the calls that would have changed GitHub; `refused`, those
 * it did not serve; `unexpected`, those of them that are not
 * `expectedRefusal`: a bb that asks the plugin's reads otherwise. Each as
 * `gh <first three words>`.
 */
export function callsVerdict(calls) {
  const words = ({ args }) => `gh ${args.slice(0, 3).join(" ")}`;
  const refusedCalls = calls.filter(({ kind }) => kind === "refused");
  return {
    served: calls.filter(({ kind }) => kind === "read").length,
    synced: calls.some(({ args, kind, code }) => kind === "read" && code === 0 && listsOf(args)),
    writes: calls.filter(({ kind }) => kind === "write").map(words),
    refused: refusedCalls.map(words),
    unexpected: refusedCalls.filter(({ args }) => !expectedRefusal(args)).map(words),
  };
}

/** `'…'` for sh: any text, spaces and quotes included. */
const quote = (text) => `'${text.replaceAll("'", `'\\''`)}'`;

/**
 * The stand-in for `gh` (`ghAnswer`): this module, run by `node` with `gh`
 * and the arguments. `gh --version` is answered by the script itself, at
 * once: bb's GitHub plugin takes the first `gh` that answers it within 5 s
 * and keeps it for good (`resolveGh`), and only a `gh` that does not would
 * let it try /opt/homebrew/bin/gh and /usr/local/bin/gh. Not logged.
 */
export function ghScript({ node, module }) {
  return [
    "#!/bin/sh",
    "# The live check's stand-in for gh (#255, tools/livecheck-github.mjs): answers from a fixture, never reaches GitHub.",
    `if [ "$#" -eq 1 ] && [ "$1" = --version ]; then printf '%s\\n' ${quote(STAND_IN_VERSION)}; exit 0; fi`,
    `exec ${quote(node)} ${quote(module)} gh "$@"`,
    "",
  ].join("\n");
}

/** The markers bb puts around the environment its login shell prints (bb 0.52 HostToolchain, `__BB_SHELL_ENV_START__`). */
export const SHELL_ENV_MARKERS = Object.freeze(["__BB_SHELL_ENV_START__", "__BB_SHELL_ENV_END__"]);

/** bb 0.52's read of the login environment (HostToolchain `SHELL_COMMAND`), run as `<shell> -ilc` or, for sh and dash, `-lc`. */
export const SHELL_COMMAND = `printf '%s\\n' ${SHELL_ENV_MARKERS[0]}; /usr/bin/env; printf '%s\\n' ${SHELL_ENV_MARKERS[1]}`;

/** The flag bb 0.52 runs a shell's read of the login environment with (`-lc` for sh and dash, else `-ilc`). */
export const probeFlag = (shell) => (["sh", "dash"].includes(basename(shell)) ? "-lc" : "-ilc");

/**
 * The stand-in for the user's shell (`shell`, an absolute path): the shell
 * itself, as it is called, except for bb's read of the login PATH (a call
 * whose command names SHELL_ENV_MARKERS[0]). That one runs as
 * `<shell> <flag> 'PATH=<bin>:"$PATH"; export PATH; <command>'`: once the
 * profiles ran, before the environment is printed, so `bin` comes first
 * in what bb reads, however the profiles set PATH and whatever they print
 * (bb reads the output as it is). A call that names the marker in another
 * shape than bb's two arguments is refused (exit code 1): bb then keeps
 * the PATH it was given, where `bin` is first too.
 */
export function shellScript({ shell, bin }) {
  const prefix = `PATH=${quote(bin)}:"$PATH"; export PATH; `;
  return [
    "#!/bin/sh",
    `# The shell of the live check's throwaway bb (#255, tools/livecheck-github.mjs): ${shell.replace(/\s+/g, " ")} as it is,`,
    "# except for bb's read of the login PATH, where the live check's stand-in for gh goes first.",
    `real=${quote(shell)}`,
    'case "$*" in',
    `  *${SHELL_ENV_MARKERS[0]}*)`,
    '    case "$#:$1" in',
    `      2:-lc|2:-ilc|2:-lic) exec "$real" "$1" ${quote(prefix)}"$2" ;;`,
    "    esac",
    "    echo 'the live check: an unexpected read of the login environment' >&2",
    "    exit 1",
    "    ;;",
    "esac",
    'exec "$real" "$@"',
    "",
  ].join("\n");
}

/**
 * The environment bb 0.52 reads from its login shell's output
 * (HostToolchain `parseShellEnvironment`): what follows the line end of
 * the first `__BB_SHELL_ENV_START__` up to the next line that starts with
 * `__BB_SHELL_ENV_END__`; its last `PATH=` line wins. Null where bb reads
 * nothing (the shell failed, no markers, no PATH).
 */
export function shellEnvironmentPath({ status, stdout }) {
  if (status !== 0 || typeof stdout !== "string") return null;
  const [startMarker, endMarker] = SHELL_ENV_MARKERS;
  const start = stdout.indexOf(`${startMarker}\n`);
  const end = stdout.indexOf(`\n${endMarker}`, start);
  if (start < 0 || end < 0) return null;
  let path = null;
  for (const line of stdout.slice(start + startMarker.length + 1, end).split("\n")) {
    if (line.slice(0, line.indexOf("=")) === "PATH") path = line.slice(line.indexOf("=") + 1);
  }
  return path || null;
}

const executable = (path) => {
  try {
    accessSync(path, constants.X_OK);
    return statSync(path).isFile();
  } catch {
    return false;
  }
};

/** The `gh`s bb 0.52's GitHub plugin tries after the one on its PATH (`resolveGh`), each that does not answer `--version` in time. */
export const GH_FALLBACKS = Object.freeze(["/opt/homebrew/bin/gh", "/usr/local/bin/gh"]);

/** How long bb 0.52's GitHub plugin gives a `gh --version` (`resolveGh`), and its check of the sign-in. */
const VERSION_WAIT_MS = 5000;
const STATUS_WAIT_MS = 10000;

/**
 * Throws unless the throwaway bb, started with `env` (`standInEnv`), runs
 * the check's stand-in for gh and no other (#255): checked before bb
 * starts, as nothing undoes what a real gh would have read or sent.
 *
 * - bb 0.52 picks its shell from SHELL (`selectUserShell`, `userShell`): it
 *   must be the shell's stand-in, which can be run; else bb would take the
 *   account's shell, without the stand-in's PATH.
 * - It reads the login PATH through that shell (`-lc` and, but for sh and
 *   dash, `-ilc`, from the home directory, as bb does): each read must
 *   succeed and give a PATH (`shellEnvironmentPath`), as a failed one
 *   would leave bb with the PATH it was given only.
 * - It looks `gh` up on the login PATH, then on the PATH it was given;
 *   the GitHub plugin takes the first that answers `--version` in 5 s. So
 *   on each such PATH the first `gh` must be the stand-in, its `--version`
 *   must succeed in that time with the stand-in's answer, and its check of
 *   the sign-in (`auth status`, the plugin's first call, in its 10 s) too:
 *   a stand-in that cannot run (a directory mounted noexec, a node that
 *   does not start) would let the lookup go on to a real one.
 *
 * Returns `{ paths, fallbacks }`: the PATHs checked, and the `gh`s of
 * GH_FALLBACKS on this machine, which the plugin would try if the stand-in
 * did not answer `--version` in time. An empty GH_CONFIG_DIR and no token
 * variables do not keep such a gh from this machine's account (gh reads a
 * token from the system's credential store too), so the run does not set
 * the plugin up where there is one (tools/livecheck.mjs `turnOnGithub`).
 */
export function verifyStandIns(standIns, env, { timeout = 30000, cwd = homedir(), fallbacks = GH_FALLBACKS } = {}) {
  const own = join(standIns.bin, "gh");
  if (env.SHELL !== standIns.shell || userShell(env) !== standIns.shell) {
    throw new Error(`the throwaway bb would run ${userShell(env)} as its shell, not the check's stand-in`);
  }
  const flags = probeFlag(standIns.shell) === "-lc" ? ["-lc"] : ["-lc", "-ilc"];
  const paths = flags.map((flag) => {
    const probe = spawnSync(standIns.shell, [flag, SHELL_COMMAND], { env, cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout });
    const login = shellEnvironmentPath({ status: probe.status, stdout: probe.stdout });
    if (login === null) {
      throw new Error(`the throwaway bb's read of the login PATH (${basename(standIns.shell)} ${flag}) gave none (${probe.error?.code ?? `exit code ${probe.status}`})`);
    }
    return [login, env.PATH].filter(Boolean).join(delimiter);
  });
  for (const path of new Set(paths)) {
    const first = path
      .split(delimiter)
      .filter(Boolean)
      .map((dir) => join(dir, "gh"))
      .find(executable);
    if (first !== own) throw new Error(`the throwaway bb would run ${first ?? "no gh"} as gh, not the check's stand-in`);
    // Not logged (an empty LOG_ENV): the log is the throwaway bb's calls.
    const run = (args, wait) => spawnSync(own, args, { env: { ...env, PATH: path, [LOG_ENV]: "" }, cwd, encoding: "utf8", timeout: wait });
    for (const [args, wait, answer] of [
      [["--version"], VERSION_WAIT_MS, `${STAND_IN_VERSION}\n`],
      [["auth", "status", "--hostname", HOST, "--active"], STATUS_WAIT_MS, null],
    ]) {
      const result = run(args, wait);
      if (result.status !== 0 || result.error || (answer !== null && result.stdout !== answer)) {
        throw new Error(`gh ${args[0]} ${args[1] ?? ""} on the throwaway bb's PATH does not answer as the check's stand-in in ${wait / 1000} s (${result.error?.code ?? `exit code ${result.status}`})`.replace("  ", " "));
      }
    }
  }
  return { paths: [...new Set(paths)], fallbacks: fallbacks.filter(executable) };
}

/**
 * The user's shell as bb picks it (bb 0.52 `selectUserShell`): SHELL, the
 * account's shell, then zsh, bash, sh, the first that can be run.
 */
export function userShell(env, account = () => userInfo().shell, runs = executable) {
  let own = null;
  try {
    own = account();
  } catch {}
  return [env.SHELL?.trim(), own?.trim(), "/bin/zsh", "/bin/bash", "/bin/sh"].find((path) => path && path.startsWith("/") && runs(path)) ?? "/bin/sh";
}

/**
 * Makes the stand-ins in `dir` (a directory of the run's own): `bin/gh`,
 * `shell/<the user's shell's name>` (its name kept: bb runs a `sh` or
 * `dash` without `-i`, an agent may want a bash or a zsh), an empty
 * `config` for GH_CONFIG_DIR, and the log's path. Returns `{ bin, shell,
 * config, log }`.
 */
export function makeStandIns(dir, { env = process.env, node = process.execPath, module = fileURLToPath(import.meta.url) } = {}) {
  const bin = join(dir, "bin");
  const config = join(dir, "config");
  const real = userShell(env);
  const shellDir = join(dir, "shell");
  for (const path of [bin, config, shellDir]) mkdirSync(path, { recursive: true });
  writeFileSync(join(bin, "gh"), ghScript({ node, module }), { mode: 0o755 });
  const shell = join(shellDir, basename(real));
  writeFileSync(shell, shellScript({ shell: real, bin }), { mode: 0o755 });
  return { bin, shell, config, log: join(dir, "calls.jsonl") };
}

/**
 * The environment of the throwaway bb with the stand-ins (`makeStandIns`):
 * `bin` first on its PATH, SHELL the shell's stand-in, GH_CONFIG_DIR the
 * empty `config`, LOG_ENV the log, and none of TOKEN_VARIABLES.
 */
export function standInEnv(env, { bin, shell, config, log }) {
  const result = { ...env };
  for (const name of TOKEN_VARIABLES) delete result[name];
  result.PATH = [bin, env.PATH].filter(Boolean).join(delimiter);
  result.SHELL = shell;
  result.GH_CONFIG_DIR = config;
  result[LOG_ENV] = log;
  return result;
}

/**
 * The environment of the check's own `bb` CLI calls (#255): with the
 * stand-ins (the throwaway bb's), the throwaway bb's own (`standInEnv`):
 * its PATH, SHELL and empty GH_CONFIG_DIR, so a command that runs gh runs
 * the stand-in; without them (a bb given with --base), the environment
 * without TOKEN_VARIABLES.
 */
export function cliStandInEnv(env, standIns = null) {
  if (standIns) return standInEnv(env, standIns);
  const result = { ...env };
  for (const name of TOKEN_VARIABLES) delete result[name];
  return result;
}

// Run as the stand-in for gh: `node tools/livecheck-github.mjs gh <args>`.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href && process.argv[2] === "gh") {
  const args = process.argv.slice(3);
  const answer = ghAnswer(args);
  const log = process.env[LOG_ENV];
  if (log) {
    try {
      appendFileSync(log, `${JSON.stringify({ args: args.map((arg) => arg.slice(0, 200)), kind: answer.kind, code: answer.code })}\n`);
    } catch {}
  }
  process.stdout.write(answer.stdout);
  process.stderr.write(answer.stderr);
  process.exitCode = answer.code;
}
