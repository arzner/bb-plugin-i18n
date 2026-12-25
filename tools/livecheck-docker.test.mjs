import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { describe, expect, it } from "vitest";

import { IMAGE, hostAddresses, plan, runArgs } from "./livecheck-docker.mjs";

const meta = { bbApp: "0.51.0" };

describe("plan", () => {
  it("targets the bb version of meta.json and always skips the agent threads", () => {
    const planned = plan([], { cwd: "/repo", meta });
    expect(planned.tag).toBe(`${IMAGE}:bb-0.51.0`);
    expect(planned.out).toBe("/repo/livecheck-report-docker");
    expect(planned.args).toEqual(["--no-threads", "--bb-version", "0.51.0", "--out", "/out"]);
    expect(planned.mounts).toEqual([{ source: "/repo/livecheck-report-docker", target: "/out", readOnly: false }]);
  });

  it("builds another image for --bb-version", () => {
    const planned = plan(["--bb-version", "0.52.1"], { cwd: "/repo", meta });
    expect(planned.tag).toBe(`${IMAGE}:bb-0.52.1`);
    expect(planned.args).toContain("0.52.1");
  });

  it("mounts --out and --shots and passes them as container paths", () => {
    const planned = plan(["--out", "/tmp/w/live", "--shots", "screenshots", "--locale", "de"], {
      cwd: "/repo",
      meta,
    });
    expect(planned.mounts.map(({ source, target }) => `${source}:${target}`)).toEqual([
      "/tmp/w/live:/out",
      "/repo/screenshots:/shots",
    ]);
    expect(planned.args).toEqual([
      "--no-threads", "--bb-version", "0.51.0", "--out", "/out", "--shots", "/shots", "--locale", "de",
    ]);
  });

  it("passes the popover pass's mode on (#132)", () => {
    expect(plan(["--popovers", "off", "--locale", "ru"], { meta }).args).toEqual([
      "--no-threads", "--bb-version", "0.51.0", "--out", "/out", "--locale", "ru", "--popovers", "off",
    ]);
    expect(plan([], { meta }).args).not.toContain("--popovers");
  });

  it("passes routes after --, so that the check never reads them as options", () => {
    expect(plan(["/settings", "/automations"], { meta }).args.slice(-3)).toEqual(["--", "/settings", "/automations"]);
    const planned = plan(["--", "--keep", "--locale"], { meta });
    expect(planned.args.slice(-3)).toEqual(["--", "--keep", "--locale"]);
    // The inner parse (same options as tools/livecheck.mjs) sees routes, not options.
    const inner = parseArgs({
      args: planned.args,
      allowPositionals: true,
      options: {
        "no-threads": { type: "boolean" },
        "bb-version": { type: "string" },
        out: { type: "string" },
        keep: { type: "boolean" },
        locale: { type: "string" },
      },
    });
    expect(inner.values.keep).toBeUndefined();
    expect(inner.values.locale).toBeUndefined();
    expect(inner.positionals).toEqual(["--keep", "--locale"]);
  });

  it("accepts --no-threads without passing it twice", () => {
    expect(plan(["--no-threads"], { meta }).args.filter((arg) => arg === "--no-threads")).toHaveLength(1);
  });

  it("refuses options that need the host", () => {
    expect(() => plan(["--base", "http://127.0.0.1:39886"], { meta })).toThrow(/--base/);
    expect(() => plan(["--bb-app", "/x"], { meta })).toThrow(/--bb-app/);
    expect(() => plan(["--keep"], { meta })).toThrow(/--keep/);
  });

  it("refuses a port that collides with the working bb's ports", () => {
    expect(() => plan(["--port", "38886"], { meta })).toThrow(/38886/);
    expect(() => plan(["--port", "38887"], { meta })).toThrow(/38886/);
    expect(() => plan(["--port", "38885"], { meta })).toThrow(/38886/);
    expect(plan(["--port", "40886"], { meta }).args).toContain("40886");
  });

  it("refuses a version that is not one", () => {
    expect(() => plan(["--bb-version", "latest"], { meta })).toThrow(/invalid bb version/);
    expect(() => plan([], { meta: {} })).toThrow(/invalid bb version/);
  });
});

