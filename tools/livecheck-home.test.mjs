import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  renameSync,
  rmSync,
  statSync,
  symlinkSync,
  utimesSync,
  writeFileSync,
  appendFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { RUN_ENV, STALE_MS } from "./livecheck-cleanup.mjs";
import {
  appCache,
  claudeDir,
  claudeProject,
  claudeSessionOf,
  codexHome,
  codexSessionOf,
  demoDirs,
  describeSessions,
  metaVersions,
  parseWorktrees,
  pruneBbApps,
  readOwn,
  recordedCwds,
  removeChecked,
  removeRunSessions,
  sessionWork,
  sweepSessions,
  workOfDemo,
} from "./livecheck-home.mjs";

const DAY = STALE_MS;
const NOW = Date.now();
const UID = process.getuid();
const ID = (n) => `0000000${n}-1111-2222-3333-444444444444`.slice(-36);

const scratch = [];
afterEach(() => {
  for (const dir of scratch.splice(0)) rmSync(dir, { recursive: true, force: true });
});

/**
 * A home of fixtures: `root` stands for the temp directory, `env` points
 * Claude Code and Codex into `home`.
 */
function fixture() {
  const base = mkdtempSync(join(tmpdir(), "livecheck-home-test-"));
  scratch.push(base);
  const home = join(base, "home");
  const root = join(base, "tmp");
  mkdirSync(home);
  mkdirSync(root);
  return { base, home, root, env: {}, roots: [root] };
}

/** Sets the time of `path` (and, with `up`, of what is below it) to `age` ago. */
function age(path, ms) {
  const time = new Date(NOW - ms);
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const inner = join(dir, name);
      if (statSync(inner).isDirectory()) walk(inner);
      utimesSync(inner, time, time);
    }
  };
  if (statSync(path).isDirectory()) walk(path);
  utimesSync(path, time, time);
}

const jsonl = (entries) => `${entries.map((entry) => JSON.stringify(entry)).join("\n")}\n`;

/** A Claude Code transcript as the CLI writes one: entries with and without `cwd`. */
const claudeLines = (cwd, id) =>
  jsonl([
    { type: "queue-operation", sessionId: id },
    { type: "user", cwd, sessionId: id, message: { content: "In this repo: add a line" } },
    { type: "assistant", cwd, sessionId: id, message: { content: "Done." } },
    { type: "last-prompt", sessionId: id },
  ]);

