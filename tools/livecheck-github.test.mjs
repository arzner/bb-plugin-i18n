import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterEach, describe, expect, it } from "vitest";

import {
  AVATAR_STAND_IN,
  GITHUB_FIXTURE,
  GITHUB_ISSUE,
  GITHUB_ITEMS,
  GITHUB_PULL,
  GITHUB_REPO,
  GITHUB_ROUTES,
  GITHUB_VIEWER,
  LOG_ENV,
  REPOSITORY_LISTS_QUERY,
  SHELL_COMMAND,
  SHELL_ENV_MARKERS,
  STAND_IN_VERSION,
  TOKEN_VARIABLES,
  apiCall,
  callsVerdict,
  cliStandInEnv,
  expectedRefusal,
  ghAnswer,
  githubRequest,
  githubPath,
  githubRoute,
  githubUrl,
  isoAgo,
  makeStandIns,
  probeFlag,
  readCalls,
  shellEnvironmentPath,
  shellScript,
  standInEnv,
  userShell,
  verifyStandIns,
  writes,
} from "./livecheck-github.mjs";
import { GITHUB_SCREENS, checksGithub, routeSteps, screenRoutes } from "./livecheck-screens.mjs";

const NOW = Date.parse("2026-12-24T12:00:00Z");
/** The query bb 0.52's GitHub plugin sends (`fetchRepoItems`). */
const LISTS_QUERY = REPOSITORY_LISTS_QUERY;
const [owner, name] = GITHUB_REPO.split("/");
const listsCall = (repoOwner = owner, repoName = name) => [
  "api", "graphql", "--hostname", "github.com", "-f", `query=${LISTS_QUERY}`, "-f", `owner=${repoOwner}`, "-f", `name=${repoName}`,
];
const parsed = (answer) => {
  expect(answer).toMatchObject({ code: 0, kind: "read", stderr: "" });
  return JSON.parse(answer.stdout);
};

