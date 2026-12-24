import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import ts from "typescript";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  CAPABILITY_DETAIL,
  CARD_ROW_DETAIL,
  CARD_ROW_LABEL,
  CARD_ROW_VALUE,
  CLI_COMMAND_SUMMARY,
  extract,
  extractSnapshot,
  extractTemplates,
  importsOf,
  isPlaceLineText,
  isSvgPath,
  looksLikePhrase,
  isToolDescriptionText,
  looksLikeText,
  main,
  MAX_LENGTH,
  MAX_TOOL_DESCRIPTION_LENGTH,
  templateOf,
} from "./extract-strings.mjs";
import { tierOf } from "./snapshot.mjs";

describe("looksLikeText", () => {
  it.each([
    "Settings",
    "New thread",
    "Couldn't load surrounding context.",
    "Search title, project, or message…",
    "and more",
    "Takes effect from the next message; existing rows keep their titles.",
    // A percent sign before a word is prose, not a format specifier (#338).
    "On a model with a smaller window the size is at most 70% of the window.",
    "Up to 30%off on every plan",
    // Not SVG path data (#355): a command without a number, a letter that
    // is no command, an e that is no exponent.
    "M1 Mac",
    "M1 Max",
    "M1 Pro v2",
    "M1 EC2",
  ])("keeps %j", (value) => {
    expect(looksLikeText(value)).toBe(true);
  });

  it("reads an agent tool's description up to MAX_TOOL_DESCRIPTION_LENGTH, markup and paragraphs included (#342)", () => {
    expect(MAX_TOOL_DESCRIPTION_LENGTH).toBe(1400);
    expect(isToolDescriptionText(TOOL_TEXT(MAX_TOOL_DESCRIPTION_LENGTH))).toBe(true);
    expect(isToolDescriptionText(TOOL_TEXT(MAX_TOOL_DESCRIPTION_LENGTH + 1))).toBe(false);
    expect(isToolDescriptionText('Return {"value": ...} once.')).toBe(true);
    expect(isToolDescriptionText("Use it when blocked.\n\nUsage notes:\n- Users can pick one")).toBe(true);
    // Without two Latin letters it is no description.
    expect(isToolDescriptionText("—")).toBe(false);
    expect(isToolDescriptionText("1 2")).toBe(false);
  });

  it("reads strings up to MAX_LENGTH characters (#338)", () => {
    expect(MAX_LENGTH).toBe(600);
    // A sentence of exactly `length` characters (bb harness's description of
    // idle compaction is 437).
    const prose = (length) => "Compact a resting thread above this many tokens. ".repeat(20).slice(0, length - 1) + ".";
    expect(looksLikeText(prose(437))).toBe(true);
    expect(looksLikeText(prose(MAX_LENGTH))).toBe(true);
    expect(looksLikeText(prose(MAX_LENGTH + 1))).toBe(false);
  });

  it.each([
    "text-xs text-subtle-foreground",
    "size-3 animate-spin",
    "react.memo_cache_sentinel",
    "queued-waiting",
    "onClick",
    "CarouselNext",
    "https://example.com/docs",
    "color-mix(in oklab, var(--primary) 12%, transparent)",
    "SELECT * FROM threads",
    "x => x + 1",
    "a;b",
    "MAX_ROWS",
    "pending",
    "## Highlights\n\n- One",
    // Format strings: a specifier at the end, before a space or a mark.
    "%s",
    "Saved %s.",
    "%d files",
    "Use %i items",
    "Value: %j",
    "Took %f seconds",
    "Object %o here",
    "Object %O here",
    // SVG path data (#355): bb 0.52's Windows mark, relative commands with
    // arcs, commas, and one path over several lines. Each has two letters
    // in a row (a closepath, then a moveto), as the paths of bb 0.52 do.
    "M0 0h11.377v11.372H0zM12.623 0H24v11.372H12.623zM0 12.623h11.377V24H0zM12.623 12.623H24V24H12.623z",
    "m12 2a10 10 0 1 0 0 20A10 10 0 0 0 12 2zm0 4a6 6 0 1 1 0 12A6 6 0 0 1 12 6z",
    "M10,20 L30,40 ZM50,60 L70,80 Z",
    "M4 6h16zm0 6h16z\n  M4 18h16z",
    "M1e-5 0L2E+3 4zM0 0h1.e2z",
  ])("drops %j", (value) => {
    expect(looksLikeText(value)).toBe(false);
  });
});

describe("isSvgPath", () => {
  it("wants a moveto first and a command that draws (#355)", () => {
    expect(isSvgPath("M2 3h4")).toBe(true);
    expect(isSvgPath("m2 3zM4 5l1 1")).toBe(true);
    // Without a moveto first, or one that only moves. looksLikeText drops
    // both anyway, as they have no two letters in a row.
    expect(isSvgPath("H2 3zM4 5")).toBe(false);
    expect(isSvgPath("M2 M3")).toBe(false);
  });
});

describe("looksLikePhrase", () => {
  it("wants a capitalized phrase for bare literals", () => {
    expect(looksLikePhrase("Submit answer")).toBe(true);
    expect(looksLikePhrase("proxy auth")).toBe(false);
    expect(looksLikePhrase("QTS_DefineProp")).toBe(false);
    expect(looksLikePhrase("HIDE")).toBe(false);
  });
});

describe("importsOf", () => {
  it("finds static, lazy, re-export and side-effect imports of relative modules", () => {
    const source = [
      'import{a as b}from"./chunks/chunk-AAAA1111.js";',
      'const lazy=()=>import("./chunks/chunk-BBBB2222.js");',
      "export*from'../shared.js';",
      'import"./side-effect.js";',
      'import{jsx}from"react";import"./styles.css";const s="./not-an-import.js";',
    ].join("");
    expect(importsOf(source, "/p/dist")).toEqual([
      "/p/dist/chunks/chunk-AAAA1111.js",
      "/p/dist/chunks/chunk-BBBB2222.js",
      "/p/shared.js",
      "/p/dist/side-effect.js",
    ]);
  });

  it("reads code, not comments or strings", () => {
    const source = [
      '// import "./chunks/chunk-ORPHAN01.js"\n',
      '/* export*from"./chunks/chunk-ORPHAN02.js" */',
      'const doc="import(\'./chunks/chunk-ORPHAN03.js\')";',
      'const tpl=`from "./chunks/chunk-ORPHAN04.js"`;',
      'const panel=()=>import(/* panel */ "./chunks/chunk-PANEL001.js");',
    ].join("");
    expect(importsOf(source, "/p/dist")).toEqual(["/p/dist/chunks/chunk-PANEL001.js"]);
  });

  it("finds a lazy import after a regular expression with a backtick", () => {
    // ts.preProcessFile loses this one; composer's app.js of bb 0.52.0 has the shape.
    const source = 'const r=/`/g;async function f(){return(await import("./chunks/chunk-AWAIT001.js")).x}';
    expect(importsOf(source, "/p/dist")).toEqual(["/p/dist/chunks/chunk-AWAIT001.js"]);
  });
});

/** An agent tool's description of exactly `length` characters, with a placeholder (#342). */
const TOOL_TEXT = (length) => "Call <connection>__<tool> by its full name. ".repeat(40).slice(0, length - 1) + ".";

/** bb harness's description of "Compact a resting thread above this many tokens" (bb 0.52.0). */
const IDLE_COMPACTION =
  "A thread whose last request was at least this large is summarized about ten minutes after its last answer, " +
  "while the provider still has it in its cache, so that its next message starts from a small context. Only with " +
  "a model whose cache is kept long enough for that. On a model with a smaller window the size is at most 70% of " +
  "the window. 0 turns this off; nothing else changes with it. A change applies from the next answer of a thread.";