/** Writes a Claude Code session of `cwd` into `home`'s ~/.claude, `ms` old. */
function claudeSession(home, cwd, { id = ID(1), text = claudeLines(cwd, id), ms = 2 * DAY, memory = true, sidecar = false, config = join(home, ".claude") } = {}) {
  const dir = join(config, "projects", claudeProject(cwd));
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${id}.jsonl`), text);
  if (memory) mkdirSync(join(dir, "memory"), { recursive: true });
  if (sidecar) {
    mkdirSync(join(dir, id, "subagents"), { recursive: true });
    writeFileSync(join(dir, id, "subagents", "agent-a1b2.jsonl"), jsonl([{ type: "user", cwd, sessionId: id }]));
  }
  age(dir, ms);
  return dir;
}

/** A Codex rollout as the CLI writes one: its session_meta, a turn, a message that names `mention`. */
const codexLines = (cwd, { turnCwd = cwd, mention = "" } = {}) =>
  jsonl([
    { type: "session_meta", payload: { id: "abc", cwd, originator: "codex_cli_rs", instructions: "x".repeat(100) } },
    { type: "turn_context", payload: { cwd: turnCwd, model: "gpt" } },
    { type: "response_item", payload: { type: "message", content: [{ type: "input_text", text: `look at ${mention}` }] } },
    { type: "event_msg", payload: { type: "exec_command_begin", cwd: "/elsewhere" } },
  ]);

/** Writes a Codex rollout into `home`'s ~/.codex/sessions/<day>/, `ms` old. */
function codexRollout(home, cwd, { name = "rollout-2026-12-20T10-00-00-abc.jsonl", day = "2026/12/20", text = codexLines(cwd), ms = 2 * DAY, codex = join(home, ".codex") } = {}) {
  const dir = join(codex, "sessions", day);
  mkdirSync(dir, { recursive: true });
  const path = join(dir, name);
  writeFileSync(path, text);
  age(path, ms);
  return path;
}

const quiet = { processes: () => [], environ: () => null, now: NOW };

describe("where the CLIs keep their sessions", () => {
  it("follows CLAUDE_CONFIG_DIR, CODEX_HOME and XDG_CACHE_HOME, else the home directory", () => {
    expect(claudeDir({}, "/h")).toBe("/h/.claude");
    expect(claudeDir({ CLAUDE_CONFIG_DIR: "/c" }, "/h")).toBe("/c");
    expect(codexHome({}, "/h")).toBe("/h/.codex");
    expect(codexHome({ CODEX_HOME: "/x" }, "/h")).toBe("/x");
    expect(appCache({}, "/h")).toBe("/h/.cache/bb-plugin-i18n");
    expect(appCache({ XDG_CACHE_HOME: "/xdg" }, "/h")).toBe("/xdg/bb-plugin-i18n");
    expect(appCache({ XDG_CACHE_HOME: "" }, "/h")).toBe("/h/.cache/bb-plugin-i18n");
  });

  it("names Claude Code's project directory as the CLI does: each character but a letter or digit as -", () => {
    expect(claudeProject("/tmp/bb-livecheck-abc123/demo")).toBe("-tmp-bb-livecheck-abc123-demo");
    expect(claudeProject("/home/bb/.bb/plugins/thr_2767q8h5et-1/bb-plugin-i18n")).toBe(
      "-home-bb--bb-plugins-thr-2767q8h5et-1-bb-plugin-i18n",
    );
    expect(claudeProject("/tmp/claude-1000/bb-livecheck-AbC123/demo")).toBe("-tmp-claude-1000-bb-livecheck-AbC123-demo");
  });

  it("gives a run's demo repository by each name of its directory", () => {
    const { root } = fixture();
    const work = join(root, "bb-livecheck-abc123");
    mkdirSync(work);
    expect(demoDirs(work)).toEqual([join(work, "demo")]);
  });
});

describe("workOfDemo", () => {
  const roots = ["/tmp", "/var/t"];

  it("takes exactly <root>/bb-livecheck-XXXXXX/demo", () => {
    expect(workOfDemo("/tmp/bb-livecheck-abc123/demo", roots)).toBe("/tmp/bb-livecheck-abc123");
    expect(workOfDemo("/var/t/bb-livecheck-ZZ99zz/demo", roots)).toBe("/var/t/bb-livecheck-ZZ99zz");
  });

  it("takes no other path: inside the repository, spelled otherwise, another root, another name", () => {
    for (const cwd of [
      "/tmp/bb-livecheck-abc123/demo/src",
      "/tmp/bb-livecheck-abc123/demo/",
      "/tmp/bb-livecheck-abc123/./demo",
      "/tmp/x/../bb-livecheck-abc123/demo",
      "/tmp/bb-livecheck-abc123/demo2",
      "/tmp/bb-livecheck-abc123/data/demo",
      "/tmp/bb-livecheck-abc1234/demo",
      "/tmp/bb-livecheck-abc12/demo",
      "/tmp/bb-livecheck-abc-12/demo",
      "/tmp/claude-1000/bb-livecheck-abc123/demo",
      "/home/me/bb-livecheck-abc123/demo",
      "/tmp/bb/livecheck-abc123/demo",
      "tmp/bb-livecheck-abc123/demo",
      "",
      undefined,
      42,
    ]) {
      expect(workOfDemo(cwd, roots), String(cwd)).toBeNull();
    }
  });
});

describe("recordedCwds and sessionWork", () => {
  it("reads Claude Code's cwd of each entry, and nothing of what the text names", () => {
    const text = claudeLines("/tmp/bb-livecheck-abc123/demo", ID(1)).replace("add a line", "cd /home/me/project");
    expect(recordedCwds(text, "claude")).toEqual(new Set(["/tmp/bb-livecheck-abc123/demo"]));
  });

  it("reads Codex's session_meta and turn_context, not a command's directory or a message", () => {
    const text = codexLines("/tmp/bb-livecheck-abc123/demo", { mention: "/home/me/project" });
    expect(recordedCwds(text, "codex")).toEqual(new Set(["/tmp/bb-livecheck-abc123/demo"]));
    const turned = codexLines("/tmp/bb-livecheck-abc123/demo", { turnCwd: "/home/me/project" });
    expect(recordedCwds(turned, "codex")).toEqual(new Set(["/tmp/bb-livecheck-abc123/demo", "/home/me/project"]));
  });

  it("tells nothing of a line that is no JSON object, or a rollout that starts otherwise", () => {
    expect(recordedCwds(`${claudeLines("/tmp/a", ID(1))}{"type":"user","cwd":"/tm`, "claude")).toBeNull();
    expect(recordedCwds(`[1]\n`, "claude")).toBeNull();
    expect(recordedCwds(`null\n`, "claude")).toBeNull();
    expect(recordedCwds(jsonl([{ type: "turn_context", payload: { cwd: "/tmp/a" } }]), "codex")).toBeNull();
    expect(recordedCwds("", "claude")).toEqual(new Set());
  });

  it("gives the one run all working directories belong to", () => {
    const match = (cwd) => workOfDemo(cwd, ["/tmp"]);
    expect(sessionWork(new Set(["/tmp/bb-livecheck-abc123/demo"]), match)).toBe("/tmp/bb-livecheck-abc123");
    expect(sessionWork(new Set(["/tmp/bb-livecheck-abc123/demo", "/home/me"]), match)).toBeNull();
    expect(sessionWork(new Set(["/tmp/bb-livecheck-abc123/demo", "/tmp/bb-livecheck-xyz789/demo"]), match)).toBeNull();
    expect(sessionWork(new Set([undefined]), match)).toBeNull();
    expect(sessionWork(new Set(), match)).toBeNull();
    expect(sessionWork(null, match)).toBeNull();
  });
});