const dirs = [];
const tempDir = () => {
  const dir = mkdtempSync(join(tmpdir(), "livecheck-github-test-"));
  dirs.push(dir);
  return dir;
};
afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe("the stand-in for gh: the GitHub plugin's reads (#255)", () => {
  it("says what it is and that it is signed in, without a token", () => {
    expect(ghAnswer(["--version"], NOW)).toMatchObject({ code: 0, stdout: `${STAND_IN_VERSION}\n`, kind: "read" });
    expect(ghAnswer(["auth", "status", "--hostname", "github.com", "--active"], NOW)).toMatchObject({ code: 0, kind: "read" });
    // The plugin asks for a token only when the status fails; there is none.
    expect(ghAnswer(["auth", "token", "--hostname", "github.com"], NOW)).toMatchObject({ code: 1, stdout: "", kind: "refused" });
    expect(parsed(ghAnswer(["api", "user"], NOW))).toEqual({ login: GITHUB_VIEWER, id: 1 });
  });

  it("answers the lists' query with every item, as the plugin's schema reads it", () => {
    const { data } = parsed(ghAnswer(listsCall(), NOW));
    const { repository } = data;
    expect(repository.hasIssuesEnabled).toBe(true);
    const all = [...repository.openIssues.nodes, ...repository.closedIssues.nodes, ...repository.openPrs.nodes, ...repository.closedPrs.nodes];
    expect(all).toHaveLength(GITHUB_ITEMS);
    expect(repository.openIssues.nodes.every(({ state }) => state === "OPEN")).toBe(true);
    expect(repository.closedIssues.nodes.every(({ state }) => state === "CLOSED")).toBe(true);
    expect(repository.openPrs.nodes.every(({ state }) => state === "OPEN")).toBe(true);
    expect(repository.closedPrs.nodes.map(({ state }) => state).sort()).toEqual(["CLOSED", "MERGED"]);
    for (const node of all) {
      expect(Object.keys(node).sort()).toEqual(["assignees", "author", "body", "labels", "number", "state", "title", "updatedAt", "url"]);
      expect(typeof node.author.login).toBe("string");
      expect(Array.isArray(node.labels.nodes) && Array.isArray(node.assignees.nodes)).toBe(true);
      expect(Date.parse(node.updatedAt)).toBeLessThan(NOW);
    }
    // An app has no user id: the plugin writes "app/<login>".
    expect(all.find(({ number }) => number === 7).author).toEqual({ login: "renovate" });
    expect(all.find(({ number }) => number === GITHUB_ISSUE).author.id).toBeTruthy();
    // Newest first, as the plugin's query orders them.
    expect(repository.openIssues.nodes.map(({ number }) => number)).toEqual([12, 11]);
    expect(repository.closedIssues.nodes.map(({ number }) => number)).toEqual([9, 8, 7]);
  });

  it("knows no other repository, and no other query (review of #462)", () => {
    expect(ghAnswer(listsCall("someone", "else"), NOW)).toMatchObject({ code: 1, stdout: "", kind: "read" });
    const other = ["api", "graphql", "-f", "query=query Other { viewer { login } }"];
    expect(ghAnswer(other, NOW)).toMatchObject({ code: 1, stdout: "", kind: "refused" });
    // The plugin's query, however indented, in the plugin's shape.
    const reflowed = listsCall().map((arg) => (arg.startsWith("query=") ? `query=${LISTS_QUERY.replace(/\n\s*/g, " ")}` : arg));
    expect(parsed(ghAnswer(reflowed, NOW)).data.repository.openIssues.nodes).toHaveLength(2);
    // Another order or form of its options is not how bb 0.52 asks (round 2 of #462).
    const [, , , , , query, , ownerField, , nameField] = listsCall();
    for (const args of [
      ["api", "-f", ownerField, "graphql", "-f", nameField, "--hostname=github.com", `-f${query}`],
      ["api", "graphql", "-f", query, "-f", ownerField, "-f", nameField],
      ["api", "graphql", "--hostname", "github.com", "-f", query, "-f", nameField, "-f", ownerField],
      ["api", "graphql", "--hostname", "github.com", "-F", query, "-f", ownerField, "-f", nameField],
      ["api", "graphql", "--hostname", "github.com", "-X", "GET", "-f", query, "-f", ownerField, "-f", nameField],
    ]) {
      expect(ghAnswer(args, NOW), args.slice(0, 4).join(" ")).toMatchObject({ code: 1, stdout: "" });
    }
    // A bb that asks for one more field gets a refusal, not lists without it.
    const more = LISTS_QUERY.replace("url body updatedAt", "url body updatedAt milestone { title }");
    expect(ghAnswer(listsCall().map((arg) => (arg.startsWith("query=") ? `query=${more}` : arg)), NOW)).toMatchObject({ code: 1, kind: "refused" });
    expect(ghAnswer([...listsCall(), "-f", "extra=1"], NOW)).toMatchObject({ code: 1, kind: "refused" });
    expect(ghAnswer([...listsCall(), "--paginate"], NOW)).toMatchObject({ code: 1, kind: "refused" });
    expect(ghAnswer(listsCall().map((arg) => (arg === "github.com" ? "example.com" : arg)), NOW)).toMatchObject({ code: 1, kind: "refused" });
  });

  it("refuses a page with a field it does not know (review of #462)", () => {
    const answer = ghAnswer(["issue", "view", String(GITHUB_ISSUE), "-R", GITHUB_REPO, "--json", "title,milestone"], NOW);
    expect(answer).toMatchObject({ code: 1, stdout: "", kind: "refused" });
    expect(ghAnswer(["issue", "view", String(GITHUB_ISSUE), "-R", GITHUB_REPO, "--json", ""], NOW)).toMatchObject({ code: 1, kind: "refused" });
  });

  it("serves each read only in the shape bb 0.52 sends it (round 2 of #462)", () => {
    const view = ["issue", "view", String(GITHUB_ISSUE), "-R", GITHUB_REPO, "--json", "title"];
    expect(parsed(ghAnswer(view, NOW))).toEqual({ title: GITHUB_FIXTURE.issues.find(({ number }) => number === GITHUB_ISSUE).title });
    for (const args of [
      // gh would print the title alone: the stand-in would not.
      [...view, "--jq", ".title"],
      ["issue", "view", "-R", GITHUB_REPO, String(GITHUB_ISSUE), "--json", "title"],
      ["issue", "view", String(GITHUB_ISSUE), "--repo", GITHUB_REPO, "--json", "title"],
      ["auth", "status"],
      ["auth", "status", "--hostname", "other.example", "--active"],
      ["auth", "status", "--hostname", "github.com", "--active", "--show-token"],
      ["api", "user", "--jq", ".login"],
      ["api", `repos/${GITHUB_REPO}/labels?per_page=100`, "--paginate"],
      ["api", "--slurp", "--paginate", `repos/${GITHUB_REPO}/pulls/${GITHUB_PULL}/files?per_page=100`],
      ["--version", "--help"],
    ]) {
      expect(ghAnswer(args, NOW), args.join(" ")).toMatchObject({ code: 1, stdout: "" });
    }
  });

  it("serves a repository's labels and assignable users, an issue and the pull request", () => {
    expect(parsed(ghAnswer(["api", `repos/${GITHUB_REPO}/labels?per_page=100`], NOW))).toEqual(GITHUB_FIXTURE.labels.map((label) => ({ name: label })));
    expect(parsed(ghAnswer(["api", `repos/${GITHUB_REPO}/assignees?per_page=100`], NOW)).map(({ login }) => login)).toContain(GITHUB_VIEWER);
    const fields = "number,title,body,state,author,createdAt,updatedAt,labels,assignees,url,comments";
    const issue = parsed(ghAnswer(["issue", "view", String(GITHUB_ISSUE), "-R", GITHUB_REPO, "--json", fields], NOW));
    expect(Object.keys(issue).sort()).toEqual(fields.split(",").sort());
    expect(issue.comments.length).toBeGreaterThan(0);
    expect(issue.url).toBe(`https://github.com/${GITHUB_REPO}/issues/${GITHUB_ISSUE}`);
    // Only the fields asked for, as gh gives them.
    expect(parsed(ghAnswer(["issue", "view", "11", "-R", GITHUB_REPO, "--json", "labels"], NOW))).toEqual({
      labels: [{ name: "enhancement" }, { name: "help wanted" }],
    });
    const pullFields =
      "number,title,body,state,isDraft,author,createdAt,updatedAt,labels,assignees,url,baseRefName,headRefName,additions,deletions,changedFiles,reviewDecision,mergeStateStatus,statusCheckRollup,comments,reviews,reviewRequests";
    const pull = parsed(ghAnswer(["pr", "view", String(GITHUB_PULL), "-R", GITHUB_REPO, "--json", pullFields], NOW));
    expect(Object.keys(pull).sort()).toEqual(pullFields.split(",").sort());
    expect(pull.statusCheckRollup.map(({ conclusion }) => conclusion)).toEqual(["SUCCESS", "FAILURE", ""]);
    const pages = (what) => parsed(ghAnswer(["api", "--paginate", "--slurp", `repos/${GITHUB_REPO}/pulls/${GITHUB_PULL}/${what}?per_page=100`], NOW));
    const [comments] = pages("comments");
    expect(comments.find(({ in_reply_to_id }) => in_reply_to_id)?.in_reply_to_id).toBe(comments[0].id);
    expect(pages("files")[0].map(({ filename }) => filename)).toEqual(["src/config.ts", "test/config.test.ts"]);
  });

  it("refuses what it does not serve, without a word on stdout", () => {
    for (const args of [
      ["issue", "view", "99", "-R", GITHUB_REPO, "--json", "title"],
      ["issue", "view", "12", "-R", "someone/else", "--json", "title"],
      ["pr", "view", "13", "-R", GITHUB_REPO, "--json", "title"],
      ["api", "repos/someone/else/labels?per_page=100"],
      ["api", `repos/${GITHUB_REPO}/pulls/${GITHUB_PULL}/files?per_page=100`],
      ["repo", "view"],
      ["status"],
    ]) {
      expect(ghAnswer(args, NOW), args.join(" ")).toMatchObject({ code: 1, stdout: "" });
    }
  });

  it("refuses every call that would change GitHub, and calls it a write", () => {
    const changes = [
      ["issue", "close", "12", "-R", GITHUB_REPO],
      ["issue", "reopen", "8", "-R", GITHUB_REPO],
      ["issue", "edit", "12", "-R", GITHUB_REPO, "--add-label", "bug"],
      ["issue", "comment", "12", "-R", GITHUB_REPO, "--body", "hi"],
      ["issue", "create", "-R", GITHUB_REPO, "--title", "t", "--body", ""],
      ["pr", "comment", "14", "-R", GITHUB_REPO, "--body", "hi"],
      ["pr", "merge", "14", "--squash"],
      ["pr", "ready", "13"],
      ["api", "--method", "PATCH", `repos/${GITHUB_REPO}/issues/12`],
      ["api", "-X", "DELETE", `repos/${GITHUB_REPO}/labels/bug`],
      ["api", "--method=POST", `repos/${GITHUB_REPO}/issues`],
      ["api", "-XPOST", `repos/${GITHUB_REPO}/issues`],
      ["api", "graphql", "-f", "query=mutation { closeIssue(input: {}) { clientMutationId } }"],
      // gh POSTs a call with a field or an input (review of #462).
      ["api", `repos/${GITHUB_REPO}/issues`, "-f", "title=demo"],
      ["api", `repos/${GITHUB_REPO}/issues`, "-ftitle=demo"],
      ["api", `repos/${GITHUB_REPO}/issues`, "--raw-field=title=demo"],
      ["api", "-F", "title=demo", `repos/${GITHUB_REPO}/issues`],
      ["api", `repos/${GITHUB_REPO}/issues`, "--input", "/dev/null"],
      ["api", "graphql", "-f", "query=query A { viewer { login } } mutation B { closeIssue(input: {}) { clientMutationId } }"],
      ["api", "graphql", "-f", "query=subscription { x }"],
      ["api", "graphql", "-f", "owner=x"],
      // Options before the command, and between its words (round 2 of #462).
      ["-R", GITHUB_REPO, "issue", "close", "12"],
      ["issue", "-R", GITHUB_REPO, "close", "12"],
      ["--repo=livecheck/demo", "pr", "merge", "14"],
      ["label", "create", "x"],
      ["workflow", "run", "ci.yml"],
      // A GraphQL call with any method but POST or GET, whatever its document.
      [...listsCall(), "-X", "DELETE"],
      [...listsCall(), "--method=PATCH"],
      // A mutation after a comma, GraphQL's blank.
      ["api", "graphql", "-f", "query=query A { viewer { login } },mutation B { closeIssue(input: {}) { clientMutationId } }"],
      ["api", "graphql", "-f", 'query=query A { search(query: "#") { issueCount } } mutation B { x }'],
      ["api", "graphql", "-f", "query=query A { viewer { login }"],
      // A comment ends at a carriage return too (round 3 of #462).
      ["api", "graphql", "-f", "query=fragment F on User { login } # c\rmutation M { x }"],
      // A method at the end of a group of short flags.
      ["api", "-iXDELETE", `repos/${GITHUB_REPO}/labels/bug`],
      ["api", "-iX", "PATCH", `repos/${GITHUB_REPO}/issues/12`],
      ["api", "-X=PUT", `repos/${GITHUB_REPO}/issues/12/lock`],
    ];
    for (const args of changes) {
      expect(writes(args), args.join(" ")).toBe(true);
      expect(ghAnswer(args, NOW), args.join(" ")).toMatchObject({ code: 1, stdout: "", kind: "write" });
    }
    // A query is no write, though GitHub's GraphQL takes it as a POST, wherever its options are.
    expect(writes(["api", "graphql", "--method", "POST", "-f", `query=${LISTS_QUERY}`])).toBe(false);
    expect(writes(["api", "--method", "POST", "graphql", "-f", `query=${LISTS_QUERY}`])).toBe(false);
    expect(writes(["api", "graphql", "-f", 'query={ search(query: "mutation") { issueCount } }'])).toBe(false);
    expect(writes(["api", "graphql", "-f", 'query=query A { search(query: "} mutation {") { issueCount } } # mutation\nfragment F on User { login }'])).toBe(false);
    expect(writes(["api", "graphql", "-f", 'query=query A($q: Input = {a: 1}) { viewer { login } }'])).toBe(false);
    expect(writes(["api", "graphql", "-f", 'query=query A { search(query: """\nmutation { x }\n""") { issueCount } }'])).toBe(false);
    // An escaped """ does not end a block string (round 3 of #462).
    expect(writes(["api", "graphql", "-f", 'query=query A { search(query: """ \\""" mutation B { x } """) { issueCount } }'])).toBe(false);
    expect(writes(["api", "graphql", "-X", "GET", "-f", "query={ viewer { login } }"])).toBe(false);
    expect(writes(["-R", GITHUB_REPO, "issue", "view", "12"])).toBe(false);
    expect(writes(["auth", "token"])).toBe(false);
    expect(writes(["api", "-X", "GET", `repos/${GITHUB_REPO}/issues`, "-f", "state=open"])).toBe(false);
    expect(writes(["issue", "view", "12"])).toBe(false);
    expect(writes(["api", "user"])).toBe(false);
  });

  it("reads gh api's options in any order and form (review of #462)", () => {
    expect(apiCall(["--paginate", "--slurp", "repos/a/b/pulls/1/files?per_page=100"])).toMatchObject({
      endpoint: "repos/a/b/pulls/1/files?per_page=100",
      method: "GET",
      flags: ["--paginate", "--slurp"],
    });
    expect(apiCall(["-XPATCH", "repos/a/b/issues/1", "-fbody=x", "--field=state=closed"])).toMatchObject({
      endpoint: "repos/a/b/issues/1",
      method: "PATCH",
      fields: ["body=x", "state=closed"],
    });
    expect(apiCall(["graphql", "--hostname", "github.com", "-f", "query=q"])).toMatchObject({ endpoint: "graphql", method: "POST", hostname: "github.com" });
    expect(apiCall(["repos/a/b/issues", "--input", "body.json"])).toMatchObject({ method: "POST", input: "body.json" });
    // Short flags grouped as gh reads them (round 3 of #462).
    expect(apiCall(["-iXDELETE", "repos/a/b/labels/x"])).toMatchObject({ endpoint: "repos/a/b/labels/x", method: "DELETE", flags: ["-i"] });
    expect(apiCall(["-iX", "PATCH", "repos/a/b/issues/1"])).toMatchObject({ endpoint: "repos/a/b/issues/1", method: "PATCH", flags: ["-i"] });
    expect(apiCall(["-X=PUT", "repos/a/b/issues/1/lock"])).toMatchObject({ method: "PUT" });
    expect(apiCall(["-i", "repos/a/b/issues"])).toMatchObject({ method: "GET", flags: ["-i"] });
  });

  it("reads a mutation in a file given to --input", () => {
    const dir = tempDir();
    const file = join(dir, "body.json");
    writeFileSync(file, JSON.stringify({ query: "mutation { mergePullRequest(input: {}) { clientMutationId } }" }));
    expect(writes(["api", "graphql", "--method", "POST", "--input", file])).toBe(true);
    writeFileSync(file, JSON.stringify({ query: "query { viewer { login } }" }));
    expect(writes(["api", "graphql", "--method", "POST", "--input", file])).toBe(false);
  });

  it("dates the fixture back from now", () => {
    expect(isoAgo("2h", NOW)).toBe("2026-12-24T10:00:00.000Z");
    expect(isoAgo("3w", NOW)).toBe("2026-12-03T12:00:00.000Z");
    expect(() => isoAgo("soon", NOW)).toThrow(/not a fixture time/);
  });
});

