/**
 * An agent's words (and its provider's) where bb shows them outside the
 * cards of an agent that waits (#179), bb 0.52 (thread-detail). Pure: the
 * translator (translator.ts) finds the places, this module reads bb's
 * English there. What is the agent's stays as it wrote it, even where it
 * reads like a label ("Settings", "Cancel"); bb's own words around it are
 * translated.
 *
 * - A question's row in the timeline (`hp`): bb's lead, then the question
 *   as the agent wrote it, and after "Answered" the answer ("— Red, Blue":
 *   the options' labels, or the text typed). With several questions bb
 *   writes "2 questions" in the question's place, its own words.
 * - The timeline's other rows of an agent's work (#186): bb's lead, or the
 *   label a provider gives a tool, then what the agent or its provider
 *   wrote: the permission it asked for, the command, the tool, the path,
 *   the query, the step of its plan (`AGENT_PIECE_LEADS`).
 * - A timeline row of one piece has no lead (#358): a reasoning row's
 *   heading (`Ap`, `Tf(detail)`) and the ongoing indicator's (`xG`) are
 *   the agent's but for bb's few words there (`isReasoningHeading`); a
 *   command's description (`Hf`) has the markup of a provider's label of a
 *   tool without a title (`Bf`), so the translator reads such a row by
 *   exact entries only, and the labels built from a tool's name in a tool's
 *   row (`TOOL_NAME_LEADS`).
 * - The prompt beside a child thread's card in its parent (`Fm`): the
 *   question, the reason the provider gives for an approval, a command, a
 *   tool's name; or bb's own words when there is none ("User answer
 *   requested", "File changes pending approval"), one per kind of card,
 *   and a tool's running label built from the tool the card asks for
 *   ("Running <tool>", #379: the translator reads it with the card's ask).
 */

import { isBbApprovalTitle, type ApprovalKind } from "./approval-card.js";
import { BB_TOOL_DONE_LABELS, BB_TOOL_LABELS } from "./dictionaries/bb-strings.js";

/** What bb writes in a question's place when the agent asked several at once. */
const SEVERAL_QUESTIONS = /^\d+ questions$/;

/** Before the answer in an answered question's row. */
const ANSWER_DASH = "— ";

/**
 * bb's leads of a question's row (bb 0.52): with one question the next
 * piece is the question; "Waiting for answers to" and "Delivering answers
 * to" (several questions) are followed by bb's "2 questions".
 */
const ONE_QUESTION_LEADS: readonly string[] = ["Waiting for answer", "Delivering answer"];
/** Leads after which the next piece is the question or bb's "2 questions". */
const ANY_QUESTION_LEADS: readonly string[] = ["Answered", "Asked"];
/** The lead after which the third piece is the answer. */
const ANSWERED_LEAD = "Answered";

/** bb's verbs of a file change (`Gf`): pending, done, failed, interrupted. */
const FILE_CHANGE_LEADS: readonly string[] = (
  [
    ["create", "Creating", "Created"],
    ["delete", "Deleting", "Deleted"],
    ["rename", "Renaming", "Renamed"],
    ["edit", "Editing", "Edited"],
  ] as const
).flatMap(([verb, pending, done]) => [pending, done, `Failed to ${verb}`, `Interrupted while ${pending.toLowerCase()}`]);

/** bb's leads of a web search's row (`Kf`): the queries follow, or bb's "web search" when there are none. */
const WEB_SEARCH_LEADS: readonly string[] = ["Running web search:", "Ran web search:", "Interrupted web search:"];

/** bb's leads of a plan's row (`xp`): the agent's step follows, or bb's count of the steps done. */
const PLAN_LEADS: readonly string[] = ["Updating plan", "Updated plan"];

/**
 * bb's leads of the timeline's rows (bb 0.52 thread-detail) after which the
 * next piece is what the agent or its provider wrote, in bb's emphasized
 * style or not. Some are built from a template in bb ("Permission granted
 * for this session:", "Failed to edit") and so are not in the snapshot of
 * bb's strings.
 */