describe("readOwn", () => {
  it("reads a plain file, or only its first line", () => {
    const { base } = fixture();
    const path = join(base, "f.jsonl");
    writeFileSync(path, "first\nsecond\n");
    expect(readOwn(path, UID).text).toBe("first\nsecond\n");
    expect(readOwn(path, UID, { firstLine: true })).toMatchObject({ text: "first", whole: true });
    writeFileSync(path, "x".repeat(100));
    expect(readOwn(path, UID, { firstLine: true, limit: 10 })).toMatchObject({ whole: false });
    expect(readOwn(path, UID, { firstLine: true, limit: 1000 })).toMatchObject({ text: "x".repeat(100), whole: true });
    expect(() => readOwn(path, UID, { limit: 10 })).toThrow(/larger/);
  });

  it("follows no link, reads no directory and no file of another user", () => {
    const { base } = fixture();
    writeFileSync(join(base, "target"), "x\n");
    symlinkSync(join(base, "target"), join(base, "link"));
    expect(() => readOwn(join(base, "link"), UID)).toThrow(expect.objectContaining({ code: "ELOOP" }));
    mkdirSync(join(base, "dir"));
    expect(() => readOwn(join(base, "dir"), UID)).toThrow();
    expect(() => readOwn(join(base, "target"), UID + 1)).toThrow(/another user/);
  });
});

describe("claudeSessionOf", () => {
  const setup = () => {
    const f = fixture();
    const work = join(f.root, "bb-livecheck-abc123");
    const match = (cwd) => workOfDemo(cwd, f.roots);
    return { ...f, work, demo: join(work, "demo"), match };
  };

  it("takes a project directory of a run's demo repository with its memory and a session's own directory", () => {
    const { home, demo, work, match } = setup();
    const dir = claudeSession(home, demo, { sidecar: true });
    const session = claudeSessionOf(dir, match, UID);
    expect(session).toMatchObject({ work, count: 1 });
    // What is beside the transcripts first, the transcripts, the directory last.
    const paths = session.items.map(({ path }) => path.slice(dir.length));
    expect(paths.at(-1)).toBe("");
    expect(paths.at(-2)).toBe(`/${ID(1)}.jsonl`);
    expect(paths).toContain("/memory");
    expect(paths).toContain(`/${ID(1)}/subagents/agent-a1b2.jsonl`);
  });

  it("keeps one whose name is a demo repository's but whose transcript records another path of that name", () => {
    const { home, root, match } = setup();
    // /tmp/bb/livecheck-abc123/demo and /tmp/bb-livecheck-abc123/demo get the same name.
    const dir = claudeSession(home, join(root, "bb", "livecheck-abc123", "demo"));
    expect(claudeSessionOf(dir, match, UID).reason).toMatch(/another one/);
  });

  it("keeps one with a transcript of another working directory, of two runs, or without any", () => {
    const { home, demo, root, match } = setup();
    const dir = claudeSession(home, demo);
    writeFileSync(join(dir, `${ID(2)}.jsonl`), claudeLines("/home/me/project", ID(2)));
    expect(claudeSessionOf(dir, match, UID).reason).toMatch(/another one/);
    writeFileSync(join(dir, `${ID(2)}.jsonl`), claudeLines(join(root, "bb-livecheck-xyz789", "demo"), ID(2)));
    expect(claudeSessionOf(dir, match, UID).reason).toMatch(/two runs|another/);
    writeFileSync(join(dir, `${ID(2)}.jsonl`), jsonl([{ type: "last-prompt", sessionId: ID(2) }]));
    expect(claudeSessionOf(dir, match, UID).reason).toMatch(/no working directory/);
  });

  it("keeps one with a line that is no JSON, or none of its transcripts", () => {
    const { home, demo, match } = setup();
    const dir = claudeSession(home, demo);
    appendFileSync(join(dir, `${ID(1)}.jsonl`), '{"type":"user","cwd":"/ho');
    expect(claudeSessionOf(dir, match, UID).reason).toMatch(/no working directory/);
    rmSync(join(dir, `${ID(1)}.jsonl`));
    expect(claudeSessionOf(dir, match, UID).reason).toMatch(/no transcript/);
  });

  it("keeps one that holds what Claude Code does not put there, or a link", () => {
    const { home, base, demo, match } = setup();
    const dir = claudeSession(home, demo);
    writeFileSync(join(dir, "notes.md"), "mine\n");
    expect(claudeSessionOf(dir, match, UID).reason).toMatch(/entry Claude Code/);
    rmSync(join(dir, "notes.md"));
    mkdirSync(join(dir, ID(7)));
    expect(claudeSessionOf(dir, match, UID).reason).toMatch(/entry Claude Code/);
    rmSync(join(dir, ID(7)), { recursive: true });
    writeFileSync(join(base, "elsewhere.md"), "mine\n");
    symlinkSync(join(base, "elsewhere.md"), join(dir, "memory", "MEMORY.md"));
    expect(claudeSessionOf(dir, match, UID).reason).toMatch(/no plain file or directory/);
    rmSync(join(dir, "memory", "MEMORY.md"));
    rmSync(join(dir, `${ID(1)}.jsonl`));
    symlinkSync(join(base, "elsewhere.md"), join(dir, `${ID(1)}.jsonl`));
    expect(claudeSessionOf(dir, match, UID).reason).toMatch(/ELOOP/);
  });

  it("keeps a project directory that is a link", () => {
    const { home, demo, base, match } = setup();
    const real = claudeSession(home, demo);
    const linked = join(base, "linked");
    symlinkSync(real, linked);
    expect(claudeSessionOf(linked, match, UID).reason).toMatch(/is a link/);
  });
});