describe("hostAddresses", () => {
  it("lists every address but loopback and IPv6 link-local", () => {
    const addresses = hostAddresses({
      lo: [
        { address: "127.0.0.1", family: "IPv4", internal: true },
        { address: "::1", family: "IPv6", internal: true },
      ],
      eth0: [
        { address: "192.168.86.63", family: "IPv4", internal: false },
        { address: "fe80::1", family: "IPv6", internal: false },
      ],
      wg0: [
        { address: "192.168.143.49", family: "IPv4", internal: false },
        { address: "fdef:c0::1", family: "IPv6", internal: false },
      ],
      docker0: [{ address: "172.17.0.1", family: "IPv4", internal: false }],
    });
    expect(addresses).toEqual(["192.168.86.63", "192.168.143.49", "fdef:c0::1", "172.17.0.1"]);
  });
});

describe("runArgs", () => {
  const args = runArgs(plan(["--out", "/tmp/out"], { meta }), {
    uid: 1000,
    gid: 1000,
    block: ["192.168.143.49", "172.17.0.1"],
    name: "lc",
  });

  it("publishes no port and stays off the host network", () => {
    expect(args.some((arg) => /^(-p|--publish|--publish-all|-P)$/.test(arg))).toBe(false);
    expect(args.some((arg) => /^--net(work)?(=|$)/.test(arg))).toBe(false);
  });

  it("mounts the checkout read-only and only the output writable", () => {
    const mounts = args.filter((_, i) => args[i - 1] === "--mount");
    expect(mounts).toHaveLength(2);
    expect(mounts[0]).toMatch(/target=\/src,readonly$/);
    expect(mounts[1]).toBe("type=bind,source=/tmp/out,target=/out");
  });

  it("runs the image ID of its own build when given one", () => {
    const own = runArgs(plan([], { meta }), { image: "sha256:abc", uid: 1, gid: 1, block: [], name: "x" });
    expect(own.slice(-6)[0]).toBe("sha256:abc");
  });

  it("hands the host addresses and user to the entrypoint", () => {
    expect(args).toContain("LIVECHECK_BLOCK=192.168.143.49 172.17.0.1");
    expect(args).toContain("LIVECHECK_UID=1000");
    expect(args.slice(-6)).toEqual([`${IMAGE}:bb-0.51.0`, "--no-threads", "--bb-version", "0.51.0", "--out", "/out"]);
  });
});

describe("the CJK font of the image and of CI (#417)", () => {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const read = (path) => readFileSync(join(root, path), "utf8");
  const PIN = ".github/actions/cjk-font/fonts-noto-cjk.env";
  const pin = read(PIN);
  const values = (key) => [...pin.matchAll(new RegExp(`^${key}=(.*)$`, "gm"))].map((match) => match[1]);
  const [version] = values("VERSION");
  const [sha256] = values("SHA256");

  it("is pinned once, by a version and a SHA-256", () => {
    expect(values("VERSION")).toHaveLength(1);
    expect(values("SHA256")).toHaveLength(1);
    expect(version).toMatch(/^[0-9]+:[0-9A-Za-z.+~-]+$/);
    expect(sha256).toMatch(/^[0-9a-f]{64}$/);
  });

  it("is read from that one place by CI's action and by the image, which repeat neither", () => {
    const action = read(".github/actions/cjk-font/action.yml");
    const dockerfile = read("docker/livecheck/Dockerfile");
    expect(action).toContain('PIN="$GITHUB_ACTION_PATH/fonts-noto-cjk.env"');
    expect(dockerfile).toContain(`COPY ${PIN} /opt/livecheck/fonts-noto-cjk.env`);
    for (const text of [action, dockerfile]) {
      expect(text).not.toContain(version.split(":")[1]);
      expect(text).not.toContain(sha256.slice(0, 16));
    }
    // The build context lets the pin in.
    expect(read("docker/livecheck/Dockerfile.dockerignore").split("\n")).toContain(`!${PIN}`);
  });

  it("is not Debian's in the image: apt installs no fonts-noto-cjk, dpkg the pinned file", () => {
    const dockerfile = read("docker/livecheck/Dockerfile");
    const aptInstalls = dockerfile.split("\n").filter((line) => /apt-get install/.test(line));
    expect(aptInstalls.length).toBeGreaterThan(0);
    for (const line of aptInstalls) expect(line).not.toMatch(/fonts-noto-cjk/);
    expect(dockerfile).toMatch(/dpkg -i "\$deb"/);
    expect(dockerfile).toMatch(/sha256sum --check --quiet --strict/);
    expect(dockerfile).toMatch(/dpkg-query -W -f '\$\{Version\}' fonts-noto-cjk\)" = "\$version"/);
  });
});

