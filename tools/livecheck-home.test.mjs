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
import { dirname, join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { RUN_ENV, STALE_MS, TOOL, startOf } from "./livecheck-cleanup.mjs";
import {
  SLACK_MS,
  appCache,
  claudeDir,
  claudeProject,
  claudeTranscriptReason,
  codexHome,
  codexRolloutReason,
  demoDirs,
  describeSessions,
  manifestDir,
  manifestPath,
  markAppUsed,
  metaVersions,
  parseWorktrees,
  plainPath,
  pruneBbApps,
  readManifest,
  readOwn,
  removeFile,
  removeRunSessions,
  sealManifest,
  sessionIdsOf,
  sweepSessions,
  validManifest,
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
 * A home of fixtures: `tmp` stands for the temp directory; with an empty
 * `env`, Claude Code, Codex and the cache are in `home` (~/.claude,
 * ~/.codex, ~/.cache). By its real path: the temp directory may be
 * reached through a link (macOS).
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

/** A Claude Code transcript of session `id` in `cwd`, as bb's Claude Code writes one. */
function claudeSession(f, cwd, id, { entries, written = LONG_AGO - 600000 } = {}) {
  const lines = entries ?? [
    { type: "user", cwd, sessionId: id, entrypoint: "sdk-cli", message: { content: "Plan a CONTRIBUTING.md" } },
    { type: "assistant", cwd, sessionId: id, entrypoint: "sdk-cli", message: { content: "Done." } },
  ];
  return put(join(f.projects, claudeProject(cwd), `${id}.jsonl`), jsonl(lines), written);
}

/** A Codex rollout of session `id` in `cwd`; `meta`: more of its session_meta. */
function codexRollout(f, cwd, id, { meta = {}, turns = [cwd], extra = [], written = LONG_AGO - 600000 } = {}) {
  const lines = [
    { type: "session_meta", payload: { id, cwd, originator: "bb", ...meta } },
    ...turns.map((turn) => ({ type: "turn_context", payload: { cwd: turn } })),
    ...extra,
  ];
  const stamp = new Date(written).toISOString().slice(0, 19).replaceAll(":", "-");
  return put(join(dayOf(f.sessions, written), `rollout-${stamp}-${id}.jsonl`), jsonl(lines), written);
}

/**
 * A run of the check whose directory `<tmp>/bb-livecheck-XXXXXX` is there
 * (`there`) or gone, with a session of each CLI in its demo repository and
 * the manifest that names them (not written yet).
 */
function makeRun(f, { there = false, claude = 1, codex = 1, written = LONG_AGO - 600000 } = {}) {
  const work = join(f.tmp, `bb-livecheck-r${String((serial += 1)).padStart(5, "0")}`);
  const demo = join(work, "demo");
  if (there) mkdirSync(demo, { recursive: true });
  const sessions = [];
  const files = [];
  for (let i = 0; i < claude; i += 1) {
    const id = ID();
    sessions.push({ provider: "claude", id });
    files.push(claudeSession(f, demo, id, { written }));
  }
  for (let i = 0; i < codex; i += 1) {
    const id = ID();
    sessions.push({ provider: "codex", id });
    files.push(codexRollout(f, demo, id, { written }));
  }
  const manifest = {
    tool: TOOL,
    work,
    demos: [demo],
    pid: GONE_PID,
    pidStart: null,
    started: new Date(written - 3600000).toISOString(),
    sessions,
    sealed: null,
  };
  return { work, demo, manifest, files, project: join(f.projects, claudeProject(demo)) };
}

/** Writes a run's manifest, sealed as its sessions are now unless `sealed` is false; last seen `seen`. */
function save(f, run, { sealed = true, seen = LONG_AGO } = {}) {
  const manifest = sealed ? sealManifest(run.manifest, { env: f.env, home: f.home, now: seen }) : run.manifest;
  if (!sealed) writeManifest(f.manifests, manifest);
  run.manifest = manifest;
  run.path = manifestPath(f.manifests, run.work);
  setTime(run.path, seen);
  return run;
}

const logs = () => {
  const lines = [];
  const log = (line) => lines.push(line);
  return { lines, log };
};

/** A sweep of `f` with nothing running, none of the runs alive. */
const sweepOf = (f, options = {}) =>
  sweepSessions({ env: f.env, home: f.home, now: NOW, processes: () => [], environ: () => null, runs: () => false, ...options });

describe("where the CLIs keep their sessions", () => {
  it("follows CLAUDE_CONFIG_DIR, CODEX_HOME and XDG_CACHE_HOME, else the home directory", () => {
    expect(claudeDir({}, "/h")).toBe("/h/.claude");
    expect(claudeDir({ CLAUDE_CONFIG_DIR: "/c" }, "/h")).toBe("/c");
    expect(codexHome({}, "/h")).toBe("/h/.codex");
    expect(codexHome({ CODEX_HOME: "/x" }, "/h")).toBe("/x");
    expect(appCache({}, "/h")).toBe("/h/.cache/bb-plugin-i18n");
    expect(appCache({ XDG_CACHE_HOME: "/k" }, "/h")).toBe("/k/bb-plugin-i18n");
    expect(manifestDir({ XDG_CACHE_HOME: "/k" }, "/h")).toBe("/k/bb-plugin-i18n/sessions");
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

describe("sessionIdsOf", () => {
  it("takes the provider sessions bb names in a thread's events", () => {
    const a = ID();
    const b = ID();
    const events = [
      { type: "thread/identity", data: { providerThreadId: a } },
      { type: "turn/started", data: { providerThreadId: a } },
      { type: "thread/identity", data: { providerThreadId: b } },
      { type: "thread/identity", data: { providerThreadId: "not-a-uuid" } },
      { type: "thread/identity", data: { providerThreadId: `${a}/../x` } },
      { type: "message", data: { text: `about ${ID()}` } },
      null,
    ];
    expect([...sessionIdsOf(events)]).toEqual([a, b]);
    const other = [{ threadId: "thr_a", data: { providerThreadId: a } }, { threadId: "thr_b", data: { providerThreadId: b } }];
    expect([...sessionIdsOf(other, "thr_a")]).toEqual([a]);
    expect([...sessionIdsOf({ events })]).toEqual([]);
  });
});

describe("claudeTranscriptReason", () => {
  const demo = "/tmp/bb-livecheck-abcdef/demo";
  const id = "00000001-1111-2222-3333-444444444444";
  const entry = (more = {}) => ({ type: "user", cwd: demo, sessionId: id, entrypoint: "sdk-cli", ...more });

  it("passes a transcript of the one session in the one demo repository", () => {
    expect(claudeTranscriptReason(jsonl([entry(), entry({ type: "assistant" }), { type: "summary", leafUuid: "x" }]), id, demo)).toBe(null);
  });

  it("keeps one of another working directory, another session, another entry point or none", () => {
    expect(claudeTranscriptReason(jsonl([entry(), entry({ cwd: `${demo}/sub` })]), id, demo)).toMatch(/another working directory/);
    expect(claudeTranscriptReason(jsonl([entry({ cwd: "/home/u/project" })]), id, demo)).toMatch(/another working directory/);
    expect(claudeTranscriptReason(jsonl([entry(), entry({ sessionId: ID() })]), id, demo)).toMatch(/another session/);
    expect(claudeTranscriptReason(jsonl([entry(), entry({ entrypoint: "cli" })]), id, demo)).toMatch(/another entry point/);
    expect(claudeTranscriptReason(jsonl([{ type: "summary" }]), id, demo)).toMatch(/no working directory/);
  });

  it("keeps one with a line that is no JSON object", () => {
    expect(claudeTranscriptReason(`${JSON.stringify(entry())}\n{"cut`, id, demo)).toMatch(/no JSON object/);
    expect(claudeTranscriptReason(`${JSON.stringify(entry())}\n[1]\n`, id, demo)).toMatch(/no JSON object/);
  });
});

describe("codexRolloutReason", () => {
  const demo = "/tmp/bb-livecheck-abcdef/demo";
  const id = "00000001-1111-2222-3333-444444444444";
  const parent = "00000002-1111-2222-3333-444444444444";
  const meta = (more = {}) => ({ type: "session_meta", payload: { id, cwd: demo, ...more } });
  const turn = (cwd = demo) => ({ type: "turn_context", payload: { cwd } });

  it("passes a rollout of the session whose meta and turns record a demo repository of the run", () => {
    expect(codexRolloutReason(jsonl([meta(), turn(), { type: "response_item", payload: {} }]), id, [demo], new Set([id]))).toBe(null);
    expect(codexRolloutReason(jsonl([meta({ parent_thread_id: parent }), turn()]), id, [demo], new Set([id, parent]))).toBe(null);
  });

  it("keeps one of another session, of a parent not the run's, or that starts otherwise", () => {
    expect(codexRolloutReason(jsonl([meta({ id: parent }), turn()]), id, [demo], new Set([id]))).toMatch(/no session_meta of its session/);
    expect(codexRolloutReason(jsonl([turn(), meta()]), id, [demo], new Set([id]))).toMatch(/no session_meta/);
    expect(codexRolloutReason(jsonl([meta({ parent_thread_id: parent }), turn()]), id, [demo], new Set([id]))).toMatch(/parent/);
  });

  it("keeps a worker's or a reviewer's rollout that only names a demo repository, and one with a turn elsewhere", () => {
    const worker = jsonl([
      meta({ cwd: "/home/u/bb-plugin-i18n" }),
      turn("/home/u/bb-plugin-i18n"),
      { type: "response_item", payload: { content: [{ text: `look at ${demo}` }] } },
      { type: "event_msg", payload: { cwd: demo } },
    ]);
    expect(codexRolloutReason(worker, id, [demo], new Set([id]))).toMatch(/another working directory/);
    expect(codexRolloutReason(jsonl([meta(), turn(), turn("/elsewhere")]), id, [demo], new Set([id]))).toMatch(/another working directory/);
    expect(codexRolloutReason(jsonl([meta(), turn()]), id, ["/tmp/bb-livecheck-zzzzzz/demo"], new Set([id]))).toMatch(/another working directory/);
    expect(codexRolloutReason(`${JSON.stringify(meta())}\nnot json\n`, id, [demo], new Set([id]))).toMatch(/no JSON object/);
  });
});

posix("readOwn", () => {
  it("reads a plain file, or only its first line", () => {
    const f = fixture();
    const path = put(join(f.base, "a.jsonl"), "first\nsecond\n");
    expect(readOwn(path, UID).text).toBe("first\nsecond\n");
    expect(readOwn(path, UID, { firstLine: true })).toMatchObject({ text: "first", whole: true });
    expect(readOwn(path, UID, { firstLine: true, limit: 3 })).toMatchObject({ whole: false });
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

posix("manifests", () => {
  it("writes a run's manifest into a directory of this user only, and reads it back", () => {
    const f = fixture();
    const run = makeRun(f);
    const path = writeManifest(f.manifests, run.manifest);
    expect(path).toBe(join(f.manifests, `${run.work.split("/").pop()}.json`));
    expect(statSync(f.manifests).mode & 0o777).toBe(0o700);
    expect(readManifest(path, UID).manifest).toEqual(run.manifest);
    expect(readdirSync(f.manifests)).toEqual([path.split("/").pop()]);
    expect(readManifest(join(f.manifests, "bb-livecheck-nonexx.json"), UID)).toBe(null);
  });

  it("takes only a manifest of the check: its maker, a run's directory, its demo repository, session ids", () => {
    const f = fixture();
    const { manifest, work } = makeRun(f);
    const name = `${work.split("/").pop()}.json`;
    expect(validManifest(manifest, name)).toBe(true);
    expect(validManifest(manifest, "bb-livecheck-other0.json")).toBe(false);
    const bad = [
      { tool: "someone else" },
      { work: "relative/bb-livecheck-abcdef" },
      { work: `${work}/` },
      { work: join(f.tmp, "projects"), demos: [join(f.tmp, "projects", "demo")] },
      { demos: [join(f.tmp, "elsewhere", "demo")] },
      { demos: [join(work, "demo"), "/home/u/demo"] },
      { demos: [join(work, "demo"), "/tmp/other/bb-livecheck-zzzzzz/demo"] },
      { sessions: [{ provider: "claude", id: "../../x" }] },
      { sessions: [{ provider: "gemini", id: ID() }] },
      { sessions: "all" },
      { sealed: { files: [{ path: "/a", size: 1 }] } },
      { sealed: { files: [{ path: "a", size: 1, mtimeMs: 1, dev: 1, ino: 1 }] } },
    ];
    for (const change of bad) expect(validManifest({ ...manifest, ...change })).toBe(false);
    expect(validManifest(null)).toBe(false);
    expect(validManifest([manifest])).toBe(false);
  });

  it("refuses a directory reached through a link, and a file of that name that is no manifest", () => {
    const f = fixture();
    const run = makeRun(f);
    mkdirSync(join(f.base, "real"));
    symlinkSync(join(f.base, "real"), join(f.base, "link"));
    expect(() => writeManifest(join(f.base, "link"), run.manifest)).toThrow(/through a link/);
    expect(readdirSync(join(f.base, "real"))).toEqual([]);
    mkdirSync(f.manifests, { recursive: true });
    put(manifestPath(f.manifests, run.work), "notes of someone\n");
    expect(() => writeManifest(f.manifests, run.manifest)).toThrow(/not a manifest/);
    expect(readFileSync(manifestPath(f.manifests, run.work), "utf8")).toBe("notes of someone\n");
    rmSync(manifestPath(f.manifests, run.work));
    symlinkSync(join(f.base, "real"), manifestPath(f.manifests, run.work));
    expect(readManifest(manifestPath(f.manifests, run.work), UID)).toBe(false);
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

posix("sweepSessions", () => {
  it("removes the sessions an earlier run's manifest names once that run is over, and the manifest", () => {
    const f = fixture();
    const run = save(f, makeRun(f));
    mkdirSync(join(run.project, "memory"));
    const { lines, log } = logs();
    const { removed } = sweepOf(f, { log });
    expect(removed.map(({ path }) => path).sort()).toEqual([...run.files].sort());
    for (const path of [...run.files, run.project, run.path]) expect(existsSync(path)).toBe(false);
    expect(lines).toEqual([expect.stringMatching(/^removed the agent sessions of earlier runs: 1 of Claude Code and 1 of Codex \(0\.0 MB\)$/)]);
  });

  it("never touches a session no manifest names: of a run from before the manifest, a person's, a fork", () => {
    const f = fixture();
    const run = makeRun(f);
    const legacy = makeRun(f);
    // A person's session started in the run's own demo repository, and a fork of the run's.
    const person = claudeSession(f, run.demo, ID());
    const fork = codexRollout(f, run.demo, ID(), { meta: { parent_thread_id: run.manifest.sessions[1].id } });
    save(f, run);
    sweepOf(f);
    for (const path of run.files) expect(existsSync(path)).toBe(false);
    for (const path of [...legacy.files, person, fork]) expect(existsSync(path)).toBe(true);
    // The manifest goes; the project directory stays with the person's session in it.
    expect(existsSync(run.path)).toBe(false);
    expect(readdirSync(run.project)).toEqual([person.split("/").pop()]);
  });

  it("removes the run's Codex subagents (a guardian), and theirs, but not one of another working directory", () => {
    const f = fixture();
    const run = makeRun(f);
    const parent = run.manifest.sessions[1].id;
    const subagent = { source: { subagent: { other: "guardian" } } };
    const child = ID();
    const guardian = codexRollout(f, run.demo, child, { meta: { parent_thread_id: parent, ...subagent } });
    const grandchild = codexRollout(f, run.demo, ID(), { meta: { parent_thread_id: child, ...subagent } });
    const elsewhere = codexRollout(f, "/home/u/project", ID(), { meta: { parent_thread_id: parent, ...subagent } });
    save(f, run);
    sweepOf(f);
    for (const path of [...run.files, guardian, grandchild]) expect(existsSync(path)).toBe(false);
    expect(existsSync(elsewhere)).toBe(true);
  });

  it("waits while the run is alive, its directory is there, or it was seen in the last day", () => {
    const f = fixture();
    const alive = makeRun(f);
    alive.manifest.pid = process.pid;
    alive.manifest.pidStart = startOf(process.pid);
    save(f, alive);
    const there = save(f, makeRun(f, { there: true }));
    const recent = save(f, makeRun(f, { written: NOW - 3 * 3600000 }), { seen: NOW - 3600000 });
    const { lines, log } = logs();
    sweepSessions({ env: f.env, home: f.home, now: NOW, processes: () => [], environ: () => null, log });
    for (const run of [alive, there, recent]) for (const path of [...run.files, run.path]) expect(existsSync(path)).toBe(true);
    const said = lines.join("\n");
    expect(said).toMatch(/left the agent sessions of 3 earlier run\(s\) for now/);
    expect(said).toMatch(/its run is still alive/);
    expect(said).toMatch(/its run's directory is still there/);
    expect(said).toMatch(/its run was seen less than/);
  });

  it("waits while a process uses the run's directory, even removed, or carries its mark, or none can be listed", () => {
    const f = fixture();
    const run = save(f, makeRun(f));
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
    for (const path of [...run.files, run.path]) expect(existsSync(path)).toBe(true);
  });

  it("keeps a session that changed after its run ended, and the manifest with it", () => {
    const f = fixture();
    const run = save(f, makeRun(f));
    appendFileSync(run.files[0], jsonl([{ type: "user", cwd: run.demo, sessionId: run.manifest.sessions[0].id, entrypoint: "sdk-cli" }]));
    setTime(run.files[0], LONG_AGO - 600000);
    const { lines, log } = logs();
    sweepOf(f, { log });
    expect(existsSync(run.files[0])).toBe(true);
    expect(existsSync(run.files[1])).toBe(false);
    expect(existsSync(run.path)).toBe(true);
    expect(lines.join("\n")).toMatch(/left 1 agent session\(s\) of earlier runs: 1: changed after its run ended/);
  });

  it("takes a killed run's sessions (no seal) only when they changed before it was last seen", () => {
    const f = fixture();
    const old = save(f, makeRun(f), { sealed: false, seen: LONG_AGO });
    const later = makeRun(f, { written: LONG_AGO + SLACK_MS + 60000 });
    save(f, later, { sealed: false, seen: LONG_AGO });
    sweepOf(f);
    for (const path of [...old.files, old.path]) expect(existsSync(path)).toBe(false);
    for (const path of [...later.files, later.path]) expect(existsSync(path)).toBe(true);
  });

  it("keeps a session of another working directory, session or entry point, or with a directory of its own", () => {
    const f = fixture();
    const run = makeRun(f, { claude: 4, codex: 0 });
    const [moved, other, resumed, sidecar] = run.manifest.sessions.map(({ id }) => id);
    const entry = (id, more = {}) => ({ type: "user", cwd: run.demo, sessionId: id, entrypoint: "sdk-cli", ...more });
    put(run.files[0], jsonl([entry(moved), entry(moved, { cwd: "/home/u" })]), LONG_AGO - 600000);
    put(run.files[1], jsonl([entry(other), entry(ID())]), LONG_AGO - 600000);
    put(run.files[2], jsonl([entry(resumed), entry(resumed, { entrypoint: "cli" })]), LONG_AGO - 600000);
    put(join(run.project, sidecar, "subagents", "agent.jsonl"), "{}\n");
    save(f, run);
    const { lines, log } = logs();
    sweepOf(f, { log });
    for (const path of run.files) expect(existsSync(path)).toBe(true);
    expect(existsSync(run.path)).toBe(true);
    const said = lines.join("\n");
    for (const reason of ["another working directory", "another session", "another entry point", "a directory of the session"]) {
      expect(said).toContain(reason);
    }
  });

  it("follows CLAUDE_CONFIG_DIR, CODEX_HOME and XDG_CACHE_HOME", () => {
    const f = fixture();
    f.env.CLAUDE_CONFIG_DIR = join(f.base, "claude");
    f.env.CODEX_HOME = join(f.base, "codex");
    f.env.XDG_CACHE_HOME = join(f.base, "cache");
    f.projects = join(f.base, "claude", "projects");
    f.sessions = join(f.base, "codex", "sessions");
    f.manifests = manifestDir(f.env, f.home);
    const run = makeRun(f);
    // What would be there without them stays.
    const home = { ...f, projects: join(f.home, ".claude", "projects"), sessions: join(f.home, ".codex", "sessions") };
    const homeFiles = [claudeSession(home, run.demo, run.manifest.sessions[0].id), codexRollout(home, run.demo, run.manifest.sessions[1].id)];
    save(f, run);
    sweepOf(f);
    for (const path of run.files) expect(existsSync(path)).toBe(false);
    for (const path of homeFiles) expect(existsSync(path)).toBe(true);
  });

  it("follows no link to a CLI's directory, nor on the way there, with a trailing slash too", () => {
    const f = fixture();
    const run = save(f, makeRun(f));
    renameSync(join(f.home, ".claude"), join(f.base, "claude-real"));
    symlinkSync(join(f.base, "claude-real"), join(f.base, "claude-link"));
    mkdirSync(join(f.base, "real"));
    renameSync(join(f.home, ".codex"), join(f.base, "real", "codex"));
    symlinkSync(join(f.base, "real"), join(f.base, "link"));
    for (const env of [
      { CLAUDE_CONFIG_DIR: join(f.base, "claude-link"), CODEX_HOME: join(f.base, "link", "codex") },
      { CLAUDE_CONFIG_DIR: `${join(f.base, "claude-link")}/`, CODEX_HOME: `${join(f.base, "link", "codex")}/` },
    ]) {
      const { lines, log } = logs();
      sweepOf({ ...f, env }, { log });
      expect(lines.join("\n")).toMatch(/Claude Code: .* reached through a link.*Codex: .* reached through a link/);
    }
    expect(readdirSync(join(f.base, "claude-real", "projects"))).toHaveLength(1);
    expect(readdirSync(join(f.base, "real", "codex", "sessions"))).toHaveLength(1);
    expect(existsSync(run.path)).toBe(true);
  });

  it("follows no link to a project directory, a day of Codex or a session file", () => {
    const f = fixture();
    const run = save(f, makeRun(f));
    renameSync(run.project, join(f.base, "project-real"));
    symlinkSync(join(f.base, "project-real"), run.project);
    const day = dirname(run.files[1]);
    renameSync(day, join(f.base, "day-real"));
    symlinkSync(join(f.base, "day-real"), day);
    sweepOf(f);
    expect(readdirSync(join(f.base, "project-real"))).toHaveLength(1);
    expect(readdirSync(join(f.base, "day-real"))).toHaveLength(1);

    const g = fixture();
    const linked = save(g, makeRun(g));
    const target = put(join(g.base, "elsewhere.jsonl"), readFileSync(linked.files[0], "utf8"));
    rmSync(linked.files[0]);
    symlinkSync(target, linked.files[0]);
    sweepOf(g);
    expect(existsSync(target)).toBe(true);
    expect(lstatSync(linked.files[0]).isSymbolicLink()).toBe(true);
  });

  it("does not take a manifest directory reached through a link, nor what is no manifest in it", () => {
    const f = fixture();
    const run = save(f, makeRun(f));
    renameSync(f.manifests, join(f.base, "manifests-real"));
    symlinkSync(join(f.base, "manifests-real"), f.manifests);
    const { lines, log } = logs();
    sweepOf(f, { log });
    expect(lines.join("\n")).toMatch(/through a link/);
    for (const path of run.files) expect(existsSync(path)).toBe(true);

    const g = fixture();
    mkdirSync(g.manifests, { recursive: true });
    put(join(g.manifests, "bb-livecheck-abcdef.json"), "{}\n");
    put(join(g.manifests, "notes.json"), "{}\n");
    const second = logs();
    sweepOf(g, { log: second.log });
    expect(second.lines.join("\n")).toMatch(/bb-livecheck-abcdef\.json is no manifest/);
    expect(readdirSync(g.manifests).sort()).toEqual(["bb-livecheck-abcdef.json", "notes.json"]);
  });

  it("looks only at Codex's days around the run", () => {
    const f = fixture();
    const run = makeRun(f, { codex: 0 });
    const id = ID();
    run.manifest.sessions.push({ provider: "codex", id });
    const far = codexRollout(f, run.demo, id, { written: LONG_AGO - 30 * DAY });
    save(f, run);
    sweepOf(f);
    expect(existsSync(far)).toBe(true);
    expect(existsSync(run.files[0])).toBe(false);
  });

  it("lists what it would remove and removes nothing with dryRun", () => {
    const f = fixture();
    const run = save(f, makeRun(f));
    const { lines, log } = logs();
    const { removed } = sweepOf(f, { dryRun: true, log });
    expect(removed).toHaveLength(2);
    for (const path of [...run.files, run.path]) expect(existsSync(path)).toBe(true);
    expect(lines).toEqual([expect.stringMatching(/^would remove the agent sessions of earlier runs/)]);
  });

  it("never throws, and says so in one line", () => {
    const f = fixture();
    save(f, makeRun(f));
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

posix("sealManifest and removeRunSessions", () => {
  it("removes this run's sessions once its directory is gone, as sealed, and its manifest", () => {
    const f = fixture();
    const run = makeRun(f, { there: true, written: NOW - 600000 });
    run.manifest.started = new Date(NOW - 3600000).toISOString();
    writeManifest(f.manifests, run.manifest);
    const sealed = sealManifest(run.manifest, { env: f.env, home: f.home, now: NOW });
    expect(sealed.sealed.files.map(({ path }) => path).sort()).toEqual([...run.files].sort());
    rmSync(run.work, { recursive: true });
    const { lines, log } = logs();
    const { removed } = removeRunSessions(sealed, { env: f.env, home: f.home, now: NOW, log });
    expect(removed).toHaveLength(2);
    for (const path of [...run.files, run.project, manifestPath(f.manifests, run.work)]) expect(existsSync(path)).toBe(false);
    expect(lines).toEqual(["removed the agent sessions of this run: 1 of Claude Code and 1 of Codex (0.0 MB)"]);
  });

  it("removes nothing while the run's directory is there", () => {
    const f = fixture();
    const run = makeRun(f, { there: true, written: NOW - 600000 });
    const sealed = sealManifest(run.manifest, { env: f.env, home: f.home, now: NOW });
    const { lines, log } = logs();
    removeRunSessions(sealed, { env: f.env, home: f.home, now: NOW, log });
    for (const path of run.files) expect(existsSync(path)).toBe(true);
    expect(lines).toEqual([`the agent sessions of ${run.work} stay: the directory is still there`]);
  });

  it("keeps a session that changed after the seal, and says when none of the sessions was found", () => {
    const f = fixture();
    const run = makeRun(f, { written: NOW - 600000 });
    const sealed = sealManifest(run.manifest, { env: f.env, home: f.home, now: NOW });
    appendFileSync(run.files[1], "{}\n");
    removeRunSessions(sealed, { env: f.env, home: f.home, now: NOW });
    expect(existsSync(run.files[0])).toBe(false);
    expect(existsSync(run.files[1])).toBe(true);

    const g = fixture();
    const none = makeRun(g, { written: NOW - 600000 });
    for (const path of none.files) rmSync(path);
    const { lines, log } = logs();
    removeRunSessions(sealManifest(none.manifest, { env: g.env, home: g.home, now: NOW }), { env: g.env, home: g.home, now: NOW, log });
    expect(lines).toEqual(["none of this run's 2 agent session(s) found"]);
  });

  it("never throws: a manifest that is none, or a seal that cannot be written", () => {
    const f = fixture();
    expect(removeRunSessions({ tool: TOOL }, { env: f.env, home: f.home })).toEqual({ removed: [], kept: [] });
    const run = makeRun(f);
    put(f.manifests, "a file where the directory would be\n");
    const { lines, log } = logs();
    expect(sealManifest(run.manifest, { env: f.env, home: f.home, log })).toBe(null);
    expect(lines).toEqual([expect.stringMatching(/^the manifest of this run's agent sessions not sealed: /)]);
  });
});

describe("describeSessions", () => {
  it("counts sessions per CLI and their size", () => {
    const files = [
      { provider: "claude", stat: { size: 600000 } },
      { provider: "claude", stat: { size: 400000 } },
      { provider: "codex", stat: { size: 250000 } },
    ];
    expect(describeSessions(files)).toBe("2 of Claude Code and 1 of Codex (1.3 MB)");
    expect(describeSessions(files.slice(2))).toBe("1 of Codex (0.3 MB)");
  });
});

describe("parseWorktrees, metaVersions and worktreeVersions", () => {
  it("reads the paths of git worktree list --porcelain -z", () => {
    const output = "worktree /a\0HEAD 1\0branch refs/heads/main\0\0worktree /b c\0HEAD 2\0detached\0\0";
    expect(parseWorktrees(output)).toEqual(["/a", "/b c"]);
  });

  it("gives the bb versions of their meta.json; a gone one counts for none, an unreadable one makes it unknown", () => {
    const files = { "/a/dict/source/meta.json": '{"bbApp":"0.52.0"}', "/b/dict/source/meta.json": '{"bbApp":"0.53.0"}' };
    const read = (path) => {
      if (path in files) return files[path];
      if (path.startsWith("/bad")) throw Object.assign(new Error("denied"), { code: "EACCES" });
      throw Object.assign(new Error("gone"), { code: "ENOENT" });
    };
    expect([...metaVersions(["/a", "/b", "/gone"], read)]).toEqual(["0.52.0", "0.53.0"]);
    expect(metaVersions(["/a", "/bad"], read)).toBe(null);
    expect(metaVersions(["/a", "/c"], (path) => (path.startsWith("/c") ? "{" : read(path)))).toBe(null);
  });

  it("knows them only when the checkout is one of the worktrees", () => {
    const read = (path) => (path.startsWith("/a/") || path.startsWith("/b/") ? '{"bbApp":"0.52.0"}' : "{}");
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

posix("pruneBbApps", () => {
  const prune = (cache, options = {}) => pruneBbApps({ cache, keep: new Set(["0.52.0"]), now: NOW, processes: () => [], ...options });

  it("removes the versions no worktree checks, and leaves the kept ones, the toolchain and everything else", async () => {
    const f = fixture();
    const cache = join(f.base, "cache");
    const old = bbApp(cache, "0.50.1");
    const kept = bbApp(cache, "0.52.0");
    put(join(cache, "toolchain-0.28.2", "marker"), "x", LONG_AGO);
    put(join(cache, "sessions", "bb-livecheck-abcdef.json"), "{}", LONG_AGO);
    put(join(cache, "notes.txt"), "mine", LONG_AGO);
    const { lines, log } = logs();
    const { removed } = await prune(cache, { log });
    expect(removed.map(({ version }) => version)).toEqual(["0.50.1"]);
    expect(existsSync(old)).toBe(false);
    expect(readdirSync(cache).sort()).toEqual(["bb-app-0.52.0", "notes.txt", "sessions", "toolchain-0.28.2"]);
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

  it("keeps one in use, the one --bb-app names (through a link too), and one whose lock another run holds", async () => {
    const f = fixture();
    const cache = join(f.base, "cache");
    const used = bbApp(cache, "0.47.0");
    const given = bbApp(cache, "0.46.0");
    const locked = bbApp(cache, "0.45.0");
    symlinkSync(given, join(f.base, "given"));
    mkdirSync(join(cache, ".bb-app-0.45.0.lock"));
    writeFileSync(join(cache, ".bb-app-0.45.0.lock", "owner"), `${process.pid} token\n`);
    const { kept } = await prune(cache, {
      processes: () => [{ pid: 9, args: ["node", join(used, "node_modules", "bb-app", "dist", "bb-app.js")], cwd: "/" }],
      keepPaths: [join(f.base, "given", "node_modules", "bb-app")],
    });
    expect(Object.fromEntries(kept.map(({ version, reason }) => [version, reason]))).toEqual({
      "0.47.0": "in use by pid 9",
      "0.46.0": "this run uses it",
      "0.45.0": "another run holds its lock",
    });
    for (const dir of [used, given, locked]) expect(existsSync(dir)).toBe(true);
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

  it("removes nothing with dryRun, and what an earlier removal left moved aside", async () => {
    const f = fixture();
    const cache = join(f.base, "cache");
    const old = bbApp(cache, "0.50.1");
    put(join(cache, ".bb-app-0.40.0.removing-0123abcd", "node_modules", "x"), "x");
    const { removed } = await prune(cache, { dryRun: true });
    expect(removed.map(({ version }) => version)).toEqual(["0.50.1"]);
    expect(existsSync(old)).toBe(true);
    await prune(cache);
    expect(readdirSync(cache)).toEqual([]);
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
  });
});
