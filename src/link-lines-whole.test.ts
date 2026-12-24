// @vitest-environment jsdom
/**
 * #475 on bb 0.52.0's markup, in every language: two lines bb splits with a
 * link, kept English whole before, read whole in one language. A row cannot
 * translate a link's text (#164), so context entries translate each piece
 * next to the others (`siblingText`), the link's words included; alone each
 * piece stays English (an empty exact value), as for #330 and #469.
 *
 * - Settings → Mobile, Connect your phone with no route (AddMachineDialog):
 *   "No route is ready yet. Set one up in" + " " + the router link
 *   "Settings → Machines" + ".".
 * - bb account, a sign-out whose revocation failed (bb-account plugin `Ko`):
 *   "Signed out here, but getbb.app didn't confirm it revoked this server ("
 *   + bb's message + "). Remove it from" + " " + the link "your dashboard"
 *   + "."; the message stays as bb wrote it.
 *
 * `<!---->` splits bb's text nodes as React renders them side by side; the
 * comments go before the translator starts.
 */
import { afterEach, describe, expect, it } from "vitest";

import type { DictionaryLocale } from "./dictionaries/index.js";
import { contextFor, dictionaryFor, nameHintsFor, patternsFor, REGISTRY, rowsFor } from "./engine.js";
import { translateValue } from "./translate.js";
import { Translator } from "./translator.js";

let translator: Translator | null = null;
afterEach(() => {
  translator?.stop();
  translator = null;
  document.body.innerHTML = "";
});

const S = "<!---->";
const ROUTE_LEAD = "No route is ready yet. Set one up in";
const ROUTE_LINK = "Settings → Machines";
const REVOKE_LEAD = "Signed out here, but getbb.app didn't confirm it revoked this server (";
const REVOKE_MIDDLE = "). Remove it from";
const DASHBOARD = "your dashboard";
const MESSAGE = "fetch failed";

const NO_ROUTE =
  `<div class="overflow-hidden rounded-lg border"><div class="px-4 py-3"><p id="noRoute" class="text-sm text-subtle-foreground">` +
  `${ROUTE_LEAD}${S} ${S}<a id="routeLink" href="/settings/machines" class="underline underline-offset-2">${ROUTE_LINK}</a>.</p></div></div>`;
const REVOKED =
  `<div data-bb-plugin-root="" data-bb-plugin="bb--bb-account"><div><p id="revoked" class="text-xs text-destructive-text">` +
  `${REVOKE_LEAD}${S}${MESSAGE}${S}${REVOKE_MIDDLE}${S} ${S}<a id="dashboard" href="https://getbb.app/dashboard" target="_blank" rel="noreferrer">${DASHBOARD}</a>.</p></div></div>`;

const ENGLISH = {
  noRoute: `${ROUTE_LEAD} ${ROUTE_LINK}.`,
  revoked: `${REVOKE_LEAD}${MESSAGE}${REVOKE_MIDDLE} ${DASHBOARD}.`,
};