describe("extract", () => {
  let dir;

  function file(path, body) {
    const full = join(dir, path);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, typeof body === "string" ? body : JSON.stringify(body));
  }

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), "extract-strings-"));
    file("package.json", { name: "bb-app", version: "9.9.9" });
    file(
      "app/dist/assets/SettingsView-CWkRwHtD.js",
      [
        "let $={jsx(){}};",
        "export const a=(0,$.jsx)(`p`,{className:`text-xs text-subtle-foreground`,children:`No apps are always allowed.`});",
        "export const b=(0,$.jsx)(`button`,{title:`Copy link`,children:[n,` files`]});",
        "export const c=busy?`Submit answer`:`Next`;",
        "export const d=mode===`Compact view`;",
        "export const e=`${count} files changed`;",
        "export const f={displayName:`CarouselNext`,label:`Usage limits`};",
        // bb 0.52's hover hint of a recent file: an icon and a lowercase word.
        "export const h=(0,$.jsxs)(`span`,{\"aria-hidden\":!0,children:[icon,`open`]});",
        // Lowercase words that are values, not text beside an element.
        "export const i=(0,$.jsx)(`div`,{\"data-state\":open?`open`:`closed`,children:[`draft`,`merged`]});",
        "export const j={state:`pending`,children:[`queued`]};",
        "export const k=(0,$.jsxs)(`span`,{children:[icon,`x`]});",
        // Label templates (#198), by shape, under the filters of strings.
        "export const t1=(0,$.jsx)(`button`,{className:`${base} text-xs`,title:`Delete ${n} threads?`});",
        "export const t2={meta:`${n.availableParallelism} processors`,placeholder:`Auto (${n.automaticLimit})`};",
        "export const t3=tag`Tagged ${x} label`;",
        "export const t4=navigate(`/threads/${id}`);",
        "export const t5=`${a} ${b}`;",
        "export const t6=x===`Compact ${y}`;",
        "export const t7=busy?`Saving ${name}…`:`Save ${name}`;",
        "export const t8=`Nothing to update ${host?`on ${host}`:`Everywhere ${z}`}.`;",
        "export const t9={children:[n,` of ${total} files`]};",
        "export const t10={label:`Waiting  for\n ${x}`,width:`${w}px wide`};",
        "export const t11=items[`Key ${k}`];",
      ].join("\n"),
    );
    // A menu's items mapped from a list (#451, bb 0.52 thread-detail's "New
    // plugin" menu): the list's `brief` shown as the item's `description`.
    file(
      "app/dist/assets/NewPluginMenu-Cx9kq2Lm.js",
      [
        "var pu=[{id:`panel`,label:`Fixture panel`,brief:`adds a fixture panel that lists my prompts`},{id:`opener`,label:`Fixture opener`,brief:wide?`adds a fixture opener for CSV files`:`adds a narrow fixture opener`}];",
        "var du=[{title:`Fixture example`,hook:`Fixture hook shown`,brief:`adds a fixture example only sent to the agent`}].map(e=>({...e,id:e.title}));",
        "function fu({brief:e}){return`Create a plugin that ${e}.`}",
        "var mu=du.map(e=>({label:e.title,description:e.hook,prompt:fu(e)}));",
        "var hu=[{label:`Capabilities`,templates:pu.map(e=>({label:e.label,icon:e.icon,description:e.brief,prompt:fu(e)}))}];",
        "var nb=[{note:`Fixture block note shown`}].map(function(x){let y=1;return{title:x.note}});",
        "var tw=[{summary:`Fixture twice summary`}];function g(){var tw=[];return tw.map(e=>({description:e.summary}))}",
        "var same=[{description:`Fixture description as itself`}].map(e=>({description:e.description}));",
        // A list's name a function binds again: its `map` is of another value.
        "var sh=[{brief:`Fixture brief of a shadowed list`}];function menu(sh){return sh.map(e=>({description:e.brief}))}",
        // A list assigned again, by destructuring or by a loop: no telling which value is mapped.
        "let ra=[{brief:`Fixture brief of a list destructured again`}];({items:ra}=config);ra.map(e=>({description:e.brief}));",
        "let rb=[{brief:`Fixture brief of a list a loop assigns`}];for(rb of menus)rb.map(e=>({description:e.brief}));",
        // One property shown twice: as a description and as a label.
        "var two=[{note:`Fixture note shown two ways`}];var t1=two.map(e=>({description:e.note}));var t2=two.map(e=>({label:e.note}));",
      ].join("\n"),
    );
    file(
      "app/dist/assets/boot-vendor-Oh_yRdtO.js",
      "export const v={label:`Vendor label`,title:`Vendor ${x} title`};",
    );
    file(
      "app/dist/assets/flowDiagram-HODETNUW.js",
      "export const m={label:`Mermaid label`};",
    );
    // The syntax highlighters' chunks (bb 0.52.0, #274): the libraries'
    // errors and names, and bb's own console error, none of them on screen.
    file(
      "app/dist/assets/engine-javascript-C4Jk_eU2.js",
      'export const r=()=>{throw Error(`Atomic group cannot have flags`)};export const f=x=>{throw Error(`Invalid flag "${x}"`)};export const u={label:`Uppercase`};',
    );
    file(
      "app/dist/assets/core-DKhjabc3.js",
      "export const s=[`Bold`,`Strikethrough`];export const p={title:`Pierre Dark Tritanopia`};",
    );
    file(
      "app/dist/assets/themes-C4k_u07F.js",
      'var h={"pierre-dark":`Pierre Dark`,"pierre-dark-tritanopia":`Pierre Dark Tritanopia`,"pierre-light-tritanopia":`Pierre Light Tritanopia`};' +
        'function n(t){throw Error(`Theme collection already contains theme "${t.name}"`)}',
    );
    file(
      "app/dist/assets/pierre-worker-pool-BhifcMOl.js",
      [
        "function Q(e,n){e.setRenderOptions({theme:n}).catch(e=>{console.error(`Failed to apply the code theme to the Pierre worker pool`,e)})}",
        "function W(t){console.error(`Worker error:`,t);throw Error(`WorkerPoolManager: worker initialization timed out after ${t}ms`)}",
        "export const o={title:`Worker slot failures`};",
      ].join("\n"),
    );
    file("app/dist/assets/highlights-CbKOiZZz.js", "export const h={message:`Expected CSS palette`};");
    file(
      "app/dist/assets/shiki-BgFdntj_.js",
      'export const g=l=>{throw Error(`Grammar for language "${l}" not loaded`)};export const t={title:`A theme or themes option is required`};',
    );
    file(
      "app/dist/assets/tokensToHtml-DVFSmuPo.js",
      "export const d=()=>{throw Error(`Highlighter is disposed`)};export const i=t=>{throw Error(`Cannot assign to read only array index '${t}'`)};",
    );
    file("app/dist/assets/engine-oniguruma-D--T0LcV.js", "throw Error(`Must invoke loadWasm first.`);");
    // A chunk of bb's whose name only starts like one of them.
    file("app/dist/assets/core-settings-AbCd1234.js", "export const c={label:`Core settings label`,title:`Bold`};");
    // @pierre/diffs' React components and Markdown's HTML parser (bb 0.52.0,
    // #355): their errors and the names of their enums.
    file(
      "app/dist/assets/plugin-pierre-runtime-D6jRxmcP.js",
      [
        "function g(){throw Error(`CodeView.getEditor: no valid instance exists`)}",
        "function c(t){throw Error(`CodeView.${t} cannot be used when CodeView is controlled. Use initialItems for imperative item updates.`)}",
        "function $(e,t){function n(){}return n.displayName=`PierreWorkerPoolGated(${t})`,n}",
        "export const s={title:`Search with CodeView`};",
      ].join("\n"),
    );
    file("app/dist/assets/FileDiff-RpXsa2Tr.js", "function X(F){if(F==null)throw Error(`FileDiff: EditContext is not attached`)}");
    file(
      "app/dist/assets/markdown-html-Dsh_aFNm.js",
      [
        "function r(){if(!this.paused)throw Error(`Parser was already resumed`)}",
        "var Yt={TEXT_HTML:`text/html`,APPLICATION_XML:`application/xhtml+xml`};",
        "(function(e){e[e.Marker=0]=`Marker`,e[e.Element=1]=`Element`})(H||={});",
        "function f(n){throw Error(`Cannot compile ${n.type} node`)}",
      ].join("\n"),
    );
    // bb's chunks whose names hold one of them, and another place of "Marker".
    file("app/dist/assets/TimelineFileDiffBlock-BmZx91Qa.js", "export const t={title:`Load diff`};");
    file("app/dist/assets/markdown-html-preview-Q1w2E3r4.js", "export const p={label:`Marker`};");
    // The marks of a machine's operating system: SVG path data (#355).
    file(
      "app/dist/assets/machine-os-mark-paths-DbE34Kaq.js",
      "var e={windows:`M0 0h11.377v11.372H0zM12.623 0H24v11.372H12.623zM0 12.623h11.377V24H0zM12.623 12.623H24V24H12.623z`,zorin:`M4 18.944L5.995 22.4h12.01L20 18.944H4zM24 12l-2.013 3.488H9.216l12.771-6.976L24 12z`};" +
        "export const m={title:`M1 Max`,children:`Windows`};",
    );
    file("server/dist/builtin-plugins/marketplace.json", {
      categories: [
        { id: "security", displayName: "Security", description: "Protect credentials." },
      ],
    });
    file("server/dist/builtin-plugins/git/package.json", {
      bb: { name: "Git", description: "Git status and diffs." },
    });
    file(
      "server/dist/builtin-plugins/git/dist/app.js",
      "export const g={children:`Merge base`,title:`${n} ready`};",
    );
    file(
      "server/dist/builtin-plugins/git/dist/server.js",
      [
        "export const s={label:`Show Commit button`,detail:`Internal detail`};throw new Error(`Spawn failed badly`);",
        "export const s2={label:`Show ${n} commits`,detail:`Internal ${d} detail`};throw new Error(`Spawn ${c} failed badly`);",
        // A settings select's option labels, keyed by the option's value (bb-harness `toolMode`, #335).
        'export const s3={toolMode:{type:"select",label:"How tools run",options:["code-only","both"],' +
          'experimental_optionLabels:{"code-only":"Code mode only",both:"Code and direct tools"}},' +
          'other:{"code-only":"Not an option label"},optionLabels:{all:"Not in the SDK"},' +
          'optionLabel:"Internal option label",experimental_optionLabel:"Singular name label",' +
          'plain:{experimental_optionLabels:"Reserved name string"},' +
          'wrapped:{experimental_optionLabels:({low:"Wrapped option label"})},' +
          'branches:{experimental_optionLabels:flag?{a:"First branch label"}:{a:"Second branch label"}},' +
          'fallback:{experimental_optionLabels:given??{a:"Fallback option label"}},' +
          'keyed:{experimental_optionLabels:{["Computed key label"]:"Computed value label",Spelled:At.muted}}};',
      ].join("\n"),
    );
    // A model provider's display name (bb-harness, #338): a sign-in with a
    // subscription and the pooled providers' list; not a model's name.
    file(
      "server/dist/builtin-plugins/bb-harness/dist/server.js",
      [
        'var o1={name:"Google AI Ultra plan",isSubscription:!0,loginLabel:"Sign in with Google (AI Ultra)",login:a(e=>g(t,e),"login")};',
        'function $i(t){return{name:t.name,isSubscription:t.isSubscription,load:t.load}}',
        'var o2={name:"Shorthand subscription",isSubscription};',
        'var o3={name:flag?"Branch subscription":"Other branch subscription",isSubscription:!1};',
        'var o4={name:["Listed name A","Listed name B"],isSubscription:!0};',
        'var o5={name:ready&&"Primary name"||"Fallback name",isSubscription:!0};',
        'var o6={name:(ready??"Internal flag")&&"Gated name",isSubscription:!0};',
        // Neither in a list nor a sign-in; a model whose `provider` key is computed.
        'var standalone={name:"Standalone model",api:"openai-completions"};',
        'var p4=[{name:"Computed provider model",api:"openai-completions",["provider"]:"openai"}];',
        'var m$=[{id:XS.claude,api:"anthropic-messages",name:"Claude through Account Pooler",accounts:"Claude",upstream:qO},' +
          '{id:XS.codex,api:"openai-codex-responses",name:"ChatGPT through Account Pooler",accounts:"Codex"}];',
        // A model names its provider; one keyed by its id is no list entry either.
        'var Ude={"claude-x":{id:"claude-x",name:"Claude X Model",api:"anthropic-messages",provider:"anthropic"}};',
        'var listed=[{id:"m1",name:"Listed Model One",api:"openai-completions",provider:"openai"}];',
        // A provider's definition, an entry whose `api` is no string, a tool's name.
        'var p1=He({id:"anthropic",name:"Anthropic Provider",baseUrl:"https://api.anthropic.com",models:[],api:Dn()});',
        'var p2=[{id:"x",name:"Computed api entry",api:streams()}];',
        'var p3=[{name:"Plain list entry",kind:"tool"}];',
        'var tool={name:"Not a provider name",description:"Reads a provider description"};',
        // A description over 400 characters (#338).
        `var s={compaction:{type:"number",label:"Compact a resting thread above this many tokens",description:${JSON.stringify(IDLE_COMPACTION)}}};`,
      ].join("\n"),
    );
    file(
      "server/dist/builtin-plugins/bb-harness/dist/app.js",
      'export const a={name:"App subscription",isSubscription:!0,children:"Harness settings"};',
    );
    // Since bb 0.51 a built-in plugin's interface may live in shared chunks
    // that its entries import statically or lazily (bb 0.52.0: account-pool,
    // automations, bb-harness, composer, connect, git, provider-usage, skills).
    const connect = "server/dist/builtin-plugins/connect/dist";
    file(
      `${connect}/app.js`,
      'import{a as A}from"./chunks/chunk-AAAA1111.js";export const x=()=>import("./chunks/chunk-BBBB2222.js");',
    );
    file(
      `${connect}/chunks/chunk-AAAA1111.js`,
      'import{c}from"./chunk-CCCC3333.js";export const a={children:`Pair your phone`};',
    );
    file(`${connect}/chunks/chunk-BBBB2222.js`, "export const b={children:`Phone paired`};");
    file(`${connect}/chunks/chunk-CCCC3333.js`, "export const c={title:`Shared ports`};");
    file(
      `${connect}/chunks/chunk-DDDD4444.js`,
      "export const d={children:`Orphan chunk label`,title:`Orphan ${n} title`};",
    );
    file(`${connect}/server.js`, 'import{e}from"./chunks/chunk-EEEE5555.js";');
    file(
      `${connect}/chunks/chunk-EEEE5555.js`,
      "export const e={label:`Remote access turned off`,children:`Server chunk children`};",
    );
    // A machine provider's steps become the machine's lifecycle message (#174).
    file(
      "server/dist/builtin-plugins/environment-modal-sandbox/dist/server.js",
      [
        'async function s(c){c.report.step("Snapshotting the filesystem\\u2026");c.report.log("Snapshot log line");}',
        'function k(report){report.step("Creating the sandbox\\u2026");report.step(`Building ${n} image`);}',
        'function z(a){a.step("Not a report step");}',
      ].join("\n"),
    );
    // The agent tools a plugin's server registers: a plugin's page lists them
    // under Capabilities with their descriptions (#342).
    file(
      "server/dist/builtin-plugins/mcp-gateway/dist/server.js",
      [
        'var vw="By default it is for every thread in every project.";',
        'var vx="Shadowed sentence.";function sh(vx){return vx}',
        'var vy="Reassigned sentence.";vy="Other sentence.";',
        'var vz="Class sentence.";function k(){class vz{}return vz}',
        'var vf="Function sentence.";var g=function vf(){};',
        'var vq="OK",vb="{}";',
        'var vd="Looped sentence.";var ve="Destructured loop sentence.";var vi="Counted sentence.";var vj="Counted down sentence.";',
        'const description="Shorthand tool description.";',
        "function register(e){",
        // A literal "{}" in the text, or a constant's value, is text, not a slot.
        "e.agents.registerTool({name:`bb_x_json`,description:`Send {} then ${vq}.`});",
        "e.agents.registerTool({name:`bb_x_brace`,description:`Pass ${vb} for none.`});",
        "e.agents.registerTool({name:`bb_x_mixed`,description:`Send {} with ${vq} and ${n}.`});",
        // A name a loop or `++` assigns again is no constant.
        'for(vd of list)e.agents.registerTool({name:"bb_x_loop",description:vd});',
        "for([ve] in table);e.agents.registerTool({name:`bb_x_in`,description:`Before ${ve} after.`});",
        'vi++;e.agents.registerTool({name:"bb_x_count",description:vi});',
        '--vj;e.agents.registerTool({name:"bb_x_count_down",description:vj});',
        // The shorthand of a constant named `description`.
        'e.agents.registerTool({name:"bb_x_shorthand",description});',
        "e.agents.registerTool({name:`bb_x_add`,description:`Ask the person to add a server. ${vw} The result arrives later as a message.`,parameters:p});",
        'e.agents.registerTool({name:"bb_x_call",description:"Call a tool by its full name (<connection>__<tool>)."});',
        "e.agents.registerTool({name:`bb_x_result`,description:'Return your response with {\"value\": ...} once.'});",
        'e.agents.registerTool({name:"bb_x_branch",description:wide?"Wide tool description.":("Narrow tool description.")});',
        `e.agents.registerTool({name:"bb_x_long",description:${JSON.stringify(TOOL_TEXT(MAX_TOOL_DESCRIPTION_LENGTH))}});`,
        `e.agents.registerTool({name:"bb_x_too_long",description:${JSON.stringify(TOOL_TEXT(MAX_TOOL_DESCRIPTION_LENGTH + 1))}});`,
        'agents.registerTool({name:"bb_x_bare",description:"Bare agents tool description."});',
        // A slot that is a value, or a name bound or assigned elsewhere: a template.
        "e.agents.registerTool({name:`bb_x_run`,description:`Run ${n} tools at once`});",
        "e.agents.registerTool({name:`bb_x_shadow`,description:`Before the constant. ${vx} After the constant.`});",
        "e.agents.registerTool({name:`bb_x_reassigned`,description:`Before it. ${vy} After it.`});",
        "e.agents.registerTool({name:`bb_x_class`,description:`Before a class. ${vz} After a class.`});",
        "e.agents.registerTool({name:`bb_x_fn`,description:`Before a function. ${vf} After a function.`});",
        'e.agents.registerTool({name:"bb_x_unknown",description:D});',
        // Not an agent tool of bb's plugin SDK: another argument, another
        // registry, the MCP SDK's tool of bb's own MCP server (the mcp plugin).
        'e.agents.registerTool(other,{description:"Second argument description."});',
        'e.tools.registerTool({name:"bb_x_other",description:"Other registry description."});',
        't.registerTool("run",{title:"Control bb",description:"Run a JavaScript snippet on the bb server."});',
        "}",
      ].join("\n"),
    );
    // A host daemon has no `agents.registerTool`: a plain description there.
    file(
      "server/dist/builtin-plugins/mcp-gateway/dist/host.js",
      'var vh="Host constant.";e.agents.registerTool({name:"bb_x_host",description:"Host tool description."});' +
        "e.agents.registerTool({name:`bb_x_host_json`,description:`Host sends {} then ${vh}.`});",
    );
    file(
      "server/dist/builtin-plugins/ask-user-question/dist/server.js",
      'var j="AskUserQuestion",S=`Use this tool only when you are blocked.\n\nUsage notes:\n- Users can always select "Other"`;' +
        "function r(e){e.agents.registerTool({name:j,description:S,parameters:O})}",
    );
    // A plugin's CLI command (#363): the `summary` of the object with a
    // `name` and `commands` that its server registers, wherever the object
    // is built; a subcommand's summary is the CLI's help.
    file(
      "server/dist/builtin-plugins/workflows/dist/server.js",
      [
        'function bd(c){return c}function K8(c){return c}',
        'function qa(x){x.cli.register(bd({name:"workflows",summary:"Run and inspect fixture workflows",description:"Workflows run in the background.",' +
          'commands:{run:K8({summary:"Start a fixture workflow and return at once"}),' +
          // A group of subcommands has `commands` too, but no `name`.
          'labels:K8({summary:"Manage fixture labels",commands:{add:K8({summary:"Add a fixture label"})}})}}))}',
        // A placeholder in an address, which the markup filter of other strings drops.
        'function c1(e){e.cli.register(Is({name:"connect",summary:"Expose this bb at https://<handle>.example.app once signed in",root:r,commands:{}}))}',
        // Built in a function of its own (git's), in a variable spread into the call (secrets').
        'function Pt(s){return Wn({name:"git",summary:"Read a fixture environment\'s git status",commands:{status:Q({summary:"Show a fixture git status"})}})}',
        'function re(e){let n=G({name:"secret",summary:"Request fixture credentials.",commands:{}});e.cli.register({...n,run:a})}',
        // The name of a variable and a branch of the summary.
        'function tl(e){e.cli.register(B({name:e.pluginId,summary:wide?"Wide fixture command summary":("Narrow fixture command summary"),commands:c}))}',
        // Several lines, or past MAX_LENGTH: not read.
        'function ml(e){e.cli.register(B({name:"lines",summary:"First fixture line\\nSecond fixture line",commands:c}))}',
        `function lg(e){e.cli.register(B({name:"long",summary:${JSON.stringify(`Long fixture summary ${"x".repeat(MAX_LENGTH)}`)},commands:c}))}`,
        // No `commands` (a memory's record) or no `name`: a plain summary.
        'var rec={id:i,name:"fixture memory",summary:"Fixture record summary",kind:k};',
        'var sub=K8({summary:"Fixture subcommand summary",options:o});',
        // A template: by its shape, as the command's summary.
        'function tp(e){e.cli.register(B({name:"tp",summary:`Manage ${n} fixture items`,commands:c}))}',
      ].join("\n"),
    );
    // A host daemon registers no command: a plain summary there.
    file(
      "server/dist/builtin-plugins/workflows/dist/host.js",
      'function h(e){e.cli.register(B({name:"host",summary:"Fixture host command summary",commands:c}))}',
    );
    // bb's own server: only the lifecycle messages it writes into a machine's row,
    // its built-in commands' descriptions and its details of a plugin's capabilities.
    file(
      "server/dist/start-server.js",
      [
        "function updateHost(db, notifier, hostId, input2) {}",
        "function insertHost(db, values) {}",
        "async function maintainMachine(deps, hostId) {",
        '  updateHost(deps.db, deps.hub, hostId, { phase: "suspending", statusMessage: "Preserving this machine." });',
        '  updateHost(deps.db, deps.hub, hostId, { statusMessage: cancelled ? null : `Machine suspension failed: ${m}` });',
        '  updateHost(deps.db, deps.hub, hostId, { statusMessage: row.suspendedAt !== null ? null : "Machine suspension was interrupted." });',
        '  updateHost(deps.db, deps.hub, hostId, { statusMessage: failed.teardownMessage ?? "Environment cleanup failed" });',
        '  insertHost(deps.db, { id, phase: "creating", statusMessage: "Creating the machine\\u2026" });',
        '  context2.report.step("Preparing machine enrollment");',
        '  request2.report.step(enrollment.state === "enrolled" ? "Starting enrolled machine" : "Bootstrapping machine");',
        '  report.step(("Waiting for the box") || x);',
        '  report.step(state === "Not a step either" ? a : b);',
        "}",
        // A function whose result is a machine's message (#268): what it
        // returns is read, with the string constants its templates name.
        'var NEEDS_RECOVERY_PREFIX = "Needs recovery:";',
        'var SHADOWED = "Not a constant:";',
        "function needsRecoveryMessage(failure2, recovery) {",
        "  const sentence = /[.!?]$/u.test(failure2) ? failure2 : `${failure2}.`;",
        "  return recovery === null ? `${NEEDS_RECOVERY_PREFIX} ${sentence}` : `${NEEDS_RECOVERY_PREFIX} ${sentence} ${recovery}`;",
        "}",
        'function hostFallback() { return "Machine needs a look"; }',
        "function shadow(SHADOWED) { return `${SHADOWED} ${x} shadowed`; }",
        'function envMessage(m) { return `Environment message ${m} here`; }',
        'function mode() { return "Testing mode"; }',
        'function outer() { function hostFallback() { return "Nested namesake"; } return hostFallback(); }',
        'var REASSIGNED = "Initial:";',
        'REASSIGNED = "Updated:";',
        "function reassigned() { return `${REASSIGNED} ${x} changed`; }",
        'var APPENDED = "Old:";',
        'APPENDED += " retry";',
        'var SERVICE = "daemon";',
        "function appended() { return `${APPENDED} ${x} appended`; }",
        'function format() { return "Unrelated format text"; }',
        "function record(deps, hostId, format) { updateHost(deps.db, deps.hub, hostId, { statusMessage: format() }); }",
        "function save({ format }) { updateHost(db, hub, id, { statusMessage: format() }); }",
        'function hostLine() { return "Host line from the top level"; }',
        "function later(x) { if (x) { const hostLine = 1; } updateHost(db, hub, id, { statusMessage: hostLine() }); }",
        'var DESTRUCTURED = "Starting";',
        "({ prefix: DESTRUCTURED } = config);",
        "function destructured() { return `State: ${DESTRUCTURED} ${x}`; }",
        "  updateHost(db, hub, id, { statusMessage: destructured() });",
        "function recordFailure(deps, hostId, failure2) {",
        "  updateHost(deps.db, deps.hub, hostId, { statusMessage: needsRecovery ? needsRecoveryMessage(failure2.message, null) : failure2.message });",
        "  updateHost(deps.db, deps.hub, hostId, { statusMessage: other ?? hostFallback() });",
        "  updateHost(deps.db, deps.hub, hostId, { statusMessage: shadow(a) });",
        "  updateEnvironment(deps, { statusMessage: envMessage(m) });",
        "  updateHost(deps.db, deps.hub, hostId, { statusMessage: mode() ? reassigned() : null });",
        "  updateHost(deps.db, deps.hub, hostId, { statusMessage: appended() });",
        "  updateHost(deps.db, deps.hub, hostId, { statusMessage: `Waiting for ${SERVICE}` });",
        "}",
        // bb's built-in commands of the composer's commands menu (#326).
        "var BUILT_IN_PROVIDER_COMMANDS = [",
        '  { name: "clear", source: "command", origin: "builtin", description: "Start fresh context in this thread", argumentHint: null, submitOnSelect: true },',
        '  { name: "compact", source: "command", origin: "builtin", description: wide ? "Compact context" : ("Compact the context now"), submitOnSelect: true },',
        '  { name: "later", source: "command", origin: "builtin", description: `Run ${x} later` }',
        "];",
        "function toLiveCommand(command) {",
        '  return { name: command.name, source: "command", origin: "builtin", description: command.description === "" ? null : command.description };',
        "}",
        'const skillCommand = { name: "s", source: "skill", origin: "builtin", description: "Skill description here" };',
        'const userCommand = { name: "u", source: "command", origin: "user", description: "User command description" };',
        'const computed = { name: "c", source: kind, origin: "builtin", description: "Computed source description" };',
        'const mention = { kind: "command", source: "command", origin: "builtin", label: "Compact mention label" };',
        'const branches = { source: "command", origin: "builtin", description: (mode ?? "Default mode") ? "Compact now" : ready && "Compact when idle" };',
        'const computedKeys = { ["source"]: "command", origin: "builtin", ["description"]: "Computed key description" };',
        // bb's own server access providers and availabilities (#451).
        'var LOCAL_FIXTURE_PROVIDER = { id: LOCAL_ID, displayName: "Fixture network", description: "Fixture devices reach bb directly.", pluginId: null, routeKind: "local-network", record: null };',
        'const passedOn = { id: r.id, displayName: r.provider.displayName, description: r.provider.description, routeKind: r.provider.routeKind };',
        'const noRoute = { id: "x", displayName: "Fixture display without a route", description: "Fixture description without a route" };',
        'function fixtureAvailability(on) { return { availability: { status: "setup-required", message: on ? "Turn on the fixture sign-in" : "Add the fixture route" }, urls: [] }; }',
        'function fixtureCheckout() { return { status: "unavailable", message: "This fixture checkout could not be inspected." }; }',
        'const availableFixture = { status: "available", message: "Available fixture message" };',
        'const computedStatus = { status: s, message: "Computed fixture status message" };',
        'const templated = { status: "unavailable", message: `Fixture ${x} unavailable` };',
        // Environments, errors and logs of the server are not read.
        'function env(tx) { tx.update(environments).set({ statusMessage: "Setting up project on machine" }); }',
        'function retry(deps) { updateEnvironment(deps, { statusMessage: "Retrying environment setup" }); }',
        "function env2(tx) { tx.update(environments).set({ statusMessage: `Setting up ${p} on machine` }); }",
        "const label2 = { label: `Server ${x} label` };",
        'throw new ApiError(404, "host_not_found", "Host not found");',
        'const label = { label: "Server label", message: "Server message" };',
        // A plugin's capabilities on its page (#363, `capabilitySummary`).
        "function capabilitySummary(manifest, loadedPlugin) {",
        "  const capabilities = [];",
        '  for (const skillName of manifest.skillNames) capabilities.push({ kind: "skill", id: skillName, label: skillName, detail: "Skill this fixture adds to your agents" });',
        "  for (const theme of manifest.themes) capabilities.push({ kind: \"theme\", id: theme.id, label: theme.name, detail: theme.description });",
        "  for (const p of loadedPlugin.handle.mentionProviders) capabilities.push({ kind: \"thread-integration\", id: `mention:${p.id}`, label: p.label, detail: `Mentions fixture with ${p.triggers.join(\", \")}` });",
        '  capabilities.push({ kind: "agent-tool", id: t, label: t, detail: wide ? "Wide capability detail" : "Narrow capability detail" });',
        "  return capabilities;",
        "}",
        // Another kind, no id or label, no kind: the server's other details.
        'const unavailable = { kind: "unavailable", detail: "Bundled fixture plugin is unavailable" };',
        'const bare = { kind: "skill", detail: "Bare skill fixture detail" };',
        'const check = { id: "port", severity: "error", title: "Port", detail: "Stop whatever uses that fixture port." };',
        'const computedKind = { kind: k, id: "x", label: "x", detail: "Computed kind fixture detail" };',
      ].join("\n"),
    );
    // The rows of a plugin server's cards (#419), as bb 0.52's MCP gateway
    // builds them: a row builder, its helpers' `{ value, detail }`, the
    // audience picker's options, values through a local name, a joined
    // detail; and what is no row.
    file(
      "server/dist/builtin-plugins/cards-fixture/dist/server.js",
      [
        "function o(f,n){return f}",
        "function Ot(e,t,r={}){return{label:e,value:t,mono:r.mono??!1,detail:r.detail??null}}o(Ot,`row`);",
        "function Px(e,t){return{label:e,value:t,tone:null}}",
        "var u=o(async(E,g)=>g===null?{value:`Every fixture project`,detail:`Every fixture thread can use it.`}:{value:`Fixture project ${g}`,detail:`Fixture threads there can use it.`},`homeLabel`);",
        "var d=[{value:`all`,label:`All fixture projects`,detail:`Every fixture project, now and later.`},{value:`every`,label:`Every fixture thread`,detail:`Every fixture thread there.`}];",
        "function card(w,C,A,N){let rows=[Ot(`Fixture sign-in`,w.length===1?`A fixture key, which you enter next`:`${w.length} fixture keys, which you enter next`,{detail:`Sent as the ${w.join(`, `)} fixture ${w.length===1?`header`:`headers`}.`}),Ot(`Fixture address`,C.url,{mono:!0}),Ot(C.slug,`x`,{mono:!0,detail:`Its fixture tools are named ${C.slug}__<tool>.`})];",
        "  if(A){let N=A.own?`This fixture thread`:`Fixture thread ${A.id}`,T=A.on?`On`:`Follow its fixture project`;rows.push(Ot(N,T))}",
        "  if(A){let T=A.on?`Fixture other`:`Fixture another`;rows.push(Px(T,`Fixture not a row`))}",
        "  rows.push(Ot(C.name,C.url,{detail:[`From fixture ${C.agent}, ${C.path}`,...C.needs.length===0?[]:[`You enter fixture next: ${C.needs.join(`, `)}`]].join(`. `)}));",
        "  let label=`Fixture unused label`;",
        // A name declared again in a block or a function inside, and a local value named like the builder (review of #419).
        "  {let S=`Fixture outer only`;{let S=`Fixture inner label`;rows.push(Ot(S,`x`))}const f=S=>Ot(S,`x`);f(1)}",
        "  const local=Ot=>Ot(`Fixture shadowed label`,`Fixture shadowed value`);local(Px);",
        "  {let L=`Fixture loop outer`;for(let L of C.list)rows.push(Ot(L,`x`));try{f()}catch(L){rows.push(Ot(L,`x`))}}",
        // A `var` of a loop is the same name as before it.
        "  {var V=`Fixture var label`;for(var V,i=0;i<C.list.length;i++)rows.push(Ot(V,C.list[i]))}",
        // A caught error named like the builder holds in its `catch` only: the call after it is the builder's.
        "  try{f()}catch(Ot){g(Ot)}rows.push(Ot(`Fixture after catch`,`x`));",
        "  return{rows,warnings:[{value:`x`,note:`Fixture value without detail`}],message:`Fixture message`}}",
      ].join("\n"),
    );
  });

  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it("collects labels with their source and position", () => {
    const strings = extract(dir);
    const byText = new Map(strings.map((entry) => [entry.en, entry]));

    expect(byText.get("No apps are always allowed.")).toEqual({
      en: "No apps are always allowed.",
      where: ["SettingsView"],
      as: ["children"],
    });
    expect(byText.get("Copy link")?.as).toEqual(["title"]);
    expect(byText.get("files")?.as).toEqual(["children"]);
    expect(byText.has("Submit answer")).toBe(true);
    expect(byText.has("Next")).toBe(true);
    expect(byText.get("Usage limits")?.as).toEqual(["label"]);
    expect(byText.get("Merge base")?.where).toEqual(["plugin:git/app"]);
    expect(byText.get("Show Commit button")?.where).toEqual(["plugin:git/server"]);
    expect(byText.get("Git status and diffs.")?.as).toEqual(["manifest.description"]);
    expect(byText.get("Protect credentials.")?.where).toEqual(["marketplace"]);
  });

  it("keeps a lowercase word that is a JSX child next to an element", () => {
    const byText = new Map(extract(dir).map((entry) => [entry.en, entry]));
    expect(byText.get("open")).toEqual({ en: "open", where: ["SettingsView"], as: ["children"] });
    // A state, an array of words alone, a single letter: no text beside an element.
    for (const absent of ["closed", "draft", "merged", "pending", "queued", "x"]) {
      expect(byText.has(absent), absent).toBe(false);
    }
  });

  it("reads a settings select's option labels in a plugin's server (#335)", () => {
    const byText = new Map(extract(dir).map((entry) => [entry.en, entry]));
    const OPTION = ["experimental_optionLabels"];
    expect(byText.get("Code mode only")).toEqual({ en: "Code mode only", where: ["plugin:git/server"], as: OPTION });
    expect(byText.get("Code and direct tools")?.as).toEqual(OPTION);
    // Behind parentheses, in either branch of a condition, as a fallback.
    for (const label of ["Wrapped option label", "First branch label", "Second branch label", "Fallback option label", "Computed value label"]) {
      expect(byText.get(label)?.as, label).toEqual(OPTION);
    }
    // An object of another name, a plain property of a similar name, an
    // option's value written as a capitalized key: no labels.
    for (const absent of ["Not an option label", "Not in the SDK", "Internal option label", "Singular name label", "Reserved name string", "Computed key label", "Spelled"]) {
      expect(byText.has(absent), absent).toBe(false);
    }
  });

  it("reads the descriptions of bb's built-in commands from bb's server (#326)", () => {
    const byText = new Map(extract(dir).map((entry) => [entry.en, entry]));
    for (const text of [
      "Start fresh context in this thread",
      "Compact context",
      "Compact the context now",
      "Compact now",
      "Compact when idle",
      "Computed key description",
    ]) {
      expect(byText.get(text), text).toEqual({ en: text, where: ["server"], as: ["description"] });
      expect(tierOf(byText.get(text)), text).toBe(1);
    }
    // Another source or origin, a source that is no literal, another
    // property, a condition of the description.
    for (const absent of [
      "Default mode",
      "Skill description here",
      "User command description",
      "Computed source description",
      "Compact mention label",
    ]) {
      expect(byText.has(absent), absent).toBe(false);
    }
    // A description with a value is a template, as everywhere.
    const shapes = new Map(extractTemplates(dir).map((entry) => [entry.shape, entry]));
    expect(shapes.get("Run {} later")).toEqual({ shape: "Run {} later", where: ["server"], as: ["description"] });
  });

  it("files a list's property that a menu shows under another name as that name too (#451)", () => {
    const byText = new Map(extract(dir).map((entry) => [entry.en, entry]));
    for (const text of ["adds a fixture panel that lists my prompts", "adds a fixture opener for CSV files", "adds a narrow fixture opener"]) {
      expect(byText.get(text), text).toEqual({ en: text, where: ["NewPluginMenu"], as: ["brief", "description"] });
    }
    expect(byText.get("Fixture block note shown")?.as).toEqual(["note", "title"]);
    // Only sent to the agent (`fu(e)`); a list that is a call's result, one
    // declared twice, a property shown as itself: their own property only.
    expect(byText.get("adds a fixture example only sent to the agent")?.as).toEqual(["brief"]);
    expect(byText.get("Fixture hook shown")?.as).toEqual(["hook"]);
    expect(byText.get("Fixture twice summary")?.as).toEqual(["summary"]);
    expect(byText.get("Fixture description as itself")?.as).toEqual(["description"]);
    expect(byText.get("Fixture brief of a shadowed list")?.as).toEqual(["brief"]);
    expect(byText.get("Fixture brief of a list destructured again")?.as).toEqual(["brief"]);
    expect(byText.get("Fixture brief of a list a loop assigns")?.as).toEqual(["brief"]);
    expect(byText.get("Fixture note shown two ways")?.as).toEqual(["description", "label", "note"]);
  });

  it("reads bb's own server access providers and the availabilities of its providers (#451)", () => {
    const byText = new Map(extract(dir).map((entry) => [entry.en, entry]));
    expect(byText.get("Fixture network")).toEqual({ en: "Fixture network", where: ["server"], as: ["displayName"] });
    expect(byText.get("Fixture devices reach bb directly.")).toEqual({ en: "Fixture devices reach bb directly.", where: ["server"], as: ["description"] });
    for (const text of ["Turn on the fixture sign-in", "Add the fixture route", "This fixture checkout could not be inspected."]) {
      expect(byText.get(text), text).toEqual({ en: text, where: ["server"], as: ["message"] });
      expect(tierOf(byText.get(text)), text).toBe(1);
    }
    // No route kind, an availability without a message to show, a status
    // that is no literal: not read.
    for (const absent of [
      "Fixture display without a route",
      "Fixture description without a route",
      "Available fixture message",
      "Computed fixture status message",
    ]) {
      expect(byText.has(absent), absent).toBe(false);
    }
    // A message with a value is a template, as everywhere.
    const shapes = new Map(extractTemplates(dir).map((entry) => [entry.shape, entry]));
    expect(shapes.get("Fixture {} unavailable")).toEqual({ shape: "Fixture {} unavailable", where: ["server"], as: ["message"] });
  });

  it("reads a model provider's display name in a plugin's server, not a model's (#338)", () => {
    const byText = new Map(extract(dir).map((entry) => [entry.en, entry]));
    for (const text of [
      "Google AI Ultra plan",
      "Shorthand subscription",
      "Branch subscription",
      "Other branch subscription",
      "Primary name",
      "Fallback name",
      "Gated name",
      "Claude through Account Pooler",
      "ChatGPT through Account Pooler",
    ]) {
      expect(byText.get(text), text).toEqual({ en: text, where: ["plugin:bb-harness/server"], as: ["name"] });
    }
    for (const absent of [
      "Listed name A",
      "Standalone model",
      "Computed provider model",
      // The left side of `&&` is a condition.
      "Internal flag",
      "Claude X Model",
      "Listed Model One",
      "Anthropic Provider",
      "Computed api entry",
      "Plain list entry",
      "Not a provider name",
      // Only a plugin's server or host: in its interface `name` stays an identifier.
      "App subscription",
      // A sign-in's other labels are not among the backend's text properties.
      "Sign in with Google (AI Ultra)",
    ]) {
      expect(byText.has(absent), absent).toBe(false);
    }
    expect(byText.get("Reads a provider description")?.as).toEqual(["description"]);
    expect(byText.get("Harness settings")?.where).toEqual(["plugin:bb-harness/app"]);
  });

  it("reads a description over 400 characters (#338)", () => {
    const byText = new Map(extract(dir).map((entry) => [entry.en, entry]));
    expect(IDLE_COMPACTION.length).toBe(437);
    expect(byText.get(IDLE_COMPACTION)).toEqual({ en: IDLE_COMPACTION, where: ["plugin:bb-harness/server"], as: ["description"] });
  });

  it("reads the descriptions of the agent tools a plugin's server registers (#342)", () => {
    const byText = new Map(extract(dir).map((entry) => [entry.en, entry]));
    const TOOL = ["registerTool.description"];
    for (const text of [
      // A string constant in a slot is spelled out.
      "Ask the person to add a server. By default it is for every thread in every project. The result arrives later as a message.",
      // Placeholders and code that the markup filter of other strings drops.
      "Call a tool by its full name (<connection>__<tool>).",
      'Return your response with {"value": ...} once.',
      "Wide tool description.",
      "Narrow tool description.",
      "Bare agents tool description.",
      "Send {} then OK.",
      "Pass {} for none.",
      "Shorthand tool description.",
      TOOL_TEXT(MAX_TOOL_DESCRIPTION_LENGTH),
    ]) {
      expect(byText.get(text), text).toEqual({ en: text, where: ["plugin:mcp-gateway/server"], as: TOOL });
      expect(tierOf(byText.get(text)), text).toBe(3);
    }
    // A string constant named as the description, with its paragraphs and list.
    const ask = 'Use this tool only when you are blocked. Usage notes: - Users can always select "Other"';
    expect(byText.get(ask)).toEqual({ en: ask, where: ["plugin:ask-user-question/server"], as: TOOL });
    expect(byText.has(TOOL_TEXT(MAX_TOOL_DESCRIPTION_LENGTH + 1))).toBe(false);
    // The constant itself is no description; a name that is no constant
    // (bound again, or assigned by a loop or `++`) reads nothing.
    for (const absent of [
      "By default it is for every thread in every project.",
      "Shadowed sentence.",
      "Class sentence.",
      "Function sentence.",
      "Looped sentence.",
      "Counted sentence.",
      "Counted down sentence.",
      "Host sends {} then Host constant.",
    ]) {
      expect(byText.has(absent), absent).toBe(false);
    }
    expect([...byText.keys()].some((text) => text.startsWith("Send {} with"))).toBe(false);
    // A host daemon's description is a plain one, read by the filters of other strings.
    expect(byText.get("Host tool description.")).toEqual({ en: "Host tool description.", where: ["plugin:mcp-gateway/host"], as: ["description"] });
    // Another argument, another registry, the MCP SDK's tool: a plain description.
    for (const text of ["Second argument description.", "Other registry description.", "Run a JavaScript snippet on the bb server."]) {
      expect(byText.get(text)?.as, text).toEqual(["description"]);
    }
    // A slot that is a value, a name bound by a parameter, a class or a
    // function of the same name, or assigned again: a template, as before.
    const shapes = new Map(extractTemplates(dir).map((entry) => [entry.shape, entry]));
    for (const shape of [
      "Run {} tools at once",
      "Before the constant. {} After the constant.",
      "Before it. {} After it.",
      "Before a class. {} After a class.",
      "Before a function. {} After a function.",
      "Before {} after.",
    ]) {
      expect(shapes.get(shape), shape).toEqual({ shape, where: ["plugin:mcp-gateway/server"], as: ["description"] });
    }
    expect([...shapes.keys()].some((shape) => shape.startsWith("Ask the person to add a server."))).toBe(false);
    // Spelled out, a constant "{}" is no slot of a template.
    expect([...shapes.keys()].some((shape) => shape.startsWith("Pass {} for none") || shape.startsWith("Send {}"))).toBe(false);
  });

  it("reads the summary of a plugin's CLI command (#363)", () => {
    const byText = new Map(extract(dir).map((entry) => [entry.en, entry]));
    const SUMMARY = [CLI_COMMAND_SUMMARY];
    for (const text of [
      "Run and inspect fixture workflows",
      "Expose this bb at https://<handle>.example.app once signed in",
      "Read a fixture environment's git status",
      "Request fixture credentials.",
      "Wide fixture command summary",
      "Narrow fixture command summary",
    ]) {
      expect(byText.get(text), text).toEqual({ en: text, where: ["plugin:workflows/server"], as: SUMMARY });
      expect(tierOf(byText.get(text)), text).toBe(3);
    }
    // A subcommand's, a record's and a host daemon's summary: a plain one.
    for (const text of [
      "Start a fixture workflow and return at once",
      "Manage fixture labels",
      "Add a fixture label",
      "Show a fixture git status",
      "Fixture record summary",
      "Fixture subcommand summary",
    ]) {
      expect(byText.get(text)?.as, text).toEqual(["summary"]);
    }
    expect(byText.get("Fixture host command summary")).toEqual({ en: "Fixture host command summary", where: ["plugin:workflows/host"], as: ["summary"] });
    // Several lines, or too long: not read at all.
    expect([...byText.keys()].some((text) => text.startsWith("First fixture line") || text.startsWith("Long fixture summary"))).toBe(false);
    // A template, by its shape.
    const shapes = new Map(extractTemplates(dir).map((entry) => [entry.shape, entry]));
    expect(shapes.get("Manage {} fixture items")).toEqual({ shape: "Manage {} fixture items", where: ["plugin:workflows/server"], as: SUMMARY });
  });

  it("reads bb's own details of a plugin's capabilities in its server (#363)", () => {
    const byText = new Map(extract(dir).map((entry) => [entry.en, entry]));
    const DETAIL = [CAPABILITY_DETAIL];
    for (const text of ["Skill this fixture adds to your agents", "Wide capability detail", "Narrow capability detail"]) {
      expect(byText.get(text), text).toEqual({ en: text, where: ["server"], as: DETAIL });
      expect(tierOf(byText.get(text)), text).toBe(1);
    }
    for (const absent of [
      "Bundled fixture plugin is unavailable",
      "Bare skill fixture detail",
      "Stop whatever uses that fixture port.",
      "Computed kind fixture detail",
    ]) {
      expect(byText.has(absent), absent).toBe(false);
    }
    const shapes = new Map(extractTemplates(dir).map((entry) => [entry.shape, entry]));
    expect(shapes.get("Mentions fixture with {}")).toEqual({ shape: "Mentions fixture with {}", where: ["server"], as: DETAIL });
  });

  it("reads the label, value and detail of a plugin server's card rows (#419)", () => {
    const byText = new Map(extract(dir).map((entry) => [entry.en, entry]));
    const where = ["plugin:cards-fixture/server"];
    const as = (position) => ({ where, as: [position] });
    for (const [text, position] of [
      ["Fixture sign-in", CARD_ROW_LABEL],
      ["Fixture address", CARD_ROW_LABEL],
      ["This fixture thread", CARD_ROW_LABEL],
      ["A fixture key, which you enter next", CARD_ROW_VALUE],
      ["Follow its fixture project", CARD_ROW_VALUE],
      ["Every fixture project", CARD_ROW_VALUE],
      ["Every fixture thread can use it.", CARD_ROW_DETAIL],
      ["Fixture threads there can use it.", CARD_ROW_DETAIL],
      ["Every fixture project, now and later.", CARD_ROW_DETAIL],
      ["Every fixture thread there.", CARD_ROW_DETAIL],
    ]) {
      expect(byText.get(text), text).toEqual({ en: text, ...as(position) });
    }
    // An option's id beside its label, `On` (a value both ways), and what no
    // card's row holds: another builder's, a value without a detail, a local
    // name passed to no builder.
    expect(byText.get("Fixture inner label"), "Fixture inner label").toEqual({ en: "Fixture inner label", ...as(CARD_ROW_LABEL) });
    expect(byText.get("Fixture after catch"), "Fixture after catch").toEqual({ en: "Fixture after catch", ...as(CARD_ROW_LABEL) });
    expect(byText.get("Fixture var label"), "Fixture var label").toEqual({ en: "Fixture var label", ...as(CARD_ROW_LABEL) });
    for (const absent of [
      "all",
      "every",
      "Fixture not a row",
      "Fixture other",
      "Fixture value without detail",
      "Fixture unused label",
      "Fixture outer only",
      "Fixture loop outer",
      "Fixture shadowed label",
      "Fixture shadowed value",
    ]) {
      expect(byText.get(absent)?.as.some((position) => position.startsWith("cardRow.")) ?? false, absent).toBe(false);
    }
    expect(byText.get("All fixture projects")?.as).toEqual(["label"]);
    const shapes = new Map(extractTemplates(dir).map((entry) => [entry.shape, entry]));
    for (const [shape, position] of [
      ["Fixture thread {}", CARD_ROW_LABEL],
      ["{} fixture keys, which you enter next", CARD_ROW_VALUE],
      ["Fixture project {}", CARD_ROW_VALUE],
      ["Sent as the {} fixture {}.", CARD_ROW_DETAIL],
      // A placeholder of bb's own in a detail (`isPlaceLineText`), the pieces of a joined detail.
      ["Its fixture tools are named {}__<tool>.", CARD_ROW_DETAIL],
      ["From fixture {}, {}", CARD_ROW_DETAIL],
      ["You enter fixture next: {}", CARD_ROW_DETAIL],
    ]) {
      expect(shapes.get(shape), shape).toEqual({ shape, ...as(position) });
    }
  });

  it.each([
    ["Run and inspect durable BB workflows", true],
    ["Reach this bb privately at https://<machine>.<tailnet>.ts.net through Tailscale Serve", true],
    ["a".repeat(MAX_LENGTH - 2) + "bc", true],
    ["a".repeat(MAX_LENGTH) + "b", false],
    ["Two\nlines", false],
    ["Two\rlines", false],
    ["Two\u2028lines", false],
    ["Two\u2029paragraphs", false],
    ["x", false],
    ["#, @", false],
  ])("isPlaceLineText(%j) is %j", (text, expected) => {
    expect(isPlaceLineText(text)).toBe(expected);
  });

  it("skips class names, comparisons, templates, vendors and backend noise", () => {
    const texts = new Set(extract(dir).map((entry) => entry.en));
    for (const absent of [
      "text-xs text-subtle-foreground",
      "Compact view",
      "files changed",
      "CarouselNext",
      "Vendor label",
      "Mermaid label",
      "Internal detail",
      "Spawn failed badly",
    ]) {
      expect(texts.has(absent), absent).toBe(false);
    }
  });

  it("skips the syntax highlighters' chunks (#274)", () => {
    const byText = new Map(extract(dir).map((entry) => [entry.en, entry]));
    // The libraries' errors and names, in text and in text properties
    // alike, and bb's own console error in the worker pool's chunk.
    for (const absent of [
      "Atomic group cannot have flags",
      "Uppercase",
      "Strikethrough",
      "Pierre Dark",
      "Pierre Dark Tritanopia",
      "Pierre Light Tritanopia",
      "Failed to apply the code theme to the Pierre worker pool",
      "Worker error:",
      "Worker slot failures",
      "Expected CSS palette",
      "Must invoke loadWasm first.",
      "A theme or themes option is required",
      "Highlighter is disposed",
    ]) {
      expect(byText.has(absent), absent).toBe(false);
    }
    // A string bb has elsewhere too keeps that place; a chunk whose name
    // only starts like a library's is bb's.
    expect(byText.get("Bold")).toEqual({ en: "Bold", where: ["core-settings"], as: ["title"] });
    expect(byText.get("Core settings label")?.where).toEqual(["core-settings"]);
    // No template of theirs.
    const libraries = new Set(["core", "engine-javascript", "engine-oniguruma", "highlights", "pierre-worker-pool", "shiki", "themes", "tokensToHtml"]);
    const where = [...extract(dir), ...extractTemplates(dir)].flatMap((entry) => entry.where);
    expect(where.filter((name) => libraries.has(name))).toEqual([]);
  });

  it("skips the chunks of @pierre/diffs' React components and of Markdown's HTML parser (#355)", () => {
    const byText = new Map(extract(dir).map((entry) => [entry.en, entry]));
    for (const absent of [
      "CodeView.getEditor: no valid instance exists",
      "Search with CodeView",
      "FileDiff: EditContext is not attached",
      "Parser was already resumed",
      "application/xhtml+xml",
      "Element",
    ]) {
      expect(byText.has(absent), absent).toBe(false);
    }
    // A string bb has elsewhere too keeps that place; a chunk whose name
    // holds a library's is bb's.
    expect(byText.get("Marker")).toEqual({ en: "Marker", where: ["markdown-html-preview"], as: ["label"] });
    expect(byText.get("Load diff")?.where).toEqual(["TimelineFileDiffBlock"]);
    // No template of theirs.
    const libraries = new Set(["FileDiff", "markdown-html", "plugin-pierre-runtime"]);
    const where = [...extract(dir), ...extractTemplates(dir)].flatMap((entry) => entry.where);
    expect(where.filter((name) => libraries.has(name))).toEqual([]);
    const shapes = extractTemplates(dir).map((entry) => entry.shape);
    expect(shapes.filter((shape) => /CodeView|PierreWorkerPoolGated|Cannot compile/.test(shape))).toEqual([]);
  });

  it("skips SVG path data and keeps the labels beside it (#355)", () => {
    const byText = new Map(extract(dir).map((entry) => [entry.en, entry]));
    expect([...byText.keys()].filter((text) => /^M\d/.test(text) && text !== "M1 Max")).toEqual([]);
    expect(byText.get("M1 Max")).toEqual({ en: "M1 Max", where: ["machine-os-mark-paths"], as: ["title"] });
    expect(byText.get("Windows")?.where).toEqual(["machine-os-mark-paths"]);
  });

  it("reads the chunks a plugin's entries reach, under the entry's name", () => {
    const byText = new Map(extract(dir).map((entry) => [entry.en, entry]));
    // Static import, lazy import(), and a chunk imported by another chunk.
    for (const text of ["Pair your phone", "Phone paired", "Shared ports"]) {
      expect(byText.get(text)?.where, text).toEqual(["plugin:connect/app"]);
      expect(tierOf(byText.get(text)), text).toBe(2);
    }
    // A chunk of the server entry is filtered like server.js itself.
    expect(byText.get("Remote access turned off")?.where).toEqual(["plugin:connect/server"]);
    expect(byText.has("Server chunk children")).toBe(false);
    // No entry loads it, so bb never shows it.
    expect(byText.has("Orphan chunk label")).toBe(false);
    // The chunk's hash never reaches the snapshot.
    const where = extract(dir).flatMap((entry) => entry.where);
    expect(where.filter((name) => /chunk/.test(name))).toEqual([]);
  });

  it("reads a machine's lifecycle messages from bb's server and the steps providers report (#174)", () => {
    const byText = new Map(extract(dir).map((entry) => [entry.en, entry]));
    for (const text of [
      "Preserving this machine.",
      "Machine suspension was interrupted.",
      "Environment cleanup failed",
      "Creating the machine…",
    ]) {
      expect(byText.get(text), text).toEqual({ en: text, where: ["server"], as: ["statusMessage"] });
      expect(tierOf(byText.get(text)), text).toBe(1);
    }
    // Also each branch of a conditional step, and a parenthesized fallback.
    for (const text of [
      "Preparing machine enrollment",
      "Starting enrolled machine",
      "Bootstrapping machine",
      "Waiting for the box",
    ]) {
      expect(byText.get(text), text).toEqual({ en: text, where: ["server"], as: ["report.step"] });
    }
    for (const text of ["Snapshotting the filesystem…", "Creating the sandbox…"]) {
      expect(byText.get(text), text).toEqual({
        en: text,
        where: ["plugin:environment-modal-sandbox/server"],
        as: ["report.step"],
      });
    }
    // A `const` in a block that ends before the call does not hide the
    // top-level writer.
    expect(byText.get("Host line from the top level")?.as).toEqual(["statusMessage"]);
    // A template whose every slot is a string constant.
    expect(byText.get("Waiting for daemon")).toEqual({ en: "Waiting for daemon", where: ["server"], as: ["statusMessage"] });
    // What a function returns where its result is a machine's message (#268).
    expect(byText.get("Machine needs a look")).toEqual({
      en: "Machine needs a look",
      where: ["server"],
      as: ["statusMessage"],
    });
    for (const absent of [
      // A call in the condition picks the branch; a nested namesake of a
      // writer is another function.
      "Testing mode",
      "Nested namesake",
      // A writer called through a parameter, also a destructured one, is
      // not the top-level namesake.
      "Unrelated format text",
      "State: Starting",
      "Setting up project on machine",
      "Retrying environment setup",
      "Host not found",
      "Server label",
      "Server message",
      "Snapshot log line",
      "Not a report step",
      "Not a step either",
      "enrolled",
    ]) {
      expect(byText.has(absent), absent).toBe(false);
    }
    // Templates stay out, as everywhere: "Machine suspension failed: ${m}".
    expect([...byText.keys()].filter((text) => /suspension failed|Building/.test(text))).toEqual([]);
  });

  it("returns a sorted, stable list", () => {
    const texts = extract(dir).map((entry) => entry.en);
    expect(texts).toEqual([...texts].sort());
  });

  it("lists label templates by shape, under the filters of strings (#198)", () => {
    const byShape = new Map(extractTemplates(dir).map((entry) => [entry.shape, entry]));
    expect(byShape.get("Delete {} threads?")).toEqual({
      shape: "Delete {} threads?",
      where: ["SettingsView"],
      as: ["title"],
    });
    expect(byShape.get("{} processors")?.as).toEqual(["meta"]);
    expect(byShape.get("Auto ({})")?.as).toEqual(["placeholder"]);
    // Each branch of a conditional, and a template within a template.
    expect(byShape.get("Saving {}…")?.as).toEqual(["text"]);
    expect(byShape.get("Save {}")?.as).toEqual(["text"]);
    expect(byShape.get("Nothing to update {}.")?.as).toEqual(["text"]);
    expect(byShape.get("Everywhere {}")?.as).toEqual(["text"]);
    // Words glued to a value in a JSX child, and whitespace collapsed.
    expect(byShape.get("of {} files")?.as).toEqual(["children"]);
    expect(byShape.get("Waiting for {}")?.as).toEqual(["label"]);
    expect(byShape.get("{} files changed")?.where).toEqual(["SettingsView"]);
    // Ranked like strings: a plugin's interface, its server.
    expect(byShape.get("{} ready")).toEqual({ shape: "{} ready", where: ["plugin:git/app"], as: ["title"] });
    expect(tierOf(byShape.get("{} ready"))).toBe(2);
    expect(byShape.get("Show {} commits")).toEqual({
      shape: "Show {} commits",
      where: ["plugin:git/server"],
      as: ["label"],
    });
    // A machine's lifecycle message and a provider's step.
    expect(byShape.get("Machine suspension failed: {}")).toEqual({
      shape: "Machine suspension failed: {}",
      where: ["server"],
      as: ["statusMessage"],
    });
    expect(tierOf(byShape.get("Machine suspension failed: {}"))).toBe(1);
    // What a function returns where its result is a machine's message, with
    // the string constants it names spelled out (#268); a name that is also
    // a parameter is a slot, and an environment's message is not read.
    for (const shape of ["Needs recovery: {} {}", "Needs recovery: {}", "{} {} shadowed"]) {
      expect(byShape.get(shape), shape).toEqual({ shape, where: ["server"], as: ["statusMessage"] });
    }
    expect(byShape.has("{}.")).toBe(false);
    expect([...byShape.keys()].filter((shape) => /Not a constant|Environment message/.test(shape))).toEqual([]);
    // A constant assigned again is a slot: the shape cannot know its text.
    expect(byShape.get("{} {} changed")).toEqual({ shape: "{} {} changed", where: ["server"], as: ["statusMessage"] });
    expect([...byShape.keys()].filter((shape) => /Initial|Updated/.test(shape))).toEqual([]);
    // Also one a compound assignment changes.
    expect(byShape.get("{} {} appended")?.as).toEqual(["statusMessage"]);
    // And a destructuring assignment.
    expect(byShape.get("State: {} {}")?.as).toEqual(["statusMessage"]);
    expect([...byShape.keys()].filter((shape) => /Old:/.test(shape))).toEqual([]);
    // A template whose every slot is a constant is a string, not a shape.
    expect(byShape.has("Waiting for daemon")).toBe(false);
    expect([...byShape.keys()].every((shape) => shape.includes("{}"))).toBe(true);
    expect(byShape.get("Building {} image")).toEqual({
      shape: "Building {} image",
      where: ["plugin:environment-modal-sandbox/server"],
      as: ["report.step"],
    });
  });

  it("leaves out templates that are code, values or out of reach", () => {
    const shapes = extractTemplates(dir).map((entry) => entry.shape);
    for (const absent of [
      "{} text-xs", // a class name
      "Tagged {} label", // a tagged template is code
      "/threads/{}", // a path
      "{} {}", // values alone
      "Compact {}", // a comparison
      "Key {}", // a key
      "on {}", // a lowercase fragment in a bare position
      "{}px wide", // a style
      "Vendor {} title", // a vendor chunk
      "Internal {} detail", // backend text outside the text properties
      "Spawn {} failed badly",
      "Orphan {} title", // a chunk no entry loads
      "Setting up {} on machine", // an environment's status, not a machine's
      "Server {} label", // bb's server: lifecycle messages, built-in commands and capability details only
    ]) {
      expect(shapes, absent).not.toContain(absent);
    }
    // Never among the strings, never a string among them. An agent tool's
    // description may hold a literal "{}" (#342): it is spelled out, no slot.
    const strings = extract(dir)
      .filter((entry) => !entry.as.includes("registerTool.description"))
      .map((entry) => entry.en);
    expect(strings.filter((text) => text.includes("{}") || /processors|ready/.test(text))).toEqual([]);
    expect(shapes.every((shape) => shape.includes("{}"))).toBe(true);
    expect(shapes).toEqual([...shapes].sort());
  });

  describe("npm run strings", () => {
    let repo;
    const read = (path) => readFileSync(join(repo, path), "utf8");
    const put = (path, value) => {
      mkdirSync(dirname(join(repo, path)), { recursive: true });
      writeFileSync(join(repo, path), typeof value === "string" ? value : JSON.stringify(value, null, 2));
    };
    const PREVIOUS = {
      "dict/source/bb-app.jsonl": '{"en":"Old label","where":["index"],"as":["text"]}\n',
      "dict/source/bb-templates.jsonl":
        '{"shape":"Old {} gone","where":["index"],"as":["text"]}\n' +
        '{"shape":"Save {}","where":["SettingsView"],"as":["text"]}\n',
      "dict/source/bb-lines.jsonl": '{"children":["Old ",{"value":true}," line"],"where":["index"]}\n',
      "dict/source/meta.json": '{\n  "bbApp": "9.9.8",\n  "strings": 1,\n  "templates": 2,\n  "lines": 1\n}\n',
    };

    beforeAll(() => {
      repo = mkdtempSync(join(tmpdir(), "extract-strings-repo-"));
      put("dict/ru/core.json", [{ en: "Copy link", ru: "Скопировать ссылку" }]);
      put("dict/ru/patterns.json", [
        { en: "{n} processor|{n} processors", ru: "{n} процессор|{n} процессора|{n} процессоров" },
      ]);
    });
    afterAll(() => rmSync(repo, { recursive: true, force: true }));

    it("writes nothing when the exclusion list is malformed", () => {
      for (const [path, body] of Object.entries(PREVIOUS)) put(path, body);
      put("dict/source/templates-excluded.json", [{ why: "", shapes: ["Save {}"] }]);
      expect(() => main(["--bb-app", dir, "--write"], { root: repo, log: () => {} })).toThrow(/must say why/);
      for (const [path, body] of Object.entries(PREVIOUS)) expect(read(path), path).toBe(body);
    });

    it("writes nothing when the todo list cannot be written", () => {
      for (const [path, body] of Object.entries(PREVIOUS)) put(path, body);
      put("dict/source/templates-excluded.json", [{ why: "Not looked at yet.", shapes: ["Save {}"] }]);
      const out = join(repo, "missing", "todo-ru.json");
      expect(() =>
        main(["--bb-app", dir, "--write", "--todo", "ru", "--out", out], { root: repo, log: () => {} }),
      ).toThrow(/ENOENT/);
      for (const [path, body] of Object.entries(PREVIOUS)) expect(read(path), path).toBe(body);
    });

    it("leaves all four files as they were when one of them cannot be written", () => {
      for (const [path, body] of Object.entries(PREVIOUS)) put(path, body);
      put("dict/source/templates-excluded.json", [{ why: "Not looked at yet.", shapes: ["Save {}"] }]);
      // The second file's temporary copy cannot be written: a directory is in the way.
      const blocked = join(repo, "dict/source", `bb-templates.jsonl.${process.pid}.tmp`);
      mkdirSync(blocked);
      try {
        expect(() => main(["--bb-app", dir, "--write"], { root: repo, log: () => {} })).toThrow(/EISDIR/);
        for (const [path, body] of Object.entries(PREVIOUS)) expect(read(path), path).toBe(body);
        expect(readdirSync(join(repo, "dict/source")).sort()).toEqual(
          [
            "bb-app.jsonl",
            "bb-lines.jsonl",
            "bb-templates.jsonl",
            `bb-templates.jsonl.${process.pid}.tmp`,
            "meta.json",
            "templates-excluded.json",
          ].sort(),
        );
      } finally {
        rmSync(blocked, { recursive: true, force: true });
      }
    });

    it("writes the snapshots, lists the templates a release added and removed, and warns", () => {
      for (const [path, body] of Object.entries(PREVIOUS)) put(path, body);
      put("dict/source/templates-excluded.json", [{ why: "Not looked at yet.", shapes: ["Gone {}", "Save {}"] }]);
      const lines = [];
      main(["--bb-app", dir, "--write"], { root: repo, log: (line) => lines.push(line) });

      const templates = extractTemplates(dir);
      expect(read("dict/source/bb-templates.jsonl")).toBe(
        templates.map((entry) => JSON.stringify(entry)).join("\n") + "\n",
      );
      expect(read("dict/source/bb-app.jsonl")).toBe(
        extract(dir).map((entry) => JSON.stringify(entry)).join("\n") + "\n",
      );
      const { lines: split } = extractSnapshot(dir);
      expect(split.length).toBeGreaterThan(0);
      expect(read("dict/source/bb-lines.jsonl")).toBe(split.map((entry) => JSON.stringify(entry)).join("\n") + "\n");
      // `children: [n, " files"]` in SettingsView: a value and a text.
      expect(split).toContainEqual({ children: [{ value: true }, " files"], where: ["SettingsView"] });
      expect(JSON.parse(read("dict/source/meta.json"))).toEqual({
        bbApp: "9.9.9",
        strings: extract(dir).length,
        templates: templates.length,
        lines: split.length,
      });

      // "Save {}" was there before, "Old {} gone" is gone.
      expect(lines).toContain(`templates since snapshot of 9.9.8: +${templates.length - 1} −1`);
      expect(lines).toContain('  + "{} processors"  (SettingsView)');
      expect(lines).not.toContain('  + "Save {}"  (SettingsView)');
      expect(lines).toContain('  − "Old {} gone"  (index)');
      // "{} processors" has a template in ru, "Save {}" is excluded, the rest warns.
      expect(lines).toContain(
        `templates of bb 9.9.9: ${templates.length}, 1 with a template in a language, ` +
          `1 excluded (dict/source/templates-excluded.json), ${templates.length - 2} neither`,
      );
      expect(lines).toContain('  tier 1  "Delete {} threads?"  (SettingsView; title)');
      expect(lines.filter((line) => /^ {2}tier .*"(\{\} processors|Save \{\})"/.test(line))).toEqual([]);
      expect(lines).toContain(
        "warning: 1 excluded template is not in bb 9.9.9; remove it from dict/source/templates-excluded.json:",
      );
    });

    it("compares a first run with nothing and warns all the same", () => {
      rmSync(join(repo, "dict/source"), { recursive: true, force: true });
      mkdirSync(join(repo, "dict/source"));
      const lines = [];
      main(["--bb-app", dir], { root: repo, log: (line) => lines.push(line) });
      expect(lines.some((line) => line.startsWith("since snapshot") || line.startsWith("templates since"))).toBe(false);
      expect(lines.some((line) => line.startsWith("warning: ") && line.includes("no template in any language"))).toBe(true);
    });
  });
});

describe("templateOf", () => {
  const nodes = (source) => {
    const file = ts.createSourceFile("x.js", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
    const found = [];
    const visit = (node) => {
      found.push(node);
      ts.forEachChild(node, visit);
    };
    visit(file);
    return found;
  };

  it("gives a template's shape and the text the filters read", () => {
    const [template] = nodes("x=`  ${n} of\t${m} ready `;").map(templateOf).filter(Boolean);
    expect(template).toEqual({ shape: "{} of {} ready", raw: "  0 of\t0 ready " });
  });

  it("spells out the string constants it is given", () => {
    const constants = new Map([["PREFIX", "Needs recovery:"]]);
    const [template] = nodes("x=`${PREFIX} ${sentence}`;")
      .map((node) => templateOf(node, constants))
      .filter(Boolean);
    expect(template).toEqual({ shape: "Needs recovery: {}", raw: "Needs recovery: 0" });
  });

  it("has none for a plain literal or a tagged template", () => {
    expect(nodes("x=`plain`;y=\"plain\";z=css`a ${b} c`;").map(templateOf).filter(Boolean)).toEqual([]);
  });
});
