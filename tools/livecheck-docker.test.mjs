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
