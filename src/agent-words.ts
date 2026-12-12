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
 * - The prompt beside a child thread's card in its parent (`Fm`): the
 *   question, the reason the provider gives for an approval, a command, a
 *   tool's name; or bb's own words when there is none ("User answer
 *   requested", "File changes pending approval"), one per kind of card.
 */

import { isBbApprovalTitle, type ApprovalKind } from "./approval-card.js";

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

/**
 * Whether the piece at `index` of a question's row is the agent's (or the
 * answer the person gave): `pieces` are the row's pieces as bb wrote them,
 * in order, the lead first. A row of another lead holds none.
 *
 * With one question, the question after the lead; after "Answered" or
 * "Asked" bb's "2 questions" stands there for several (a question that
 * reads "2 questions" is taken for bb's). The answer after "Answered"
 * starts with bb's dash, and is there only for one question.
 */
export function isAgentRowPiece(pieces: readonly string[], index: number): boolean {
  const lead = pieces[0];
  const piece = pieces[index];
  if (lead === undefined || piece === undefined || index === 0) return false;
  if (ONE_QUESTION_LEADS.includes(lead)) return index === 1;
  if (!ANY_QUESTION_LEADS.includes(lead)) return false;
  const answered = lead === ANSWERED_LEAD && pieces[2]?.startsWith(ANSWER_DASH) === true;
  if (index === 1) return answered || !SEVERAL_QUESTIONS.test(piece);
  return index === 2 && answered;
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
