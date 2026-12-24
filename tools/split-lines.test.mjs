import ts from "typescript";
import { describe, expect, it } from "vitest";

import { linesOf, MAX_VARIANTS, piecesOf } from "./split-lines.mjs";

const parse = (source) => ts.createSourceFile("chunk.js", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
const lines = (source) => linesOf(parse(source));
const VALUE = { value: true };

describe("linesOf", () => {
  it("reads a paragraph's texts and values in order", () => {
    // bb 0.52's ToolsView: a plugin update that waits for a compatible version.
    expect(
      lines("let h=(0,$.jsxs)(`p`,{className:`text-xs`,children:[`Keep using `,r.version,` and check again.`]});"),
    ).toEqual([["Keep using ", VALUE, " and check again."]]);
  });

  it("keeps a single text or a single value out: no split line", () => {
    expect(lines("let a=(0,$.jsx)(`p`,{children:`Saved.`}),b=(0,$.jsx)(`p`,{children:n});")).toEqual([]);
    // Whitespace beside a value is no second part.
    expect(lines("let a=(0,$.jsx)(`p`,{children:[` `,n]});")).toEqual([]);
  });

  it("follows a variable through the React compiler's cache into a fragment and a link", () => {
    // bb 0.52's first-run sign-in hint (OnboardingFirstRun `bn`), shortened.
    const source = [
      "function bn(e){let t=(0,Z.c)(20),a=e.url,l;",
      "let d=l??`your browser`,f;t[7]!==d?(f=(0,$.jsx)(Ne,{href:a,children:d}),t[7]=d,t[10]=f):f=t[10];let p=f,m;",
      "t[11]!==p?(m=l===null?(0,$.jsxs)($.Fragment,{children:[`in `,p]}):(0,$.jsxs)($.Fragment,{children:[`on `,p]}),t[13]=m):m=t[13];let h=m;",
      "let e2;return t[16]===h?e2=t[17]:(e2=(0,$.jsxs)($.Fragment,{children:[`Sign in `,h,`.`]}),t[17]=e2),e2}",
    ].join("");
    const found = lines(source);
    const link = (text) => ({ tag: "*", href: true, children: [text] });
    expect(found).toContainEqual(["Sign in ", "in ", link(VALUE), "."]);
    expect(found).toContainEqual(["Sign in ", "on ", link("your browser"), "."]);
    expect(found).toContainEqual(["Sign in ", "on ", link(VALUE), "."]);
  });

  it("reads a component's own line inside an inline element", () => {
    expect(lines("q(`span`,{children:[`Press `,q(Button,{children:[`Retry `,n]})]})")).toEqual([
      ["Press ", VALUE],
      ["Retry ", VALUE],
    ]);
  });

  it("reads a catch clause's parameter as a value, not an outer namesake", () => {
    const source = "function f(){let e=`saved`;try{}catch(e){return q(`p`,{children:[`Error: `,e]})}}";
    expect(lines(source)).toEqual([["Error: ", VALUE]]);
  });

  it("follows a variable through the cache only, not through any array's element", () => {
    const source = [
      "function f(t0,hosts){let t=(0,Z.c)(4),h=hosts[0];if(!hosts.length)h=`your browser`;",
      "let p;t[0]===h?p=t[1]:(p=q(`p`,{children:[`Open `,h]}),t[1]=p);return p}",
    ].join("");
    expect(lines(source)).toEqual([
      ["Open ", VALUE],
      ["Open ", "your browser"],
    ]);
  });

  it("follows variables in a conditional's branches", () => {
    // bb 0.52's worktree picker: `yo = L === null ? qa : Qa` with `qa = "Branch from:"`.
    const source = "function f(e){let a=`your browser`,b=`the terminal`,h=e?a:b;return q(`p`,{children:[`Open `,h]})}";
    expect(lines(source)).toEqual([
      ["Open ", "your browser"],
      ["Open ", "the terminal"],
    ]);
  });

  it("keeps a parameter's own value beside what the function assigns it", () => {
    expect(lines("function f(h){if(!h)h=`your browser`;return q(`p`,{children:[`Open `,h]})}")).toEqual([
      ["Open ", VALUE],
      ["Open ", "your browser"],
    ]);
  });

  it("takes only the compiler's runtime for the cache, not a parameter named c", () => {
    const source = "function f(c){let hosts=c(2),h=hosts[0];if(!h)h=`your browser`;return q(`p`,{children:[`Open `,h]})}";
    expect(lines(source)).toEqual([
      ["Open ", VALUE],
      ["Open ", "your browser"],
    ]);
  });

  it("takes a destructured parameter's own value too, and no parameter's `c` for the cache", () => {
    expect(lines("function f({h}){if(!h)h=`your browser`;return q(`p`,{children:[`Open `,h]})}")).toEqual([
      ["Open ", VALUE],
      ["Open ", "your browser"],
    ]);
    const source = "function f(api){let hosts=api.c(2),h=hosts[0];if(!h)h=`your browser`;return q(`p`,{children:[`Open `,h]})}";
    expect(lines(source)).toEqual([
      ["Open ", VALUE],
      ["Open ", "your browser"],
    ]);
  });

  it("reads a router's link (`to`) as a link", () => {
    // bb 0.52's Settings → Mobile without a route (AddMachineDialog).
    expect(lines("(0,G.jsxs)(`p`,{children:[`Set one up in`,` `,(0,G.jsx)(t,{to:y({section:`machines`}),children:`Settings → Machines`}),`.`]})")).toEqual([
      ["Set one up in", " ", { tag: "*", href: true, children: ["Settings → Machines"] }, "."],
    ]);
  });

  it("reads a text a callback takes from its outer function", () => {
    // bb 0.52's thread-detail: the plugin form's fallback, `S` the button's label.
    const source =
      "function f(i){let S=i===`plugin`?`Cancel`:`Stop turn`,w=()=>(0,Q.jsxs)(`p`,{children:[`The plugin form crashed. `,S,` to continue.`]});return w}";
    expect(lines(source)).toEqual([
      ["The plugin form crashed. ", "Cancel", " to continue."],
      ["The plugin form crashed. ", "Stop turn", " to continue."],
    ]);
  });

  it("reads a name where its own declaration is, not a namesake in a sibling block", () => {
    // Minified code reuses `c` in two blocks of one function (bb 0.52's ToolsView, a marketplace's line).
    const source = [
      "function f(n){let t=(0,Z.c)(3);{let c;t[1]===n?c=t[2]:(c=(0,$.jsx)(`span`,{children:n.name}),t[2]=c);",
      "let u=(0,$.jsxs)(`p`,{children:[`Listed by`,` `,c,`.`]})}",
      "{let c=n.ok?null:`gone`}}",
    ].join("");
    expect(lines(source)).toEqual([["Listed by", " ", { tag: "span", children: [VALUE] }, "."]]);
  });

  it("keeps inline elements in the line and ends it at a block or a component", () => {
    const source = [
      "let a=(0,$.jsxs)(`p`,{children:[`Its`,` `,(0,$.jsx)(`span`,{className:`font-semibold`,children:c}),` will go.`]});",
      // A component without an address (a button) is a value of the line; its own children are a line of their own.
      "let b=(0,$.jsxs)(`p`,{children:[`Press `,(0,$.jsxs)(Button,{children:[`Retry `,n]}),` now.`]});",
      // A block inside is a value too.
      "let c=(0,$.jsxs)(`div`,{children:[`Heading`,(0,$.jsxs)(`p`,{children:[`Body `,n]})]});",
    ].join("\n");
    expect(lines(source)).toEqual([
      ["Its", " ", { tag: "span", children: [VALUE] }, " will go."],
      ["Press ", VALUE, " now."],
      ["Retry ", VALUE],
      ["Heading", VALUE],
      ["Body ", VALUE],
    ]);
  });

  it("reads a plugin's jsx under any name, and a branch of `&&` as a variant", () => {
    // The push-notifications plugin's hint (bb 0.52), `q` its jsxs.
    expect(lines('m?null:q("p",{className:"text-muted-foreground",children:["Enable ",s," notifications above."]})')).toEqual([
      ["Enable ", VALUE, " notifications above."],
    ]);
    expect(lines("q(`p`,{children:[`Hub `,a&&`on`,` · `,n]})")).toEqual([
      ["Hub ", " · ", VALUE],
      ["Hub ", "on", " · ", VALUE],
    ]);
  });

  it("stops at MAX_VARIANTS variants", () => {
    const choice = "x?`a`:`b`";
    const source = `q(\`p\`,{children:[${Array.from({ length: 6 }, () => choice).join(",")},n]})`;
    expect(lines(source)).toHaveLength(MAX_VARIANTS);
  });
});

describe("piecesOf", () => {
  it("lists a line's texts at any depth", () => {
    expect(piecesOf(["Sign in ", "on ", { tag: "*", href: true, children: ["your browser"] }, VALUE, "."])).toEqual([
      "Sign in ",
      "on ",
      "your browser",
      ".",
    ]);
  });
});