export const AGENT_PIECE_LEADS: readonly string[] = [
  // A permission the agent asked for (`dp`): the permission (a tool's
  // name); a command, a tool or a file change denied (`Uf`, `Wf`, `Gf`).
  "Permission granted:",
  "Permission granted for this turn:",
  "Permission granted for this session:",
  "Permission grant interrupted:",
  "Permission denied:",
  // A command without the agent's description of it (`Uf`).
  "Running",
  "Ran",
  // A tool without a provider's label (`Uf`, `$f`), one in the background
  // (`tp`): the tool, or what it does as the agent described it.
  "Running tool:",
  "Ran tool",
  "Ran tool:",
  "Failed tool:",
  "Interrupted tool:",
  "Running in background:",
  // A subagent (`np`), a background command, a background agent, a
  // workflow (`sp`, `cp`, `lp`): its task, description or name.
  "Running subagent:",
  "Ran subagent:",
  "Failed subagent:",
  "Interrupted subagent:",
  "Running background command:",
  "Ran background command:",
  "Background command failed:",
  "Background command interrupted:",
  "Running background agent:",
  "Ran background agent:",
  "Background agent failed:",
  "Background agent interrupted:",
  "Running workflow:",
  "Ran workflow:",
  "Failed workflow:",
  "Interrupted workflow:",
  // A file read (`_p`, and a command bb reads as one, `Wf`): the path.
  "Reading",
  "Read",
  // A file change (`Gf`): the path.
  ...FILE_CHANGE_LEADS,
  // The web (`Kf`, `qf`): the queries, the address.
  ...WEB_SEARCH_LEADS,
  "Fetching:",
  "Fetched:",
  "Interrupted fetch:",
  // A plan's step (`xp`), an image the agent looked at (`Yf`).
  ...PLAN_LEADS,
  "Viewing image",
  "Viewed image",
  // A system message's title (`zL`, `environment-directory-updated`): the
  // directory the thread continues in (#403).
  "Continued in",
];

/**
 * bb's three-piece leads (`Uf`, `Wf`, `Gf`, `dp`): the lead, bb's word
 * between, then the command, the tool or the path as the third piece.
 */
const AGENT_PIECE_AFTER: ReadonlyMap<string, readonly string[]> = new Map([
  ["Waiting for approval", ["to run", "to use", "to edit"]],
  ["Waiting for permission", ["to use"]],
  ["Delivering permission", ["to use"]],
]);

/**
 * bb's leads, and the labels bb's providers give a tool, that a search's
 * row shows (`yp`, `Mp`): bb's own "for <query> in <folder>" ("matching
 * <pattern>", "in <folder>", "files") usually follows them, a sentence of
 * bb's that rows.json translates around the query and the folder
 * (`SEARCH_PIECE`). A provider's title of a search without a query that bb
 * reads (ACP's "Searched" "<title>", `np`) is the provider's.
 */
const SEARCH_LABELS: readonly string[] = ["Searching", "Searched", "Searching files", "Searched files", "Finding files", "Found files"];

/** bb's own piece of a search's row (`md`, `vp`): around the agent's query and folder, or "files". */
const SEARCH_PIECE = /^(?:(?:for|matching|in) [\s\S]|files$)/;

/**
 * Leads of a tool's row with the provider's label (`Bf`): the labels bb's
 * providers give a tool while it runs and once it has run ("Reading file",
 * "Ran command"), then the title the provider gave the call, if any.
 */
const TOOL_LEADS: ReadonlySet<string> = new Set([...BB_TOOL_LABELS, ...BB_TOOL_DONE_LABELS, ...SEARCH_LABELS]);

const PIECE_LEADS: ReadonlySet<string> = new Set(AGENT_PIECE_LEADS);

/**
 * The words of the labels bb's providers build from a tool's name (#358,
 * bb 0.52 `toolPresentation` of Claude Code, Codex, ACP and the app's own,
 * Codex's collab tools, ACP's tools of a kind): "Running <tool>" while it
 * runs, "Ran <tool>" once it has run; and of bb harness's label of a file
 * read on a machine, built from the machine's name (#273, tier 3, its
 * server's `presentation` of the read tool): "Reading on <machine>",
 * "Read on <machine>", the path after it. Their place-bound templates
 * (`tool-row`, name-hints.ts) read them in a tool's row only.
 */
export const TOOL_NAME_LEADS: readonly string[] = ["Running ", "Ran ", "Reading on ", "Read on "];

/**
 * A lead of a tool's row with the provider's label built from a value
 * (`Bf`): a tool's name after one of `TOOL_NAME_LEADS`, or a machine's after
 * bb harness's "Reading on " and "Read on ", then the title the provider
 * gave the call, or the path.
 */
const VALUE_TOOL_LEAD = /^(?:Running|Ran|Reading on|Read on) \S/;

/**
 * Whether `lead`, the first piece of a timeline row as bb wrote it, is the
 * label a provider builds from a tool's name or a machine's (#358:
 * "Ran mcp__notes", "Running spawn_agent", "Read on Studio"), and none of
 * bb's other leads ("Ran tool", "Running tool:", "Running command").
 */
export function isValueToolLead(lead: string): boolean {
  return VALUE_TOOL_LEAD.test(lead) && !PIECE_LEADS.has(lead) && !TOOL_LEADS.has(lead);
}

/** bb's own words in a reasoning row (bb 0.52 `Ap`): while it runs without a heading, and once done. */
const REASONING_WORDS: readonly string[] = ["Thinking\u2026", "Thought"];