/** Each line as it reads, bb's message as written. */
const SHOWN: Record<DictionaryLocale, Record<keyof typeof ENGLISH, string>> = {
  ru: {
    noRoute: "Готового маршрута пока нет. Настрой его в разделе Настройки → Машины.",
    revoked: "Выход здесь выполнен, но getbb.app не подтвердил, что отозвал доступ этого сервера (fetch failed). Удали его в панели управления.",
  },
  de: {
    noRoute: "Noch keine Route bereit. Richte eine ein unter Einstellungen → Rechner.",
    revoked: "Hier abgemeldet, aber getbb.app hat nicht bestätigt, dass dieser Server widerrufen wurde (fetch failed). Entferne ihn in deinem Dashboard.",
  },
  uk: {
    noRoute: "Готового маршруту ще немає. Налаштуй його в розділі Налаштування → Машини.",
    revoked: "Тут вихід виконано, але getbb.app не підтвердив, що відкликав доступ цього сервера (fetch failed). Видали його на панелі керування.",
  },
  es: {
    noRoute: "Todavía no hay ninguna ruta lista. Configura una en Ajustes → Máquinas.",
    revoked: "Se cerró la sesión aquí, pero getbb.app no confirmó que revocó este servidor (fetch failed). Quítalo desde tu panel.",
  },
  "pt-BR": {
    noRoute: "Nenhuma rota pronta ainda. Configure uma em Ajustes → Máquinas.",
    revoked: "Você saiu aqui, mas o getbb.app não confirmou que revogou este servidor (fetch failed). Remova-o no seu painel.",
  },
  ja: {
    noRoute: "まだ利用可能なルートがありません。次の場所で設定してください： 設定 → マシン。",
    revoked: "ここではサインアウトしましたが、getbb.app はこのサーバーの取り消しを確認できませんでした（fetch failed）。次の場所から削除してください： ダッシュボード。",
  },
  ko: {
    noRoute: "아직 준비된 경로가 없습니다. 다음에서 설정하세요: 설정 → 머신.",
    revoked: "여기서는 로그아웃했지만 getbb.app이 이 서버의 해지를 확인하지 않았습니다(fetch failed). 다음에서 제거하세요: 대시보드.",
  },
  "zh-CN": {
    noRoute: "还没有可用的路由。请在以下位置设置： 设置 → 机器。",
    revoked: "已在此处退出登录，但 getbb.app 未确认已撤销此服务器（fetch failed）。请在以下位置将其移除： 仪表板。",
  },
  "zh-TW": {
    noRoute: "還沒有可用的路由。請在以下位置設定： 設定 → 機器。",
    revoked: "已在此處登出，但 getbb.app 未確認已撤銷此伺服器（fetch failed）。請在以下位置將其移除： 儀表板。",
  },
};

describe.each(REGISTRY)("link-split lines read whole in %s (#475)", (locale) => {
  const text = (id: string) => document.getElementById(id)!.textContent;

  function start(markup: string): void {
    translator?.stop();
    document.body.innerHTML = markup;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_COMMENT);
    const comments: Node[] = [];
    for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) comments.push(node);
    for (const comment of comments) comment.parentNode!.removeChild(comment);
    translator = new Translator({
      dictionary: dictionaryFor(locale),
      templates: patternsFor(locale),
      nameHints: nameHintsFor(locale),
      context: contextFor(locale),
      rows: rowsFor(locale),
      root: document.body,
      editorPlaceholders: [],
    });
    translator.start();
  }

  it("reads Settings → Mobile's line without a route in one language, the link's words too", () => {
    start(NO_ROUTE);
    expect(text("noRoute")).toBe(SHOWN[locale].noRoute);
    expect(document.getElementById("routeLink")!.getAttribute("href")).toBe("/settings/machines");
    translator!.stop();
    translator = null;
    expect(text("noRoute")).toBe(ENGLISH.noRoute);
  });

  it("reads bb account's failed revocation in one language, bb's message as written", () => {
    start(REVOKED);
    expect(text("revoked")).toBe(SHOWN[locale].revoked);
    expect(text("revoked")).toContain(MESSAGE);
    translator!.stop();
    translator = null;
    expect(text("revoked")).toBe(ENGLISH.revoked);
  });

  it("reads both lines on one page as alone", () => {
    start(NO_ROUTE + REVOKED);
    expect([text("noRoute"), text("revoked")]).toEqual([SHOWN[locale].noRoute, SHOWN[locale].revoked]);
  });

  it("keeps each piece English alone", () => {
    const pieces = [ROUTE_LEAD, ROUTE_LINK, REVOKE_LEAD, REVOKE_MIDDLE, DASHBOARD];
    for (const piece of pieces) expect(translateValue(dictionaryFor(locale), piece, patternsFor(locale)) ?? null, piece).toBeNull();
    start(pieces.map((piece, index) => `<div><p id="alone-${index}">${piece}</p></div>`).join(""));
    pieces.forEach((piece, index) => expect(text(`alone-${index}`)).toBe(piece));
  });
});
