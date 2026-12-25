// Every test here runs on a fixture home in a temp directory: each call
// gets its env, home, cache and temp roots explicitly, never the real
// ~/.claude, ~/.codex or ~/.cache.
import {
  appendFileSync,
  chmodSync,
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

import { RUN_ENV, STALE_MS, TOOL, startOf } from "./livecheck-cleanup.mjs";
import {
  appCache,
  claudeDir,
  claudeProject,
  claudeTranscriptReason,
  codexHome,
  codexRolloutReason,
  demoDirs,
  describeSessions,
  manifestDir,
  markAppUsed,
  metaVersions,
  parseWorktrees,
  plainPath,
  pruneBbApps,
  readManifest,
  readOwn,
  removeFile,
  removeRunSessions,
  sealRun,
  sweepSessions,
  threadSessions,
  validManifest,
  withAppLock,
  worktreeVersions,
  writeManifest,
} from "./livecheck-home.mjs";

const UID = process.getuid?.();
/** What reads owners and links: not on a system without uids. */
const posix = describe.skipIf(UID === undefined);
const posixIt = it.skipIf(UID === undefined);
const DAY = STALE_MS;
const NOW = Date.now();
/** Long before NOW: a run that is over. */
const LONG_AGO = NOW - 2 * DAY;
const GONE_PID = 2 ** 30;
let serial = 0;
const ID = () => `${String((serial += 1)).padStart(8, "0")}-1111-2222-3333-444444444444`;

const scratch = [];
afterEach(() => {
  for (const dir of scratch.splice(0)) rmSync(dir, { recursive: true, force: true });
});

/**
 * A home of fixtures: `tmp` stands for the temp directory (`roots`); with
 * an empty `env`, Claude Code, Codex and the cache are in `home`
 * (~/.claude, ~/.codex, ~/.cache). By its real path: the temp directory
 * may be reached through a link (macOS).
 */
function fixture() {
  const base = realpathSync(mkdtempSync(join(tmpdir(), "livecheck-home-test-")));
  scratch.push(base);
  const home = join(base, "home");
  const tmp = join(base, "tmp");
  mkdirSync(home);
  mkdirSync(tmp);
  const env = {};
  return {
    base,
    home,
    tmp,
    env,
    roots: [tmp],
    projects: join(home, ".claude", "projects"),
    sessions: join(home, ".codex", "sessions"),
    manifests: manifestDir(env, home),
  };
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
  { type: "assistant", cwd, sessionId: id, entrypoint: "sdk-cli", message: { content: "Done." } },
];
const claudeSession = (f, cwd, id, { entries = claudeEntries(cwd, id), written = LONG_AGO - 600000 } = {}) =>
  put(join(f.projects, claudeProject(cwd), `${id}.jsonl`), jsonl(entries), written);

/** A Codex rollout's entries of session `id` in `cwd`; `meta`: more of its session_meta. */
const codexEntries = (cwd, id, meta = {}) => [
  { type: "session_meta", payload: { id, cwd, originator: "bb", source: "vscode", ...meta } },
  { type: "response_item", payload: { type: "message", role: "user", content: [{ type: "input_text", text: "Plan" }] } },
  { type: "turn_context", payload: { cwd } },
];
function codexRollout(f, cwd, id, { entries = codexEntries(cwd, id), written = LONG_AGO - 600000, name } = {}) {
  return put(join(dayOf(f.sessions, written), name ?? `rollout-${stampOf(written)}-${id}.jsonl`), jsonl(entries), written);
}

/**
 * A run of the check whose directory `<tmp>/bb-livecheck-XXXXXX` is there
 * (`there`) or gone, with a session of each CLI in its demo repository,
 * and bb's events of its two threads (one turn each, the run's).
 */
function makeRun(f, { there = false, written = LONG_AGO - 600000 } = {}) {
  const work = join(f.tmp, `bb-livecheck-r${String((serial += 1)).padStart(5, "0")}`);
  const demo = join(work, "demo");
  if (there) mkdirSync(demo, { recursive: true });
  const claude = ID();
  const codex = ID();
  const files = [claudeSession(f, demo, claude, { written }), codexRollout(f, demo, codex, { written })];
  const events = (thread, id) => [
    { threadId: thread, type: "client/turn/requested", data: { input: [{ type: "text", text: "Plan" }] } },
    { threadId: thread, type: "thread/identity", data: { providerThreadId: id } },
  ];
  return {
    work,
    demo,
    ids: { claude, codex },
    files,
    project: join(f.projects, claudeProject(demo)),
    run: { work, demos: [demo], pid: GONE_PID, pidStart: null, started: new Date(written - 3600000).toISOString() },
    threads: [
      { provider: "claude", ...threadSessions(events("thr_a", claude), "thr_a") },
      { provider: "codex", ...threadSessions(events("thr_b", codex), "thr_b") },
    ],
  };
}

/** Seals a run as `sealRun` does at its end, at `at`; its manifest's time is `at` too. */
function seal(f, run, { at = LONG_AGO, log } = {}) {
  run.sealed = sealRun(run.run, run.threads, { env: f.env, home: f.home, now: at, roots: f.roots, log });
  if (run.sealed.path) setTime(run.sealed.path, at);
  return run;
}

const logs = () => {
  const lines = [];
  const log = (line) => lines.push(line);
  return { lines, log };
};

/** A sweep of `f` with nothing running, none of the runs alive. */
const sweepOf = (f, options = {}) =>
  sweepSessions({ env: f.env, home: f.home, now: NOW, roots: f.roots, processes: () => [], environ: () => null, runs: () => false, ...options });

describe("where the CLIs keep their sessions", () => {
  it("follows CLAUDE_CONFIG_DIR, CODEX_HOME and XDG_CACHE_HOME, else the home directory", () => {
    expect(claudeDir({}, "/h")).toBe(join("/h", ".claude"));
    expect(claudeDir({ CLAUDE_CONFIG_DIR: "/c" }, "/h")).toBe("/c");
    expect(codexHome({}, "/h")).toBe(join("/h", ".codex"));
    expect(codexHome({ CODEX_HOME: "/x" }, "/h")).toBe("/x");
    expect(appCache({}, "/h")).toBe(join("/h", ".cache", "bb-plugin-i18n"));
    expect(appCache({ XDG_CACHE_HOME: "/k" }, "/h")).toBe(join("/k", "bb-plugin-i18n"));
    expect(manifestDir({ XDG_CACHE_HOME: "/k" }, "/h")).toBe(join("/k", "bb-plugin-i18n", "sessions"));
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
  it("takes the sessions a thread's identity names, and counts every turn someone asked for", () => {
    const a = ID();
    const b = ID();
    const events = [
      { threadId: "thr_a", type: "client/turn/requested", data: { input: [{ type: "text", text: "Plan" }] } },
      { threadId: "thr_a", type: "thread/identity", data: { providerThreadId: a } },
      { threadId: "thr_a", type: "turn/started", data: { providerThreadId: b } },
      { threadId: "thr_a", type: "thread/identity", data: { providerThreadId: "not-a-uuid" } },
      { threadId: "thr_b", type: "thread/identity", data: { providerThreadId: b } },
      { type: "thread/identity", data: { providerThreadId: b } },
      { threadId: "thr_b", type: "client/turn/requested", data: {} },
      null,
    ];
    expect(threadSessions(events, "thr_a")).toEqual({ ids: new Set([a]), turns: 1 });
    expect(threadSessions(events, "thr_b")).toEqual({ ids: new Set([b]), turns: 1 });
    // A person's message, also one steered into a running turn.
    const continued = [...events, { threadId: "thr_a", type: "client/turn/steer", data: { input: [{ type: "text", text: "and more" }] } }];
    expect(threadSessions(continued, "thr_a").turns).toBe(2);
    expect(threadSessions({ events }, "thr_a")).toEqual({ ids: new Set(), turns: 0 });
  });
});

describe("claudeTranscriptReason", () => {
  const demo = "/tmp/bb-livecheck-abcdef/demo";
  const id = "00000001-1111-2222-3333-444444444444";
  const entries = claudeEntries(demo, id);

  it("passes a transcript of the one session and its one prompt in the one demo repository", () => {
    const denied = { type: "user", cwd: demo, sessionId: id, interruptedByCancel: true, message: { content: [{ type: "text", text: "[Request interrupted by user for tool use]" }] } };
    const note = { type: "user", cwd: demo, sessionId: id, isMeta: true, message: { content: "<command-name>" } };
    expect(claudeTranscriptReason(jsonl([...entries, denied, note, { type: "summary", leafUuid: "x" }]), id, demo)).toBe(null);
  });

  it("keeps one with another prompt: a person's continuation", () => {
    const more = { type: "user", cwd: demo, sessionId: id, entrypoint: "sdk-cli", promptId: "p2", message: { content: "And now this" } };
    expect(claudeTranscriptReason(jsonl([...entries, more]), id, demo)).toMatch(/more than the run's prompt/);
    expect(claudeTranscriptReason(jsonl([...entries, { ...entries[1], promptId: "p2" }]), id, demo)).toMatch(/more than the run's prompt/);
    // A second prompt that says no other prompt id, or the same one.
    for (const promptId of [undefined, "p1"]) {
      const again = { type: "user", cwd: demo, sessionId: id, promptId, message: { content: [{ type: "text", text: "And now this" }] } };
      expect(claudeTranscriptReason(jsonl([...entries, again]), id, demo)).toMatch(/more than the run's prompt/);
    }
    expect(claudeTranscriptReason(jsonl(entries.slice(1)), id, demo)).toMatch(/no prompt/);
  });

  it("keeps one of another working directory, another session or none, another entry point", () => {
    expect(claudeTranscriptReason(jsonl([...entries, { ...entries[3], cwd: `${demo}/sub` }]), id, demo)).toMatch(/another working directory/);
    expect(claudeTranscriptReason(jsonl([{ ...entries[0], cwd: undefined }]), id, demo)).toMatch(/no working directory/);
    expect(claudeTranscriptReason(jsonl([...entries, { ...entries[3], sessionId: ID() }]), id, demo)).toMatch(/another session/);
    expect(claudeTranscriptReason(jsonl(entries.map(({ sessionId, ...entry }) => entry)), id, demo)).toMatch(/another session, or none/);
    expect(claudeTranscriptReason(jsonl([...entries, { ...entries[3], entrypoint: "cli" }]), id, demo)).toMatch(/another entry point/);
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

  it("passes a rollout of the one session and its one turn in a demo repository of the run", () => {
    expect(codexRolloutReason(jsonl(entries), id, [demo])).toBe(null);
  });

  it("keeps one of another session, a second session_meta, a subagent's or a fork", () => {
    expect(codexRolloutReason(jsonl(codexEntries(demo, ID())), id, [demo])).toMatch(/its session alone/);
    expect(codexRolloutReason(jsonl([...entries, ...codexEntries(demo, ID()).slice(0, 1)]), id, [demo])).toMatch(/its session alone/);
    expect(codexRolloutReason(jsonl([entries[2], ...entries]), id, [demo])).toMatch(/its session alone/);
    expect(codexRolloutReason(jsonl(codexEntries(demo, id, { parent_thread_id: ID() })), id, [demo])).toMatch(/subagent's or a fork/);
    expect(codexRolloutReason(jsonl(codexEntries(demo, id, { forked_from_id: ID() })), id, [demo])).toMatch(/subagent's or a fork/);
  });

  it("keeps one with a second turn, a turn elsewhere, a worker's, or a broken line", () => {
    expect(codexRolloutReason(jsonl([...entries, entries[1], entries[2]]), id, [demo])).toMatch(/more than the run's turn/);
    const elsewhere = [entries[0], entries[1], { type: "turn_context", payload: { cwd: "/elsewhere" } }];
    expect(codexRolloutReason(jsonl(elsewhere), id, [demo])).toMatch(/another working directory/);
    const worker = codexEntries("/home/u/bb-plugin-i18n", id);
    worker.push({ type: "response_item", payload: { content: [{ text: `look at ${demo}` }] } });
    expect(codexRolloutReason(jsonl(worker), id, [demo])).toMatch(/another working directory/);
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

posix("sealRun", () => {
  it("seals the files of the run's threads as they are, with where the CLIs keep them", () => {
    const f = fixture();
    const run = makeRun(f, { there: true });
    const { lines, log } = logs();
    seal(f, run, { log });
    const { manifest, path } = run.sealed;
    expect(path).toBe(join(f.manifests, `${basename(run.work)}-${manifest.run}.json`));
    expect(manifest.roots).toEqual({ claude: f.projects, codex: f.sessions });
    expect(manifest.sealed.files.map(({ path: file }) => file).sort()).toEqual([...run.files].sort());
    expect(manifest.sealed.files[0]).toMatchObject({ size: statSync(manifest.sealed.files[0].path).size });
    expect(statSync(f.manifests).mode & 0o777).toBe(0o700);
    expect(statSync(path).mode & 0o777).toBe(0o600);
    expect(readManifest(path, UID, f.roots).manifest).toEqual(manifest);
    expect(lines).toEqual([]);
  });

  it("leaves out a thread that someone continued, whose events could not be read, or that named no session", () => {
    const f = fixture();
    const run = makeRun(f, { there: true });
    const { lines, log } = logs();
    run.threads = [
      { ...run.threads[0], turns: 2 },
      { provider: "codex", error: "ETIMEDOUT" },
      { provider: "claude", ids: new Set(), turns: 1 },
    ];
    seal(f, run, { log });
    expect(run.sealed.manifest).toBe(null);
    expect(readdirSync(f.home)).not.toContain(".cache");
    expect(lines).toEqual([
      "left 3 agent session(s) of this run: 1: its thread had 2 turns, not the run's one; 1: its thread's events could not be read (ETIMEDOUT); 1: bb named no session of its thread",
    ]);
  });

  it("leaves out a file that holds more than the run's session, and a session with two files", () => {
    const f = fixture();
    const run = makeRun(f, { there: true });
    appendFileSync(run.files[0], jsonl([{ type: "user", cwd: run.demo, sessionId: run.ids.claude, entrypoint: "sdk-cli", promptId: "p2", message: { content: "more" } }]));
    // A person's copy beside the rollout under a name of Codex's, and one under another name.
    const copy = codexRollout(f, run.demo, run.ids.codex, { written: LONG_AGO - 300000 });
    const backup = put(join(dirname(run.files[1]), `rollout-backup-${run.ids.codex}.jsonl`), readFileSync(run.files[1], "utf8"));
    const { lines, log } = logs();
    seal(f, run, { log });
    expect(run.sealed.manifest).toBe(null);
    expect(lines.join("\n")).toMatch(/2 files of the session/);
    expect(lines.join("\n")).toMatch(/more than the run's prompt/);
    for (const path of [...run.files, copy, backup]) expect(existsSync(path)).toBe(true);
  });

  it("never throws: a cache where the manifests cannot go", () => {
    const f = fixture();
    const run = makeRun(f, { there: true });
    put(f.manifests, "a file where the directory would be\n");
    const { lines, log } = logs();
    expect(sealRun(run.run, run.threads, { env: f.env, home: f.home, roots: f.roots, log }).manifest).toBe(null);
    expect(lines).toEqual([expect.stringMatching(/^the agent sessions of this run not sealed, they stay: /)]);
  });
});

posix("manifests", () => {
  it("takes only a sealed manifest of a run of the check", () => {
    const f = fixture();
    const run = seal(f, makeRun(f, { there: true }));
    const { manifest, path } = run.sealed;
    expect(validManifest(manifest, basename(path), f.roots)).toBe(true);
    expect(validManifest(manifest, "bb-livecheck-other0-0123456789abcdef.json", f.roots)).toBe(false);
    const [claude] = manifest.sealed.files;
    const bad = [
      { tool: "someone else" },
      { run: "x" },
      { sealed: null },
      { sealed: { at: "not a time", files: [] } },
      { sealed: { at: "2000-01-01T00:00:00.000Z", files: [] } },
      { pid: undefined },
      { pid: 0 },
      { started: undefined },
      { work: `${run.work}/` },
      { work: join(f.base, "elsewhere", basename(run.work)), demos: [join(f.base, "elsewhere", basename(run.work), "demo")] },
      { demos: [join(run.work, "demo"), "/home/u/demo"] },
      { roots: { claude: "relative", codex: null } },
      { sealed: { ...manifest.sealed, files: [{ ...claude, path: join(f.home, "notes.jsonl") }] } },
      { sealed: { ...manifest.sealed, files: [{ ...claude, path: join(f.projects, "-home-u-project", `${claude.id}.jsonl`) }] } },
      { sealed: { ...manifest.sealed, files: [{ ...claude, id: ID() }] } },
      { sealed: { ...manifest.sealed, files: [claude, claude] } },
      { sealed: { ...manifest.sealed, files: [{ ...claude, size: undefined }] } },
    ];
    for (const change of bad) expect(validManifest({ ...manifest, ...change }, undefined, f.roots)).toBe(false);
    // Another temp directory than the run's.
    expect(validManifest(manifest, undefined, [join(f.base, "other")])).toBe(false);
  });

  it("writes none over another, nor into a directory others may write or reached through a link", () => {
    const f = fixture();
    const run = seal(f, makeRun(f, { there: true }));
    const { manifest, path } = run.sealed;
    expect(() => writeManifest(f.manifests, manifest, f.roots)).toThrow(expect.objectContaining({ code: "EEXIST" }));
    chmodSync(f.manifests, 0o777);
    expect(() => writeManifest(f.manifests, { ...manifest, run: "0123456789abcdef" }, f.roots)).toThrow(/written by others/);
    chmodSync(f.manifests, 0o700);
    renameSync(f.manifests, join(f.base, "real"));
    symlinkSync(join(f.base, "real"), f.manifests);
    expect(() => writeManifest(f.manifests, { ...manifest, run: "0123456789abcdef" }, f.roots)).toThrow(/through a link/);
    expect(readdirSync(join(f.base, "real"))).toEqual([basename(path)]);
  });

  it("reads none that others may write, that is a link or no manifest", () => {
    const f = fixture();
    const run = seal(f, makeRun(f, { there: true }));
    const { path } = run.sealed;
    chmodSync(path, 0o666);
    expect(readManifest(path, UID, f.roots)).toBe(false);
    chmodSync(path, 0o600);
    renameSync(path, join(f.base, "elsewhere.json"));
    symlinkSync(join(f.base, "elsewhere.json"), path);
    expect(readManifest(path, UID, f.roots)).toBe(false);
    rmSync(path);
    expect(readManifest(path, UID, f.roots)).toBe(null);
    put(path, "{}\n");
    chmodSync(path, 0o600);
    expect(readManifest(path, UID, f.roots)).toBe(false);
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
  it("removes this run's sealed files once its directory is gone, then its project directory and manifest", () => {
    const f = fixture();
    const run = seal(f, makeRun(f, { there: true }));
    mkdirSync(join(run.project, "memory"));
    rmSync(run.work, { recursive: true });
    const { lines, log } = logs();
    const { removed } = removeRunSessions(run.sealed, { log, roots: f.roots });
    expect(removed).toHaveLength(2);
    for (const path of [...run.files, run.project, run.sealed.path]) expect(existsSync(path)).toBe(false);
    expect(lines).toEqual(["removed the agent sessions of this run: 1 of Claude Code and 1 of Codex (0.0 MB)"]);
  });

  it("removes nothing while the run's directory is there, or when the manifest is not the one it sealed", () => {
    const f = fixture();
    const run = seal(f, makeRun(f, { there: true }));
    const first = logs();
    removeRunSessions(run.sealed, { log: first.log, roots: f.roots });
    expect(first.lines).toEqual([`the agent sessions of ${run.work} stay: the directory is still there`]);
    rmSync(run.work, { recursive: true });
    const second = logs();
    removeRunSessions({ ...run.sealed, manifest: { ...run.sealed.manifest, run: "0123456789abcdef" } }, { log: second.log, roots: f.roots });
    expect(second.lines).toEqual(["the agent sessions of this run stay: its manifest is not the one it sealed"]);
    for (const path of [...run.files, run.sealed.path]) expect(existsSync(path)).toBe(true);
  });

  it("keeps a file that changed after the run's check, and the manifest with it", () => {
    const f = fixture();
    const run = seal(f, makeRun(f, { there: true }));
    appendFileSync(run.files[1], "{}\n");
    rmSync(run.work, { recursive: true });
    const { lines, log } = logs();
    removeRunSessions(run.sealed, { log, roots: f.roots });
    expect(existsSync(run.files[0])).toBe(false);
    expect(existsSync(run.files[1])).toBe(true);
    expect(existsSync(run.sealed.path)).toBe(true);
    expect(lines).toEqual([
      "removed the agent sessions of this run: 1 of Claude Code (0.0 MB)",
      "left 1 agent session(s) of this run: 1: changed after its run's check",
    ]);
  });
});

posix("sweepSessions", () => {
  it("removes the files an earlier run's manifest seals once that run is over, and the manifest", () => {
    const f = fixture();
    const run = seal(f, makeRun(f));
    const { lines, log } = logs();
    const { removed } = sweepOf(f, { log });
    expect(removed.map(({ path }) => path).sort()).toEqual([...run.files].sort());
    for (const path of [...run.files, run.project, run.sealed.path]) expect(existsSync(path)).toBe(false);
    expect(lines).toEqual(["removed the agent sessions of earlier runs: 1 of Claude Code and 1 of Codex (0.0 MB)"]);
  });

  it("never touches a session no manifest names: of a killed run, a person's, a fork", () => {
    const f = fixture();
    const run = makeRun(f);
    const killed = makeRun(f);
    // A person's session started in the run's own demo repository, and a fork of the run's.
    const person = claudeSession(f, run.demo, ID());
    const fork = codexRollout(f, run.demo, ID(), { entries: codexEntries(run.demo, ID(), { forked_from_id: run.ids.codex }) });
    seal(f, run);
    sweepOf(f);
    for (const path of run.files) expect(existsSync(path)).toBe(false);
    for (const path of [...killed.files, person, fork]) expect(existsSync(path)).toBe(true);
    expect(readdirSync(run.project)).toEqual([basename(person)]);
  });

  it("waits while the run is alive, its directory is there, or it ended in the last day", () => {
    const f = fixture();
    const alive = makeRun(f);
    alive.run.pid = process.pid;
    alive.run.pidStart = startOf(process.pid);
    seal(f, alive);
    const there = seal(f, makeRun(f, { there: true }));
    const recent = seal(f, makeRun(f, { written: NOW - 3 * 3600000 }), { at: NOW - 3600000 });
    const { lines, log } = logs();
    sweepSessions({ env: f.env, home: f.home, now: NOW, roots: f.roots, processes: () => [], environ: () => null, log });
    for (const run of [alive, there, recent]) for (const path of [...run.files, run.sealed.path]) expect(existsSync(path)).toBe(true);
    const said = lines.join("\n");
    expect(said).toMatch(/left the agent sessions of 3 earlier run\(s\) for now/);
    expect(said).toMatch(/its run is still alive/);
    expect(said).toMatch(/its run's directory is still there/);
    expect(said).toMatch(/its run ended less than/);
  });

  it("waits while a process uses the run's directory, even removed, or carries its mark, or none can be listed", () => {
    const f = fixture();
    const run = seal(f, makeRun(f));
    const uses = [
      [{ pid: 7, args: ["vim", join(run.demo, "README.md")], cwd: "/" }],
      [{ pid: 7, args: ["bash"], cwd: `${run.demo} (deleted)` }],
      [{ pid: 7, args: ["bash"], cwd: run.work }],
    ];
    for (const listed of uses) {
      const { lines, log } = logs();
      sweepOf(f, { processes: () => listed, log });
      expect(lines.join("\n")).toMatch(/in use by pid 7/);
    }
    const marked = logs();
    sweepOf(f, { processes: () => [{ pid: 8, args: ["node"], cwd: "/" }], environ: () => [`${RUN_ENV}=${run.work}`], log: marked.log });
    expect(marked.lines.join("\n")).toMatch(/in use by pid 8/);
    sweepOf(f, { processes: () => null });
    sweepOf(f, {
      processes: () => {
        throw new Error("no /proc");
      },
    });
    for (const path of [...run.files, run.sealed.path]) expect(existsSync(path)).toBe(true);
  });

  it("keeps a file that changed after its run's check, or that holds a person's continuation", () => {
    const f = fixture();
    const run = seal(f, makeRun(f));
    appendFileSync(run.files[0], jsonl([{ type: "user", cwd: run.demo, sessionId: run.ids.claude, entrypoint: "sdk-cli", promptId: "p2", message: { content: "more" } }]));
    setTime(run.files[0], LONG_AGO - 600000);
    const { lines, log } = logs();
    sweepOf(f, { log });
    expect(existsSync(run.files[0])).toBe(true);
    expect(existsSync(run.files[1])).toBe(false);
    expect(existsSync(run.sealed.path)).toBe(true);
    expect(lines.join("\n")).toMatch(/left 1 agent session\(s\) of earlier runs: 1: changed after its run's check/);
  });

  it("looks where the run's CLIs kept them, not where this run's do", () => {
    const f = fixture();
    const run = seal(f, makeRun(f));
    const other = { ...f, env: { CLAUDE_CONFIG_DIR: join(f.base, "claude"), CODEX_HOME: join(f.base, "codex"), XDG_CACHE_HOME: join(f.home, ".cache") } };
    sweepOf(other);
    for (const path of [...run.files, run.sealed.path]) expect(existsSync(path)).toBe(false);
  });

  it("follows no link to a CLI's directory, on the way there or to the file", () => {
    const f = fixture();
    const run = seal(f, makeRun(f));
    renameSync(join(f.home, ".claude"), join(f.base, "claude-real"));
    symlinkSync(join(f.base, "claude-real"), join(f.home, ".claude"));
    const day = dirname(run.files[1]);
    renameSync(day, join(f.base, "day-real"));
    symlinkSync(join(f.base, "day-real"), day);
    const { lines, log } = logs();
    sweepOf(f, { log });
    expect(lines.join("\n")).toMatch(/left 2 agent session\(s\) of earlier runs/);
    expect(readdirSync(join(f.base, "claude-real", "projects", basename(run.project)))).toHaveLength(1);
    expect(readdirSync(join(f.base, "day-real"))).toHaveLength(1);
    expect(existsSync(run.sealed.path)).toBe(true);

    const g = fixture();
    const linked = seal(g, makeRun(g));
    const target = put(join(g.base, "elsewhere.jsonl"), readFileSync(linked.files[0], "utf8"));
    rmSync(linked.files[0]);
    symlinkSync(target, linked.files[0]);
    sweepOf(g);
    expect(existsSync(target)).toBe(true);
    expect(lstatSync(linked.files[0]).isSymbolicLink()).toBe(true);
  });

  it("takes no manifest that is unsealed, crafted, others may write, or in a directory reached through a link", () => {
    const f = fixture();
    const run = seal(f, makeRun(f));
    const { manifest } = run.sealed;
    const unsealed = join(f.manifests, `${basename(run.work)}-0123456789abcdef.json`);
    put(unsealed, JSON.stringify({ ...manifest, run: "0123456789abcdef", sealed: null }));
    chmodSync(unsealed, 0o600);
    chmodSync(run.sealed.path, 0o644 | 0o020);
    const { lines, log } = logs();
    sweepOf(f, { log });
    expect(lines.join("\n")).toMatch(/0123456789abcdef\.json is no manifest of the live check/);
    for (const path of run.files) expect(existsSync(path)).toBe(true);
    chmodSync(run.sealed.path, 0o600);
    renameSync(f.manifests, join(f.base, "manifests-real"));
    symlinkSync(join(f.base, "manifests-real"), f.manifests);
    const second = logs();
    sweepOf(f, { log: second.log });
    expect(second.lines.join("\n")).toMatch(/through a link/);
    for (const path of run.files) expect(existsSync(path)).toBe(true);
  });

  it("lists what it would remove and removes nothing with dryRun", () => {
    const f = fixture();
    const run = seal(f, makeRun(f));
    const { lines, log } = logs();
    const { removed } = sweepOf(f, { dryRun: true, log });
    expect(removed).toHaveLength(2);
    for (const path of [...run.files, run.sealed.path]) expect(existsSync(path)).toBe(true);
    expect(lines).toEqual([expect.stringMatching(/^would remove the agent sessions of earlier runs/)]);
  });

  it("never throws, and says so in one line", () => {
    const f = fixture();
    seal(f, makeRun(f));
    const { lines, log } = logs();
    expect(() =>
      sweepOf(f, {
        log,
        runs: () => {
          throw new Error("broken");
        },
      }),
    ).not.toThrow();
    expect(lines).toEqual(["no sweep of earlier runs' agent sessions: broken"]);
    expect(sweepSessions({ env: { XDG_CACHE_HOME: "relative" }, home: f.home, log }).removed).toEqual([]);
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
  put(join(cache, `.bb-app-${version}.lock`), `${JSON.stringify({ tool: TOOL, pid, start, token: "t" })}\n`);

posix("withAppLock", () => {
  it("holds a lock of its own while its action runs, and lets it go", async () => {
    const f = fixture();
    const lock = join(f.base, ".bb-app-0.50.1.lock");
    const seen = await withAppLock(f.base, "0.50.1", Date.now(), async () => JSON.parse(readFileSync(lock, "utf8")));
    expect(seen).toMatchObject({ tool: TOOL, pid: process.pid });
    expect(existsSync(lock)).toBe(false);
  });

  it("waits for a holder that runs until the deadline, and takes over only from one that is gone", async () => {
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
    put(join(cache, "sessions", "bb-livecheck-abcdef-0123456789abcdef.json"), "{}", LONG_AGO);
    put(join(cache, "notes.txt"), "mine", LONG_AGO);
    // What an earlier removal left moved aside stays: nothing tells what it is now.
    put(join(cache, ".bb-app-0.40.0.removing-0123abcd", "node_modules", "x"), "x");
    const { lines, log } = logs();
    const { removed } = await prune(cache, { log });
    expect(removed.map(({ version }) => version)).toEqual(["0.50.1"]);
    expect(existsSync(old)).toBe(false);
    expect(readdirSync(cache).sort()).toEqual([".bb-app-0.40.0.removing-0123abcd", "bb-app-0.52.0", "notes.txt", "sessions", "toolchain-0.28.2"]);
    expect(existsSync(join(kept, "node_modules", "bb-app", "package.json"))).toBe(true);
    expect(lines).toEqual([expect.stringMatching(/^removed the bb-app cache of bb 0\.50\.1 \(0 MB\)/)]);
  });

  it("keeps one used or changed in the last day, deep inside too", async () => {
    const f = fixture();
    const cache = join(f.base, "cache");
    const touched = bbApp(cache, "0.49.0");
    setTime(touched, NOW - 3600000);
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

  it("keeps one in use (also through a link), the one --bb-app names, and one whose lock another run holds", async () => {
    const f = fixture();
    const cache = join(f.base, "cache");
    const used = bbApp(cache, "0.47.0");
    const linked = bbApp(cache, "0.44.0");
    const given = bbApp(cache, "0.46.0");
    const locked = bbApp(cache, "0.45.0");
    symlinkSync(given, join(f.base, "given"));
    symlinkSync(linked, join(f.base, "linked"));
    lockOf(cache, "0.45.0", process.pid, startOf(process.pid));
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
      "0.45.0": "another run holds its lock",
    });
    for (const dir of [used, linked, given, locked]) expect(existsSync(dir)).toBe(true);
  });

  it("keeps one that is no install of its version: a backup, another package, more than npm puts there, a link", async () => {
    const f = fixture();
    const cache = join(f.base, "cache");
    bbApp(cache, "0.50.1-backup", LONG_AGO, { pkg: { name: "bb-app", version: "0.50.1" } });
    bbApp(cache, "0.44.0", LONG_AGO, { pkg: { name: "other", version: "0.44.0" } });
    const extra = bbApp(cache, "0.43.0");
    put(join(extra, "notes.txt"), "mine", LONG_AGO);
    setTime(extra, LONG_AGO);
    const real = bbApp(join(f.base, "elsewhere"), "0.42.0");
    symlinkSync(real, join(cache, "bb-app-0.42.0"));
    await prune(cache);
    expect(readdirSync(cache).sort()).toEqual(["bb-app-0.42.0", "bb-app-0.43.0", "bb-app-0.44.0", "bb-app-0.50.1-backup"]);
    expect(existsSync(join(real, "node_modules", "bb-app", "package.json"))).toBe(true);
  });

  it("keeps them all when the worktrees or the processes cannot be listed, or the cache is reached through a link", async () => {
    const f = fixture();
    const cache = join(f.base, "cache");
    const old = bbApp(cache, "0.50.1");
    const { lines, log } = logs();
    await prune(cache, { keep: null, log });
    expect(lines).toEqual([expect.stringMatching(/^kept the bb-app caches: the worktrees .* cannot be listed/)]);
    await prune(cache, { processes: () => null });
    symlinkSync(cache, join(f.base, "cache-link"));
    await prune(join(f.base, "cache-link"));
    expect(existsSync(old)).toBe(true);
  });

  it("takes no lock and removes nothing with dryRun", async () => {
    const f = fixture();
    const cache = join(f.base, "cache");
    const old = bbApp(cache, "0.50.1");
    put(join(cache, ".bb-app-0.50.1.lock", "notes.txt"), "mine", LONG_AGO);
    const { removed } = await prune(cache, { dryRun: true });
    expect(removed.map(({ version }) => version)).toEqual(["0.50.1"]);
    expect(existsSync(old)).toBe(true);
    expect(readFileSync(join(cache, ".bb-app-0.50.1.lock", "notes.txt"), "utf8")).toBe("mine");
    // Without dryRun, that lock is not the check's: the cache stays.
    expect((await prune(cache)).kept).toEqual([{ path: old, version: "0.50.1", reason: "another run holds its lock" }]);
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
