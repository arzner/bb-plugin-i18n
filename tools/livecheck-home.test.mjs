// Every test here runs on a fixture home in a temp directory: each call
// gets its env, home and cache explicitly, never the real ~/.claude,
// ~/.codex or ~/.cache.
import {
  appendFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  realpathSync,
  renameSync,
  rmSync,
  statSync,
  symlinkSync,
  utimesSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { TOOL, startOf } from "./livecheck-cleanup.mjs";
import {
  APP_STALE_MS,
  BB_VERSION,
  appCache,
  claudeDir,
  claudeProject,
  claudeTranscriptReason,
  codexHome,
  codexRolloutReason,
  demoDirs,
  describeSessions,
  markAppUsed,
  metaVersions,
  parseWorktrees,
  plainPath,
  pruneBbApps,
  readOwn,
  removeFile,
  removeRunSessions,
  threadSessions,
  withAppLock,
  worktreeVersions,
} from "./livecheck-home.mjs";

const UID = process.getuid?.();
/** What reads owners and links: not on a system without uids. */
const posix = describe.skipIf(UID === undefined);
const posixIt = it.skipIf(UID === undefined);
const NOW = Date.now();
/** Long before NOW: a cache nothing used for longer than APP_STALE_MS. */
const LONG_AGO = NOW - 2 * APP_STALE_MS;
/** A run's time: an hour ago. */
const RUN_AT = NOW - 3600000;
const GONE_PID = 2 ** 30;
let serial = 0;
const ID = () => `${String((serial += 1)).padStart(8, "0")}-1111-2222-3333-444444444444`;

const scratch = [];
afterEach(() => {
  for (const dir of scratch.splice(0)) rmSync(dir, { recursive: true, force: true });
});

/**
 * A home of fixtures: `tmp` stands for the temp directory; with an empty
 * `env`, Claude Code, Codex and the cache are in `home` (~/.claude,
 * ~/.codex, ~/.cache). By its real path: the temp directory may be reached
 * through a link (macOS).
 */
function fixture() {
  const base = realpathSync(mkdtempSync(join(tmpdir(), "livecheck-home-test-")));
  scratch.push(base);
  const home = join(base, "home");
  const tmp = join(base, "tmp");
  mkdirSync(home);
  mkdirSync(tmp);
  return { base, home, tmp, env: {}, projects: join(home, ".claude", "projects"), sessions: join(home, ".codex", "sessions") };
}

const jsonl = (entries) => entries.map((entry) => `${JSON.stringify(entry)}\n`).join("");
const setTime = (path, ms) => utimesSync(path, new Date(ms), new Date(ms));
const put = (path, text, ms) => {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
  if (ms !== undefined) setTime(path, ms);
  return path;
};
/** A Codex day directory of the time `ms`. */
const dayOf = (sessions, ms) => {
  const date = new Date(ms);
  const two = (n) => String(n).padStart(2, "0");
  return join(sessions, String(date.getUTCFullYear()), two(date.getUTCMonth() + 1), two(date.getUTCDate()));
};
const stampOf = (ms) => new Date(ms).toISOString().slice(0, 19).replaceAll(":", "-");

/** A Claude Code transcript's entries of session `id` in `cwd`, as bb's Claude Code writes them. */
const claudeEntries = (cwd, id) => [
  { type: "user", cwd, sessionId: id, entrypoint: "sdk-cli", promptId: "p1", message: { content: "Plan a CONTRIBUTING.md" } },
  { type: "assistant", cwd, sessionId: id, entrypoint: "sdk-cli", message: { content: [{ type: "tool_use" }] } },
  { type: "user", cwd, sessionId: id, entrypoint: "sdk-cli", promptId: "p1", message: { content: [{ type: "tool_result" }] } },
  { type: "summary", leafUuid: "x" },
];
const claudeSession = (f, cwd, id, { entries = claudeEntries(cwd, id), project = claudeProject(cwd) } = {}) =>
  put(join(f.projects, project, `${id}.jsonl`), jsonl(entries), RUN_AT);

/** A Codex rollout's entries of session `id` in `cwd`; `meta`: more of its session_meta. */
const codexEntries = (cwd, id, meta = {}) => [
  { type: "session_meta", payload: { id, cwd, originator: "bb", source: "vscode", ...meta } },
  { type: "response_item", payload: { type: "message", role: "user", content: [{ type: "input_text", text: "Plan" }] } },
  { type: "turn_context", payload: { cwd } },
];
function codexRollout(f, cwd, id, { entries = codexEntries(cwd, id), written = RUN_AT, name } = {}) {
  return put(join(dayOf(f.sessions, written), name ?? `rollout-${stampOf(written)}-${id}.jsonl`), jsonl(entries), written);
}

/**
 * A run of the check whose directory `<tmp>/bb-livecheck-XXXXXX` is gone
 * (or `there`), with a session of each CLI in its demo repository and the
 * session ids bb named for its two threads, as `removeRunSessions` takes
 * a run.
 */
function makeRun(f, { there = false } = {}) {
  const work = join(f.tmp, `bb-livecheck-r${String((serial += 1)).padStart(5, "0")}`);
  const demo = join(work, "demo");
  if (there) mkdirSync(demo, { recursive: true });
  const claude = ID();
  const codex = ID();
  return {
    work,
    demo,
    ids: { claude, codex },
    files: [claudeSession(f, demo, claude), codexRollout(f, demo, codex)],
    project: join(f.projects, claudeProject(demo)),
    run: {
      work,
      demos: [demo],
      started: new Date(RUN_AT - 600000).toISOString(),
      threads: [
        { provider: "claude", ids: new Set([claude]) },
        { provider: "codex", ids: new Set([codex]) },
      ],
    },
  };
}

const logs = () => {
  const lines = [];
  const log = (line) => lines.push(line);
  return { lines, log };
};

/** The end of the run `made` in the fixture home `f`. */
const end = (f, made, options = {}) => removeRunSessions(made.run, { env: f.env, home: f.home, now: NOW, ...options });

describe("where the CLIs keep their sessions", () => {
  it("follows CLAUDE_CONFIG_DIR, CODEX_HOME and XDG_CACHE_HOME, else the home directory", () => {
    expect(claudeDir({}, "/h")).toBe(join("/h", ".claude"));
    expect(claudeDir({ CLAUDE_CONFIG_DIR: "/c" }, "/h")).toBe("/c");
    expect(codexHome({}, "/h")).toBe(join("/h", ".codex"));
    expect(codexHome({ CODEX_HOME: "/x" }, "/h")).toBe("/x");
    expect(appCache({}, "/h")).toBe(join("/h", ".cache", "bb-plugin-i18n"));
    expect(appCache({ XDG_CACHE_HOME: "/k" }, "/h")).toBe(join("/k", "bb-plugin-i18n"));
  });

  it("names Claude Code's project directory as the CLI does: each character but a letter or digit as -", () => {
    expect(claudeProject("/tmp/bb-livecheck-hYcZIV/demo")).toBe("-tmp-bb-livecheck-hYcZIV-demo");
    expect(claudeProject("/var/folders/x_y/T/bb-livecheck-a.b/demo")).toBe("-var-folders-x-y-T-bb-livecheck-a-b-demo");
  });

  posixIt("gives a run's demo repository by each name of its directory", () => {
    const f = fixture();
    mkdirSync(join(f.base, "real", "bb-livecheck-abcdef"), { recursive: true });
    symlinkSync(join(f.base, "real"), join(f.base, "link"));
    const work = join(f.base, "link", "bb-livecheck-abcdef");
    expect(demoDirs(work)).toEqual([join(work, "demo"), join(realpathSync(work), "demo")]);
    expect(demoDirs(join(f.base, "real", "bb-livecheck-abcdef"))).toEqual([join(f.base, "real", "bb-livecheck-abcdef", "demo")]);
  });
});

describe("plainPath", () => {
  posixIt("normalizes a path and refuses one reached through a link, or no absolute one", () => {
    const f = fixture();
    mkdirSync(join(f.base, "real"));
    symlinkSync(join(f.base, "real"), join(f.base, "link"));
    expect(plainPath(`${f.base}/real/`)).toBe(join(f.base, "real"));
    expect(plainPath(`${f.base}/tmp/../real`)).toBe(join(f.base, "real"));
    expect(() => plainPath(join(f.base, "link"))).toThrow(/through a link/);
    expect(() => plainPath(`${join(f.base, "link")}/`)).toThrow(/through a link/);
    expect(() => plainPath("relative/dir")).toThrow(/no absolute path/);
    expect(() => plainPath(join(f.base, "missing"))).toThrow(expect.objectContaining({ code: "ENOENT" }));
  });
});

describe("threadSessions", () => {
  it("takes the sessions the thread's identity names, only of that thread", () => {
    const a = ID();
    const b = ID();
    const events = [
      { threadId: "thr_a", type: "client/turn/requested", data: { input: [{ type: "text", text: "Plan" }] } },
      { threadId: "thr_a", type: "thread/identity", data: { providerThreadId: a } },
      { threadId: "thr_a", type: "turn/started", data: { providerThreadId: b } },
      { threadId: "thr_a", type: "thread/identity", data: { providerThreadId: "not-a-uuid" } },
      { threadId: "thr_a", type: "thread/identity", data: { providerThreadId: "../../x" } },
      { threadId: "thr_b", type: "thread/identity", data: { providerThreadId: b } },
      { type: "thread/identity", data: { providerThreadId: b } },
      null,
    ];
    expect(threadSessions(events, "thr_a")).toEqual(new Set([a]));
    expect(threadSessions(events, "thr_b")).toEqual(new Set([b]));
    expect(threadSessions({ events }, "thr_a")).toEqual(new Set());
  });
});

describe("claudeTranscriptReason", () => {
  const demo = "/tmp/bb-livecheck-abcdef/demo";
  const id = "00000001-1111-2222-3333-444444444444";
  const entries = claudeEntries(demo, id);

  it("passes a transcript of the one session in the demo repository", () => {
    expect(claudeTranscriptReason(jsonl(entries), id, demo)).toBe(null);
  });

  it("keeps one of another session or none, of another working directory or none", () => {
    expect(claudeTranscriptReason(jsonl([...entries, { ...entries[1], sessionId: ID() }]), id, demo)).toMatch(/another session/);
    expect(claudeTranscriptReason(jsonl(entries.map(({ sessionId, ...entry }) => entry)), id, demo)).toMatch(/another session, or none/);
    expect(claudeTranscriptReason(jsonl([...entries, { ...entries[1], cwd: `${demo}/sub` }]), id, demo)).toMatch(/another working directory/);
    expect(claudeTranscriptReason(jsonl(entries.map(({ cwd, ...entry }) => entry)), id, demo)).toMatch(/another working directory, or none/);
    expect(claudeTranscriptReason(jsonl(entries), id, undefined)).toMatch(/another working directory/);
  });

  it("keeps one with a line that is no JSON object", () => {
    expect(claudeTranscriptReason(`${jsonl(entries)}{"cut`, id, demo)).toMatch(/no JSON object/);
    expect(claudeTranscriptReason(`${jsonl(entries)}[1]\n`, id, demo)).toMatch(/no JSON object/);
  });
});

describe("codexRolloutReason", () => {
  const demo = "/tmp/bb-livecheck-abcdef/demo";
  const id = "00000001-1111-2222-3333-444444444444";
  const entries = codexEntries(demo, id);

  it("passes a rollout of the one session in a demo repository of the run", () => {
    expect(codexRolloutReason(jsonl([...entries, entries[1], entries[2]]), id, [demo])).toBe(null);
  });

  it("keeps one of another session, a second session_meta, one not first, a subagent's or a fork", () => {
    expect(codexRolloutReason(jsonl(codexEntries(demo, ID())), id, [demo])).toMatch(/its session alone/);
    expect(codexRolloutReason(jsonl([...entries, ...codexEntries(demo, ID()).slice(0, 1)]), id, [demo])).toMatch(/its session alone/);
    expect(codexRolloutReason(jsonl([...entries, entries[0]]), id, [demo])).toMatch(/its session alone/);
    expect(codexRolloutReason(jsonl([entries[2], ...entries]), id, [demo])).toMatch(/its session alone/);
    expect(codexRolloutReason(jsonl(codexEntries(demo, id, { parent_thread_id: ID() })), id, [demo])).toMatch(/subagent's or a fork/);
    expect(codexRolloutReason(jsonl(codexEntries(demo, id, { forked_from_id: ID() })), id, [demo])).toMatch(/subagent's or a fork/);
  });

  it("keeps one in another directory, with a turn elsewhere, or a broken line", () => {
    expect(codexRolloutReason(jsonl(codexEntries("/home/u/bb-plugin-i18n", id)), id, [demo])).toMatch(/another working directory/);
    const elsewhere = [...entries, { type: "turn_context", payload: { cwd: "/elsewhere" } }];
    expect(codexRolloutReason(jsonl(elsewhere), id, [demo])).toMatch(/another working directory/);
    expect(codexRolloutReason(`${JSON.stringify(entries[0])}\nnot json\n`, id, [demo])).toMatch(/no JSON object/);
  });
});

posix("readOwn", () => {
  it("reads a plain file of this user, not larger than its limit", () => {
    const f = fixture();
    const path = put(join(f.base, "a.jsonl"), "first\nsecond\n");
    expect(readOwn(path, UID).text).toBe("first\nsecond\n");
    expect(() => readOwn(path, UID, { limit: 3 })).toThrow(/larger than/);
  });

  it("follows no link, reads no directory and no file of another user", () => {
    const f = fixture();
    const path = put(join(f.base, "a.jsonl"), "x\n");
    symlinkSync(path, join(f.base, "link.jsonl"));
    expect(() => readOwn(join(f.base, "link.jsonl"), UID)).toThrow();
    expect(() => readOwn(f.base, UID)).toThrow(/no plain file/);
    expect(() => readOwn(path, UID + 1)).toThrow(/another user's/);
  });
});

posix("removeFile", () => {
  it("removes a file while it is the one that was read, unchanged", () => {
    const f = fixture();
    const path = put(join(f.base, "a.jsonl"), "x\n");
    removeFile(path, lstatSync(path));
    expect(readdirSync(f.base)).not.toContain("a.jsonl");
    expect(readdirSync(f.base).filter((name) => name.includes("removing"))).toEqual([]);
  });

  it("puts back a file that changed or was replaced since, as it is now", () => {
    const f = fixture();
    const path = put(join(f.base, "a.jsonl"), "x\n");
    const read = lstatSync(path);
    appendFileSync(path, "more\n");
    expect(() => removeFile(path, read)).toThrow(/changed meanwhile/);
    expect(readFileSync(path, "utf8")).toBe("x\nmore\n");
    const before = lstatSync(path);
    put(`${path}.new`, "x\nmore\n");
    renameSync(`${path}.new`, path);
    expect(() => removeFile(path, before)).toThrow(/changed meanwhile/);
    expect(readFileSync(path, "utf8")).toBe("x\nmore\n");
    expect(readdirSync(f.base).filter((name) => name.startsWith("a.jsonl"))).toEqual(["a.jsonl"]);
  });
});

posix("removeRunSessions", () => {
  it("removes the files of the sessions bb named for the run's threads once its directory is gone, then its project directory", () => {
    const f = fixture();
    const made = makeRun(f);
    mkdirSync(join(made.project, "memory"));
    const { lines, log } = logs();
    const { removed } = end(f, made, { log });
    expect(removed.map(({ path }) => path).sort()).toEqual([...made.files].sort());
    for (const path of [...made.files, made.project]) expect(existsSync(path)).toBe(false);
    expect(lines).toEqual([expect.stringMatching(/^removed the agent sessions of this run: 1 of Claude Code and 1 of Codex \(0\.0 MB\)$/)]);
  });

  it("never touches a session bb did not name for the run: a person's in its demo repository, a fork, another run's", () => {
    const f = fixture();
    const made = makeRun(f);
    const other = makeRun(f);
    const person = claudeSession(f, made.demo, ID());
    const fork = codexRollout(f, made.demo, ID(), { entries: codexEntries(made.demo, ID(), { forked_from_id: made.ids.codex }) });
    end(f, made);
    for (const path of made.files) expect(existsSync(path)).toBe(false);
    for (const path of [...other.files, person, fork]) expect(existsSync(path)).toBe(true);
    expect(readdirSync(made.project)).toEqual([basename(person)]);
  });

  it("removes nothing with a reason to stay, a thread whose sessions are not known, or while the directory is there", () => {
    const f = fixture();
    const made = makeRun(f);
    const cases = [
      [{ stay: "--keep" }, made.run, "the agent sessions of this run stay: --keep"],
      [{}, { ...made.run, threads: [...made.run.threads, { provider: "codex", error: "ETIMEDOUT" }] }, /not every thread's session is known \(its events could not be read \(ETIMEDOUT\)\)/],
      [{}, { ...made.run, threads: [...made.run.threads, { provider: "claude", ids: new Set() }] }, /not every thread's session is known \(bb named no session\)/],
    ];
    for (const [options, run, said] of cases) {
      const { lines, log } = logs();
      expect(removeRunSessions(run, { env: f.env, home: f.home, now: NOW, log, ...options }).removed).toEqual([]);
      expect(lines).toEqual([said instanceof RegExp ? expect.stringMatching(said) : said]);
    }
    mkdirSync(made.demo, { recursive: true });
    const { lines, log } = logs();
    end(f, made, { log });
    expect(lines).toEqual([`the agent sessions of this run stay: ${made.work} is still there`]);
    for (const path of made.files) expect(existsSync(path)).toBe(true);
    // Without agent threads it says nothing.
    const quiet = logs();
    removeRunSessions({ ...made.run, threads: [] }, { stay: "--keep", log: quiet.log });
    expect(quiet.lines).toEqual([]);
  });

  it("keeps a file that is not its session's alone, or not in the run's demo repository", () => {
    const f = fixture();
    const made = makeRun(f);
    put(made.files[0], jsonl([...claudeEntries(made.demo, made.ids.claude), { type: "user", cwd: made.demo, sessionId: ID(), message: { content: "x" } }]), RUN_AT);
    put(made.files[1], jsonl([...codexEntries(made.demo, made.ids.codex), ...codexEntries(made.demo, ID()).slice(0, 1)]), RUN_AT);
    const { lines, log } = logs();
    end(f, made, { log });
    for (const path of made.files) expect(existsSync(path)).toBe(true);
    expect(lines).toEqual(["left 2 agent session(s) of this run: 1: it records another session, or none; 1: it is no rollout of its session alone"]);

    const g = fixture();
    const elsewhere = makeRun(g);
    // The run's session id in another project directory, and a Codex rollout of the id in another repository.
    rmSync(elsewhere.files[0]);
    const moved = claudeSession(g, "/home/u/project", elsewhere.ids.claude, { entries: claudeEntries(elsewhere.demo, elsewhere.ids.claude) });
    put(elsewhere.files[1], jsonl(codexEntries("/home/u/project", elsewhere.ids.codex)), RUN_AT);
    const second = logs();
    end(g, elsewhere, { log: second.log });
    for (const path of [moved, elsewhere.files[1]]) expect(existsSync(path)).toBe(true);
    expect(second.lines).toEqual(["left 2 agent session(s) of this run: 1: not found where its CLI keeps it; 1: it records another working directory"]);
  });

  it("keeps a transcript with a directory of its session beside it, a session with two files, and copies under other names", () => {
    const f = fixture();
    const made = makeRun(f);
    mkdirSync(join(made.project, made.ids.claude, "subagents"), { recursive: true });
    // A person's copy of the rollout under a name of Codex's, a day later, and one under another name.
    const copy = codexRollout(f, made.demo, made.ids.codex, { written: RUN_AT + 86400000 });
    const backup = put(join(dirname(made.files[1]), `rollout-backup-${made.ids.codex}.jsonl`), readFileSync(made.files[1], "utf8"));
    const { lines, log } = logs();
    end(f, made, { log });
    for (const path of [...made.files, copy, backup]) expect(existsSync(path)).toBe(true);
    expect(lines).toEqual(["left 2 agent session(s) of this run: 1: 2 files of its session; 1: a directory of the session is beside it"]);
  });

  it("follows CLAUDE_CONFIG_DIR and CODEX_HOME, and no link to a CLI's directory, on the way or to the file", () => {
    const f = fixture();
    f.env = { CLAUDE_CONFIG_DIR: join(f.base, "claude"), CODEX_HOME: join(f.base, "codex") };
    f.projects = join(f.base, "claude", "projects");
    f.sessions = join(f.base, "codex", "sessions");
    const moved = makeRun(f);
    end(f, moved);
    for (const path of moved.files) expect(existsSync(path)).toBe(false);

    const g = fixture();
    const linked = makeRun(g);
    renameSync(join(g.home, ".claude"), join(g.base, "claude-real"));
    symlinkSync(join(g.base, "claude-real"), join(g.home, ".claude"));
    const day = dirname(linked.files[1]);
    renameSync(day, join(g.base, "day-real"));
    symlinkSync(join(g.base, "day-real"), day);
    const { lines, log } = logs();
    end(g, linked, { log });
    expect(readdirSync(join(g.base, "claude-real", "projects", basename(linked.project)))).toHaveLength(1);
    expect(readdirSync(join(g.base, "day-real"))).toHaveLength(1);
    expect(lines.join("\n")).toMatch(/agent sessions not looked at: Claude Code: .* through a link/);

    const h = fixture();
    const file = makeRun(h);
    const target = put(join(h.base, "elsewhere.jsonl"), readFileSync(file.files[0], "utf8"));
    rmSync(file.files[0]);
    symlinkSync(target, file.files[0]);
    end(h, file);
    expect(existsSync(target)).toBe(true);
    expect(lstatSync(file.files[0]).isSymbolicLink()).toBe(true);
  });

  it("lists what it would remove and removes nothing with dryRun", () => {
    const f = fixture();
    const made = makeRun(f);
    const { lines, log } = logs();
    expect(end(f, made, { dryRun: true, log }).removed).toHaveLength(2);
    for (const path of made.files) expect(existsSync(path)).toBe(true);
    expect(lines).toEqual([expect.stringMatching(/^would remove the agent sessions of this run/)]);
  });

  it("never throws, and says so in one line", () => {
    const { lines, log } = logs();
    expect(removeRunSessions({ threads: [{ provider: "claude", ids: new Set([ID()]) }] }, { log })).toEqual({ removed: [], kept: [] });
    expect(lines).toEqual([expect.stringMatching(/^the agent sessions of this run not cleaned up: /)]);
    expect(removeRunSessions(null, { log })).toEqual({ removed: [], kept: [] });
  });
});

describe("describeSessions", () => {
  it("counts sessions per CLI and their size", () => {
    const files = [
      { provider: "claude", size: 600000 },
      { provider: "claude", size: 400000 },
      { provider: "codex", size: 250000 },
    ];
    expect(describeSessions(files)).toBe("2 of Claude Code and 1 of Codex (1.3 MB)");
    expect(describeSessions(files.slice(2))).toBe("1 of Codex (0.3 MB)");
  });
});

describe("parseWorktrees, metaVersions and worktreeVersions", () => {
  const meta = (dir) => join(dir, "dict", "source", "meta.json");

  it("reads the paths of git worktree list --porcelain -z", () => {
    const output = "worktree /a\0HEAD 1\0branch refs/heads/main\0\0worktree /b c\0HEAD 2\0detached\0\0";
    expect(parseWorktrees(output)).toEqual(["/a", "/b c"]);
  });

  it("gives the bb versions of their meta.json; a gone one counts for none, an unreadable one makes it unknown", () => {
    const files = { [meta("/a")]: '{"bbApp":"0.52.0"}', [meta("/b")]: '{"bbApp":"0.53.0"}', [meta("/c")]: "{" };
    const read = (path) => {
      if (path in files) return files[path];
      if (path === meta("/bad")) throw Object.assign(new Error("denied"), { code: "EACCES" });
      throw Object.assign(new Error("gone"), { code: "ENOENT" });
    };
    expect([...metaVersions(["/a", "/b", "/gone"], read)]).toEqual(["0.52.0", "0.53.0"]);
    expect(metaVersions(["/a", "/bad"], read)).toBe(null);
    expect(metaVersions(["/a", "/c"], read)).toBe(null);
  });

  it("knows them only when the checkout is one of the worktrees", () => {
    const read = (path) => ([meta("/a"), meta("/b")].includes(path) ? '{"bbApp":"0.52.0"}' : "{}");
    expect([...worktreeVersions("/a", ["/a", "/b"], read)]).toEqual(["0.52.0"]);
    // A copy of the checkout inside another repository sees that one's worktrees.
    expect(worktreeVersions("/copy", ["/a", "/b"], read)).toBe(null);
  });
});

describe("parseWorktrees, metaVersions and worktreeVersions", () => {
  const meta = (dir) => join(dir, "dict", "source", "meta.json");

  it("reads the paths of git worktree list --porcelain -z", () => {
    const output = "worktree /a\0HEAD 1\0branch refs/heads/main\0\0worktree /b c\0HEAD 2\0detached\0\0";
    expect(parseWorktrees(output)).toEqual(["/a", "/b c"]);
  });

  it("gives the bb versions of their meta.json; a gone one counts for none, an unreadable or odd one makes it unknown", () => {
    const files = {
      [meta("/a")]: '{"bbApp":"0.52.0"}',
      [meta("/b")]: '{"bbApp":"0.53.0"}',
      [meta("/c")]: "{",
      [meta("/d")]: '{"bbApp":"../0.52.0"}',
      [meta("/e")]: '{"bbApp":"0.53.0-beta.1"}',
    };
    const read = (path) => {
      if (path in files) return files[path];
      if (path === meta("/bad")) throw Object.assign(new Error("denied"), { code: "EACCES" });
      throw Object.assign(new Error("gone"), { code: "ENOENT" });
    };
    expect([...metaVersions(["/a", "/b", "/gone"], read)]).toEqual(["0.52.0", "0.53.0"]);
    for (const odd of ["/bad", "/c", "/d", "/e"]) expect(metaVersions(["/a", odd], read)).toBe(null);
  });

  it("knows them only when the checkout is one of the worktrees", () => {
    const read = (path) => ([meta("/a"), meta("/b")].includes(path) ? '{"bbApp":"0.52.0"}' : "{}");
    expect([...worktreeVersions("/a", ["/a", "/b"], read)]).toEqual(["0.52.0"]);
    // A copy of the checkout inside another repository sees that one's worktrees.
    expect(worktreeVersions("/copy", ["/a", "/b"], read)).toBe(null);
  });

  it("takes a bb version only as x.y.z", () => {
    expect(["0.52.0", "10.0.11"].every((version) => BB_VERSION.test(version))).toBe(true);
    expect(["0.52", "0.52.0-beta.1", "../0.52.0", "0.52.0/x", "latest", " 0.52.0"].some((version) => BB_VERSION.test(version))).toBe(false);
  });
});

/** An install of bb-app `version` in `cache`, as findBbApp makes one, all of it `ms` old. */
function bbApp(cache, version, ms = LONG_AGO, { pkg = { name: "bb-app", version } } = {}) {
  const dir = join(cache, `bb-app-${version}`);
  put(join(dir, "node_modules", "bb-app", "package.json"), JSON.stringify(pkg));
  put(join(dir, "node_modules", "bb-app", "dist", "bb-app.js"), "// bb\n");
  put(join(dir, "package.json"), '{"dependencies":{}}');
  put(join(dir, "package-lock.json"), "{}");
  const walk = (path) => {
    if (lstatSync(path).isDirectory()) for (const name of readdirSync(path)) walk(join(path, name));
    setTime(path, ms);
  };
  walk(dir);
  return dir;
}

/** A lock file of `withAppLock` held by `pid`. */
const lockOf = (cache, version, pid, start = null) =>
  put(join(cache, `.bb-app-${version}.lock`), `${JSON.stringify({ tool: TOOL, pid, start, token: "0123456789abcdef" })}\n`);

posix("withAppLock", () => {
  it("holds a lock of its own while its action runs, and lets it go", async () => {
    const f = fixture();
    const lock = join(f.base, ".bb-app-0.50.1.lock");
    const seen = await withAppLock(f.base, "0.50.1", Date.now(), async () => JSON.parse(readFileSync(lock, "utf8")));
    expect(seen).toMatchObject({ tool: TOOL, pid: process.pid });
    expect(existsSync(lock)).toBe(false);
  });

  it("waits for a holder that runs until the deadline, and takes over only from one of the check's that is gone", async () => {
    const f = fixture();
    lockOf(f.base, "0.50.1", process.pid, startOf(process.pid));
    await expect(withAppLock(f.base, "0.50.1", Date.now() + 600, async () => "ran")).rejects.toMatchObject({ code: "EHELD" });
    lockOf(f.base, "0.50.1", GONE_PID);
    await expect(withAppLock(f.base, "0.50.1", Date.now(), async () => "ran")).resolves.toBe("ran");
    expect(readdirSync(f.base)).toEqual(["home", "tmp"]);
  });

  it("never takes over what is not one of its locks: a link, a directory, another file", async () => {
    const f = fixture();
    symlinkSync(join(f.base, "nowhere"), join(f.base, ".bb-app-0.50.1.lock"));
    put(join(f.base, ".bb-app-0.49.0.lock", "notes.txt"), "mine");
    put(join(f.base, ".bb-app-0.48.0.lock"), "notes\n");
    for (const version of ["0.50.1", "0.49.0", "0.48.0"]) {
      await expect(withAppLock(f.base, version, Date.now(), async () => "ran")).rejects.toMatchObject({ code: "EHELD" });
    }
    expect(lstatSync(join(f.base, ".bb-app-0.50.1.lock")).isSymbolicLink()).toBe(true);
    expect(readFileSync(join(f.base, ".bb-app-0.49.0.lock", "notes.txt"), "utf8")).toBe("mine");
    expect(readFileSync(join(f.base, ".bb-app-0.48.0.lock"), "utf8")).toBe("notes\n");
  });

  it("takes no version that is a path", async () => {
    const f = fixture();
    await expect(withAppLock(f.base, "../../x", Date.now(), async () => "ran")).rejects.toThrow(/invalid bb version/);
    expect(readdirSync(f.base)).toEqual(["home", "tmp"]);
  });
});

posix("pruneBbApps", () => {
  const prune = (cache, options = {}) => pruneBbApps({ cache, keep: new Set(["0.52.0"]), now: NOW, processes: () => [], ...options });

  it("removes the versions no worktree checks, and leaves the kept ones, the toolchain and everything else", async () => {
    const f = fixture();
    const cache = join(f.base, "cache");
    const old = bbApp(cache, "0.50.1");
    const kept = bbApp(cache, "0.52.0");
    put(join(cache, "toolchain-0.28.2", "marker"), "x", LONG_AGO);
    put(join(cache, "notes.txt"), "mine", LONG_AGO);
    // What an earlier removal left moved aside stays: nothing tells what it is now.
    put(join(cache, ".bb-app-0.40.0.removing-0123abcd", "node_modules", "x"), "x", LONG_AGO);
    // Not named exactly bb-app-<x.y.z>: a backup, a pre-release.
    bbApp(cache, "0.50.1-backup", LONG_AGO, { pkg: { name: "bb-app", version: "0.50.1" } });
    bbApp(cache, "0.49.0-beta.1");
    const { lines, log } = logs();
    const { removed } = await prune(cache, { log });
    expect(removed.map(({ version }) => version)).toEqual(["0.50.1"]);
    expect(existsSync(old)).toBe(false);
    expect(readdirSync(cache).sort()).toEqual([
      ".bb-app-0.40.0.removing-0123abcd",
      "bb-app-0.49.0-beta.1",
      "bb-app-0.50.1-backup",
      "bb-app-0.52.0",
      "notes.txt",
      "toolchain-0.28.2",
    ]);
    expect(existsSync(join(kept, "node_modules", "bb-app", "package.json"))).toBe(true);
    expect(lines).toEqual([expect.stringMatching(/^removed the bb-app cache of bb 0\.50\.1 \(0 MB\): no worktree checks it, nothing used it for 7 d/)]);
  });

  it("keeps one marked or changed in the last 7 days, deep inside too", async () => {
    const f = fixture();
    const cache = join(f.base, "cache");
    const touched = bbApp(cache, "0.49.0");
    setTime(touched, NOW - 6 * 86400000);
    const deep = bbApp(cache, "0.48.0");
    setTime(join(deep, "node_modules", "bb-app", "dist", "bb-app.js"), NOW - 3600000);
    const { kept } = await prune(cache);
    expect(kept.map(({ version, reason }) => [version, reason])).toEqual(
      expect.arrayContaining([
        ["0.49.0", expect.stringMatching(/used or changed/)],
        ["0.48.0", expect.stringMatching(/used or changed/)],
      ]),
    );
    expect(existsSync(touched) && existsSync(deep)).toBe(true);
  });

  it("keeps one in use (also through a link), the one --bb-app names, and one with any lock of its version, never taken over", async () => {
    const f = fixture();
    const cache = join(f.base, "cache");
    const used = bbApp(cache, "0.47.0");
    const linked = bbApp(cache, "0.44.0");
    const given = bbApp(cache, "0.46.0");
    const locked = bbApp(cache, "0.45.0");
    const killed = bbApp(cache, "0.43.0");
    const odd = bbApp(cache, "0.42.0");
    symlinkSync(given, join(f.base, "given"));
    symlinkSync(linked, join(f.base, "linked"));
    lockOf(cache, "0.45.0", process.pid, startOf(process.pid));
    // The lock of an install that was killed: it stays, and so does its cache.
    lockOf(cache, "0.43.0", GONE_PID);
    symlinkSync(join(f.base, "nowhere"), join(cache, ".bb-app-0.42.0.lock"));
    const { kept } = await prune(cache, {
      processes: () => [
        { pid: 9, args: ["node", join(used, "node_modules", "bb-app", "dist", "bb-app.js")], cwd: "/" },
        { pid: 10, args: ["node", "tools/livecheck.mjs", `--bb-app=${join(f.base, "linked", "node_modules", "bb-app")}`], cwd: "/" },
      ],
      keepPaths: [join(f.base, "given", "node_modules", "bb-app")],
    });
    expect(Object.fromEntries(kept.map(({ version, reason }) => [version, reason]))).toEqual({
      "0.47.0": "in use by pid 9",
      "0.44.0": "in use by pid 10",
      "0.46.0": "this run uses it",
      "0.45.0": "a lock of its version is there",
      "0.43.0": "a lock of its version is there",
      "0.42.0": "a lock of its version is there",
    });
    for (const dir of [used, linked, given, locked, killed, odd]) expect(existsSync(dir)).toBe(true);
    expect(JSON.parse(readFileSync(join(cache, ".bb-app-0.43.0.lock"), "utf8")).pid).toBe(GONE_PID);
  });

  it("keeps one that is no install of its version: another package, more than npm puts there, a link", async () => {
    const f = fixture();
    const cache = join(f.base, "cache");
    bbApp(cache, "0.44.0", LONG_AGO, { pkg: { name: "other", version: "0.44.0" } });
    bbApp(cache, "0.41.0", LONG_AGO, { pkg: { name: "bb-app", version: "0.40.0" } });
    const extra = bbApp(cache, "0.43.0");
    put(join(extra, "notes.txt"), "mine", LONG_AGO);
    setTime(extra, LONG_AGO);
    const real = bbApp(join(f.base, "elsewhere"), "0.42.0");
    symlinkSync(real, join(cache, "bb-app-0.42.0"));
    await prune(cache);
    expect(readdirSync(cache).sort()).toEqual(["bb-app-0.41.0", "bb-app-0.42.0", "bb-app-0.43.0", "bb-app-0.44.0"]);
    expect(existsSync(join(real, "node_modules", "bb-app", "package.json"))).toBe(true);
  });

  it("keeps them all when the worktrees or the processes cannot be listed, or the cache is reached through a link", async () => {
    const f = fixture();
    const cache = join(f.base, "cache");
    const old = bbApp(cache, "0.50.1");
    const first = logs();
    await prune(cache, { keep: null, log: first.log });
    expect(first.lines).toEqual([expect.stringMatching(/^kept the bb-app caches: the worktrees .* cannot be listed/)]);
    const second = logs();
    await prune(cache, { processes: () => null, log: second.log });
    await prune(cache, {
      processes: () => {
        throw new Error("no /proc");
      },
      log: second.log,
    });
    expect(second.lines).toEqual([
      "kept the bb-app caches: the processes that might use them cannot be listed",
      "kept the bb-app caches: the processes that might use them cannot be listed",
    ]);
    symlinkSync(cache, join(f.base, "cache-link"));
    await prune(join(f.base, "cache-link"));
    expect(existsSync(old)).toBe(true);
  });

  it("takes no lock and removes nothing with dryRun", async () => {
    const f = fixture();
    const cache = join(f.base, "cache");
    const old = bbApp(cache, "0.50.1");
    const { removed } = await prune(cache, { dryRun: true });
    expect(removed.map(({ version }) => version)).toEqual(["0.50.1"]);
    expect(existsSync(old)).toBe(true);
    expect(readdirSync(cache)).toEqual(["bb-app-0.50.1"]);
  });

  it("never throws", async () => {
    const { lines, log } = logs();
    await expect(pruneBbApps({ cache: "relative", keep: new Set(), log })).resolves.toEqual({ removed: [], kept: [] });
    expect(lines).toEqual([expect.stringMatching(/^bb-app caches not looked at: /)]);
  });
});

posix("markAppUsed", () => {
  it("marks the cache that a bb-app path is in as used, by any of its names", async () => {
    const f = fixture();
    const cache = join(f.base, "cache");
    const dir = bbApp(cache, "0.50.1");
    symlinkSync(dir, join(f.base, "link"));
    expect(await markAppUsed(join(f.base, "link", "node_modules", "bb-app"), { cache })).toBe(true);
    expect(statSync(dir).mtimeMs).toBeGreaterThan(NOW - 60000);
    expect(readdirSync(cache)).toEqual(["bb-app-0.50.1"]);
    expect(await markAppUsed(join(f.base, "elsewhere"), { cache })).toBe(false);
    expect(await markAppUsed(join(f.base, "link"), { env: { XDG_CACHE_HOME: "relative" } })).toBe(false);
  });
});