describe("bb's plugin build toolchain in the image (#425)", () => {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const read = (path) => readFileSync(join(root, path), "utf8");
  const dockerfile = read("docker/livecheck/Dockerfile");

  it("is installed by tools/livecheck-toolchain.mjs into LIVECHECK_TOOLCHAINS, after bb-app and before the plugin's dependencies", () => {
    const at = (text) => dockerfile.indexOf(text);
    expect(dockerfile).toContain("ENV LIVECHECK_TOOLCHAINS=/opt/livecheck/toolchains");
    expect(dockerfile).toContain("COPY tools/livecheck-toolchain.mjs tools/livecheck-lock.mjs /opt/livecheck/tools/");
    expect(dockerfile).toMatch(/node \/opt\/livecheck\/tools\/livecheck-toolchain\.mjs --bb-app "\$\(npm root -g\)\/bb-app" \|\| status=\$\?/);
    // A bb the seed does not know (exit code 3) still builds; a failed install does not.
    expect(dockerfile).toContain('[ "$status" = 0 ] || [ "$status" = 3 ]');
    expect(at('npm install -g "bb-app@')).toBeGreaterThan(-1);
    expect(at('npm install -g "bb-app@')).toBeLessThan(at("livecheck-toolchain.mjs --bb-app"));
    expect(at("livecheck-toolchain.mjs --bb-app")).toBeLessThan(at("npm ci"));
  });

  it("downloads with CI's retry script, which the build context lets in with the toolchain script", () => {
    const ignore = read("docker/livecheck/Dockerfile.dockerignore").split("\n");
    expect(ignore).toContain("!tools/livecheck-toolchain.mjs");
    expect(ignore).toContain("!.github/scripts/retry.sh");
    expect(dockerfile).toContain("COPY .github/scripts/retry.sh /opt/livecheck/retry.sh");
    expect(dockerfile).toMatch(/bash \/opt\/livecheck\/retry\.sh \d+ npm install -g "bb-app@/);
    expect(dockerfile).toMatch(/bash \/opt\/livecheck\/retry\.sh \d+ npm ci /);
  });

  it("needs nothing but Node's own modules and its lock, as the image runs it before npm ci", () => {
    const importsOf = (path) => [...read(path).matchAll(/^import [^;]* from "([^"]+)";$/gm)].map((match) => match[1]);
    const imports = importsOf("tools/livecheck-toolchain.mjs");
    expect(imports.length).toBeGreaterThan(0);
    expect(imports.filter((name) => !name.startsWith("node:"))).toEqual(["./livecheck-lock.mjs"]);
    const lock = importsOf("tools/livecheck-lock.mjs");
    expect(lock.length).toBeGreaterThan(0);
    for (const name of lock) expect(name).toMatch(/^node:/);
    // The image copies both, and the build context lets both in.
    expect(dockerfile).toContain("COPY tools/livecheck-toolchain.mjs tools/livecheck-lock.mjs /opt/livecheck/tools/");
    expect(read("docker/livecheck/Dockerfile.dockerignore").split("\n")).toContain("!tools/livecheck-lock.mjs");
  });
});