/** bb's own words in the ongoing indicator below the timeline (`xG`): thinking without a heading, working. */
const ONGOING_WORDS: readonly string[] = ["Thinking\u2026", "Working..."];

/**
 * Whether `text`, exactly as bb wrote it, is the heading of an agent's
 * reasoning (#358, `Tf(detail)`: "Running tests", "Checking the build"):
 * the one piece of a reasoning row (`where` `row`) or of the ongoing
 * indicator (`ongoing`) that is none of bb's own words there.
 */
export function isReasoningHeading(text: string, where: "row" | "ongoing"): boolean {
  return text.trim().length > 0 && !(where === "row" ? REASONING_WORDS : ONGOING_WORDS).includes(text);
}

/**
 * Leads after which bb puts the provider's data in parentheses as the
 * third piece (the second without a tool): a subagent's type after its task
 * (`np`, "(Explore)"), the reason a permission grant was interrupted (`dp`).
 */
const PARENTHESIZED_AFTER: ReadonlyMap<string, number> = new Map([
  ["Running subagent:", 2],
  ["Ran subagent:", 2],
  ["Failed subagent:", 2],
  ["Interrupted subagent:", 2],
  ["Permission grant interrupted:", 2],
  ["Permission grant interrupted", 1],
]);

const PARENTHESIZED = /^\([\s\S]*\)$/;

/** How long a piece of work took, as bb writes it after a row's pieces ("250ms", "3s", "1h 2m"). */
const DURATION = /^(?:\d+ms|\d+h(?: \d+m)?(?: \d+s)?|\d+m(?: \d+s)?|\d+s)$/;

/** bb's count of a plan's steps done (`xp`), where the agent gave no step. */
const STEPS_DONE = /^\d+\/\d+ steps done$/;

/**
 * bb's summary of several pieces of work (`wp`, `Pd`: `Od`, `kd`, `Dd`,
 * `xd`, `jd`), split at its first space into a verb and the rest: the verbs
 * that also lead a command's or a file's row, each with the count it starts
 * with ("Ran" "2 commands", "Edited" "3 files"), then more of bb's counts,
 * each with its own verb or none ("…, explored 2 files, 1 search"), or
 * "updating plan", bb's one concept without a count (`kd`).
 */
const SUMMARY_COUNT = String.raw`\d+ (?:files?|commands?|subagents?|tools?|plugin steps?|search(?:es)?|lists?|search quer(?:y|ies)|web pages?|images?|times?)`;
const SUMMARY_CLAUSE = String.raw`(?:(?:(?:ran|running|explored|exploring|created|creating|deleted|deleting|edited|editing|renamed|renaming|researched|researching|viewed|viewing|generated|generating|updated plan|updating plan) )?${SUMMARY_COUNT}|updating plan)`;
const summaryRest = (first: string) => new RegExp(String.raw`^\d+ (?:${first})(?:, ${SUMMARY_CLAUSE})*$`);
const COMMANDS_REST = summaryRest("commands?|subagents?|tools?|plugin steps?");
const FILES_REST = summaryRest("files?");
const SUMMARY_RESTS: ReadonlyMap<string, RegExp> = new Map([
  ["Ran", COMMANDS_REST],
  ["Running", COMMANDS_REST],
  ...FILE_CHANGE_LEADS.filter((lead) => !lead.includes(" ")).map((lead) => [lead, FILES_REST] as const),
]);

/**
 * Whether `piece`, in the agent's place after `lead`, is bb's own: how
 * long the work took (a row with a provider's label and no title, its
 * timer still empty in the first second); "file changes" after "Permission
 * denied:"; "web search" for a search without queries; the count of a
 * plan's steps done; a provider's label for a background tool without a
 * title; bb's sentence of a search's row; the rest of bb's summary of
 * several pieces of work ("Ran" "2 commands", read whole).
 */
function bbPiece(lead: string, piece: string): boolean {
  if (piece.trim() === "" || DURATION.test(piece)) return true;
  if (lead === "Permission denied:") return piece === "file changes";
  if (WEB_SEARCH_LEADS.includes(lead)) return piece === "web search";
  if (PLAN_LEADS.includes(lead)) return STEPS_DONE.test(piece);
  if (lead === "Running in background:") return BB_TOOL_LABELS.includes(piece);
  if (SEARCH_LABELS.includes(lead)) return SEARCH_PIECE.test(piece);
  return SUMMARY_RESTS.get(lead)?.test(piece) === true;
}