describe("the stand-in's log (#255)", () => {
  it("tells whether the lists came from the stand-in, and what was refused or would have written", () => {
    expect(callsVerdict([])).toEqual({ served: 0, synced: false, writes: [], refused: [], unexpected: [] });
    const calls = [
      { args: ["--version"], kind: "read", code: 0 },
      { args: listsCall(), kind: "read", code: 0 },
      { args: ["pr", "view", "--json", "url"], kind: "refused", code: 1 },
      { args: ["auth", "token", "--hostname", "github.com"], kind: "refused", code: 1 },
      { args: ["issue", "view", "12", "-R", GITHUB_REPO, "--json", "title", "--jq", ".title"], kind: "refused", code: 1 },
      { args: ["issue", "close", "12", "-R", GITHUB_REPO], kind: "write", code: 1 },
    ];
    expect(callsVerdict(calls)).toEqual({
      served: 2,
      synced: true,
      writes: ["gh issue close 12"],
      refused: ["gh pr view --json", "gh auth token --hostname", "gh issue view 12"],
      // A read bb asks otherwise now; a token and GitHub PR Status's question are refused on every run.
      unexpected: ["gh issue view 12"],
    });
    // A list of another repository is not the fixture's.
    expect(callsVerdict([{ args: listsCall("x", "y"), kind: "read", code: 1 }]).synced).toBe(false);
  });

  it("expects only the refusals bb 0.52 makes on every run, in their exact shape (round 3 of #462)", () => {
    for (const args of [
      ["auth", "token", "--hostname", "github.com"],
      ["pr", "view", "--json", "url"],
      ["pr", "view", "feat/x", "--json", "url"],
      ["pr", "view", "someone:feat/x", "--json", "url"],
    ]) {
      expect(expectedRefusal(args), args.join(" ")).toBe(true);
    }
    for (const args of [
      ["auth", "token"],
      ["auth", "token", "--hostname", "other.example"],
      ["auth", "token", "--hostname", "github.com", "--user", "x"],
      ["pr", "view", "--web", "--json", "url"],
      ["pr", "view", "", "--json", "url"],
      ["pr", "view", "14", "-R", GITHUB_REPO, "--json", "url"],
      ["pr", "view", "--json", "title"],
    ]) {
      expect(expectedRefusal(args), args.join(" ")).toBe(false);
    }
    const refusals = [
      { args: ["auth", "token", "--hostname", "other.example"], kind: "refused", code: 1 },
      { args: ["pr", "view", "--web", "--json", "url"], kind: "refused", code: 1 },
    ];
    expect(callsVerdict(refusals).unexpected).toEqual(["gh auth token --hostname", "gh pr view --web"]);
  });

  it("is written by the stand-in run as a program, one line per call", () => {
    const dir = tempDir();
    const standIns = makeStandIns(dir, { env: { SHELL: "/bin/sh" } });
    const env = { ...process.env, [LOG_ENV]: standIns.log };
    const version = spawnSync(join(standIns.bin, "gh"), ["--version"], { env, encoding: "utf8" });
    expect(version).toMatchObject({ status: 0, stdout: `${STAND_IN_VERSION}\n` });
    // Its --version is the script's own, at once and not logged: bb's plugin keeps the first gh that answers it in 5 s.
    const quick = makeStandIns(join(dir, "quick"), { env: { SHELL: "/bin/sh" }, node: "/nonexistent/node" });
    expect(spawnSync(join(quick.bin, "gh"), ["--version"], { env, encoding: "utf8" })).toMatchObject({ status: 0, stdout: `${STAND_IN_VERSION}\n` });
    expect(spawnSync(join(quick.bin, "gh"), ["--version", "x"], { env, encoding: "utf8" }).status).not.toBe(0);
    const lists = spawnSync(join(standIns.bin, "gh"), listsCall(), { env, encoding: "utf8" });
    expect(lists.status).toBe(0);
    expect(JSON.parse(lists.stdout).data.repository.openIssues.nodes).toHaveLength(2);
    const close = spawnSync(join(standIns.bin, "gh"), ["issue", "close", "12", "-R", GITHUB_REPO], { env, encoding: "utf8" });
    expect(close).toMatchObject({ status: 1, stdout: "" });
    expect(close.stderr).toMatch(/does not change GitHub/);
    const calls = readCalls(standIns.log);
    expect(calls.map(({ kind }) => kind)).toEqual(["read", "write"]);
    expect(callsVerdict(calls)).toMatchObject({ synced: true, writes: ["gh issue close 12"] });
    // A line that cannot be read is not lost.
    writeFileSync(standIns.log, `${readFileSync(standIns.log, "utf8")}{broken\n`);
    expect(readCalls(standIns.log).at(-1)).toMatchObject({ kind: "refused" });
    expect(readCalls(join(dir, "none.jsonl"))).toEqual([]);
  });
});