describe("codexSessionOf", () => {
  const setup = () => {
    const f = fixture();
    const work = join(f.root, "bb-livecheck-abc123");
    return { ...f, work, demo: join(work, "demo"), match: (cwd) => workOfDemo(cwd, f.roots) };
  };
  const lstat = (path) => statSync(path);

  it("takes a rollout whose session_meta and turns record a run's demo repository", () => {
    const { home, demo, work, match } = setup();
    const path = codexRollout(home, demo);
    expect(codexSessionOf(path, lstat(path), match, UID)).toMatchObject({ work, count: 1 });
  });

  it("does not look at a worker's or a reviewer's rollout that only names a demo repository", () => {
    const { home, demo, match } = setup();
    const path = codexRollout(home, "/home/me/bb-plugin-i18n", { text: codexLines("/home/me/bb-plugin-i18n", { mention: demo }) });
    expect(codexSessionOf(path, lstat(path), match, UID)).toBeNull();
  });

  it("keeps one with a turn in another directory, a broken line, or another file meanwhile", () => {
    const { home, demo, work, match } = setup();
    let path = codexRollout(home, demo, { text: codexLines(demo, { turnCwd: "/home/me" }) });
    expect(codexSessionOf(path, lstat(path), match, UID)).toMatchObject({ work, reason: expect.stringMatching(/another/) });
    path = codexRollout(home, demo, { name: "rollout-b.jsonl", text: `${codexLines(demo)}{"type":` });
    expect(codexSessionOf(path, lstat(path), match, UID)).toMatchObject({ work, reason: expect.stringMatching(/another/) });
    path = codexRollout(home, demo, { name: "rollout-c.jsonl" });
    const before = lstat(path);
    // A new file in its place (written beside it first: another inode).
    writeFileSync(`${path}.new`, codexLines(demo));
    renameSync(`${path}.new`, path);
    expect(codexSessionOf(path, before, match, UID)).toMatchObject({ reason: "replaced meanwhile" });
  });
});

describe("removeChecked", () => {
  it("removes files and then their directories, while each is as checked", () => {
    const { base, home, root } = fixture();
    const dir = claudeSession(home, join(root, "bb-livecheck-abc123", "demo"), { sidecar: true });
    const session = claudeSessionOf(dir, (cwd) => workOfDemo(cwd, [root]), UID);
    removeChecked(session.items);
    expect(existsSync(dir)).toBe(false);
    expect(existsSync(join(base, "home", ".claude", "projects"))).toBe(true);
  });

  it("stops at a file that changed, and keeps a directory something appeared in", () => {
    const { home, root } = fixture();
    const match = (cwd) => workOfDemo(cwd, [root]);
    const dir = claudeSession(home, join(root, "bb-livecheck-abc123", "demo"));
    let session = claudeSessionOf(dir, match, UID);
    appendFileSync(join(dir, `${ID(1)}.jsonl`), jsonl([{ type: "user", cwd: join(root, "bb-livecheck-abc123", "demo") }]));
    expect(() => removeChecked(session.items)).toThrow(/changed meanwhile/);
    expect(existsSync(join(dir, `${ID(1)}.jsonl`))).toBe(true);
    session = claudeSessionOf(dir, match, UID);
    writeFileSync(join(dir, `${ID(2)}.jsonl`), "new\n");
    expect(() => removeChecked(session.items)).toThrow(expect.objectContaining({ code: "ENOTEMPTY" }));
    expect(readdirSync(dir)).toEqual([`${ID(2)}.jsonl`]);
  });
});

