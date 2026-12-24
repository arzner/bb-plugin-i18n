import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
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
  SHELL_ENV_MARKERS,
  STAND_IN_VERSION,
  TOKEN_VARIABLES,
  callsVerdict,
  ghAnswer,
  githubRequest,
  githubUrl,
  isoAgo,
  makeStandIns,
  readCalls,
  shellScript,
  standInEnv,
  userShell,
  writes,
} from "./livecheck-github.mjs";
import { GITHUB_SCREENS, checksGithub, screenRoutes } from "./livecheck-screens.mjs";

const NOW = Date.parse("2026-12-24T12:00:00Z");
/** The query bb 0.52's GitHub plugin sends (`fetchRepoItems`), its start. */
const LISTS_QUERY = "query RepositoryLists($owner: String!, $name: String!) {\n  repository(owner: $owner, name: $name) {}\n}";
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

  it("knows no other repository, and no other query", () => {
    expect(ghAnswer(listsCall("someone", "else"), NOW)).toMatchObject({ code: 1, stdout: "", kind: "read" });
    const other = ["api", "graphql", "-f", "query=query Other { viewer { login } }"];
    expect(ghAnswer(other, NOW)).toMatchObject({ code: 1, stdout: "", kind: "refused" });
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
      ["api", "graphql", "-f", "query=mutation { closeIssue(input: {}) { clientMutationId } }"],
    ];
    for (const args of changes) {
      expect(writes(args), args.join(" ")).toBe(true);
      expect(ghAnswer(args, NOW), args.join(" ")).toMatchObject({ code: 1, stdout: "", kind: "write" });
    }
    // A query is no write, though GitHub's GraphQL takes it as a POST.
    expect(writes(["api", "graphql", "--method", "POST", "-f", `query=${LISTS_QUERY}`])).toBe(false);
    expect(writes(["issue", "view", "12"])).toBe(false);
    expect(writes(["api", "user"])).toBe(false);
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
    expect(callsVerdict([])).toEqual({ served: 0, synced: false, writes: [], refused: [] });
    const calls = [
      { args: ["--version"], kind: "read", code: 0 },
      { args: listsCall(), kind: "read", code: 0 },
      { args: ["pr", "view", "--json", "url"], kind: "refused", code: 1 },
      { args: ["issue", "close", "12", "-R", GITHUB_REPO], kind: "write", code: 1 },
    ];
    expect(callsVerdict(calls)).toEqual({ served: 2, synced: true, writes: ["gh issue close 12"], refused: ["gh pr view --json"] });
    // A list of another repository is not the fixture's.
    expect(callsVerdict([{ args: listsCall("x", "y"), kind: "read", code: 1 }]).synced).toBe(false);
  });

  it("is written by the stand-in run as a program, one line per call", () => {
    const dir = tempDir();
    const standIns = makeStandIns(dir, { env: { SHELL: "/bin/sh" } });
    const env = { ...process.env, [LOG_ENV]: standIns.log };
    const version = spawnSync(join(standIns.bin, "gh"), ["--version"], { env, encoding: "utf8" });
    expect(version).toMatchObject({ status: 0, stdout: `${STAND_IN_VERSION}\n` });
    const lists = spawnSync(join(standIns.bin, "gh"), listsCall(), { env, encoding: "utf8" });
    expect(lists.status).toBe(0);
    expect(JSON.parse(lists.stdout).data.repository.openIssues.nodes).toHaveLength(2);
    const close = spawnSync(join(standIns.bin, "gh"), ["issue", "close", "12", "-R", GITHUB_REPO], { env, encoding: "utf8" });
    expect(close).toMatchObject({ status: 1, stdout: "" });
    expect(close.stderr).toMatch(/does not change GitHub/);
    const calls = readCalls(standIns.log);
    expect(calls.map(({ kind }) => kind)).toEqual(["read", "read", "write"]);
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

  it("keeps the shell's name and runs it as it is, except for bb's read of the login PATH", () => {
    const dir = tempDir();
    // A stand-in for the user's shell whose login profile puts a real gh first, as ~/.profile does with ~/.local/bin.
    const shell = join(dir, "bash");
    writeFileSync(shell, '#!/bin/sh\nPATH="/home/someone/.local/bin:$PATH"; export PATH\nexec /bin/sh -c "$2"\n', { mode: 0o755 });
    const standIns = makeStandIns(join(dir, "github"), { env: { SHELL: shell } });
    expect(standIns.shell).toBe(join(dir, "github", "shell", "bash"));
    const [start, end] = SHELL_ENV_MARKERS;
    // bb 0.52's probe (HostToolchain `readEnvironment`).
    const probe = `printf '%s\\n' ${start}; /usr/bin/env; printf '%s\\n' ${end}`;
    const out = execFileSync(standIns.shell, ["-ilc", probe], { encoding: "utf8", env: { PATH: "/usr/bin:/bin" } });
    const path = out.split("\n").find((line) => line.startsWith("PATH="));
    expect(path).toBe(`PATH=${standIns.bin}:/home/someone/.local/bin:/usr/bin:/bin`);
    expect(out).toMatch(new RegExp(`^${start}\\n[\\s\\S]*\\n${end}\\n$`));
    // Anything else goes to the shell as it is.
    expect(execFileSync(standIns.shell, ["-c", "echo $PATH"], { encoding: "utf8", env: { PATH: "/usr/bin:/bin" } })).toBe(
      "/home/someone/.local/bin:/usr/bin:/bin\n",
    );
    // A failed probe fails the same.
    expect(spawnSync(standIns.shell, ["-lc", `${probe}; exit 3`], { env: { PATH: "/usr/bin:/bin" } }).status).toBe(3);
  });

  it("refuses a directory the shell's stand-in cannot name", () => {
    expect(() => shellScript({ shell: "/bin/sh", bin: "/tmp/with space/bin" })).toThrow(/cannot name/);
    expect(() => shellScript({ shell: "/bin/sh", bin: "/tmp/a#b/bin" })).toThrow(/cannot name/);
    expect(shellScript({ shell: "/bin/it's", bin: "/tmp/x/bin" })).toContain("'/bin/it'\\''s'");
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
