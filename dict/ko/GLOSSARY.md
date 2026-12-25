# Korean glossary for bb

Fixed terminology: one English term = one Korean equivalent across the whole
interface. Language code `ko` (directory `dict/ko/`, dictionary field
`"ko"`). Browsers sending `ko` or `ko-KR` (any case, `_` or `-`, with or
without extensions) get this dictionary on Automatic.

Translated from the English source strings. The other dictionaries were read
only to see where and how a string is used; Korean terms and word order are
this glossary's own. Terminology decisions are listed under "Decisions" at
the end. The dictionary awaits a review by a native speaker.

## Register

Decided before translating, and binding for every string:

1. **Sentences are 합쇼체** (formal polite): statements end in -ㅂ니다 /
   -습니다, questions in -ㅂ니까 / -습니까: "연결할 수 없습니다",
   "스레드를 삭제하시겠습니까?". This is the register of Windows, macOS and
   VS Code in Korean.
2. **Instructions take the polite imperative -세요**, as those interfaces
   do: "프로젝트를 선택하세요", "머신에서 `codex login`을 실행하세요".
   Never the stiff -십시오, never 해요체 statements (-해요, -돼요), never
   반말.
3. **Buttons, menu items, tabs, column headers and headings are nouns or
   noun phrases, without a sentence ending**: 저장, 삭제, 스레드 삭제,
   새 스레드, 다시 시도. Verbs that have no Sino-Korean noun take the -기
   form, as Windows does: 열기, 닫기, 펼치기, 접기, 보기.
4. **Status words are short nominal states**: 실행 중, 완료, 연결됨,
   사용 안 함, 보관됨. The suffix -됨 marks a finished state ("편집됨",
   "복사됨").
5. **Timeline entries** (what an agent did: "Ran command", "Read file",
   "Searched the web") are short reports in the 개조식 style, a noun phrase
   ending in -함 / -음 / -됨: "명령 실행함", "파일 읽음", "웹 검색함",
   "스킬 불러옴". A colon that bb follows with a value keeps it: "하위
   에이전트 실행:".
6. **No pronoun.** Korean drops the subject; 당신 is never used. "your" is
   left out ("your machines" → 머신) and "you" sentences become
   subjectless ("You can…" → "…할 수 있습니다").
7. **Honorific -시- only in questions and requests to the user**
   ("삭제하시겠습니까?"); statements about bb, agents or the system do not
   take it ("에이전트가 응답하지 않습니다").

## Core terms