describe("sweepSessions", () => {
  /** The leftovers of a run whose directory is gone, in both CLIs. */
  const leftovers = ({ home, root }, suffix = "abc123", options = {}) => {
    const demo = join(root, `bb-livecheck-${suffix}`, "demo");
    return {
      claude: claudeSession(home, demo, { sidecar: true, ...options }),
      codex: codexRollout(home, demo, { name: `rollout-2026-12-20T10-00-00-${suffix}.jsonl`, ...options }),
    };
  };

  it("removes the sessions of a run that is gone, in both CLIs, and nothing else", () => {
    const f = fixture();
    const gone = leftovers(f);
    const mine = claudeSession(f.home, "/home/me/project", { id: ID(3) });
    const worker = codexRollout(f.home, "/home/me/bb-plugin-i18n", {
      name: "rollout-worker.jsonl",
      text: codexLines("/home/me/bb-plugin-i18n", { mention: join(f.root, "bb-livecheck-abc123", "demo") }),
    });
    const lines = [];
    const result = sweepSessions({ ...quiet, roots: f.roots, home: f.home, env: f.env, log: (line) => lines.push(line) });
    expect(result.removed.map(({ path }) => path).sort()).toEqual([gone.claude, gone.codex].sort());
    expect(existsSync(gone.claude)).toBe(false);
    expect(existsSync(gone.codex)).toBe(false);
    expect(existsSync(dirname(gone.codex))).toBe(true);
    expect(existsSync(mine)).toBe(true);
    expect(existsSync(worker)).toBe(true);
    expect(result.kept).toEqual([]);
    expect(lines).toEqual([expect.stringMatching(/^removed the agent sessions of earlier runs: 1 of Claude Code and 1 of Codex \(/)]);
  });

  it("keeps those of a run whose directory is still there: alive, kept with --keep, or not swept yet", () => {
    const f = fixture();
    const kept = leftovers(f);
    mkdirSync(join(f.root, "bb-livecheck-abc123"));
    const result = sweepSessions({ ...quiet, roots: f.roots, home: f.home, env: f.env });
    expect(result.removed).toEqual([]);
    expect(result.kept.map(({ reason }) => reason)).toEqual(["its run's directory is still there", "its run's directory is still there"]);
    expect(existsSync(kept.claude) && existsSync(kept.codex)).toBe(true);
  });

  it("keeps those changed in the last day", () => {
    const f = fixture();
    const young = leftovers(f, "abc123", { ms: DAY / 2 });
    const result = sweepSessions({ ...quiet, roots: f.roots, home: f.home, env: f.env });
    expect(result.kept.map(({ reason }) => reason)).toEqual(["changed less than 24 h ago", "changed less than 24 h ago"]);
    expect(existsSync(young.claude) && existsSync(young.codex)).toBe(true);
  });

  it("keeps those whose run's directory a process still uses, even removed, or whose mark it carries", () => {
    const f = fixture();
    const work = join(f.root, "bb-livecheck-abc123");
    leftovers(f);
    const process = (extra) => [{ pid: 4242, ppid: 1, pgrp: 4242, start: "1", args: ["codex"], cwd: "/", ...extra }];
    for (const [processes, environ] of [
      [() => process({ cwd: `${work}/demo (deleted)` }), () => null],
      [() => process({ cwd: `${work} (deleted)` }), () => null],
      [() => process({ args: ["node", "bb-app.js", "--data-dir", `${work}/data`] }), () => null],
      [() => process(), () => [`${RUN_ENV}=${work}`]],
    ]) {
      const result = sweepSessions({ ...quiet, processes, environ, roots: f.roots, home: f.home, env: f.env });
      expect(result.removed).toEqual([]);
      expect(result.kept.map(({ reason }) => reason)).toEqual([
        "its run's directory is in use by pid 4242",
        "its run's directory is in use by pid 4242",
      ]);
    }
    const unlisted = sweepSessions({ ...quiet, processes: () => null, roots: f.roots, home: f.home, env: f.env });
    expect(unlisted.removed).toEqual([]);
    expect(unlisted.kept[0].reason).toMatch(/cannot be listed/);
  });

  it("looks only at demo repositories in the temp directories it is given", () => {
    const f = fixture();
    const elsewhere = join(f.base, "other");
    mkdirSync(elsewhere);
    const left = leftovers({ ...f, root: elsewhere });
    const result = sweepSessions({ ...quiet, roots: f.roots, home: f.home, env: f.env });
    expect(result).toEqual({ removed: [], kept: [] });
    expect(existsSync(left.claude) && existsSync(left.codex)).toBe(true);
  });

  it("follows CLAUDE_CONFIG_DIR and CODEX_HOME, and nothing that is no absolute path", () => {
    const f = fixture();
    const env = { CLAUDE_CONFIG_DIR: join(f.base, "claude"), CODEX_HOME: join(f.base, "codex") };
    const demo = join(f.root, "bb-livecheck-abc123", "demo");
    const claude = claudeSession(f.home, demo, { config: env.CLAUDE_CONFIG_DIR });
    const codex = codexRollout(f.home, demo, { codex: env.CODEX_HOME });
    const inHome = leftovers(f);
    const lines = [];
    const relative = sweepSessions({ ...quiet, roots: f.roots, home: f.home, env: { CLAUDE_CONFIG_DIR: "claude", CODEX_HOME: "codex" }, log: (line) => lines.push(line) });
    expect(relative).toEqual({ removed: [], kept: [] });
    expect(lines).toEqual([expect.stringMatching(/not looked at: Claude Code: claude is no absolute path; Codex: codex/)]);
    const result = sweepSessions({ ...quiet, roots: f.roots, home: f.home, env });
    expect(result.removed.map(({ path }) => path).sort()).toEqual([claude, codex].sort());
    expect(existsSync(inHome.claude) && existsSync(inHome.codex)).toBe(true);
  });

  it("follows no link to a CLI's directory or a day of Codex", () => {
    const f = fixture();
    const elsewhere = join(f.base, "elsewhere");
    leftovers({ ...f, home: elsewhere });
    symlinkSync(join(elsewhere, ".claude"), join(f.home, ".claude"));
    mkdirSync(join(f.home, ".codex", "sessions", "2026", "12"), { recursive: true });
    symlinkSync(join(elsewhere, ".codex", "sessions", "2026", "12", "20"), join(f.home, ".codex", "sessions", "2026", "12", "20"));
    const lines = [];
    const result = sweepSessions({ ...quiet, roots: f.roots, home: f.home, env: f.env, log: (line) => lines.push(line) });
    expect(result).toEqual({ removed: [], kept: [] });
    expect(lines).toEqual([expect.stringMatching(/Claude Code: .*\.claude is a link/)]);
    expect(readdirSync(join(elsewhere, ".claude", "projects")).length).toBe(1);
    expect(readdirSync(join(elsewhere, ".codex", "sessions", "2026", "12", "20")).length).toBe(1);
  });

  it("lists what it would remove and removes nothing with dryRun", () => {
    const f = fixture();
    const left = leftovers(f);
    const lines = [];
    const result = sweepSessions({ ...quiet, dryRun: true, roots: f.roots, home: f.home, env: f.env, log: (line) => lines.push(line) });
    expect(result.removed).toHaveLength(2);
    expect(lines[0]).toMatch(/^would remove/);
    expect(existsSync(left.claude) && existsSync(left.codex)).toBe(true);
  });

  it("never throws, and says so in one line", () => {
    const f = fixture();
    leftovers(f);
    const lines = [];
    const result = sweepSessions({
      ...quiet,
      roots: f.roots,
      home: f.home,
      env: f.env,
      processes: () => {
        throw new Error("boom");
      },
      log: (line) => lines.push(line),
    });
    expect(result.removed).toEqual([]);
    expect(lines.join("\n")).toMatch(/cannot be listed/);
    expect(sweepSessions({ ...quiet, roots: null, home: f.home, env: f.env, log: (line) => lines.push(line) })).toEqual({ removed: [], kept: [] });
    expect(lines.at(-1)).toMatch(/^no sweep of earlier runs' agent sessions/);
  });
});

describe("removeRunSessions", () => {
  it("removes exactly this run's sessions once its directory is gone", () => {
    const f = fixture();
    const work = join(f.root, "bb-livecheck-abc123");
    mkdirSync(work);
    const demos = demoDirs(work);
    rmSync(work, { recursive: true });
    const own = { claude: claudeSession(f.home, demos[0], { ms: 60000 }), codex: codexRollout(f.home, demos[0], { day: "2026/12/24", ms: 60000 }) };
    // Another run's, even an old one the sweep would take, stays.
    const other = join(f.root, "bb-livecheck-xyz789", "demo");
    const others = [claudeSession(f.home, other), codexRollout(f.home, other, { name: "rollout-other.jsonl", day: "2026/12/24" })];
    const lines = [];
    const since = Date.UTC(2026, 11, 24, 10);
    const result = removeRunSessions(work, demos, { home: f.home, env: f.env, since, now: since + 3600000, log: (line) => lines.push(line) });
    expect(result.removed.map(({ path }) => path).sort()).toEqual([own.claude, own.codex].sort());
    expect(existsSync(own.claude) || existsSync(own.codex)).toBe(false);
    expect(others.every((path) => existsSync(path))).toBe(true);
    expect(lines).toEqual([expect.stringMatching(/^removed the agent sessions of this run: 1 of Claude Code and 1 of Codex/)]);
  });

  it("looks only at Codex's days around the run", () => {
    const f = fixture();
    const work = join(f.root, "bb-livecheck-abc123");
    const demo = join(work, "demo");
    const old = codexRollout(f.home, demo, { day: "2026/11/01" });
    const since = Date.UTC(2026, 11, 24, 10);
    const result = removeRunSessions(work, [demo], { home: f.home, env: f.env, since, now: since, expect: true, log: () => {} });
    expect(result.removed).toEqual([]);
    expect(existsSync(old)).toBe(true);
  });

  it("removes nothing while the run's directory is there", () => {
    const f = fixture();
    const work = join(f.root, "bb-livecheck-abc123");
    mkdirSync(work);
    const demo = join(work, "demo");
    const left = claudeSession(f.home, demo);
    const lines = [];
    expect(removeRunSessions(work, [demo], { home: f.home, env: f.env, log: (line) => lines.push(line) })).toEqual({ removed: [], kept: [] });
    expect(existsSync(left)).toBe(true);
    expect(lines).toEqual([`the agent sessions of ${work} stay: the directory is still there`]);
  });

  it("says when agents ran and nothing of theirs was found", () => {
    const f = fixture();
    const work = join(f.root, "bb-livecheck-abc123");
    const lines = [];
    removeRunSessions(work, [join(work, "demo")], { home: f.home, env: f.env, expect: true, log: (line) => lines.push(line) });
    removeRunSessions(work, [join(work, "demo")], { home: f.home, env: f.env, log: (line) => lines.push(line) });
    expect(lines).toEqual(["no agent sessions of this run found"]);
  });
});

describe("describeSessions", () => {
  it("counts sessions per CLI and their size", () => {
    expect(
      describeSessions([
        { provider: "Claude Code", count: 2, bytes: 1_000_000 },
        { provider: "Codex", count: 1, bytes: 400_000 },
      ]),
    ).toBe("2 of Claude Code and 1 of Codex (1.4 MB)");
    expect(describeSessions([{ provider: "Codex", count: 1, bytes: 50_000 }])).toBe("1 of Codex (0.1 MB)");
  });
});

describe("parseWorktrees and metaVersions", () => {
  it("reads the paths of git worktree list --porcelain -z", () => {
    const output = "worktree /repo\0HEAD abc\0branch refs/heads/main\0\0worktree /wt/a b\0HEAD def\0detached\0\0worktree /wt/gone\0HEAD 123\0prunable gitdir file points to non-existent location\0\0";
    expect(parseWorktrees(output)).toEqual(["/repo", "/wt/a b", "/wt/gone"]);
  });

  it("gives the bb versions of their meta.json; a gone one counts for none, an unreadable one makes it unknown", () => {
    const { base } = fixture();
    for (const [name, version] of [["a", "0.52.0"], ["b", "0.53.0"], ["c", "0.52.0"]]) {
      mkdirSync(join(base, name, "dict", "source"), { recursive: true });
      writeFileSync(join(base, name, "dict", "source", "meta.json"), JSON.stringify({ bbApp: version }));
    }
    mkdirSync(join(base, "old"));
    expect(metaVersions(["a", "b", "c", "old", "gone"].map((name) => join(base, name)))).toEqual(new Set(["0.52.0", "0.53.0"]));
    writeFileSync(join(base, "c", "dict", "source", "meta.json"), '{"bbApp": "0.5');
    expect(metaVersions([join(base, "a"), join(base, "c")])).toBeNull();
    const denied = () => {
      throw Object.assign(new Error("denied"), { code: "EACCES" });
    };
    expect(metaVersions([join(base, "a")], denied)).toBeNull();
  });
});

describe("pruneBbApps", () => {
  /** A cache with bb-app installs (`ms` old) and the toolchain beside them. */
  const cacheWith = (versions, ms = 30 * DAY) => {
    const { base } = fixture();
    const cache = join(base, "cache", "bb-plugin-i18n");
    for (const version of versions) {
      const dir = join(cache, `bb-app-${version}`);
      mkdirSync(join(dir, "node_modules", "bb-app", "dist"), { recursive: true });
      writeFileSync(join(dir, "node_modules", "bb-app", "dist", "bb-app.js"), "x".repeat(1000));
      writeFileSync(join(dir, "package.json"), "{}");
      writeFileSync(join(dir, "package-lock.json"), "{}");
      age(dir, ms);
    }
    mkdirSync(join(cache, "toolchain-0.28.2-4.3.0"), { recursive: true });
    writeFileSync(join(cache, "notes.txt"), "mine\n");
    age(join(cache, "toolchain-0.28.2-4.3.0"), ms);
    return { base, cache };
  };
  const options = { processes: () => [], now: NOW, log: () => {} };

  it("removes the versions no worktree checks, and leaves the toolchain and everything else", () => {
    const { cache } = cacheWith(["0.50.1", "0.51.0", "0.52.0", "0.53.0-beta.1"]);
    const lines = [];
    const result = pruneBbApps({ ...options, cache, keep: new Set(["0.52.0", "0.53.0-beta.1"]), log: (line) => lines.push(line) });
    expect(result.removed.map(({ version }) => version).sort()).toEqual(["0.50.1", "0.51.0"]);
    expect(readdirSync(cache).sort()).toEqual(["bb-app-0.52.0", "bb-app-0.53.0-beta.1", "notes.txt", "toolchain-0.28.2-4.3.0"]);
    expect(lines).toHaveLength(2);
    expect(lines[0]).toMatch(/^removed the bb-app cache of bb 0\.5[01]\.\d \(0 MB\)/);
  });

  it("keeps one used or changed in the last day, one in use, the one --bb-app names, and one of another shape", () => {
    const { cache } = cacheWith(["0.49.0", "0.50.0", "0.50.1", "0.51.0"]);
    age(join(cache, "bb-app-0.49.0"), DAY / 2);
    writeFileSync(join(cache, "bb-app-0.50.1", "README"), "mine\n");
    age(join(cache, "bb-app-0.50.1"), 30 * DAY);
    const app = join(cache, "bb-app-0.51.0", "node_modules", "bb-app");
    const processes = () => [{ pid: 77, args: ["node", join(cache, "bb-app-0.50.0", "node_modules", "bb-app", "dist", "bb-app.js")], cwd: "/" }];
    const result = pruneBbApps({ ...options, processes, cache, keep: new Set(), keepPaths: [app] });
    expect(result.removed).toEqual([]);
    expect(Object.fromEntries(result.kept.map(({ version, reason }) => [version, reason]))).toEqual({
      "0.49.0": "used or changed 12 h ago",
      "0.50.0": "in use by pid 77",
      "0.50.1": "it holds what npm does not put there",
      "0.51.0": "this run uses it",
    });
  });

  it("keeps them all when the worktrees or the processes cannot be listed", () => {
    const { cache } = cacheWith(["0.50.1"]);
    const lines = [];
    expect(pruneBbApps({ ...options, cache, keep: null, log: (line) => lines.push(line) }).removed).toEqual([]);
    expect(lines[0]).toMatch(/worktrees of this repository cannot be listed/);
    const result = pruneBbApps({ ...options, cache, keep: new Set(), processes: () => null });
    expect(result.kept).toEqual([{ path: join(cache, "bb-app-0.50.1"), version: "0.50.1", reason: "the processes that might use it cannot be listed" }]);
    expect(existsSync(join(cache, "bb-app-0.50.1"))).toBe(true);
  });

  it("follows no link, and removes nothing with dryRun", () => {
    const { base, cache } = cacheWith(["0.50.1"]);
    const linked = join(base, "linked");
    symlinkSync(cache, linked);
    expect(pruneBbApps({ ...options, cache: linked, keep: new Set() })).toEqual({ removed: [], kept: [] });
    symlinkSync(join(cache, "bb-app-0.50.1"), join(cache, "bb-app-0.40.0"));
    const result = pruneBbApps({ ...options, cache, keep: new Set(), dryRun: true });
    expect(result.removed.map(({ version }) => version)).toEqual(["0.50.1"]);
    expect(existsSync(join(cache, "bb-app-0.50.1", "package.json"))).toBe(true);
    expect(pruneBbApps({ ...options, cache: join(base, "none"), keep: new Set() })).toEqual({ removed: [], kept: [] });
  });
});