describe("the throwaway bb's environment with the stand-ins (#255)", () => {
  it("puts the stand-in for gh first on PATH, the shell's stand-in as SHELL, and no token", () => {
    const env = { PATH: "/usr/bin:/bin", SHELL: "/bin/bash", GH_TOKEN: "x", GITHUB_TOKEN: "y", GH_HOST: "example.com", HOME: "/home/a" };
    const result = standInEnv(env, { bin: "/w/github/bin", shell: "/w/github/shell/bash", config: "/w/github/config", log: "/w/github/calls.jsonl" });
    expect(result.PATH).toBe("/w/github/bin:/usr/bin:/bin");
    expect(result.SHELL).toBe("/w/github/shell/bash");
    expect(result.GH_CONFIG_DIR).toBe("/w/github/config");
    expect(result[LOG_ENV]).toBe("/w/github/calls.jsonl");
    expect(result.HOME).toBe("/home/a");
    for (const variable of TOKEN_VARIABLES) expect(result).not.toHaveProperty(variable);
    // The caller's environment stays as it was.
    expect(env.GH_TOKEN).toBe("x");
  });

  it("picks the user's shell as bb does: SHELL, the account's, zsh, bash, sh", () => {
    const runs = (...paths) => (path) => paths.includes(path);
    expect(userShell({ SHELL: "/usr/bin/fish" }, () => "/bin/zsh", runs("/usr/bin/fish", "/bin/zsh"))).toBe("/usr/bin/fish");
    expect(userShell({ SHELL: "/nowhere/sh" }, () => "/bin/zsh", runs("/bin/zsh"))).toBe("/bin/zsh");
    expect(userShell({}, () => { throw new Error("no account"); }, runs("/bin/bash"))).toBe("/bin/bash");
    expect(userShell({ SHELL: "bash" }, () => null, runs("/bin/sh"))).toBe("/bin/sh");
  });

  /**
   * A stand-in for the user's shell (`<dir>/<name>`) whose login profile
   * puts a real gh first, as ~/.profile does with ~/.local/bin, after it
   * printed `noise` (no line end).
   */
  const fakeShell = (dir, name = "bash", noise = "") => {
    const shell = join(dir, name);
    writeFileSync(shell, `#!/bin/sh\nprintf '%s' '${noise}'\nPATH="/home/someone/.local/bin:$PATH"; export PATH\nexec /bin/sh -c "$2"\n`, { mode: 0o755 });
    return shell;
  };

  it("keeps the shell's name and runs it as it is, except for bb's read of the login PATH", () => {
    const dir = tempDir();
    const standIns = makeStandIns(join(dir, "github"), { env: { SHELL: fakeShell(dir) } });
    expect(standIns.shell).toBe(join(dir, "github", "shell", "bash"));
    const [start, end] = SHELL_ENV_MARKERS;
    const out = execFileSync(standIns.shell, ["-ilc", SHELL_COMMAND], { encoding: "utf8", env: { PATH: "/usr/bin:/bin" } });
    expect(shellEnvironmentPath({ status: 0, stdout: out })).toBe(`${standIns.bin}:/home/someone/.local/bin:/usr/bin:/bin`);
    expect(out).toMatch(new RegExp(`^${start}\\n[\\s\\S]*\\n${end}\\n$`));
    // Anything else goes to the shell as it is.
    expect(execFileSync(standIns.shell, ["-c", "echo $PATH"], { encoding: "utf8", env: { PATH: "/usr/bin:/bin" } })).toBe(
      "/home/someone/.local/bin:/usr/bin:/bin\n",
    );
    // A failed probe fails the same.
    expect(spawnSync(standIns.shell, ["-lc", `${SHELL_COMMAND}; exit 3`], { env: { PATH: "/usr/bin:/bin" } }).status).toBe(3);
    // A read of the login environment in another shape than bb's is refused: bb keeps the PATH it was given.
    expect(spawnSync(standIns.shell, ["-i", "-l", "-c", SHELL_COMMAND], { env: { PATH: "/usr/bin:/bin" } }).status).toBe(1);
  });

  it("puts the stand-in first however the profile prints, and in a directory with spaces (review of #462)", () => {
    const dir = join(tempDir(), "with space's");
    mkdirSync(dir);
    // bb reads a marker after text without a line end too.
    const standIns = makeStandIns(join(dir, "github"), { env: { SHELL: fakeShell(dir, "sh", "starting...") } });
    const probe = spawnSync(standIns.shell, ["-lc", SHELL_COMMAND], { env: { PATH: "/usr/bin:/bin" }, encoding: "utf8" });
    expect(probe.stdout.startsWith(`starting...${SHELL_ENV_MARKERS[0]}\n`)).toBe(true);
    expect(shellEnvironmentPath(probe)).toBe(`${standIns.bin}:/home/someone/.local/bin:/usr/bin:/bin`);
    expect(spawnSync(join(standIns.bin, "gh"), ["--version"], { encoding: "utf8" }).stdout).toBe(`${STAND_IN_VERSION}\n`);
  });

  it("reads the login environment as bb 0.52 does", () => {
    const [start, end] = SHELL_ENV_MARKERS;
    expect(shellEnvironmentPath({ status: 0, stdout: `x${start}\nA=1\nPATH=/a\nPATH=/b\n${end}\n` })).toBe("/b");
    expect(shellEnvironmentPath({ status: 1, stdout: `${start}\nPATH=/a\n${end}\n` })).toBeNull();
    expect(shellEnvironmentPath({ status: 0, stdout: `${start} PATH=/a\n${end}\n` })).toBeNull();
    expect(shellEnvironmentPath({ status: 0, stdout: `${start}\nA=1\n${end}\n` })).toBeNull();
    expect(probeFlag("/bin/dash")).toBe("-lc");
    expect(probeFlag("/usr/bin/zsh")).toBe("-ilc");
  });

  it("is checked before bb starts: the stand-in must be the gh bb runs, and answer as itself (review of #462)", () => {
    const dir = tempDir();
    const real = join(dir, "real");
    mkdirSync(real);
    writeFileSync(join(real, "gh"), "#!/bin/sh\necho 'gh version 2.0.0 (a real one)'\n", { mode: 0o755 });
    const standIns = makeStandIns(join(dir, "github"), { env: { SHELL: fakeShell(dir) } });
    const env = standInEnv({ PATH: `${real}:/usr/bin:/bin`, HOME: dir }, standIns);
    const verified = verifyStandIns(standIns, env, { fallbacks: [join(real, "gh"), join(dir, "none", "gh")] });
    expect(verified.paths.every((path) => path.startsWith(`${standIns.bin}:`))).toBe(true);
    // The gh the plugin would try only if the stand-in stopped answering its --version.
    expect(verified.fallbacks).toEqual([join(real, "gh")]);
    // bb runs the shell SHELL names, if it can (round 2 of #462).
    expect(() => verifyStandIns(standIns, { ...env, SHELL: "/bin/sh" })).toThrow(/would run \/bin\/sh as its shell/);
    chmodSync(standIns.shell, 0o644);
    expect(() => verifyStandIns(standIns, env)).toThrow(/as its shell, not the check's stand-in/);
    chmodSync(standIns.shell, 0o755);
    // A stand-in that cannot run: the lookup would go on to the real one.
    const script = readFileSync(join(standIns.bin, "gh"), "utf8");
    chmodSync(join(standIns.bin, "gh"), 0o644);
    expect(() => verifyStandIns(standIns, env)).toThrow(new RegExp(`would run ${real}/gh as gh`));
    // One that runs but is not the stand-in.
    writeFileSync(join(standIns.bin, "gh"), "#!/bin/sh\necho other\n", { mode: 0o755 });
    chmodSync(join(standIns.bin, "gh"), 0o755);
    expect(() => verifyStandIns(standIns, env)).toThrow(/does not answer as the check's stand-in/);
    // The stand-in's own answer, with a failure: the plugin would not take it (round 2 of #462).
    const failed = script.replace("; exit 0; fi", "; exit 1; fi");
    expect(failed).not.toBe(script);
    writeFileSync(join(standIns.bin, "gh"), failed, { mode: 0o755 });
    const answer = spawnSync(join(standIns.bin, "gh"), ["--version"], { encoding: "utf8" });
    expect({ status: answer.status, stdout: answer.stdout }).toEqual({ status: 1, stdout: `${STAND_IN_VERSION}\n` });
    expect(() => verifyStandIns(standIns, env)).toThrow(/gh --version on the throwaway bb's PATH does not answer as the check's stand-in in 5 s \(exit code 1\)/);
    // A --version that answers, and a node that does not start: the plugin's first call fails.
    writeFileSync(join(standIns.bin, "gh"), script.replace(/^exec '[^']*'/m, "exec '/nonexistent/node'"), { mode: 0o755 });
    expect(() => verifyStandIns(standIns, env)).toThrow(/gh auth status on the throwaway bb's PATH does not answer/);
    writeFileSync(join(standIns.bin, "gh"), script, { mode: 0o755 });
    expect(verifyStandIns(standIns, env).paths.every((path) => path.startsWith(`${standIns.bin}:/home/someone/.local/bin:`))).toBe(true);
    // A read of the login PATH that fails leaves bb the PATH it was given only: no bb starts (round 2 of #462).
    const failing = join(dir, "failing");
    writeFileSync(failing, "#!/bin/sh\nexit 1\n", { mode: 0o755 });
    const broken = makeStandIns(join(dir, "broken"), { env: { SHELL: failing } });
    expect(() => verifyStandIns(broken, standInEnv({ PATH: "/usr/bin:/bin" }, broken))).toThrow(/read of the login PATH \(failing -ilc\) gave none|read of the login PATH \(failing -lc\) gave none \(exit code 1\)/);
    // A login shell whose read puts a real gh first, past the stand-in's prefix (another kind of shell).
    const odd = join(dir, "odd");
    writeFileSync(odd, `#!/bin/sh\nprintf '%s\\n' ${SHELL_ENV_MARKERS[0]} "PATH=${real}:/usr/bin" ${SHELL_ENV_MARKERS[1]}\n`, { mode: 0o755 });
    const other = makeStandIns(join(dir, "other"), { env: { SHELL: odd } });
    expect(() => verifyStandIns(other, standInEnv({ PATH: "/usr/bin:/bin" }, other))).toThrow(new RegExp(`would run ${real}/gh as gh`));
  });

  it("gives the check's own bb CLI the throwaway bb's environment, and no token with a bb given with --base (round 2 of #462)", () => {
    const env = { PATH: "/usr/bin:/bin", SHELL: "/bin/bash", GH_TOKEN: "x", GH_CONFIG_DIR: "/home/a/.config/gh", HOME: "/home/a" };
    const standIns = { bin: "/w/github/bin", shell: "/w/github/shell/bash", config: "/w/github/config", log: "/w/github/calls.jsonl" };
    expect(cliStandInEnv(env, standIns)).toEqual(standInEnv(env, standIns));
    expect(cliStandInEnv(env, standIns)).toMatchObject({ PATH: "/w/github/bin:/usr/bin:/bin", SHELL: "/w/github/shell/bash", GH_CONFIG_DIR: "/w/github/config" });
    expect(cliStandInEnv(env)).toEqual({ PATH: "/usr/bin:/bin", SHELL: "/bin/bash", GH_CONFIG_DIR: "/home/a/.config/gh", HOME: "/home/a" });
    expect(env.GH_TOKEN).toBe("x");
  });

  it("quotes any path in its scripts", () => {
    expect(shellScript({ shell: "/bin/it's", bin: "/tmp/x/bin" })).toContain("real='/bin/it'\\''s'");
    expect(shellScript({ shell: "/bin/sh", bin: "/tmp/a b#c/bin" })).toContain("/tmp/a b#c/bin");
  });
});

describe("the GitHub plugin's screens (#255)", () => {
  it("are checked with every route or when asked for, never by --base", () => {
    expect(checksGithub([])).toBe(true);
    expect(checksGithub([GITHUB_SCREENS])).toBe(true);
    expect(checksGithub(["/settings"])).toBe(false);
    expect(screenRoutes(["/settings", GITHUB_SCREENS, "queue"])).toEqual(["/settings"]);
    expect(GITHUB_ROUTES).toEqual([
      "/plugins/github/github",
      "/plugins/github/github/pulls",
      `/plugins/github/github/issues/${GITHUB_REPO}/${GITHUB_ISSUE}`,
    ]);
  });

  it("are every route of the plugin's panel, with a query, a fragment or a slash at the end too", () => {
    for (const route of [
      ...GITHUB_ROUTES,
      "/plugins/github/github/",
      "/plugins/github/github?q=is%3Aopen",
      "/plugins/github/github#top",
      "/plugins/github/github/pulls?q=x#y",
      "/plugins/github/github/issues/a/b/1",
    ]) {
      expect(githubRoute(route), route).toBe(true);
    }
    // As the browser reads the address, with its segments decoded and the case ignored (round 2 of #462).
    for (const route of ["/plugins/./github/github", "/plugins/github/../github/github", "/plugins//github/github", "/Plugins/GitHub/github", "/plugins/%67ithub/github", "/plugins/github%2Fgithub", "/x/../plugins/github/github/pulls"]) {
      expect(githubRoute(route), route).toBe(true);
    }
    // bb 0.52 redirects an old address to the panel (`/tools/plugins/<rest>`, round 3 of #462).
    for (const route of ["/tools/plugins/github/github", "/TOOLS/plugins/github/github/pulls", "/tools/plugins/./github/github?q=1"]) {
      expect(githubRoute(route), route).toBe(true);
    }
    for (const route of ["/", "/plugins/github", "/plugins/github/githubx", "/plugins/github-pr-status", "/extensions/plugins?q=/plugins/github/github", "/settings#/plugins/github/github", "/tools/github/github", "/tools/tools/plugins/github/github"]) {
      expect(githubRoute(route), route).toBe(false);
    }
  });

  it("are named by their path in GITHUB_ROUTES however they are spelled, for their steps (round 3 of #462)", () => {
    for (const route of GITHUB_ROUTES) expect(githubPath(route)).toBe(route);
    expect(githubPath("/plugins/./github/github")).toBe(GITHUB_ROUTES[0]);
    expect(githubPath("/plugins/github/github?x=1")).toBe(GITHUB_ROUTES[0]);
    expect(githubPath("/tools/plugins/github/github/")).toBe(GITHUB_ROUTES[0]);
    expect(githubPath("/Plugins/GitHub/github/pulls#x")).toBe(GITHUB_ROUTES[1]);
    expect(githubPath(`/plugins/github/github/issues/${GITHUB_REPO}/12/`)).toBe(GITHUB_ROUTES[2]);
    expect(githubPath("/settings")).toBeNull();
    // Each of them has the steps of its route.
    for (const route of ["/plugins/./github/github", "/plugins/github/github?x=1", "/tools/plugins/github/github"]) {
      expect(routeSteps(githubPath(route)), route).toEqual(routeSteps(GITHUB_ROUTES[0]));
    }
    expect(routeSteps(GITHUB_ROUTES[0])?.shows?.length).toBeGreaterThan(0);
  });

  it("answer the browser's requests to GitHub themselves: an avatar gets a pixel, anything else fails", async () => {
    for (const url of [
      "https://github.com/ana-dev.png?size=64",
      "https://avatars.githubusercontent.com/u/1?v=4",
      "https://api.github.com/user",
      "http://github.com/x",
      "wss://alive.github.com/socket",
      new URL("https://github.com/livecheck/demo/issues/12"),
    ]) {
      expect(githubUrl(url), String(url)).toBe(true);
    }
    for (const url of ["http://127.0.0.1:39886/plugins/github/github", "https://notgithub.com/x", "https://github.com.example.org/", "about:blank", "not a url"]) {
      expect(githubUrl(url), url).toBe(false);
    }
    const answered = [];
    const route = (resourceType) => ({
      request: () => ({ resourceType: () => resourceType }),
      fulfill: async (response) => answered.push({ resourceType, ...response }),
      abort: async (code) => answered.push({ resourceType, abort: code }),
    });
    await githubRequest(route("image"));
    await githubRequest(route("fetch"));
    expect(answered).toEqual([
      { resourceType: "image", status: 200, contentType: "image/png", body: AVATAR_STAND_IN },
      { resourceType: "fetch", abort: "blockedbyclient" },
    ]);
    expect(AVATAR_STAND_IN.subarray(1, 4).toString()).toBe("PNG");
  });

  it("run the stand-in from this module", () => {
    const dir = tempDir();
    const { bin } = makeStandIns(dir, { env: { SHELL: "/bin/sh" } });
    expect(readFileSync(join(bin, "gh"), "utf8")).toContain(fileURLToPath(new URL("./livecheck-github.mjs", import.meta.url)));
  });
});