| English | Korean | Note |
|---|---|---|
| thread | 스레드 | an agent conversation, as Slack and AI tools in Korean say |
| new thread | 새 스레드 | |
| child thread / parent thread | 하위 스레드 / 상위 스레드 | the bare key "Parent" is 상위 |
| parent, same env (a thread's relation badge in the composer's mention menu, beside "child thread", "same parent", "same environment"; "same env" its short word in a narrow menu, #302) | 상위 스레드; 같은 환경 | like 하위 스레드; 같은 환경 is short already |
| Tasks: <item>, Docs: <item>, GitHub issues: <item>, GitHub pull requests: <item> (the hint of a built-in plugin's item in the composer's mention menu, its provider's label as the group's heading reads it; a third-party provider's label and hint stay as written; bb's Tasks item's subtitle "<tracker project> · <status>" reads the status, #312) | 작업: …, 문서: …, GitHub 이슈: …, GitHub 풀 리퀘스트: … | the heading's words and the colon of 프로젝트: …; the item and the tracker project as written, the status by its entry |
| conversation | 대화 | where English says conversation |
| side chat | 사이드 채팅 | also the plugin name |
| turn | 턴 | "this turn" → 이번 턴 |
| session (a provider session) | 세션 | |
| project | 프로젝트 | |
| environment | 환경 | |
| worktree | 워크트리 | |
| workspace | 작업 영역 | as VS Code in Korean |
| checkout (noun: a project's copy on a machine) | 작업 사본 | the Git verb is 체크아웃; the branch picker's "Checkout" / "Checkout:" and the HEAD row "Checkout" are the action |
| machine | 머신 | |
| host | 호스트 | |
| server | 서버 | |
| provider | 공급자 | Claude Code, Codex, Pi; Microsoft's term |
| model | 모델 | |
| reasoning | 추론 | |
| effort (reasoning effort) | 추론 수준 | bare "Effort" → 수준 |
| thinking (indicator) | 생각 중… | |
| plugin | 플러그인 | |
| marketplace | 마켓플레이스 | |
| skill | 스킬 | |
| prompt | 프롬프트 | |
| tool | 도구 | |
| agent | 에이전트 | subagent → 하위 에이전트 |
| proxy | 프록시 | |
| settings | 설정 | |
| automation | 자동화 | a scheduled agent or script run |
| workflow | 워크플로 | |
| memory (agent memory) | 메모리 | |
| terminal | 터미널 | |
| filesystem | 파일 시스템 | |
| fold / unfold (the Monaco editor's commands, as in VS Code; "Monaco: " stays) | 접기 / 펼치기 | |
| snapshot (of a sandbox or a filesystem) | 스냅샷 | |
| compute (a cloud machine's running resource) | 컴퓨팅 리소스 | |
| panel | 패널 | |
| pane | 창 | as VS Code in Korean |
| window | 창 | |
| sidebar | 사이드바 | |
| footer (sidebar footer) | 바닥글 | |
| composer | 입력창 | the message box |
| timeline | 타임라인 | |
| attachment | 첨부 파일 | |
| draft (unsent composer text) | 임시 메시지 | a draft pull request, task or document is 초안; the Drafts plugin is 임시 보관함 |
| goal | 목표 | |
| plan | 계획 | the permission mode and a plan the agent writes |
| permission mode | 권한 모드 | |
| usage | 사용량 | |
| limit (quota or configured maximum) | 한도 | "usage limits" → 사용 한도; "Concurrency limit" → 동시 실행 한도 |
| steer (a running turn) | 끼어들기 | the message goes into the running turn |
| follow-up | 후속 메시지 | |
| handoff | 인계 | |
| queue / queued message | 대기열 / 대기 중인 메시지 | |
| toast / notification | 알림 | |
| archive / unarchive | 보관 / 보관 해제 | state: 보관됨 |
| pin / unpin | 고정 / 고정 해제 | |
| server move | 서버 이전 | |
| desktop app | 데스크톱 앱 | |
| Desktop (bare label: the desktop-app badge and Web/Desktop labels in Settings → Keyboard, the Updates card title, the machine type in machine settings) | 데스크톱 | one value for both meanings; awaiting a native speaker's look |
| Laptop, Cloud (machine types in Settings → Machines → a machine → Machine type, next to Desktop and Server) | 노트북, 클라우드 | |
| safe mode (plugins) | 안전 모드 | |
| Default (an option) | 기본값 | as an adjective: 기본 (기본 브랜치) |
| System default | 시스템 기본값 | |
| custom | 사용자 지정 | |
| preset | 프리셋 | |
| remote access | 원격 액세스 | |
| pairing / pair | 페어링 | |
| "paired <time>", "last seen <time>" in a machine's status line | "2분 전 페어링", "마지막 접속: 3시간 전" | |
| "<n> to fix" (Provider CLIs badge of a machine) | "2개 수정 필요" | |
| approve / approval | 승인 | |
| compact (context) | 압축 | |
| sandbox | 샌드박스 | |
| secret | 시크릿 | |
| vault (Docs plugin) | 보관소 | |
| route (how machines reach the server) | 경로 | |
| warm worktrees (set up ahead of time) | 준비된 워크트리 | |
| cold storage | 콜드 스토리지 | |
| thread outline | 스레드 개요 | |
| section (a group in the sidebar, "Collapse … section") | 섹션 | |
| Home (the start page, first button of the navigation rail) | 홈 | |
| needs attention (a child thread's status after its title, coordinator's timeline) | 확인 필요; also 완료됨, 실패함, 중단됨, 나에게 할당됨, 할당 해제됨 | |
| rail (strip beside the conversation) | 레일 | |
| directive (Markdown) | 디렉티브 | "instructions" is 지침 |
| instructions | 지침 | "Custom instructions" → 사용자 지정 지침 |
| tailnet | tailnet | |
| account | 계정 | |
| pool (the Account Pooler's pool of accounts) | 풀 | “풀에 계정이 없음”, “각 머신은 자체 토큰으로 풀에 접속합니다” |
| quota (a provider's usage quota) | 할당량 | “주간 할당량”; the Account Pooler's option "Expiring quota first" is “만료 임박 우선” (a select of 110 px) |
| account selection (the Account Pooler's strategies, a select of 110 px) | 한도까지 유지, 첫 계정으로 복귀, 부하 분산, 만료 임박 우선 | "Stay until limit", "Back to first", "Spread load", "Expiring quota first" |
| token (a machine's token to the pool); Rotate | 토큰; 교체 | the old token keeps working ten minutes |
| failover; metered fallback (an API key the pool uses last) | 장애 조치 (“장애 조치 순서”); 종량제 예비 수단 | 장애 조치 is Microsoft's term |
| threshold | 임계값 | “할당량 전환 임계값” |
| subscription (a provider's plan) | 구독 | “구독으로 로그인됨” |
| model provider (bb harness) | 모델 공급자 | |
| run (of an automation) | 실행 | "Runs" → 실행 기록, "Run now" → 지금 실행, "Next run" → 다음 실행 |
| template (an automation template) | 템플릿 | |
| expose (a port, bb connect) | 공개 | “포트 공개” |
| sign in / sign out | 로그인 / 로그아웃 | |
| repository | 리포지토리 | |
| phone | 휴대폰 | |
| folder / directory | 폴더 / 디렉터리 | 디렉터리 is the standard spelling (국립국어원), not 디렉토리 |
| browser | 브라우저 | |
| editor | 편집기 | |
| file | 파일 | |
| label | 레이블 | |
| string (UI text) | 문자열 | |
| device (a browser, phone or computer signed in to this bb) | 기기 | |
| sign-in (noun; device sign-in) | 로그인; "로그인된 기기" | |
| Require sign-in (the switch in Settings → Devices) | 로그인 필수 | |
| revoke (a signed-in device) | 해지 (not 취소, which is Cancel) | |
| MCP connection (an MCP server connected to bb) | MCP 연결 | |
| header (HTTP request header) | 헤더 | |
| switches (an MCP connection's on/off switches for projects and threads; the remove card's "Also deleted", #427) | 스위치 | |
| script (bb harness, background script) | 스크립트; "백그라운드 스크립트" | |
| gateway (MCP gateway) | 게이트웨이 | |
| Early access (tag after a plugin name) | 얼리 액세스 | |

## Permission and session modes

The composer's mode button. A narrow composer shows a mode's compact label
(`data-promptbox-compact-label`), which keeps the word of the full one.

| English | Korean |
|---|---|
| Default | 기본값 |
| Plan | 계획 |
| Accept Edits; Edits (its compact label) | 편집 자동 승인; “편집” |
| Approve for me | 대신 승인 |
| Full Access | 전체 액세스 |
| Bypass Permissions | 권한 우회 |
| Build (a provider's session mode next to Plan, OpenCode's default agent; "Session Mode: Build") | 빌드, the loanword a build reads elsewhere (OpenCode's Korean docs keep Build in Latin, but Plan is 계획 here); “세션 모드: 빌드”, “세션 모드: 계획” |
| Session Mode (the mode button's hint) | 세션 모드; a mode bb shows lowercase as the provider wrote it ("Session Mode: build") and one without a word of ours ("Code") stay as written |

## Git and developer terms

Git verbs and nouns are transliterated, as VS Code and the Korean edition of
Pro Git write them; merge is 병합, the word VS Code and GitHub Docs in
Korean use.

| English | Korean |
|---|---|
| commit (noun and verb) | 커밋 |
| branch | 브랜치 |
| merge (noun and verb) | 병합 |
| merge base | 병합 베이스 |
| pull request | 풀 리퀘스트 (short: PR) |
| fork | 포크 |
| stash | 스태시 |
| rebase | 리베이스 |
| checkout (verb) | 체크아웃; also the branch picker's "Checkout" / "Checkout:" (체크아웃 / 체크아웃:) and the HEAD row label |
| staged / unstaged | 스테이징됨 / 스테이징 안 됨 |
| remote | 원격 |
| upstream | 업스트림 |
| push / pull | 푸시 / 풀 |
| committed (changes) | 커밋됨 |
| untracked | 추적 안 됨 |
| ahead / behind / even with (a branch against its merge base; the Git status row of the thread details, "2 ahead of main") | 앞섬 / 뒤처짐 / 같음: "main보다 2개 앞섬", "main보다 1개 뒤처짐", "main 브랜치와 같음" (보다 never changes; 와/과 follows 브랜치, not the name: rule 4) |
| unified / split (the diff view) | 통합 / 분할 |
| whitespace | 공백 |

**Kept English**: diff (VS Code in Korean writes "diff 편집기"; 차이 alone
reads as "difference"), PR, and the names in Rules, item 1 (API, CLI, MCP,
ACP, SSH, URL, JSON, Markdown, …). A Latin word stays Latin; it is never
spelled in Hangul next to its translation.

## Actions (buttons: nouns, no period)

| English | Korean |
|---|---|
| Send | 보내기 |
| Stop | 중지 |
| Retry | 다시 시도 |
| Cancel | 취소 (keeps what is there; never for Discard) |
| Discard (edits) | 변경 사항 버리기; Discard and open is 변경 사항 버리고 열기. Both sit next to Cancel in the Monaco prompts, so they must not read 취소 |
| Close | 닫기 |
| Delete | 삭제 |
| Remove | 제거 |
| Rename | 이름 변경 |
| Edit | 편집 |
| Copy | 복사 |
| Save | 저장 |
| Open | 열기 |
| Create | 만들기 |
| New (adjective, badge) | 신규; 새로 만들기 only where the label is clearly a create command ("New thread" is 새 스레드). Above unread messages it is 새 메시지 (`context.json`) |
| Add | 추가 |
| Update | 업데이트 |
| Install | 설치 |
| Uninstall | 제거 |
| Enable / Disable | 사용 / 사용 안 함 (a toggle state: 사용함 / 사용 안 함) |
| Archive | 보관 |
| Unarchive | 보관 해제 |
| Pin / Unpin | 고정 / 고정 해제 |
| Search | 검색 |
| Show / Hide | 표시 / 숨기기 |
| Expand / Collapse | 펼치기 / 접기 |
| Back | 뒤로 |
| Next | 다음 |
| Continue | 계속 |
| Refresh | 새로 고침 |
| Restart | 다시 시작 |
| Loading… | 불러오는 중… |
| Done | 완료 |
| Failed | 실패 |
| Running | 실행 중 |
| Idle | 대기 중 |
| Unread | 읽지 않음 |
| Unread thread failed / succeeded | 스레드 실패(읽지 않음) / 스레드 완료(읽지 않음): the status of a run the user has not seen yet, not the mark-unread action |

With an object the noun follows it without a particle: "스레드 삭제",
"프로젝트 추가", "GitHub에서 열기" (a postposition that does not change
with the word before it, such as 에서, is fine).

## Plugin names

Built-in plugins named after what they do are translated, like any other
label. Product names stay English. Inside a sentence a translated plugin
name goes in single quotes: ‘메모리’ 제거.

Third-party plugins, those neither built into bb nor from its `bb-official`
marketplace, keep their English names where bb shows them as plugins: their
cards, plugin lists, the settings sidebar, their own pages, the install
dialog, the notices about an install or an update and the banner of plugins
that are not running. The plugin does this by itself (README, "Third-party
plugin names"), so they need no entry. This plugin is one of them, and its
own name, "Interface Language", has no entry at all: it stays English
everywhere, also inside a sentence or a notice of bb's.

Their descriptions have no entry either, in any file (#391): a
third-party plugin's description is its author's text, fetched from its
marketplace and rewritten with each release of the plugin, and bb shows it
as written, in every language. Do not translate one that the collected
strings list; the live check reports an entry for one as a problem. Two
kinds stay: an entry whose English is also one of bb's own strings, and
this plugin's own description.

| English | Korean |
|---|---|
| ACP providers | ACP 공급자 |
| Agent Annotations | 에이전트 주석 |
| Ask User Question | 사용자에게 질문 |
| Automations | 자동화 |
| Browser Automation | 브라우저 자동화 |
| Claude Code provider | Claude Code 공급자 |
| Codex provider | Codex 공급자 |
| Concurrency limit | 동시 실행 한도 |
| Custom instructions | 사용자 지정 지침 |
| Docs | 문서 |
| Drafts | 임시 보관함 |
| File Editor | 파일 편집기 |
| GitHub PR Status | GitHub PR 상태 |
| GitHub Star | GitHub 스타 |
| Inline visualizations | 인라인 시각화 |
| Keep Awake | 절전 방지 |
| Memory | 메모리 |
| PDF preview | PDF 미리 보기 |
| Personal workspace | 개인 작업 영역 |
| Pi provider | Pi 공급자 |
| Plugin API Tester | 플러그인 API 테스터 |
| Project checkout | 프로젝트 작업 사본 |
| Prompt Library | 프롬프트 라이브러리 |
| Provider retry | 공급자 재시도 |
| Provider usage | 공급자 사용량 |
| Remote access | 원격 액세스 |
| Secrets | 시크릿 |
| Server switcher | 서버 전환 |
| Side chat | 사이드 채팅 |
| Storage & retention | 저장 공간 및 보존 |
| Tasks | 작업 |
| Theme Preview | 테마 미리 보기 |
| Workflows | 워크플로 |
| Worktree | 워크트리 |
| Bulk reply | 일괄 답장 |
| MCP connections | MCP 연결 |
| Personal folder (formerly Personal workspace) | 개인 폴더 |

Kept in English (product names): bb account, bb cloud AI, bb connect, bb harness,
Account Pooler, BB guide, Plugin Guide, Modal Sandbox, BB Official,
Tailscale (and Tailscale Serve, Funnel, MagicDNS). Only a tag next to a
product name is translated: "Modal Sandbox [실험적]". Third-party plugin
names stay as they are.

The settings section of this plugin keeps the English word so a lost user
finds it: "언어 · Language" (`languageWord` in `src/messages.ts`).

## Typography

1. **Western punctuation.** Korean is written with the ASCII marks
   `. , ? ! : ;` and `( )`, not the full-width marks of Chinese and
   Japanese. The engine's full-width conversion (`ENDS_IN_CJK` in
   `src/translate.ts`) therefore does not apply to Hangul: "설정:" stays
   "설정:".
2. **Word spacing (띄어쓰기)** follows the standard orthography: words are
   separated by spaces, particles and endings attach to the word before
   them ("스레드를", "설정에서").
3. **Hangul and Latin.** A Latin word is a word like any other: a space
   separates it from the next Korean word ("Claude Code 공급자",
   "GitHub PR 상태"), a particle attaches without a space ("GitHub에서",
   "bb를", "Git으로"). The particle is chosen by how the Latin word is read
   aloud: bb (비비) → 를/가/는, Git (깃) → 을/이/은, Codex (코덱스) → 를,
   Claude Code (클로드 코드) → 를, JSON (제이슨) → 을, URL (유알엘) → 을,
   PR (피알) → 을, CLI (씨엘아이) → 를, API (에이피아이) → 를, MCP
   (엠씨피) → 를, SSH (에스에스에이치) → 를.
4. **Numbers and counters attach**: "3개", "2대", "5분 전", "80%".
   Counters: 개 (files, tools, plugins, threads, projects, generic items),
   대 (machines), 장 (images), 회 (searches, attempts), 명 (people).
   The counted noun comes first: "파일 3개", "머신 2대".
5. **Quotes.** Double quotes “” for a quoted text or name of the user's data,
   single quotes ‘’ for a plugin or menu name inside a sentence. A label
   whose English uses straight quotes keeps the straight quotes.
6. **Ellipsis:** keep the single `…` of the original ("불러오는 중…").
7. **Keys, shortcuts, file names, commands and code** in backticks stay as
   they are: "머신에서 `codex login`을 실행하세요."
8. **No period in headings, buttons and menu items.** Full sentences keep a
   period when the original has one.

## Rules

1. **Do not translate proper names:** BB, bb, Codex, Claude Code, Claude,
   Cursor, Amp, Pi, GitHub, GitLab, Linear, Jira, Git, npm, ntfy, Ghostty,
   Mermaid, Tailwind, Markdown, JSON, SQLite, macOS, Linux, Windows, MCP,
   ACP, API, CLI, SSH, URL.
2. **Short.** Hangul is wide, so a Korean label of fewer characters can
   still be as wide as the English one. Drop words the context makes
   obvious, prefer the noun over the -하기 phrase (삭제, not 삭제하기), and
   keep buttons, tabs and sidebar rows to the point for the 390px phone
   layout.
3. **Keep the original's trailing characters:** `…`, `:`, `?`, `!`, arrows.
4. **aria-label and tooltip** are translated the same way as the visible
   label of the same action.
5. **Do not guess:** if a string is a code fragment, an icon name, a file
   path, a technical identifier, or its meaning is unclear without context,
   leave `ko` empty. An empty value is safe: the string stays English. A
   word that is the same in Korean (a product name) is written as is; the
   build leaves it out of the dictionary.
6. **Sentence fragments** that bb joins with a link or a value are only
   translated when Korean word order still works around the gap; otherwise
   `ko` stays empty (Korean puts the verb last, so "Open {link} in …"
   fragments rarely survive).

## Templates (patterns.json)

Labels with a number or a name filled in go to `dict/ko/patterns.json`; the
format is described in the README ("Templates with numbers and names").

1. **One form only.** Korean has a single plural category (`other`), and a
   counted noun does not change with the number, so a translation never has
   `|`: `{"en": "{n} file|{n} files", "ko": "파일 {n}개"}`.
2. **The counted noun first, the counter after the number:** "스레드
   {n}개", "머신 {n}대", "이미지 {n}장".
3. **Relative times:** "11h ago" → "{n}시간 전", "1d ago" → "{n}일 전",
   "5m ago" → "{n}분 전", "2w ago" → "{n}주 전".
4. **No particle after a placeholder.** Korean particles change with the
   last sound of the word before them (은/는, 이/가, 을/를, 와/과, 으로/로),
   and a placeholder can end in anything: a version ("0.52.0", read 영 with
   a final consonant), a machine name, a count. So every template is
   phrased so that the placeholder is followed by a counter, a noun, a
   space, punctuation, or a postposition that never changes (에서, 에, 의,
   중, 까지): "{name}에서", "bb {name} 버전으로 업데이트함", "{n}개 중
   {n2}개". No template in this dictionary needs a compromise pair such as
   을(를); if one ever does, it is listed here.
5. **"Expand/Collapse … threads" carry a name, not a count:** bb puts a
   thread title or environment name there, so the template is `{name}`:
   "{name} 스레드 펼치기".
6. **The plugin's own messages** (`src/messages.ts`) follow the same rule:
   a language name, a version, an error or a code is placed before a noun,
   after a colon, or inside parentheses, never before a variable particle
   ("자동: 브라우저 언어는 Deutsch입니다." takes 입니다, which attaches to
   any noun).
7. **A name in a sidebar hint**: a name of the user's data goes in “”:
   “{name}” 섹션 접기, “{name}” 스레드 접기; bb's own groups, menu names, go in ‘’ as
   the sidebar shows them: ‘스레드’ 섹션 접기.
8. **Hints with the name of their place** (entries with `"place"` in
   patterns.json, #145, #146, #187) hold only in their place, around the name
   that place shows, quoted as in rule 7: the link over a thread's row “{name}”
   스레드 열기, with a draft “{name}” 스레드 열기(제출하지 않은 임시 메시지); the new-thread button
   and the menu of a project's or a machine's group “{name}” 섹션에 새 스레드,
   “{name}” 섹션 작업, worded like the same header's “{name}” 섹션 접기 and like bb's
   own Personal project. The name is never changed, so the phrase is built
   around it. Outside the sidebar: “{name}” 머신 열기, “{name}” 머신 작업 (a machine's
   row in Settings → Machines and its page); “{name}” 프로젝트 설정 열기, “{name}” 프로젝트
   작업 (a project's row and page); “{name}” 폴더 작업 (a folder's row, `{name}` is
   its path); “{name}” 플러그인 작업 (a plugin's page). The tooltip of a group's
   new-thread button reads as the button, a project group's touch sheet on a
   phone as the group's menu. Names stay as written; a built-in plugin's name
   is the glossary's, as its page shows it.
9. **Hints with several names** (`warm-worktrees`, #183): the count menus and
   folder checkboxes of a project's warm worktrees (Settings → Plugins →
   Worktree) hold `{name}` the project, `{name2}` the machine or the folder,
   `{name3}` the folder after a machine, in the order bb writes them; the
   translation keeps each once, in the order the language needs:
   “{name2}” 머신의 “{name}” 프로젝트 준비된 워크트리: “{name3}” 폴더의 워크트리. The `title` of the machine a terminal
   starts on (`terminal`) is 머신: {name}, like bb's own "Machine: Loading…".
10. **More places with a name** (#195): the menu of a machine's checkout on a
   project's page “{name}” 머신의 작업 사본 작업 (`{name}` is the machine); the switch
   and the settings of a plugin's page and its card in the catalog “{name}”
   플러그인 사용, “{name}” 플러그인 사용 안 함, “{name}” 플러그인 설정, “{name}” 플러그인 세부 정보 열기; the
   drag handle of a project in Settings → Projects “{name}” 프로젝트 순서 변경; an
   account's row in the Account Pooler “{name}” 계정 열기, “{name}” 계정 작업, “{name}”
   계정 순서 변경, “{name}” 계정 세부 정보 열기 (`{name}` is the account's label); an MCP
   connection's row “{name}” MCP 연결 열기; a skill's page “{name}” 스킬 작업; an
   automation's row and page “{name}” 자동화 사용, “{name}” 자동화 사용 안 함, “{name}” 자동화
   작업. A machine group's touch sheet on a phone reads as the group's menu. The
   file preview's "Not found on <machine>. Pick another machine above." (#197)
   is a template that keeps the machine's name as written: “{name}” 머신에서 찾을 수
   없습니다. 위에서 다른 머신을 선택하세요.; bb's own "this machine" in its place is an exact
   entry, 이 머신에서 찾을 수 없습니다. 위에서 다른 머신을 선택하세요..

11. **The usage panel's machine and the Account Pooler's dialogs** (#217, #209):
   the usage panel's picker 사용량 머신: {name}, its tab panel {name} 모든 계정 사용량 and
   {name} {name2} 사용량 (`{name}` is the machine or the usage source the picker
   shows, `{name2}` the provider; both kept as written); the titles of the
   Account Pooler's dialogs “{name}” 계정을 제거하시겠습니까? and “{name}” 계정에 다시 로그인
   (`{name}` is the account's label). The details dialog's title is the label
   alone and stays as written.

12. **Install buttons, banners, skill cards, marketplaces, drag handles and
    shortcuts** (#208, #162): a plugin's card in the catalog “{name}” 플러그인 설치,
    “{name}” 플러그인 설치 ({label}), “{name}” 플러그인 설치됨 ({label}), “{name}” 플러그인 설치
    취소, its tooltip “{name}” 플러그인을 설치하는 중입니다. 취소하려면 클릭하세요.; an installed
    plugin's card “{name}” 플러그인 세부 정보 열기; the banner of plugins that are not
    running “{name}” 플러그인 세부 정보 보기. `{name}` is a built-in plugin's name as this
    glossary words it, a third-party plugin's as written; `{label}` is bb's
    count or state after the name (설치 {n}회, New, Built in), translated as that
    label is elsewhere. A skill's card “{name}” 스킬 세부 정보 보기, “{name}” 스킬을 새 bb
    스킬로 포크, its tooltip “{name}” 스킬 포크 (the skill's name as written). The handle
    of a row in a list sorted by dragging “{name}” 순서 변경 (`{name}` is the row's
    label as the row shows it). Templates around bb's labels: the shortcut
    recorder “{label}” 바로 가기 키 기록, 현재 바로 가기 키 {name} (`{label}` is bb's action
    in this language's words, `{name}` the person's keys as written), “{label}”
    바로 가기 키 기록, 현재 지정되지 않음, “{label}” 바로 가기 키를 기록하는 중입니다. 키를 누르거나 Escape를 눌러
    취소하세요., “{label}” 바로 가기 키 지우기, “{label}” 바로 가기 키 재설정; the sort menus 정렬:
    {label}, 정렬: {label}, 오름차순, 정렬: {label}, 내림차순; a provider's notice {name}
    업데이트 있음. A plugin marketplace's row in Settings → Plugin marketplaces
    “{name}” 마켓플레이스 사용, “{name}” 마켓플레이스 새로 고침, “{name}” 마켓플레이스 제거 (`{name}` is
    the marketplace's display name as written).
    The controls of those rows name the same label (#243): 사이드바에 “{name}” 표시
    (the checkbox of the sidebar's customize lists), 바닥글에 “{name}” 표시 (Settings
    → Sidebar footer), 바닥글에 “{name}” 추가 and 바닥글에서 “{name}” 제거 (the footer's
    customize list); `{name}` is the row's label as the row shows it, like the
    handle's. A provider's CLI notices (#244): {name} CLI가 설치되지 않음, its
    description bb에서 {name} 세션을 시작하려면 {name} 설치가 필요합니다. (the same provider's
    name twice; no particle after `{name}`: 설치 follows it as a noun, rule 4),
    and {name} 업데이트 필요; the provider's name as written.
    The update notices' descriptions (#293), the versions as written: “{name};
    {name2} 이상 필요”, “{name}; 더 새로운 버전 필요”, “{name}; 새 릴리스 있음”; with bb's
    "Installed version unknown" for the version “설치된 버전을 알 수 없음; {name} 이상 필요”,
    “설치된 버전을 알 수 없음; 더 새로운 버전 필요”, “설치된 버전을 알 수 없음; 새 릴리스 있음”, “설치된 버전을 알 수 없음
    -> {name}” ("0.30.1 -> 0.41.0" has no words and stays as it is). The
    composer's notice of a provider whose CLI is missing or too old (#294): its
    title “{name} 미설치”, “{name} 업데이트 필요” and its button “{name} 설치”, “{name}
    업데이트” (shown when bb has an install action; name hints of the place
    `provider-notice`), its description “스레드를 시작하기 전에 {name} 설치가 필요합니다.”, “스레드를
    시작하기 전에 {name} 업데이트가 필요합니다.”, and bb's version sentence after it “설치된 버전:
    {name}; {name2} 이상 버전이 필요합니다.”, “설치된 버전: {name}; 더 새로운 버전이 필요합니다.”, “{name}
    이상 버전이 필요합니다.” (no particle after `{name}`, rule 4); the provider's name as
    written.

13. **The skills plugin's texts and the plugin switches** (#245, #246):
    a skill's badge ““{name}” 스킬은 BB Official입니다”, ““{name}” 스킬은 {label}에서 공유됩니다”, ““{name}” 스킬은 {label}에서 가져왔습니다”, ““{name}” 스킬은 “{name2}” 플러그인에 포함되어 있으며 {label}에서 읽습니다”, ““{name}” 스킬은 “{name2}” 플러그인({label} 플러그인)에 포함되어 있습니다”
    (`{name}` is the skill, `{name2}` bb's words for the plugin it comes
    with, `{label}` the providers, all as written); the badge's tooltip
    “포함 위치: “{name}” 플러그인.”, “포함 위치: “{name}” 플러그인, {name2}에서 읽음.” (rows), “읽는 공급자: {name}”, and a
    provider's skill's menu “{name}에 포함됨”; the registry card's byline “제공: {name}”
    (the source as written), its counts “별표 {n}개”, “설치 {n}K회” and bb's short
    forms “별표 {n}K개”, “설치 {n}M회” (one form: a thousand of anything), the
    placeholder ““{name}” 스킬 불러오는 중”, a file's note “파일을 불러오지 못했습니다: {name}.”, the path's hints
    “스킬 경로 복사: {name}”, “새 탭에서 {name} 열기”, the delete dialog “"{name}" 스킬을 현재 위치에서 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.”, and a person's
    search “"{name}"에 일치하는 스킬이 없습니다”, “이 필터에서 "{name}"에 일치하는 스킬이 없습니다.”, “"{name}"에 일치하는 skills.sh 리소스가 없습니다”, “"{name}"에 일치하는 플러그인이 없습니다”. A plugin's switch that
    bb words with its id says the plugin's name as its card or heading shows
    it: ““{name}” 플러그인 사용 안 함(오류, 실행 중 아님)” (also with “incompatible” and “missing”); the
    first-run guide's cards ““{name}” 플러그인 켜기”, ““{name}” 플러그인 끄기”. A marketplace's toast
    ““{name}” 마켓플레이스를 추가했습니다” with “플러그인 {n}개가 등록되어 있습니다. 마켓플레이스를 추가해도 아무것도 설치되지 않습니다.”, and its remove dialog ““{name}” 마켓플레이스를 제거하시겠습니까?” (the
    marketplace's name as written).

14. **bb harness's sign-in status, the bulk-archive notice and a plugin
    command's description** (#161): “API 키로 로그인됨, 모델 {n}개”, also
    “구독으로 로그인됨, …” and “로그인됨, …”; without models an exact entry per
    status, “…, 하지만 이 공급자에는 이 로그인 방식으로 쓸 수 있는 모델이 없음”.
    “스레드 {n}개 보관됨”. "Plugin: <id>" (Settings → Keyboard) reads
    “플러그인: {name}”. A hint bb builds around a task's status names it as
    the status shows: “상태 변경, 현재 완료”.

## Sentences split into pieces (rows.json)

Sentences that bb renders as several text nodes go to `dict/ko/rows.json`;
the format and the safety rules are in the README ("Sentences split into
pieces"). The translation fills the pieces bb renders; a value (command,
tool, folder) stays where bb puts it, so the sentence is built around it.

1. **"Label: value":** the verb cannot follow the value in a status row, so
   the row reads as a label with a colon before the value: the first piece
   takes the noun phrase, the connector piece ("to run") the verb:
   실행 승인 + 기다리는 중: + ls -la, 사용 권한 + 기다리는 중: + Bash. No piece
   stays empty (bb would still leave room for it); a space after the colon.
2. **Listing:** 파일 목록 조회됨: {name} (done), 파일 목록 조회 중: {name}
   (in progress).
3. **Child threads:** 이 스레드의 / 이 스레드들의 + 하위 스레드 {n}개도 +
   삭제됩니다.
4. **Group headers:** 승인 기다리는 중: 명령 {n}개 (also 파일 변경, 도구).
5. **Search:** 검색함: {name2}에서 “{name}” (done), 검색 중: {name2}에서
   “{name}” (in progress); without a folder 검색함: “{name}”, without a query
   검색함: {name}에서, with neither 파일 + 검색함 (the noun moves into the
   verb piece). The query is the user's text and goes in “”; 에서 never
   changes with the sound before it.
6. **Exploration headers:** 탐색함: 파일 {n}개 (also 검색 {n}회, 목록 {n}개), 탐색 중: … in
   progress. The same text serves the header as one text node
   (`patterns.json`). A header that counts several kinds ("Explored 2 files, 1
   search") joins the counts with a comma: 탐색함: 파일 2개, 검색 1회 (`{list}`, #122).
  
   A summary that also names other work ("…, edited 2 files, ran 1
   command"): item 10.
   The status of a summary's steps after it ("1 error", "2 errors, 1
   interrupted", #264): 오류 {n}개, 중단 {n}개, joined with a comma: 오류 2개,
   중단 1개; in the row's hint in ASCII parentheses after the summary.
7. **Tools with their own label:** Claude Code's Grep ("Searched files" +
   "for …") reads as item 5; Glob: 파일 찾음: {name2}에서 패턴 “{name}” (done),
   파일 찾는 중: 패턴 “{name}” (in progress).
8. **Bulk thread menu header** ("2 threads" + "selected"): 스레드 {n}개 선택됨.
9. **A message an agent sent to another thread** ("Sent to" + the thread,
   #189): 받는 사람: + the recipient's thread link, the counterpart of 보낸 사람:
   ("Message from"); the title is a fixed slot after the label and stays as
   written, so the order is a label, not a sentence.
10. **Work summaries** (#263). The object, the count, the verb, as 명령 {n}개
    실행함: 파일 {n}개 생성함／삭제함／편집함／이름 변경함, 이미지 {n}장 확인함／생성함, 하위 에이전트
    {n}개 실행함, 계획 {n}회 업데이트함; web research as exploration: 조사함: 검색어 2개, 웹 페이지
    1개. In progress 파일 {n}개 만드는 중／삭제 중／편집 중／이름 변경 중, 이미지 {n}장 보는 중／생성 중,
    명령 {n}개 실행 중 (also 하위 에이전트, 도구, 플러그인 단계), 조사 중: …. A summary of several
    concepts joins them with a comma, as the counts of one list: 탐색함: 파일 3개, 검색 1회,
    파일 2개 편집함, 명령 1개 실행함. Every concept keeps its verb, also beside one
    with the same (명령 1개 실행함, 도구 1개 실행함): a concept starts with its noun,
    so the words two concepts share at the start are no verb (이미지 1장 확인함, 이미지
    2장 생성함), and the plugin names them once only in the other languages (#470).
    A group's header keeps the pieces of its first
    concept and adds the rest after the second piece. Approval groups of
    several kinds: 승인 기다리는 중: 명령 1개, 파일 변경 2개, 거부됨: 명령 1개, 도구 1개.

11. **bb connect with remote access off** (#161): the address moves into
    the sentence: “이 bb는 bb 계정에 로그인된 상태로 유지됩니다. 원격 액세스를 켜면” +
    “me.getbb.app에서 다시 접속할 수 있습니다” + “.” (에서 never changes with the
    sound before it).

## Decisions

1. Register: **합쇼체 for sentences, -세요 for instructions, nouns for
   labels** (see "Register"). 해요체 throughout would be friendlier but
   mixes badly with the noun labels and the formal error messages the
   major desktop interfaces use; one register is kept everywhere.
2. thread: **스레드**, the word Korean users know from Slack and AI chat
   tools; 대화 stays for "conversation".
3. worktree: **워크트리**, a transliteration like the other Git terms;
   작업 트리 would collide with 작업 (task, Tasks plugin).
4. provider: **공급자**, Microsoft's Korean term; 프로바이더 is longer and
   the label sits in narrow settings rows.
5. Git terms are transliterated (커밋, 브랜치, 푸시, 리베이스); merge is
   **병합**; **diff stays English**.
6. Delete is **삭제**, Remove and Uninstall are **제거**: Korean software
   uses 제거 for taking something out of a list and for uninstalling.
7. archive: **보관** / unarchive **보관 해제**, as Gmail and Outlook in
   Korean.
8. composer: **입력창**.
9. steer: **끼어들기**: the message goes into the running turn rather than
   waiting for it to end.
10. Timeline entries use the 개조식 report style (-함/-음/-됨), not
    -했습니다: they are short log lines read at a glance.
11. Punctuation is Western (Typography, item 1): unlike Chinese and
    Japanese, Korean does not use full-width marks, so the engine keeps the
    ASCII mark after Hangul.
12. "Listed" is one key for two places: the marketplace label before the
    publication date and the timeline prefix "Listed files in …". No Korean
    word fits both (등록일 / 목록 조회함), and neither place can be told
    apart by a `context.json` condition (the sibling is a date or a path),
    so it **stays English**, as in Brazilian Portuguese; the rest of that
    timeline line ("files in …") is English anyway. "Created" is one key for
    the project's creation date and the timeline prefix "Created <file>":
    the neutral noun **생성** fits both.

## Approval card and editor prompt (#135, #136)

| English | Korean |
|---|---|
| Item: {name} (approval card: the provider's item id) | 항목: {name} |
| Command: {name} (approval card) | 명령: {name} |
| Action: {name} (approval card: what a command does) | 작업: {name} |
| Write root: {name} (approval card: the folder the agent may write under) | 쓰기 루트: {name} |
| Session grant: … (approval card: what "Allow for session" grants) | 세션 허용: …; 경로 {n}개 쓰기 / 읽기, 네트워크 액세스 |
| Open {file} and discard your unsaved changes? (Monaco editor, `rows.json`; {file} is a fixed slot) | 저장하지 않은 변경 사항을 버리고 {file} 파일을 여시겠습니까? (discard, then open; 파일 spares the particle after a Latin name) |

1. **The values stay as bb shows them:** item ids, commands, actions, paths
   and the file name are data and are never translated; only the label
   before them is. A grant that lists several permissions ("Session grant:
   Read 1 path, Write 2 paths") stays English as a whole: a template has one
   plural slot, and a `{list}`
   (#122) takes counts only, not "Read 1 path".
2. **The provider's reason stays English.** When the agent's provider gives a
   reason for an approval ("Path is outside allowed working directories"),
   bb shows it as the card's title. Claude Code writes it at run time; it is
   not one of bb's strings, changes with Claude Code releases and can be
   the user's own wording (the reason a hook gives). Like any
   other agent or provider output, it gets no entry. bb's own titles when
   there is no reason ("Do you want to make these changes?") are
   translated. The engine tells the two apart (#170): only bb's titles are
   translated, and a reason stays as written even where it reads like one
   of bb's labels or templates ("Action: verify access"). A detail line's
   value never reaches a template either: only its label is translated.

## Claude Code's context categories (#146)

A Claude Code thread's context breakdown (the composer's context window
button) lists Claude Code's own category names: bb's Claude Code provider
passes them through as labels. They are a fixed set of interface labels, so
they are exact keys, in `src/claude-code-context.json` or in an older file
that already had them. Claude Code owns the names and may change the set
with a release; a new one stays English until it is added here, and the
untranslated-strings collection does not keep it, since it is not one of
bb's strings (#134). This differs on purpose from the provider's reason on
an approval card, which stays English (#136, #170): that is text Claude Code
writes at run time, often a hook's or the user's own wording, not a label.
The entries under "Messages" are bb's own labels.

| English | Korean |
|---|---|
| System prompt | 시스템 프롬프트 |
| System tools | 시스템 도구 |
| MCP tools | MCP 도구 |
| Memory files | 메모리 파일 |
| Custom agents | 사용자 지정 에이전트 |
| Skills | 스킬 |
| Messages | 메시지 |
| Free space | 여유 공간 |
| Autocompact buffer | 자동 압축 버퍼 |
| Manual compact buffer | 수동 압축 버퍼 |
| Tool results (under Messages, bb's own) | 도구 결과 |
| Tool calls (under Messages, bb's own) | 도구 호출 |
| Assistant messages (under Messages, bb's own) | 어시스턴트 메시지 |
| User messages (under Messages, bb's own) | 사용자 메시지 |
| Attachments (under Messages, bb's own) | 첨부 파일 |
| Redirected context (under Messages, bb's own) | 리디렉션된 컨텍스트 |
| Unattributed (under Messages, bb's own) | 분류되지 않음 |

## Provider usage (#178)

Settings → Usage lists the usage windows of each provider account. The
names of the windows are bb's words: the built-in `provider-usage` plugin
names a window by its kind, so they are translated, as are the share used
and the reset time. They are runtime strings, not in the snapshot of bb's
strings, and live in `core.json` and `patterns.json`.

Names stay as bb writes them: a model's name after the window's
name ("Weekly · Opus", "Five-hour limit · Gemini") and a plan's name in
the account's badge (Max, Pro, Plus, Prolite, Team, …), also where a key
of the dictionary reads the same. The
date of a reset is the browser's (`toLocaleString`), as everywhere else in
bb.

| English | Korean |
|---|---|
| Five-hour limit | 5시간 한도 |
| Daily limit | 일일 한도 |
| Weekly limit | 주간 한도 |
| Weekly · &lt;model&gt; (a window of one model family) | 주간 · Opus |
| Five-hour limit · &lt;model&gt;, Daily limit · &lt;model&gt; (bb names any window with a model so) | 5시간 한도 · Gemini, 일일 한도 · Gemini |
| Current session (a provider's label of a window of another kind) | 현재 세션 |
| Daily usage, Weekly usage, Monthly usage (an ACP agent's windows by period, bb's `provider-acp`) | 일일 사용량, 주간 사용량, 월간 사용량 |
| {n}% used | 10% 사용됨 |
| Resets in {n} min, in {n} hr, in {n} hr {n2} min | 5분 후 초기화, 2시간 후 초기화, 2시간 33분 후 초기화 |
| Resets &lt;date&gt; | 초기화: (금) 오후 10:00 |
| Resetting now | 곧 초기화됨 |

## The sidebar's usage panel (#193)

The usage panel in the sidebar shows bb's short names of the windows and
the time left until a reset. They are entries with `"place":
"usage-window"` in `patterns.json` and hold only in the panel: elsewhere
"5h" is five hours ago and "2m" two million tokens. The units are written out (시간, 분, 일), without a space after the number. A model's
name stays as bb writes it, and so does the plan's badge beside the
account's name (Max, Team, …), also where a key reads the same. A window's
hover hints are translated only when every part is bb's (the two hints
of a button are read together); their parts are the long names and resets
of the section above, the frame is the language's.

| English | Korean |
|---|---|
| 5h, 1d, 7d (a window's short name; the time left too) | 5시간, 1일, 7일 |
| 7d · &lt;model&gt;, 5h · &lt;model&gt; | 7일 · Opus, 5시간 · Gemini |
| 7d usage (an ACP agent's weekly window, from "Weekly usage") | 7일 사용량 |
| 33m, 2h 33m, 3d 4h (the time left) | 33분, 2시간 33분, 3일 4시간 |
| now (the time left of a window resetting now) | 지금 |
| {n} day limit, {n} hour limit (the Account Pooler's windows by length; everywhere, the number as bb writes it) | 2일 한도, 3시간 한도 |
| &lt;window&gt; · &lt;reset&gt; (a window's tooltip) | the frame as in English |
| &lt;window&gt;: &lt;usage&gt;. &lt;reset&gt; (its aria-label) | the frame as in English |

The notes of the usage panel and Settings → Usage (#219) are bb's sentences: the
plugin's own messages; the same and bb's other messages with "Showing last
update." after them, each an exact entry of the whole note in `core.json` (a
provider's own message keeps the whole note English); and the offline notices,
name hints of the usage panel's machine read only in the status line of the
usage views, the machine's name kept as written (a provider's message that
reads the same in an account's note stays English).

| English | Korean |
|---|---|
| Usage could not be refreshed. | 사용량을 새로 고칠 수 없습니다. |
| Usage resources could not be listed. | 사용량 리소스 목록을 가져올 수 없습니다. |
| Usage could not be refreshed. Showing last update. (an exact entry per message) | 사용량을 새로 고칠 수 없습니다. 마지막 업데이트를 표시합니다. |
| &lt;machine&gt; is offline. Showing last update. | “Server” 머신이 오프라인입니다. 마지막 업데이트를 표시합니다. |
| &lt;machine&gt; is offline. Usage will refresh when it reconnects. | “Server” 머신이 오프라인입니다. 다시 연결되면 사용량을 새로 고칩니다. |
| Usage could not be collected for this account. Try refreshing usage. (the Account Pooler's messages, #229) | 이 계정의 사용량을 수집할 수 없습니다. 사용량을 새로 고쳐 보세요. |
| &lt;provider&gt; is rate-limiting usage checks for this account. (an exact entry per provider: Anthropic, OpenAI) | Anthropic이 이 계정의 사용량 확인에 속도 제한을 걸고 있습니다. |
| Couldn’t check usage for this account. | 이 계정의 사용량을 확인할 수 없습니다. |
| Usage has not been observed for this account. | 이 계정의 사용량이 아직 확인되지 않았습니다. |
| Couldn’t check usage for this account. Showing last update. (each of the Account Pooler's messages after a failed refresh, an exact entry per message) | 이 계정의 사용량을 확인할 수 없습니다. 마지막 업데이트를 표시합니다. |
| Usage could not be collected for this account. Try refreshing usage. Showing last update. | 이 계정의 사용량을 수집할 수 없습니다. 사용량을 새로 고쳐 보세요. 마지막 업데이트를 표시합니다. |
| Loading provider usage… (bb 0.43's panel without a machine, #234) | 공급자 사용량 불러오는 중… |
| No machines are enrolled. (bb 0.43) | 등록된 머신이 없습니다. |

The Account Pooler's details dialog writes "Last used" as the relative time and,
when it knows it, " · " and the machine the account was last used on (#231). The
time is translated by its own entries ("{n}h ago", "just now"); the " · " and the
machine's name stay as bb wrote them: "3시간 전 · Server".

The same dialog's line under each usage window (#241) is a row entry: bb's usage
("42%" or "—") stays as written, then the reset if the window has one, then
"· other accounts preferred from <n>%" as "{n}%부터 다른 계정 우선". The reset in the words of the usage views' “… 후 초기화”:
"— · 98%부터 다른 계정 우선", "42% · 2시간 5분 후 초기화 · 90%부터 다른 계정 우선"; the other forms “45분 후 초기화”, “초기화: Dec 22” (the date in the
browser's format, kept as written).

An account's state (#300), in its row and as the dialog's last badge: "Exhausted" as
“한도 소진”, "Held" as “보류됨”; with the reset worded as in the window's line above
(“한도 소진 · 2시간 5분 후 초기화”, “한도 소진 · 초기화: Dec 22”) or the time of the next try, kept as the browser
writes it (“보류됨 · 14:05에 다시 시도”). A Codex window named by its length, "3 hour",
"30 minute", "2 day": “3시간, 30분, 2일”.

The row's "used" and the time since the account was last used (#306) is a row entry
per form of the time: “마지막 사용: 3시간 전”, “마지막 사용: 방금”.

The account's plan (#307), the first badge after the label in the row and in the
dialog ("Max", "Ultra", "Pro", "Team"), is the provider's name and stays as
written, as on Settings → Usage. bb's own "API key" and "OAuth" in its place, for an
account without a plan, are labels.

The "Machine tokens" list of the pool's hub (#309): a machine's token "issued <time>" and
"used <time>" or "never used", the time as bb's relative times read on their own, "used" as
the account's row of #306: 3시간 전 발급, 방금 발급, 마지막 사용: 5분 전, 사용한 적 없음.

An account's badge "Active", on each account selected for new conversations (#315), reads 활성, the general
entry; it needs no entry of its own.

## Question card with several questions (#180)

| English | Korean |
|---|---|
| {n} questions (the card's label; the timeline's "Waiting for answers to …") | 질문 2개 |
| Question {n} (bb's label of a question's tab when the agent gave none; the agent's own short label stays as written) | 질문 2 |
| {n} of {n} (the counter beside the tabs, a row entry) | 1 / 3 |
| {n} of {n} and Question {n} of {n} (a parent thread with several child threads waiting: the counter between "Previous question" and "Next question", one text there, and the screen readers' announcement) | 1 / 3, 질문 2 / 3 |
| {n} active child thread(s), and while a child waits for an answer ", needs input: &lt;title&gt;: &lt;question&gt;" (the child threads card's toggle, its hint for screen readers, #270; the child's title and question stay as written) | 활성 하위 스레드 3개; 활성 하위 스레드 3개, 입력 필요: &lt;title&gt;: &lt;question&gt; |

## The timeline's leads and parent changes (#201)

| English | Korean |
|---|---|
| Running &lt;tool&gt; / Ran &lt;tool&gt; (a provider's label built from a tool's name, in the tool's row of the timeline, and "Running &lt;tool&gt;" as the title of the approval card of the tool's call without a reason, #379: the name hints of `tool-row`, #358; bb's own "Running tool", "Ran command" keep their entries) | "mcp__notes 실행 중", "mcp__notes 실행함", as "{name} 실행함" before; the tool's name as written |
| Model fallback: &lt;model&gt; → &lt;model&gt; / Reconnecting... 2/5 / Warning (the title of a warning's or an error's row in the timeline: bb's sentences around a provider's values, the name hints of `notice-row`, #380; the provider's own message there stays as written) | “모델 대체: a → b”, like “모델 대체”; “다시 연결하는 중… 2/5”; “경고”; the values as written; where a particle would follow a value, a colon before it: “에이전트가 적용하지 않음: {name}” |
| Unhandled &lt;provider&gt; event / Provider "&lt;id&gt;" exited unexpectedly with code 1 / ACP agent "&lt;command&gt;" exited unexpectedly / Skipped MCP server "&lt;name&gt;" from &lt;file&gt;: … (a diagnostic event's row, the host daemon's and ACP's errors, ACP's warnings about an agent's launch and the workspace's MCP servers: the name hints of `notice-row`, #385; an error's body reads the same way) | "처리되지 않은 Codex 이벤트"; "공급자 "codex" 예기치 않게 종료됨(코드 1)", the code, the signal or "알 수 없는 상태" in parentheses; "ACP 에이전트 "…" 예기치 않게 종료됨"; "…의 MCP 서버 "notes" 건너뜀: …"; "기본 수준으로 실행합니다" for "launching it at its default effort"; no particle after a value (rule 4: a quoted name stands before a status word, a colon or a noun); the values as written, a reasoning level (xhigh) and a transport (http) too; "{name}.mcp.json을" keeps the file's name, its particle fixed by "json" |
| Permission granted for this turn: / …for this session: | 이번 턴 권한 부여됨: / 이번 세션 권한 부여됨: |
| Failed to create / delete / rename / edit (the path after it) | 생성 / 삭제 / 이름 변경 / 편집 실패 |
| Interrupted while creating / deleting / renaming / editing | 생성 / 삭제 / 이름 변경 / 편집 중 중단됨 |
| Waiting for approval to edit &lt;path&gt; (a row entry, the path kept) | 편집 승인 기다리는 중: &lt;path&gt; |
| file changes, web search | 파일 변경, 웹 검색 |
| &lt;thread&gt; assigned to / released from / transferred to &lt;parent&gt; (a parent change; both threads stay as written) | 상위 스레드에 할당됨: / 상위 스레드에서 해제됨: / 상위 스레드로 이동됨: |
| &lt;thread&gt; assigned to / released from / transferred to parent (bb's fallback when a change names no parent; a row entry per verb, the thread kept) | 상위 스레드에 할당됨, 상위 스레드에서 해제됨, 상위 스레드로 이동됨 |
| error / interrupted (bb's status after a single row of an agent's work that failed or was interrupted, "Ran command npm test 3s error"; a context entry, `markup: timeline-row-status`, no general entry: a plugin's lowercase "error" stays as written; #271) | 오류, 중단 (as the summary's 오류 {n}개, 중단 {n}개); the hint 파일 읽음 (3s, 오류) |

The verb of a parent change names the parent thread and ends in a colon before its title, so no particle follows a link. bb's fallback "parent" (a change that names no parent) is a row entry per verb (#213): the verb names the parent thread already, so the row drops the colon and splits it before the participle («상위 스레드에» + «할당됨»).

## bb's small labels (#212, #215)

| English | Korean |
|---|---|
| open (bb's hover hint beside the arrow icon of a recent file or page, in place of the time; a context entry, `siblingIcon: ArrowUpRight`; a lowercase "open" elsewhere stays English, #212; the GitHub plugin's badges have entries of their own, #221) | 열기 |
| Open file / Show full diff (the Diff tab's links after its notices, #215) | 파일 열기 / 전체 diff 표시 |
| Open folder in {name} / Open folder in {name} ({name2}) (the workspace's open button and its command, #261; `{name}` is the app, `{name2}` its shortcut, both as bb writes them) | {name}에서 폴더 열기 / {name}에서 폴더 열기 ({name2}) |

## File preview, Diff tab and the right panel's tabs (#218, #222, #224)

| English | Korean |
|---|---|
| row / column (a CSV file's table) | 행 / 열 |
| line (of a text file, of a diff) | 줄 |
| Column {n} (bb's header of a column the file leaves unnamed) | 열 {n} |
| Showing the first {n} rows. / … columns. / … rows and … columns. (the note under a CSV file's table) | 행 {n}개까지만 표시합니다. / 열 {n}개까지만 표시합니다. / 행 {n}개, 열 {n2}개까지만 표시합니다. |
| {name} CSV preview (the table's `aria-label`, the file's name) | “{name}” CSV 미리 보기 |
| Showing the first &lt;n&gt; of &lt;total&gt; lines. (a long file's note, a row entry) | 처음 5,000 줄만 표시합니다(전체 12,000 줄). |
| Too large to display (&lt;n&gt; changed lines). (the Diff tab, a row entry) | diff가 너무 커서 표시할 수 없습니다(20,001 줄 변경됨). |
| Show diff panel / Show thread info panel (the right panel's tabs) | diff 패널 표시 / 스레드 정보 패널 표시 |
| Show {name} panel (the tab of a plugin's panel; bb lowercases the title) | ‘{name}’ 패널 표시 |

The CSV notes put the counted noun first (templates, rule 2). In the two
row entries the counts are fixed slots, written in the browser's number
format, and bb's pieces carry a space after them (" of", " lines.",
" changed lines)."), which a row cannot remove: there 줄 follows its
number after a space (5,000 줄), the one exception to typography rule 4.
A plugin's panel title goes in single quotes, as a plugin's or a menu's
name (typography rule 5).

## GitHub plugin's state badges (#221)

| English | Korean |
|---|---|
| open (a pull request's state, the badge with a dot in its header and in the list; `markup: github-pr-state`) | 열림 |
| draft (a pull request's state; `markup: github-pr-state`) | 초안 |
| merged (a pull request's state; `markup: github-pr-state`) | 병합됨 |
| Open (GitHub PR Status: a pull request's state, `plugin: bb--github-pr-status`; the general "Open" is the action, #404) | 열림 |
| closed (a pull request's state; `markup: github-pr-state`) | 닫힘 |
| open (an issue's state, its menu button in the list; `markup: github-issue-state`) | 열림 |
| closed (an issue's state; `markup: github-issue-state`) | 닫힘 |
| approved (a pull request's review decision, the badge after its state; `markup: github-review-decision`) | 승인됨 |
| approved (a review's state after the reviewer's name in Activity and Reviewers; `markup: github-review-state`) | 승인함 |
| commented (a review's state; `markup: github-review-state`) | 댓글을 남김 |
| dismissed (a review's state; `markup: github-review-state`) | 검토 해제됨 |

States are nouns of state like the existing 병합됨, 닫힘: 열림, 초안. The review
decision is 승인됨. A review's state follows the reviewer's name in the same
plain form as the existing 변경을 요청함: 승인함, 댓글을 남김; a dismissed review is 검토
해제됨 (someone else dismissed it). The plugin's search suggestions ("open"
after `is:`) stay English: they go into the query.

## Count notes of the Diff tab and the Monaco editor (#230)

| English | Korean |
|---|---|
| {n} changed lines. (a file whose diff loads on demand, 501 to 20,000 lines) | {n}줄이 변경되었습니다. |
| Showing the first {n} changed files; shown slice: {n2} insertions, {n3} deletions (the toolbar's hint of a cut-off diff, all plural spellings) | 처음 {n}개의 변경된 파일만 표시합니다. 표시된 부분: 추가 {n2}줄, 삭제 {n3}줄 |
| Showing the first &lt;n&gt; changed files. Additional changes are omitted. (over a cut-off diff, a row entry) | 처음 300 개의 변경된 파일만 표시합니다. 나머지 변경 사항은 생략되었습니다. |
| Showing the first &lt;n&gt; entries; this project is larger. (under the Monaco editor's cut-off file list, a row entry) | 처음 10,000 개 항목만 표시합니다. 이 프로젝트에는 항목이 더 있습니다. |

"{n} changed lines." is {n}줄이 변경되었습니다. The note over a cut-off diff and
the one under the Monaco editor's cut-off file list are row entries whose
count is a fixed slot; bb's piece keeps its space after the count («300
개의…»). The toolbar's hint of a cut-off diff has a template for each of
bb's eight plural spellings.

## GitHub plugin's filter hints, issue state and column header (#235, #240)

| English | Korean |
|---|---|
| state — open, closed, merged (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | 상태 — open, closed, merged |
| assigned user, or @me (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | 담당자 또는 @me |
| opened by (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | 작성자 |
| has label (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | 레이블 있음 |
| in repository (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | 리포지토리 내 |
| missing — assignee, label (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | 없음 — assignee, label |
| Change issue #{n} state, currently open (the aria-label of an issue's state button in the list) | 이슈 #{n} 상태 변경, 현재 열림 |
| Change issue #{n} state, currently closed (the aria-label of an issue's state button in the list) | 이슈 #{n} 상태 변경, 현재 닫힘 |
| #{n} closed (the toast after an issue's state changed) | 이슈 #{n} 닫힘 |
| #{n} reopened (the toast after an issue's state changed) | 이슈 #{n} 다시 열림 |
| Open / Closed (a choice of an issue's state, its dot first, in the state button's menu and the select on an issue's page; `markup: github-issue-state-choice`) | 열림 / 닫힘 |

The hints keep what one types in English: the states after `is:`, `@me`,
and `assignee`, `label` after `no:` are the values the query takes, the
same that the suggestions show as written (#238). The choices of the menu
and of the select on an issue's page are the issue's states, 열림 and 닫힘,
like the button's word (the general "Open" is the action 열기). The toasts
name the issue (이슈 #12 닫힘); the number is the issue's, not a count. The
list's column header 담당자 fits its 80 px column.

## GitHub plugin's sync line, a body's first line, checks, assign toasts and the list's times (#253, #254, #257)

| English | Korean |
|---|---|
| {n} repo · synced {label} / {n} repos · synced {label} (the sync line in the plugin's page header; `{label}` is a time, "5m ago") | 리포지토리 {n}개 · {label} 동기화됨 |
| {n} repo · synced never (the same line before the first sync) | 리포지토리 {n}개 · 동기화 안 됨 |
| &lt;login&gt; opened this issue · updated &lt;time&gt; (the first line of an issue's body, a row entry; the login stays as written) | &lt;login&gt; 님이 이 이슈를 작성함 · 5분 전 업데이트됨 |
| &lt;login&gt; opened this pull request · updated &lt;time&gt; (the first line of a pull request's body, a row entry) | &lt;login&gt; 님이 이 풀 리퀘스트를 작성함 · 1일 전 업데이트됨 |
| &lt;n&gt;/&lt;all&gt; passing (the summary of a pull request's checks, a row entry) | 12/14 통과 |
| &lt;n&gt;/&lt;all&gt; passing · &lt;n&gt; failing (the same with failing checks, a row entry) | 12/14 통과 · 2 실패 |
| Assigned to #{n} (the toast after "Assign to me" in a row's menu) | 이슈 #{n} 나에게 할당됨 |
| Unassigned from #{n} (the toast after "Unassign me") | 이슈 #{n} 나에게서 할당 해제됨 |

The login opens the body's first line and stays as written; 님이 follows it
(a login takes no particle of its own), 작성함 the hint 작성자 ("opened by")
and the -함 of the review states (승인함). The checks' summary keeps bb's
"12/14" with 통과 and 실패 (검사 통과 / 검사 실패). The toasts name the issue like
이슈 #12 닫힘 and follow 나에게 할당 / 나에게서 할당 해제. The list's column
"Updated" keeps the general times: 20시간 전 (51 px) fits its 56 px. Titles,
labels, check names and logins in the plugin stay as their authors wrote
them (#257).

## GitHub plugin's counts, change summary, check link and agent badge (#290)

| English | Korean |
|---|---|
| Activity · &lt;n&gt; (the heading over an issue's comments and a pull request's activity, a row entry) | 활동 · 3 |
| Files changed · &lt;n&gt; (the heading over a pull request's files, a row entry; bb's "+12 −3" after it stays) | 변경된 파일 · 5 |
| +12 −3 · &lt;n&gt; file(s) (a pull request's change summary in its header, two row entries: one file, several) | +12 −3 · 파일 5개 |
| details ↗ (the link after a check's name in a pull request's checks) | 세부 정보 ↗ |
| ⚡ agent (the badge of a thread linked to an issue or a pull request; " 2" after it when several are, a text of its own) | kept English on purpose (empty translation): ⚡ agent, ⚡ agent 2 |

The headings keep the words of the general entries (활동, 변경된 파일) with bb's
count after ·; the change summary follows 파일 {n}개, 개 right after the count
(bb's space before "file" ends its span, where it does not show). The badge
stays bb's "⚡ agent": bb puts every linked thread's badge in one row that
does not wrap or shrink, beside the list's title; ⚡ 에이전트 is about 11 px
wider per badge, and with three linked threads the title kept less than half
of its room in English (30 of 63 px on a 770 px list), with four it vanished
and the badges ran into the assignee column (#296's review). A native
reviewer may overrule (#98). Check names and labels beside them stay as
their authors wrote them (#257).

## Names after bb's words and lines bb builds around a value (#330, #324)

Texts that bb renders as several text nodes around a name or a value. Each is
a `rows.json` entry (or the template `Sign in as {name}.`) that keeps the name,
the host, the count and the machines as bb wrote them: an account named
"Email" or a repository named "Schedule" keeps its name.

| English | Korean |
|---|---|
| Sign out of &lt;name&gt; (bb harness: the provider's or the account's name) | 로그아웃: &lt;name&gt; |
| Signed in again to &lt;account&gt;; Connected &lt;account&gt; (Account Pooler, the heading after a sign-in) | 다시 로그인함: &lt;account&gt;; 연결됨: &lt;account&gt; |
| Couldn't read changes in &lt;repository&gt;: &lt;error&gt; (Git panel) | 변경 사항을 읽을 수 없음: &lt;repository&gt;: &lt;error&gt; |
| … a private URL like you.&lt;domain&gt;. Your code and data stay on this machine. (bb connect, signed out) | … 비공개 URL이 부여됩니다: you.getbb.app. 코드와 데이터는 이 머신에 그대로 남습니다. |
| You can revoke your phone’s access from the &lt;host&gt; dashboard. (bb connect, a phone's pairing code) | 휴대폰의 액세스 권한은 getbb.app 대시보드에서 해지할 수 있습니다. |
| Hub accepting · &lt;n&gt; in flight · used by &lt;machines&gt;; Hub not accepting · … · no machines · refreshing… (the Account Pooler's hub line) | 허브 요청 수락 중 · 3건 처리 중 · 사용 머신: Server; 허브 요청 수락 안 함 · 0건 처리 중 · 사용 머신: 없음 · 새로 고치는 중… |
| Open the &lt;provider&gt; sign-in page (bb harness, signing in to a model provider, #324) | Anthropic 로그인 페이지 열기 |
| Sign in as &lt;account&gt;. (Account Pooler, signing in to an account again) | &lt;account&gt; 계정으로 로그인하세요. |

An account's title in bb harness's list of signed-in accounts is a name place
(#330) and stays as written, like the name in "Sign out of <name>" beside it.
"not accepting" has an empty plain entry: only the hub line's rows translate
it. "· refreshing…" after them is an exact entry.

Kept English whole on purpose, so that a line does not mix languages: bb
connect's line about the machine limit ("Your <host> account has reached its
machine limit." + the link "Revoke a device you no longer use" + "in the
dashboard, then try again."). A row cannot translate a link's text (#164), the sentence
around the link has no entry, and the link has an empty value (#330).

The line of a rejected pairing ("getbb.app rejected the new pairing." + the
link "Get a new code" + " and try again.") stays English whole too: bb's space
before the tail would stand inside the sentence after the link. The lead and
the tail have empty values, and a context entry keeps the link English next
to that lead (`siblingText`); the other lines with the link translate it
(#330).

The lines bb splits with a link or a button (#469): a row cannot translate
the control's text (#164), so a context entry (`siblingText`) translates the
text after it, or the link's own words, where the line reads whole, and alone
each such text has an empty value:

- the skills page's intro ("Trending agent skills from" + the link "skills.sh" + ". Install one and every agent you use in bb can run it."): “인기 에이전트 스킬 출처: skills.sh. 하나를 설치하면 bb에서 사용하는 모든 에이전트가 실행할 수 있습니다.”
- Settings → Voice input with no microphone listed (the button "Check microphone access" + "to see available devices."): “마이크 액세스 확인 후 사용 가능한 기기를 볼 수 있습니다.”
- the iOS card under Settings → Mobile ("Install" + the link "TestFlight" + ", then join the bb beta to install the app on your iPhone."); "Install" is “먼저” (first) there only, the verb after the name in the tail: “먼저 TestFlight를 설치한 다음 bb 베타에 참여해 iPhone에 앱을 설치하세요.”
- the pairing screen of an outdated bb app (bb's reason "This version of the bb app can't sign in to bb on its own." + the link "Get the latest app" + "and it signs in for you, or enter a code below."); the link is “최신 앱을 받으면” there only: “이 버전의 bb 앱은 스스로 bb에 로그인할 수 없습니다. 최신 앱을 받으면 자동으로 로그인됩니다. 또는 아래에 코드를 입력하세요.”
- Settings → Projects, a project's environment variables ("Managed in" / "Inherited from" + the link "global settings" + "."); the link's words go on from each lead: “관리 위치: 전역 설정.”, “상속 위치: 전역 설정.”

The lines bb splits around a value (#474): a row (`rows.json`) takes each
line, the value (a name, a version, a command, a count, a host) as a fixed
slot that stays as written, the words around it in this language's order.
Where the value is one of bb's own labels (a command's title) or bb's
words in a link ("your browser"), context entries (`siblingText`) translate
the pieces around it instead, and alone those pieces have an empty value.
The test `src/split-lines.test.ts` fails on a line of bb's that reads half
translated, `src/split-line-rows.test.ts` reads these on bb's markup:

- a plugin update that waits ("Keep using " + the version + " and check again …"): «1.2.0 버전을 계속 사용하고, 호환되는 플러그인 버전이 나오면 다시 확인하세요.»
- a failed activation ("bb couldn’t activate " + the name + ". It restored" + the version + " and its data."): «bb가 다음을 활성화하지 못했습니다: Acme Tools. 1.2.0 버전과 해당 데이터를 복원했습니다.»
- a plugin's marketplace ("Listed by" + the name + ", a third-party marketplace that BB does not review."): «등록자: Acme Plugins(BB가 검토하지 않는 서드파티 마켓플레이스)»
- Move the server ("Your threads, settings and plugin data move to " + the machine + ". Every machine …"): «스레드, 설정, 플러그인 데이터의 이전 대상: studio. 완료되면 모든 머신과 앱이 전환되고, 현재 서버 머신은 일반 머신으로 계속 실행됩니다.»
- New project, an existing folder ("Browse " + the machine + "'s files and point at a checkout you already have."): «studio의 파일을 찾아보고 이미 있는 작업 사본을 지정하세요.»
- New project, cloning ("Cloning onto " + the machine + "… This can take a while."): «studio에 복제하는 중… 시간이 걸릴 수 있습니다.»
- New project, the machine picker ("last seen" + the time), worded as the template "last seen {label}": «마지막 접속: 3시간 전»
- Storage & retention ("Disk space: " + the free space + " free of" + the size): «디스크 공간: 12.3GB 사용 가능 / 500GB»
- a thread's context window (the tokens used + "/ " + the window + " tokens", both compact: "12k / 200k"): «12k / 200k 토큰»
- the pairing screen ("On the server machine run " + `bb access pair` + ", or open Settings → Devices …"): «서버 머신에서 다음 명령을 실행하세요: bb access pair. 또는 이미 로그인한 기기에서 설정 → 기기를 연 다음 코드를 입력하세요.»
- the first run, an agent's sign-in in the terminal ("Sign in to " + the agent + " in the terminal below."): «아래 터미널에서 다음에 로그인하세요: Claude Code»
- the first run, an agent's sign-in in the browser ("Sign in " + "on " + the link with the host + ", then paste the code it shows you."): «github.com에서 로그인한 다음 표시되는 코드를 붙여넣으세요.»
- the same without a host ("Sign in " + "in " + the link "your browser" + …), by context entries: stays English whole, the lead English next to the link only: the link would lead the sentence in this language's word order, and a context entry cannot leave a piece empty
- Settings → Keyboard shortcuts ("Also used by " + the commands + ". Context determines which command runs."), by context entries; the commands' titles, one text node, read title by title, each by its own exact entry, joined as a list ("、" after Han or kana), a title without one (a third-party plugin's command) as written (#480): «다음에서도 사용: 설정 열기, 새 스레드. 어떤 명령이 실행될지는 컨텍스트에 따라 정해집니다.»
- a shortcut another command has ("Shortcut already used by" + the command + ". Replace it with" + the command + "?"), by context entries: «이미 사용 중인 단축키: 설정 열기. 다음으로 바꿀까요: 새 스레드?»
- no compromise particle after a value (rule 4): «업데이트: Acme Tools → 1.3.0?», «서버 머신에서 다음 명령을 실행하세요: bb access pair. …», and an invariant one where Korean takes one («studio의», «studio에», «github.com에서»); sizes without a space before the unit, as the templates write them («256KB 사용 가능 / 1TB»)

Two lines bb splits with a link read whole by context entries (#475), as
those of #469, and alone each piece has an empty value:

- Settings → Mobile without a route ("No route is ready yet. Set one up in" + the link "Settings → Machines" + "."): «아직 준비된 경로가 없습니다. 다음에서 설정하세요: 설정 → 머신.»
- bb account, a sign-out whose revocation failed ("Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + the link "your dashboard" + "."), bb's message as written: «… ). 다음에서 제거하세요: 대시보드.»

## First-run steps, a machine's token, bb harness (#318, #320, #335, #338)

| English | ko |
|---|---|
| &lt;step&gt; (skipped): the hint of a skipped step of the first-run guide (#318) | 프로젝트(건너뜀), ASCII parentheses without a space |
| Rotate the token for &lt;machine&gt; (the Account Pooler's Machine tokens, #320) | “studio-mac” 머신 토큰 교체, the name as written |
| &lt;product&gt; through Account Pooler (bb harness's pooled model providers, #335) | Claude(Account Pooler 경유): the product first, both names kept as written |
| Google AI Ultra plan (a model provider) | Google AI Ultra 요금제 |
| &lt;provider&gt; (&lt;plan&gt; subscription), &lt;product&gt; (subscription) (a model provider's sign-in with a subscription, bb harness, #338) | OpenAI(ChatGPT 구독), Kimi Code(구독): 구독 as in 구독으로 로그인됨, parentheses as in Claude(Account Pooler 경유), the names as written; a sign-in of product names only (Anthropic (Claude Pro/Max), OpenAI (ChatGPT Plus/Pro), GitHub Copilot) stays as written |
| tool modes: Code mode only, Code mode and direct tools, Direct tools only (a select of 176 px; worded like the setting's description) | 코드 모드만, 코드 모드와 직접 호출, 직접 호출만 |
| an agent tool's description (a plugin's page → Capabilities, #342) | written for the agent, translated as what the tool does: "you" (the agent) is 에이전트, "the person" 사용자, an instruction to the agent a statement of what the agent does; tool names, parameters (`query`, `names`, `secrets`), commands and placeholders (`<connection>__<tool>`) stay as written, and so do the words the agent writes or reads literally ("(Recommended)", "needs you to sign in") |
| a CLI command's summary and bb's detail of a skill or a mention provider (a plugin's page → Capabilities, #363) | the summary as a noun phrase of the action, like the other commands' (지속되는 BB 워크플로 실행 및 확인); a sentence with a period ends in -ㅂ니다; the command (`bb workflows`), names and an address with its placeholders (`https://<handle>.getbb.app`) stay as written. A skill's row: 이 플러그인이 에이전트에 추가하는 스킬; a mention provider's: @, # 입력으로 멘션, the triggers as written and no particle after them (a trigger may be any of @ # $ ! ~)
| card (what bb shows the person to approve: a connection, a sign-in) | 카드; 로그인 카드, 카드를 표시합니다 |

## A thread's screen: queue, prompt cache, background work (#273)

| English | ko |
|---|---|
| prompt cache | 프롬프트 캐시: “프롬프트 캐시 만료: …” |
| &lt;n&gt; tokens, the count as bb writes it ("950", "12k", "1m") | “토큰 950개”; after "k" or "m" no counter: “토큰 12k” |
| queued message &lt;n&gt; | “대기 중인 메시지 2 삭제”; with a particle after it, the number before the noun: “대기 중인 2번 메시지로” (rule 4) |
| a plugin's name in a sentence ("Requested by &lt;plugin&gt;") | “Tasks 플러그인이 요청함”: the noun 플러그인 carries the particle (rule 4) |
| Sends / Sending today at, tomorrow at, &lt;date&gt; at &lt;time&gt; | “보낼 시간: 오늘 17:30”(the dialog), “오늘 17:30에 보냅니다”(the toast) |
| Split left, right, top, bottom (drop zones, next to "Move left": 왼쪽으로 이동) | 왼쪽으로 분할, 오른쪽으로 분할, 위쪽으로 분할, 아래쪽으로 분할 |
| Close &lt;tab&gt;, Collapse &lt;card&gt; (a panel tab's close button, a card's fold button, #353; rule 7: a name in “”) | “README.md” 탭 닫기, “계획” 접기 |
| From &lt;sender&gt;, &lt;short label&gt; answer (a queued message's sender; an agent's question's answer field, #353) | 보낸 사람: Fix the login, “Database” 질문 답변 |
| a queued message's row (#389, #390, #399): bb's "From" before the sender (the words of the hint "From {name}"), a system notice ("&lt;thread&gt; finished"), the countdown after a scheduled send ("in 5m") and bb's words of a retry's status ("held by &lt;plugin&gt; · &lt;reason&gt;", "retrying at &lt;time&gt;", "attempt 2"); the thread, the tool, the path, the plugin and the reasons as written | 보낸 사람: Fix the login, Fix the login 완료됨 (as in the timeline), 전달됨: Bash 결과 (as in the timeline), 5분 후, Tasks에서 보류 · …, 17:30에 다시 시도, 17:30에 재개, 2번째 시도; a status there is no longer than its English where it can be: bb 업데이트 후 전송 |
| &lt;machine&gt; disconnected; Open in / Open with &lt;app&gt;; Switch to &lt;server&gt; (#353; rule 4: 에서 and 서버로 never change) | studio-mac 연결 끊김, VS Code에서 열기, studio-mac 서버로 전환 |

## A workflow's card and panel: progress, count of agents (#364, #366)

| English | ko |
|---|---|
| side panel ("Open workflow &lt;name&gt; in side panel", the workflows plugin's card) | 사이드 패널: “release-checks” 워크플로를 사이드 패널에서 열기; its controls “release-checks” 워크플로 컨트롤 |
| &lt;n&gt;/&lt;total&gt; agents (the count of a run's agents; the plugin's card writes it in four texts, its panel with " · " before the time) | 에이전트 2/5, as thread-detail's card; the panel 에이전트 2/5 · 1m 34s 경과 |
| &lt;time&gt; elapsed / &lt;time&gt; total (a run's time in the plugin's panel, bb's "1m 34s" as written) | 1m 34s 경과 while it runs, 1m 34s 소요 once it is over |
| not started (a phase's count before its first agent) | 시작되지 않음 |
| a phase's title, an agent's label and error, a run's error or summary (#364) | stay as the workflow's author and its agents wrote them, also "Settings"; only the plugin's own "Other work" for calls without a phase, its last phase with agents, is 기타 작업 |

## Settings, the Plugins page, machines, the server's move (#273)

| English | ko |
|---|---|
| cookies (the BB browser's import, with a count) | 쿠키 {n}개: “쿠키 {n}개 가져오기”, “{n}개 건너뜀” |
| old server copy | 이전 서버 사본 |
| switch over / take over (the server's move) | 전환, 넘겨받다; a machine's name takes 머신 before a particle: “{name} 머신으로의 전환” |
| version range | 버전 범위 |
| rolled back | 롤백: “1.2.0 버전으로 업데이트하지 못해 롤백했습니다.” |
| screenshot, avatar | 스크린샷, 아바타 |
| authorization code | 인증 코드 |
| log (a provider CLI's setup or update log) | 설정 로그, 업데이트 로그 |

## The composer, bb's toasts, the sidebar and plugin forms (#273, part 3)

| English | ko |
|---|---|
| crashed / stopped working | 충돌했습니다 / 작동을 멈췄습니다 |
| input control | 입력 컨트롤 |
| a plugin form's checks | …하세요: “옵션을 2개 이상 선택하세요.”, “80자 이하로 입력하세요.” |
| threads with a parent | 상위 스레드가 있는 스레드 |
| B, KB, MB, GB | as bb writes them: “12MB 확보됨” |
| exit code, signal | 코드, 신호 |

## Storage & retention (#273, tier 2, part 1)

| English | ko |
|---|---|
| B, KB, MB, GB, TB (the plugin's sizes) | as bb writes them, no space after the number as in 확보됨: 「40GB 사용 가능」 |
| a relative time after a label | 「마지막 사용: 5분 전」, 「1일 전 이동됨」 |
| development instance, dev instance | 개발 인스턴스 |
| dev server | 개발 서버 |
| leftover checkout | 남은 작업 사본 |
| orphaned storage | 분리된 저장 공간 |
| uncommitted change, commit on no branch | 커밋하지 않은 변경, 브랜치에 없는 커밋 |
| storage action | 저장 공간 작업 |
| a retention policy's option "After 1 week" | 1주 후 (a row) |
| a name in the plugin's sentences | no particle after it (rule 4): «작업 사본 {name} — …», «콜드 스토리지에서 “{name}” 영구 삭제», a size in parentheses after its noun: «저장된 파일({label})을» |

## Docs, Tasks, Git, GitHub, GitHub PR Status (#273, tier 2, part 2)

| English | ko |
|---|---|
| Docs inside a sentence ("Open in Docs", "Add this file to a Docs vault…", "Invalid Docs link…", #388) | the plugin's name in single quotes: ‘문서’에서 열기, ‘문서’ 보관소, 잘못된 ‘문서’ 링크 (the link is the plugin's `::docs{…}` directive in a message, no `docs:` address to keep) |
| a task's key in a sentence ("Sub-task of QA-4…") | as bb writes it: QA-4의 하위 작업… |
| bb's fallback "default" (a preset's branch or machine) | 기본값: 워크트리 · main · 기본값 |
| the checks' counts ("3 passed, 1 failed, 2 pending") | 통과 3개, 실패 1개, 대기 중 2개; alone in a badge: 2개 실패, 1개 실행 중 |
| the Git plugin's tally ("3 files, +10 -2") | 파일 3개, +10 -2 |
| paused (worktrees on a paused machine) | 일시 중지됨: · 일시 중지됨 1개 |
| a name before a failure with a message (the Docs plugin's toasts) | in parentheses after the verb, like the existing 첨부하지 못함({name}): {message}: 삭제하지 못함({name}): {message} |

## Automations, thread list, MCP gateway, Modal, bb harness, Account Pooler (#273, tier 2, part 3)

| English | ko |
|---|---|
| image (a Modal sandbox's container image) | 이미지: 이미지 2, 이미지 2 Dockerfile |
| a script's environment variables ("3 env vars") | 환경 변수 3개 |
| a thread open in split (the sidebar's mini-map) | <title> — 분할 창에서 열림; a section: <name> — 분할 창에서 열린 스레드 있음 |
| a row action's slot ("Row action 1: Archive") | 행 작업 1: … |
| the Account Pooler's parent pool | <host>의 풀로 보내집니다; a provider's own credentials: 자체 자격 증명 |

## bb connect, side chat, Prompt Library, navigation, checkout picker, Codex's goal (#273, tier 2, part 4)

| English | ko |
|---|---|
| a shared port's URL (bb connect) | 공유된 포트 5173의 URL |
| an account's usage window (the usage panel's warning) | 사용량 창 |
| a starred prompt's time (Prompt Library) | 별표 표시: 3분 전, 사용: 2일 전 |
| an in-progress Git operation (the checkout picker) | 진행 중인 병합, 리베이스, 체리픽, 되돌리기, 작업 |
| a panel open in split (the navigation's mini-map) | 문서, 분할 창에서 열림 |
| LLM tokens (Codex's goal) | 토큰 800개 |