/**
 * Whether the piece at `index` of a timeline row is the agent's or its
 * provider's (or the answer the person gave): `pieces` are the row's pieces
 * as bb wrote them, in order, the lead first. The lead is bb's, read
 * exactly as written; a row of another lead holds none.
 *
 * A question's row: with one question, the question after the lead; after
 * "Answered" or "Asked" bb's "2 questions" stands there for several (a
 * question that reads "2 questions" is taken for bb's). The answer after
 * "Answered" starts with bb's dash, and is there only for one question.
 *
 * The other rows of an agent's work: the piece after one of
 * `AGENT_PIECE_LEADS` or a provider's label of a tool (also a search's,
 * `SEARCH_LABELS`, and one built from the tool's name, `isValueToolLead`:
 * "Ran mcp__notes" "<title>", #358), or the third piece after "Waiting for approval" "to
 * run" (`AGENT_PIECE_AFTER`), unless it reads as bb's own words there
 * (`bbPiece`: a command that reads exactly like bb's summary, "2 commands"
 * after "Ran", is taken for it; so is "for <query>" after a search's
 * label); and the provider's data in parentheses after a subagent's task or
 * an interrupted permission (`PARENTHESIZED_AFTER`).
 */
export function isAgentRowPiece(pieces: readonly string[], index: number): boolean {
  const lead = pieces[0];
  const piece = pieces[index];
  if (lead === undefined || piece === undefined || index === 0) return false;
  if (ONE_QUESTION_LEADS.includes(lead)) return index === 1;
  if (ANY_QUESTION_LEADS.includes(lead)) {
    const answered = lead === ANSWERED_LEAD && pieces[2]?.startsWith(ANSWER_DASH) === true;
    if (index === 1) return answered || !SEVERAL_QUESTIONS.test(piece);
    return index === 2 && answered;
  }
  const between = AGENT_PIECE_AFTER.get(lead);
  if (between !== undefined) return index === 2 && between.includes(pieces[1] ?? "") && !bbPiece("", piece);
  if (index === PARENTHESIZED_AFTER.get(lead)) return PARENTHESIZED.test(piece);
  return index === 1 && (PIECE_LEADS.has(lead) || TOOL_LEADS.has(lead) || isValueToolLead(lead)) && !bbPiece(lead, piece);
}

/**
 * Whether a timeline row holds what an agent or its provider wrote, so that
 * its hint (`title`, the row's pieces whole) stays as bb wrote it: an
 * agent's piece (`isAgentRowPiece`), or bb's sentence of a search's row
 * around the agent's query or folder, which rows.json translates in the
 * row but no template reads apart in the hint.
 */
export function rowHoldsAgentWords(pieces: readonly string[]): boolean {
  const [lead, piece] = pieces;
  if (lead !== undefined && piece !== undefined && SEARCH_LABELS.includes(lead) && /^(?:for|matching|in) /.test(piece)) return true;
  return pieces.some((_, index) => isAgentRowPiece(pieces, index));
}

/**
 * The kind of a child thread's card shown in its parent: a question, a
 * plan to approve, or an approval of the kind its body tells
 * (approval-card.ts). A plugin's card (its own title as the prompt) has
 * none.
 */
export type ChildCardKind = "question" | "plan" | ApprovalKind;

/** bb's prompt of a question card without a question (bb 0.52). */
const QUESTION_PROMPT = "User answer requested";
/** bb's prompt of a plan without the provider's reason. */
const PLAN_PROMPT = "Plan ready for review";
/** bb's prompts of file changes and of a permission without a reason (or a tool's name). */
const LINES_PROMPTS: readonly string[] = ["File changes pending approval", "Permission request"];

/**
 * Whether `prompt`, exactly as bb wrote it, is one of bb's own prompts of a
 * child thread's card of any kind (`isBbChildPrompt`): where bb shows the
 * prompt without its card (the child threads card's toggle and a child's
 * row in it, #353), the card's kind is not on the page.
 */
export function isBbChildPromptOfAnyKind(prompt: string): boolean {
  return prompt === QUESTION_PROMPT || prompt === PLAN_PROMPT || LINES_PROMPTS.includes(prompt) || isBbApprovalTitle(prompt, "tool");
}

/**
 * Whether `prompt`, exactly as bb wrote it, is bb's own prompt beside a
 * child thread's card of `kind`: for a tool call the label bb's providers
 * give a running tool ("Running command"); for a command never (the
 * command is the prompt when there is no reason). Anything else there is
 * the agent's or its provider's.
 */
export function isBbChildPrompt(prompt: string, kind: ChildCardKind): boolean {
  switch (kind) {
    case "question":
      return prompt === QUESTION_PROMPT;
    case "plan":
      return prompt === PLAN_PROMPT;
    case "tool":
      return isBbApprovalTitle(prompt, "tool");
    case "command":
      return false;
    case "lines":
    case "empty":
      return LINES_PROMPTS.includes(prompt);
  }
}
