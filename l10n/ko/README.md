<!-- GENERATED FILE, do not edit by hand. Source: dict/ko/, build: npm run dict -->

# ko review sheet

Every string of the ko dictionary next to its English original, for a
review by a native speaker.

Terms, plugin names and the form of address are fixed in
[GLOSSARY.md](../../dict/ko/GLOSSARY.md). A term that is wrong there is
wrong everywhere, so it is the best place to start.

Found a wrong or clumsy translation? Comment on the language's native review
issue, or open an issue in this repository. Quote the English text of the row
and say what it should be. Nobody needs to edit these files: they are
generated from the dictionary files named in the column File by
`npm run dict`.

## How to read a row

- **English**: the text bb shows in English.
- **Translation**: what the plugin shows instead. In italics when the string
  has no translation of its own:
  - *not used: sentence fragment*: bb splits the sentence with a link or a
    piece of code, and a piece translated alone would read wrong, so the
    whole sentence stays English (`dict/exclude.json`);
  - *kept in English on purpose*: the string stays English, usually because
    its meaning is unclear without context;
  - *same as English*: the translation is the English text (a name, a term
    that is not translated).

  Such a string can still be translated through a related entry ("Checkout:"
  through "Checkout") or a template; then the row shows that text and says
  *shown through a related entry or a template*.
- **Where in bb**: the parts of bb 0.52.0 that contain the string, from
  the string snapshot `dict/source/bb-app.jsonl`: a part of the app
  (`SettingsView`, `thread-detail`, `index` for the main bundle) or
  `plugin <name>` for a built-in plugin; in parentheses the kind of text
  (`label`, `title`, `placeholder`, `text`, …). Empty when the string
  is not in the snapshot: it was seen in a running bb, or comes from an
  earlier bb release.
- **File**: the dictionary file under `dict/ko/` the translation comes
  from. `core.json` overrides the files in `src/`.

  A string that needs another translation in one place of bb has a second
  row right after it, with the file `context.json`: its translation is
  marked *only …* with the place, and the first row is what bb shows
  everywhere else. See [Context-dependent translations](#context-dependent-translations).

## Counts

| Strings | Count |
|---|---|
| translated | 5247 |
| kept in English on purpose | 68 |
| same as English | 0 |
| not used: sentence fragment | 0 |
| no translation of its own, but shown through a related entry or a template | 0 |
| templates | 863 |
| hints with the name their place shows | 361 |
| texts and hints of the sidebar's usage panel | 11 |
| context-dependent translations | 51 |
| sentences translated as one unit | 209 |
| window titles | 45 |

## Strings

In alphabetical order of the English text.

| Page | From | To |
|---|---|---|
| [1](strings-01.md) | % left | Copy Codex sign-in code |
| [2](strings-02.md) | Copy command | Hand off to a new thread |
| [3](strings-03.md) | Hand off to new thread | Open Folder |
| [4](strings-04.md) | Open folder in… | Select elements in a Browser tab, commen… |
| [5](strings-05.md) | Select Existing worktree to load worktre… | Update in terminal |
| [6](strings-06.md) | Update it to keep using bb when sign-in… | ⚡ agent |

## Templates

Labels that bb builds with a number or a name (`dict/ko/patterns.json`).
`{n}`, `{n2}`, … stand for a number, `{name}`, `{name2}`, … for a name
(a project, a machine, a plugin), `{label}`, `{label2}`, … for bb's own
labels, translated on their own ("Online", "2m ago"), `{message}`,
`{message2}`, … for a server's or a provider's message (an error), kept as
written unless it is one of bb's own messages, `{list}` for counts
bb joins with ", " ("2 files, 1 search"), each translated by its own count
template below. Lines of the English column are spellings
of the same label. ko has no plural forms: a translation is a single line.

| English | Translation |
|---|---|
| `{n}` project<br>`{n}` projects | 프로젝트 `{n}`개 |
| `{n}` machine<br>`{n}` machines | 머신 `{n}`대 |
| `{n}` thread<br>`{n}` threads | 스레드 `{n}`개 |
| On `{name}` | `{name}`에서 |
| Import `{n}` project<br>Import `{n}` projects | 프로젝트 `{n}`개 가져오기 |
| `{n}` machines need attention | 확인이 필요한 머신 `{n}`대 |
| `{n}` machines are offline | 오프라인 머신 `{n}`대 |
| Installed on `{n}` machines | 머신 `{n}`대에 설치됨 |
| Installed on `{n}` of `{n2}` machines | 머신 `{n2}`대 중 `{n}`대에 설치됨 |
| Update all `{n}` machines now | 머신 `{n}`대 모두 지금 업데이트 |
| Update all `{n}` plugin<br>Update all `{n}` plugins | 플러그인 `{n}`개 모두 업데이트 |
| `{n}` plugins aren’t running<br>`{n}` plugins are not running | 실행 중이 아닌 플러그인 `{n}`개 |
| `{n}` thread running<br>`{n}` threads running | 스레드 `{n}`개 실행 중 |
| Updates when all threads are idle (`{n}` running) | 모든 스레드가 대기 중이면 업데이트(`{n}`개 실행 중) |
| Expand `{name}` threads | “`{name}`” 스레드 펼치기 |
| Collapse `{name}` threads | “`{name}`” 스레드 접기 |
| Archive `{n}` threads? | 스레드 `{n}`개를 보관하시겠습니까? |
| Delete `{n}` threads? | 스레드 `{n}`개를 삭제하시겠습니까? |
| Delete `{n}` thread<br>Delete `{n}` threads | 스레드 `{n}`개 삭제 |
| Archive `{n}` thread<br>Archive `{n}` threads | 스레드 `{n}`개 보관 |
| Unarchive `{n}` thread<br>Unarchive `{n}` threads | 스레드 `{n}`개 보관 해제 |
| Mention `{n}` threads | 스레드 `{n}`개 멘션 |
| `{n}` threads updated | 스레드 `{n}`개 업데이트됨 |
| Show `{n}` more | `{n}`개 더 보기 |
| `{n}` more | 외 `{n}`개 |
| Step `{n}` of `{n2}` | `{n2}`단계 중 `{n}`단계 |
| Context window `{n}`% used | 컨텍스트 창 `{n}`% 사용됨 |
| Updated bb to `{name}` | bb를 `{name}` 버전으로 업데이트함 |
| `{n}` file<br>`{n}` files | 파일 `{n}`개 |
| `{n}` tool<br>`{n}` tools | 도구 `{n}`개 |
| `{n}` command<br>`{n}` commands | 명령 `{n}`개 |
| `{n}` search<br>`{n}` searches | 검색 `{n}`회 |
| `{n}` image<br>`{n}` images | 이미지 `{n}`장 |
| `{n}` subagent<br>`{n}` subagents | 하위 에이전트 `{n}`개 |
| `{n}` web page<br>`{n}` web pages | 웹 페이지 `{n}`개 |
| `{n}`m ago<br>`{n}` min ago | `{n}`분 전 |
| `{n}`h ago | `{n}`시간 전 |
| `{n}`d ago | `{n}`일 전 |
| `{n}`w ago | `{n}`주 전 |
| `{n}` warm worktree<br>`{n}` warm worktrees | 준비된 워크트리 `{n}`개 |
| Update `{n}` CLIs and plugins | CLI 및 플러그인 `{n}`개 업데이트 |
| Update `{n}` agent CLI<br>Update `{n}` agent CLIs | 에이전트 CLI `{n}`개 업데이트 |
| Update `{n}` plugin<br>Update `{n}` plugins | 플러그인 `{n}`개 업데이트 |
| Restart into bb `{name}` now | 지금 다시 시작하여 bb `{name}` 버전으로 전환 |
| ::`{name}` directives | ::`{name}` 디렉티브 |
| Use the repository's default branch. `{n}` warm worktree ready, so the thread starts right away.<br>Use the repository's default branch. `{n}` warm worktrees ready, so the thread starts right away. | 리포지토리의 기본 브랜치를 사용합니다. 준비된 워크트리가 `{n}`개 있어 스레드가 바로 시작됩니다. |
| Open workspace in `{name}` | `{name}`에서 작업 영역 열기 |
| Ran `{n}` tool<br>Ran `{n}` tools | 도구 `{n}`개 실행함 |
| Collapse `{n}` child thread<br>Collapse `{n}` child threads | 하위 스레드 `{n}`개 접기 |
| `{n}` active child thread<br>`{n}` active child threads | 활성 하위 스레드 `{n}`개 |
| `{n}` active child thread, needs input: `{name}`<br>`{n}` active child threads, needs input: `{name}` | 활성 하위 스레드 `{n}`개, 입력 필요: `{name}` |
| Allow network connection to `{name}`? | `{name}`에 대한 네트워크 연결을 허용하시겠습니까? |
| Tool: `{name}` | 도구: `{name}` |
| Permission: Read `{n}` path<br>Permission: Read `{n}` paths | 권한: 경로 `{n}`개 읽기 |
| Permission: Write `{n}` path<br>Permission: Write `{n}` paths | 권한: 경로 `{n}`개 쓰기 |
| Item: `{name}` | 항목: `{name}` |
| Command: `{name}` | 명령: `{name}` |
| Action: `{name}` | 작업: `{name}` |
| Write root: `{name}` | 쓰기 루트: `{name}` |
| Session grant: Read `{n}` path<br>Session grant: Read `{n}` paths | 세션 허용: 경로 `{n}`개 읽기 |
| Session grant: Write `{n}` path<br>Session grant: Write `{n}` paths | 세션 허용: 경로 `{n}`개 쓰기 |
| Today, `{n}`:`{n2}` | 오늘 `{n}`:`{n2}` |
| Today, `{n}`:`{n2}` AM | 오늘 `{n}`:`{n2}` AM |
| Today, `{n}`:`{n2}` PM | 오늘 `{n}`:`{n2}` PM |
| Today, 오전 `{n}`:`{n2}` | 오늘 오전 `{n}`:`{n2}` |
| Today, 오후 `{n}`:`{n2}` | 오늘 오후 `{n}`:`{n2}` |
| Explored `{n}` file<br>Explored `{n}` files | 탐색함: 파일 `{n}`개 |
| Explored `{n}` search<br>Explored `{n}` searches | 탐색함: 검색 `{n}`회 |
| Explored `{n}` list<br>Explored `{n}` lists | 탐색함: 목록 `{n}`개 |
| Exploring `{n}` file<br>Exploring `{n}` files | 탐색 중: 파일 `{n}`개 |
| Exploring `{n}` search<br>Exploring `{n}` searches | 탐색 중: 검색 `{n}`회 |
| Exploring `{n}` list<br>Exploring `{n}` lists | 탐색 중: 목록 `{n}`개 |
| Reply to `{n}` thread<br>Reply to `{n}` threads | 스레드 `{n}`개에 답장 |
| Sent to `{n}` thread<br>Sent to `{n}` threads | 스레드 `{n}`개에 보냄 |
| Couldn't send to `{n}` thread<br>Couldn't send to `{n}` threads | 스레드 `{n}`개에 보내지 못했습니다 |
| Write a follow-up for all `{n}` threads | 스레드 `{n}`개 모두에 보낼 후속 메시지 작성 |
| Running `{n}` background script<br>Running `{n}` background scripts | 백그라운드 스크립트 `{n}`개 실행 중 |
| Running `{n}` background agent<br>Running `{n}` background agents | 백그라운드 에이전트 `{n}`개 실행 중 |
| Running `{n}` background command<br>Running `{n}` background commands | 백그라운드 명령 `{n}`개 실행 중 |
| Running `{n}` background activities | 백그라운드 작업 `{n}`개 실행 중 |
| Running `{n}` background script: `{name}`<br>Running `{n}` background scripts: `{name}` | 백그라운드 스크립트 `{n}`개 실행 중: `{name}` |
| Running `{n}` background agent: `{name}`<br>Running `{n}` background agents: `{name}` | 백그라운드 에이전트 `{n}`개 실행 중: `{name}` |
| Running `{n}` background command: `{name}`<br>Running `{n}` background commands: `{name}` | 백그라운드 명령 `{n}`개 실행 중: `{name}` |
| Running `{n}` background activities: `{name}` | 백그라운드 작업 `{n}`개 실행 중: `{name}` |
| Send to `{n}` thread (Enter)<br>Send to `{n}` threads (Enter) | 스레드 `{n}`개에 보내기(Enter) |
| Sign in to `{name}` | `{name}`에 로그인 |
| Sign in as `{name}`. | `{name}` 계정으로 로그인하세요. |
| Connections in `{name}` | `{name}`의 연결 |
| Who can use `{name}` | `{name}` 사용 가능한 대상 |
| Signed in · until `{name}` | 로그인됨 · `{name}`까지 |
| Collapse `{name}` section | “`{name}`” 섹션 접기 |
| Expand `{name}` section | “`{name}`” 섹션 펼치기 |
| New thread in `{name}` section | “`{name}`” 섹션에 새 스레드 |
| `{name}` section actions | “`{name}`” 섹션 작업 |
| Project: `{name}` | 프로젝트: `{name}` |
| Section: `{name}` | 섹션: `{name}` |
| Attachment: `{name}` | 첨부 파일: `{name}` |
| Folder: `{name}` | 폴더: `{name}` |
| Thread storage: `{name}` | 스레드 저장소: `{name}` |
| Tasks: `{name}` | 작업: `{name}` |
| Docs: `{name}` | 문서: `{name}` |
| GitHub issues: `{name}` | GitHub 이슈: `{name}` |
| GitHub pull requests: `{name}` | GitHub 풀 리퀘스트: `{name}` |
| Environment: `{name}` | 환경: `{name}` |
| Nothing to update on `{name}`. | `{name}`에는 업데이트할 항목이 없습니다. |
| Copy branch name: `{name}` | 브랜치 이름 복사: `{name}` |
| Detached HEAD: `{name}` | 분리된 HEAD: `{name}` |
| Empty branch: `{name}` | 빈 브랜치: `{name}` |
| Current: `{name}` | 현재: `{name}` |
| Checkout branch: `{name}` | 브랜치 체크아웃: `{name}` |
| Create a new branch from `{name}` | `{name}`에서 새 브랜치 만들기 |
| Even with `{name}` | `{name}` 브랜치와 같음 |
| `{n}` ahead of `{name}` | `{name}`보다 `{n}`개 앞섬 |
| `{n}` behind `{name}` | `{name}`보다 `{n}`개 뒤처짐 |
| `{n}` ahead, `{n2}` behind `{name}` | `{name}`보다 `{n}`개 앞섬, `{n2}`개 뒤처짐 |
| `{n}` ahead, `{n2}` behind relative to `{name}` | `{name}`보다 `{n}`개 앞섬, `{n2}`개 뒤처짐 |
| `{n}` ahead | `{n}`개 앞섬 |
| `{n}` behind | `{n}`개 뒤처짐 |
| `{n}` ahead, `{n2}` behind | `{n}`개 앞섬, `{n2}`개 뒤처짐 |
| `{name}` is offline | “`{name}`” 머신 오프라인 |
| `{name}` cleanup failed | “`{name}`” 머신 정리 실패 |
| `{name}` is offline. | “`{name}`” 머신이 오프라인입니다. |
| The skills go in \~/.agents/skills and \~/.claude/skills on `{name}`, replacing any copy already there. | 스킬은 `{name}`의 \~/.agents/skills와 \~/.claude/skills에 설치되며, 이미 있는 사본은 대체됩니다. |
| Nothing to update on all `{n}` machines. | 머신 `{n}`대 모두 업데이트할 항목이 없습니다. |
| `{name}` thread limit | `{name}` 스레드 한도 |
| Create a worktree from `{name}` | `{name}`에서 워크트리 만들기 |
| Ran `{name}` | `{name}` 실행함 |
| Ran `{n}` command<br>Ran `{n}` commands | 명령 `{n}`개 실행함 |
| Ran `{n}` plugin step<br>Ran `{n}` plugin steps | 플러그인 단계 `{n}`개 실행함 |
| Nothing to update on `{n}` machine. `{n2}` offline.<br>Nothing to update on `{n}` machines. `{n2}` offline. | 온라인 머신(`{n}`)에는 업데이트할 항목이 없습니다. 오프라인: `{n2}`. |
| Create a worktree from `{name}`, and worktrees of `{name2}` from their default branches | `{name}`에서 워크트리를 만들고, `{name2}`는 각각의 기본 브랜치에서 워크트리 만들기 |
| Steer current run (Enter), `{name}` to queue | 실행 중인 턴에 끼어들기(Enter), 대기열에 추가는 `{name}` |
| Steer when ready (Enter), `{name}` to queue | 준비되면 끼어들기(Enter), 대기열에 추가는 `{name}` |
| Queue follow-up (Enter), `{name}` to steer | 후속 메시지 대기열에 추가(Enter), 끼어들기는 `{name}` |
| When enabled, localhost URLs are rewritten to use the same host or IP address you use to open BB. For example: `{name}` → `{name2}` | 켜면 localhost URL이 BB를 열 때 사용하는 호스트나 IP 주소로 다시 작성됩니다. 예: `{name}` → `{name2}` |
| Archived `{n}` thread<br>Archived `{n}` threads | 스레드 `{n}`개 보관됨 |
| Plugin: `{name}` | 플러그인: `{name}` |
| Signed in with an API key, `{n}` model<br>Signed in with an API key, `{n}` models | API 키로 로그인됨, 모델 `{n}`개 |
| Signed in with a subscription, `{n}` model<br>Signed in with a subscription, `{n}` models | 구독으로 로그인됨, 모델 `{n}`개 |
| Signed in, `{n}` model<br>Signed in, `{n}` models | 로그인됨, 모델 `{n}`개 |
| Uploading `{name}` | `{name}` 업로드하는 중 |
| bb puts this in front of every branch it creates for a worktree, such as `{name}`. Leave it empty for no prefix. | bb가 워크트리용으로 만드는 모든 브랜치 이름 앞에 붙입니다(예: `{name}`). 비워 두면 접두사를 붙이지 않습니다. |
| {label} (skipped) | {label}(건너뜀) |
| {label} · paired {label2} | {label} · {label2} 페어링 |
| last seen {label} | 마지막 접속: {label} |
| `{n}` question<br>`{n}` questions | 질문 `{n}`개 |
| Question `{n}` | 질문 `{n}` |
| Question `{n}` of `{n2}` | 질문 `{n}` / `{n2}` |
| `{n}` of `{n2}` | `{n}` / `{n2}` |
| `{n}`% used | `{n}`% 사용됨 |
| Resets in `{n}` min | `{n}`분 후 초기화 |
| Resets in `{n}` hr | `{n}`시간 후 초기화 |
| Resets in `{n}` hr `{n2}` min | `{n}`시간 `{n2}`분 후 초기화 |
| Resets `{name}` | 초기화: `{name}` |
| Weekly · `{name}` | 주간 · `{name}` |
| Five-hour limit · `{name}` | 5시간 한도 · `{name}` |
| Daily limit · `{name}` | 일일 한도 · `{name}` |
| `{n}` day limit | `{n}`일 한도 |
| `{n}` hour limit | `{n}`시간 한도 |
| Exhausted · resets in `{n}`h `{n2}`m | 한도 소진 · `{n}`시간 `{n2}`분 후 초기화 |
| Exhausted · resets in `{n}`m | 한도 소진 · `{n}`분 후 초기화 |
| Exhausted · resets `{name}` | 한도 소진 · 초기화: `{name}` |
| Held · retry at `{name}` | 보류됨 · `{name}`에 다시 시도 |
| `{n}` hour | `{n}`시간 |
| `{n}` minute | `{n}`분 |
| `{n}` day | `{n}`일 |
| issued `{n}` min ago | `{n}`분 전 발급 |
| issued `{n}`h ago | `{n}`시간 전 발급 |
| issued `{n}`d ago | `{n}`일 전 발급 |
| used `{n}` min ago | 마지막 사용: `{n}`분 전 |
| used `{n}`h ago | 마지막 사용: `{n}`시간 전 |
| used `{n}`d ago | 마지막 사용: `{n}`일 전 |
| Column `{n}` | 열 `{n}` |
| Showing the first `{n}` rows. | 행 `{n}`개까지만 표시합니다. |
| Showing the first `{n}` columns. | 열 `{n}`개까지만 표시합니다. |
| Showing the first `{n}` rows and `{n2}` columns. | 행 `{n}`개, 열 `{n2}`개까지만 표시합니다. |
| Mentions with `{name}` | `{name}` 입력으로 멘션 |
| Show `{name}` panel | ‘`{name}`’ 패널 표시 |
| `{n}` processor<br>`{n}` processors | 프로세서 `{n}`개 |
| Auto (`{n}`) | 자동(`{n}`) |
| `{n}` ready | `{n}`개 준비됨 |
| `{n}` setting up | `{n}`개 설정 중 |
| Project (`{n}`) | 프로젝트(`{n}`) |
| Not found on `{name}`. Pick another machine above. | “`{name}`” 머신에서 찾을 수 없습니다. 위에서 다른 머신을 선택하세요. |
| `{n}` changed lines. | `{n}`줄이 변경되었습니다. |
| Showing the first `{n}` changed file; shown slice: `{n2}` insertion, `{n3}` deletion<br>Showing the first `{n}` changed file; shown slice: `{n2}` insertion, `{n3}` deletions<br>Showing the first `{n}` changed file; shown slice: `{n2}` insertions, `{n3}` deletion<br>Showing the first `{n}` changed file; shown slice: `{n2}` insertions, `{n3}` deletions<br>Showing the first `{n}` changed files; shown slice: `{n2}` insertion, `{n3}` deletion<br>Showing the first `{n}` changed files; shown slice: `{n2}` insertion, `{n3}` deletions<br>Showing the first `{n}` changed files; shown slice: `{n2}` insertions, `{n3}` deletion<br>Showing the first `{n}` changed files; shown slice: `{n2}` insertions, `{n3}` deletions | 처음 `{n}`개의 변경된 파일만 표시합니다. 표시된 부분: 추가 `{n2}`줄, 삭제 `{n3}`줄 |
| Fork `{name}` into a new bb skill | “`{name}`” 스킬을 새 bb 스킬로 포크 |
| `{n}` install<br>`{n}` installs | 설치 `{n}`회 |
| Record shortcut for {label}, current shortcut `{name}` | “{label}” 바로 가기 키 기록, 현재 바로 가기 키 `{name}` |
| Record shortcut for {label}, current shortcut unassigned | “{label}” 바로 가기 키 기록, 현재 지정되지 않음 |
| Recording shortcut for {label}. Press keys or Escape to cancel. | “{label}” 바로 가기 키를 기록하는 중입니다. 키를 누르거나 Escape를 눌러 취소하세요. |
| Clear shortcut for {label} | “{label}” 바로 가기 키 지우기 |
| Reset shortcut for {label} | “{label}” 바로 가기 키 재설정 |
| Sort: {label} | 정렬: {label} |
| Sort: {label}, ascending | 정렬: {label}, 오름차순 |
| Sort: {label}, descending | 정렬: {label}, 내림차순 |
| `{name}` update available | `{name}` 업데이트 있음 |
| `{name}` CLI not installed | `{name}` CLI가 설치되지 않음 |
| `{name}` update needed | `{name}` 업데이트 필요 |
| Install `{name}` so bb can start `{name}` sessions. | bb에서 `{name}` 세션을 시작하려면 `{name}` 설치가 필요합니다. |
| `{name}`; required `{name2}`+ | `{name}`; `{name2}` 이상 필요 |
| Installed version unknown; required `{name}`+ | 설치된 버전을 알 수 없음; `{name}` 이상 필요 |
| `{name}`; requires a newer version | `{name}`; 더 새로운 버전 필요 |
| `{name}`; newer release available | `{name}`; 새 릴리스 있음 |
| Installed version unknown -\> `{name}` | 설치된 버전을 알 수 없음 -\> `{name}` |
| Install `{name}` before starting a thread. | 스레드를 시작하기 전에 `{name}` 설치가 필요합니다. |
| Update `{name}` before starting a thread. | 스레드를 시작하기 전에 `{name}` 업데이트가 필요합니다. |
| Installed `{name}`; version `{name2}` or newer is required. | 설치된 버전: `{name}`; `{name2}` 이상 버전이 필요합니다. |
| Installed `{name}`; a newer version is required. | 설치된 버전: `{name}`; 더 새로운 버전이 필요합니다. |
| Version `{name}` or newer is required. | `{name}` 이상 버전이 필요합니다. |
| Change issue #`{n}` state, currently open | 이슈 #`{n}` 상태 변경, 현재 열림 |
| Change issue #`{n}` state, currently closed | 이슈 #`{n}` 상태 변경, 현재 닫힘 |
| #`{n}` closed | 이슈 #`{n}` 닫힘 |
| #`{n}` reopened | 이슈 #`{n}` 다시 열림 |
| `{n}` repo · synced {label}<br>`{n}` repos · synced {label} | 리포지토리 `{n}`개 · {label} 동기화됨 |
| `{n}` repo · synced never<br>`{n}` repos · synced never | 리포지토리 `{n}`개 · 동기화 안 됨 |
| Assigned to #`{n}` | 이슈 #`{n}` 나에게 할당됨 |
| Unassigned from #`{n}` | 이슈 #`{n}` 나에게서 할당 해제됨 |
| `{n}` list<br>`{n}` lists | 목록 `{n}`개 |
| Explored {list} | 탐색함: {list} |
| Exploring {list} | 탐색 중: {list} |
| Created `{n}` file<br>Created `{n}` files | 파일 `{n}`개 생성함 |
| Deleted `{n}` file<br>Deleted `{n}` files | 파일 `{n}`개 삭제함 |
| Edited `{n}` file<br>Edited `{n}` files | 파일 `{n}`개 편집함 |
| Renamed `{n}` file<br>Renamed `{n}` files | 파일 `{n}`개 이름 변경함 |
| Creating `{n}` file<br>Creating `{n}` files | 파일 `{n}`개 만드는 중 |
| Deleting `{n}` file<br>Deleting `{n}` files | 파일 `{n}`개 삭제 중 |
| Editing `{n}` file<br>Editing `{n}` files | 파일 `{n}`개 편집 중 |
| Renaming `{n}` file<br>Renaming `{n}` files | 파일 `{n}`개 이름 변경 중 |
| Running `{n}` command<br>Running `{n}` commands | 명령 `{n}`개 실행 중 |
| Ran `{n}` subagent<br>Ran `{n}` subagents | 하위 에이전트 `{n}`개 실행함 |
| Running `{n}` subagent<br>Running `{n}` subagents | 하위 에이전트 `{n}`개 실행 중 |
| Running `{n}` tool<br>Running `{n}` tools | 도구 `{n}`개 실행 중 |
| Running `{n}` plugin step<br>Running `{n}` plugin steps | 플러그인 단계 `{n}`개 실행 중 |
| Viewed `{n}` image<br>Viewed `{n}` images | 이미지 `{n}`장 확인함 |
| Viewing `{n}` image<br>Viewing `{n}` images | 이미지 `{n}`장 보는 중 |
| Generated `{n}` image<br>Generated `{n}` images | 이미지 `{n}`장 생성함 |
| Generating `{n}` image<br>Generating `{n}` images | 이미지 `{n}`장 생성 중 |
| Updated plan `{n}` time<br>Updated plan `{n}` times | 계획 `{n}`회 업데이트함 |
| `{n}` search query<br>`{n}` search queries | 검색어 `{n}`개 |
| `{n}` plugin step<br>`{n}` plugin steps | 플러그인 단계 `{n}`개 |
| Researched {list} | 조사함: {list} |
| Researching {list} | 조사 중: {list} |
| `{n}` file change<br>`{n}` file changes | 파일 변경 `{n}`개 |
| Waiting for approval on {list} | 승인 기다리는 중: {list} |
| Denied {list} | 거부됨: {list} |
| `{n}` error<br>`{n}` errors | 오류 `{n}`개 |
| `{n}` interrupted | 중단 `{n}`개 |
| {list} | {list} |
| Open folder in `{name}` | `{name}`에서 폴더 열기 |
| Open folder in `{name}` (`{name2}`) | `{name}`에서 폴더 열기 (`{name2}`) |
| Cleanup failed: {message} | 정리 실패: {message} |
| Machine resume failed: {message} | 머신 재개 실패: {message} |
| Machine suspension failed: {message} | 머신 일시 중지 실패: {message} |
| Needs recovery: {message} | 복구 필요: {message} |
| Needs recovery: {message} Inspect its folder, then run bb environment cleanup `{name}` --recover. | 복구 필요: {message} 환경 폴더를 확인한 다음 bb environment cleanup `{name}` --recover를 실행하세요. |
| The "`{name}`" machine provider (plugin "`{name2}`") failed: {message} | 머신 공급자 "`{name}`"(플러그인 "`{name2}`") 실패: {message} |
| Creating `{name}`… | `{name}` 만드는 중… |
| `{n}`+ file<br>`{n}`+ files | 파일 `{n}`+개 |
| `{n}` of `{n2}` files | 파일 `{n2}`개 중 `{n}`개 |
| `{n}` of `{n2}`+ files | 파일 `{n2}`+개 중 `{n}`개 |
| `{n}` of `{n2}` changed files match the filter | 변경된 파일 `{n2}`개 중 `{n}`개가 필터와 일치합니다 |
| `{n}` of `{n2}`+ changed files match the filter | 변경된 파일 `{n2}`+개 중 `{n}`개가 필터와 일치합니다 |
| No files match “`{name}`” | “`{name}`”에 일치하는 파일 없음 |
| `{n}` star<br>`{n}` stars | 별표 `{n}`개 |
| `{n}`K stars | 별표 `{n}`K개 |
| `{n}`M stars | 별표 `{n}`M개 |
| `{n}`K installs | 설치 `{n}`K회 |
| `{n}`M installs | 설치 `{n}`M회 |
| No skills match "`{name}`" | "`{name}`"에 일치하는 스킬이 없습니다 |
| No skills match "`{name}`" with these filters. | 이 필터에서 "`{name}`"에 일치하는 스킬이 없습니다. |
| No skills.sh resources match "`{name}`" | "`{name}`"에 일치하는 skills.sh 리소스가 없습니다 |
| No plugins match "`{name}`" | "`{name}`"에 일치하는 플러그인이 없습니다 |
| No plugins match "`{name}`" with these filters. | 이 필터에서 "`{name}`"에 일치하는 플러그인이 없습니다. |
| Delete "`{name}`" from its current location? This cannot be undone. | "`{name}`" 스킬을 현재 위치에서 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다. |
| `{n}` plugins listed. Adding a marketplace installs nothing. | 플러그인 `{n}`개가 등록되어 있습니다. 마켓플레이스를 추가해도 아무것도 설치되지 않습니다. |
| Change when queued message `{n}` sends | 대기 중인 메시지 `{n}`의 보낼 시간 변경 |
| Delete queued message `{n}` | 대기 중인 메시지 `{n}` 삭제 |
| Edit queued message `{n}` | 대기 중인 메시지 `{n}` 편집 |
| Editing queued message `{n}` | 대기 중인 메시지 `{n}` 편집 중 |
| Reorder queued message `{n}` | 대기 중인 메시지 `{n}` 순서 변경 |
| Send queued message `{n}` now | 대기 중인 메시지 `{n}` 지금 보내기 |
| Steer queued message `{n}` when ready | 준비되면 대기 중인 `{n}`번 메시지로 끼어들기 |
| Queued message `{n}` actions | 대기 중인 메시지 `{n}` 작업 |
| `{n}` attachment<br>`{n}` attachments | 첨부 파일 `{n}`개 |
| Sending today at `{name}` | 오늘 `{name}`에 보냅니다 |
| Sending tomorrow at `{name}` | 내일 `{name}`에 보냅니다 |
| Sending `{name}` at `{name2}` | `{name}` `{name2}`에 보냅니다 |
| Local time · `{name}` | 현지 시간 · `{name}` |
| Local time · `{name}` (`{name2}`) | 현지 시간 · `{name}`(`{name2}`) |
| Compact `{n}` tokens before sending | 보내기 전에 토큰 `{n}`개 압축 |
| Compact `{n}`k tokens before sending | 보내기 전에 토큰 `{n}`k 압축 |
| Compact `{n}`m tokens before sending | 보내기 전에 토큰 `{n}`m 압축 |
| Keep all `{n}` tokens of history | 전체 기록 유지(토큰 `{n}`개) |
| Keep all `{n}`k tokens of history | 전체 기록 유지(토큰 `{n}`k) |
| Keep all `{n}`m tokens of history | 전체 기록 유지(토큰 `{n}`m) |
| Compact `{n}` | `{n}` 압축 |
| Compact `{n}`k | `{n}`k 압축 |
| Compact `{n}`m | `{n}`m 압축 |
| Compact `{n}` tokens, then send (Enter) | 토큰 `{n}`개 압축 후 보내기(Enter) |
| Compact `{n}`k tokens, then send (Enter) | 토큰 `{n}`k 압축 후 보내기(Enter) |
| Compact `{n}`m tokens, then send (Enter) | 토큰 `{n}`m 압축 후 보내기(Enter) |
| Send with all `{n}` tokens. | 토큰 `{n}`개를 모두 유지한 채 보냅니다. |
| Send with all `{n}`k tokens. | 토큰 `{n}`k를 모두 유지한 채 보냅니다. |
| Send with all `{n}`m tokens. | 토큰 `{n}`m를 모두 유지한 채 보냅니다. |
| Prompt cache expired: compacting `{n}` tokens before sending | 프롬프트 캐시 만료: 보내기 전에 토큰 `{n}`개 압축 |
| Prompt cache expired: compacting `{n}`k tokens before sending | 프롬프트 캐시 만료: 보내기 전에 토큰 `{n}`k 압축 |
| Prompt cache expired: compacting `{n}`m tokens before sending | 프롬프트 캐시 만료: 보내기 전에 토큰 `{n}`m 압축 |
| Prompt cache expired: keeping all `{n}` tokens | 프롬프트 캐시 만료: 토큰 `{n}`개 모두 유지 |
| Prompt cache expired: keeping all `{n}`k tokens | 프롬프트 캐시 만료: 토큰 `{n}`k 모두 유지 |
| Prompt cache expired: keeping all `{n}`m tokens | 프롬프트 캐시 만료: 토큰 `{n}`m 모두 유지 |
| The next send keeps all `{n}` tokens. Click to compact first | 다음에 보낼 때 토큰 `{n}`개를 모두 유지합니다. 클릭하여 먼저 압축 |
| The next send keeps all `{n}`k tokens. Click to compact first | 다음에 보낼 때 토큰 `{n}`k를 모두 유지합니다. 클릭하여 먼저 압축 |
| The next send keeps all `{n}`m tokens. Click to compact first | 다음에 보낼 때 토큰 `{n}`m를 모두 유지합니다. 클릭하여 먼저 압축 |
| The prompt cache expired. The next send compacts `{n}` tokens first. Click to keep full history | 프롬프트 캐시가 만료되었습니다. 다음에 보낼 때 먼저 토큰 `{n}`개를 압축합니다. 클릭하여 전체 기록 유지 |
| The prompt cache expired. The next send compacts `{n}`k tokens first. Click to keep full history | 프롬프트 캐시가 만료되었습니다. 다음에 보낼 때 먼저 토큰 `{n}`k를 압축합니다. 클릭하여 전체 기록 유지 |
| The prompt cache expired. The next send compacts `{n}`m tokens first. Click to keep full history | 프롬프트 캐시가 만료되었습니다. 다음에 보낼 때 먼저 토큰 `{n}`m를 압축합니다. 클릭하여 전체 기록 유지 |
| This thread sat idle past its prompt cache, so your next message re-processes all `{n}` tokens, which is slower and costs more. | 이 스레드가 프롬프트 캐시 유효 시간보다 오래 쉬고 있어서 다음 메시지가 토큰 `{n}`개를 모두 다시 처리합니다. 더 느리고 비용도 더 듭니다. |
| This thread sat idle past its prompt cache, so your next message re-processes all `{n}`k tokens, which is slower and costs more. | 이 스레드가 프롬프트 캐시 유효 시간보다 오래 쉬고 있어서 다음 메시지가 토큰 `{n}`k를 모두 다시 처리합니다. 더 느리고 비용도 더 듭니다. |
| This thread sat idle past its prompt cache, so your next message re-processes all `{n}`m tokens, which is slower and costs more. | 이 스레드가 프롬프트 캐시 유효 시간보다 오래 쉬고 있어서 다음 메시지가 토큰 `{n}`m를 모두 다시 처리합니다. 더 느리고 비용도 더 듭니다. |
| Asked by the agent through `{name}` | 에이전트가 `{name}` 플러그인을 통해 질문함 |
| Requested by `{name}` | `{name}` 플러그인이 요청함 |
| Loading the `{name}` form | `{name}` 양식 불러오는 중 |
| Waiting for `{name}` to load. | `{name}` 플러그인을 불러오기를 기다리는 중입니다. |
| `{name}` didn't load. | `{name}` 플러그인을 불러오지 못했습니다. |
| Show `{name}` with | `{name}` 표시에 사용 |
| Collapse workflow `{name}` | “`{name}`” 워크플로 접기 |
| Workflow: `{name}` | 워크플로: `{name}` |
| Workflow controls: `{name}` | “`{name}`” 워크플로 컨트롤 |
| Open workflow `{name}` in side panel | “`{name}`” 워크플로를 사이드 패널에서 열기 |
| Collapse `{n}` workflow<br>Collapse `{n}` workflows | 워크플로 `{n}`개 접기 |
| `{n}` workflow running. Show all<br>`{n}` workflows running. Show all | 워크플로 `{n}`개 실행 중. 모두 보기 |
| `{n}`/`{n2}` agents | 에이전트 `{n}`/`{n2}` |
| Background agent: `{name}` | 백그라운드 에이전트: `{name}` |
| Background agent: `{name}` · Model `{name2}` | 백그라운드 에이전트: `{name}` · 모델 `{name2}` |
| Background command: `{name}` | 백그라운드 명령: `{name}` |
| Background script: `{name}` | 백그라운드 스크립트: `{name}` |
| Stop background agent: `{name}` | 백그라운드 에이전트 중지: `{name}` |
| Stop background command: `{name}` | 백그라운드 명령 중지: `{name}` |
| Stop background script: `{name}` | 백그라운드 스크립트 중지: `{name}` |
| What `{name}` is doing | `{name}` 진행 상황 |
| Model: `{name}` | 모델: `{name}` |
| To-do list: `{n}` of `{n2}` item complete<br>To-do list: `{n}` of `{n2}` items complete | 할 일 목록: `{n2}`개 중 `{n}`개 완료 |
| `{n}`/`{n2}` complete | `{n}`/`{n2}` 완료 |
| `{n}`/`{n2}` steps done | `{n}`/`{n2}`단계 완료 |
| Retry failed turn from {label} | {label}에 실패한 턴 다시 시도 |
| Scheduled for {label} | 예약됨: {label} |
| Scheduled for Tomorrow `{name}` | 예약됨: 내일 `{name}` |
| Held by `{name}` · {message} | `{name}`에서 보류 · {message} |
| Waiting for `{name}` to be ready | `{name}` 준비 대기 중 |
| Ownership changed for `{n}` thread<br>Ownership changed for `{n}` threads | 스레드 `{n}`개의 담당자가 변경됨 |
| Show `{n}` more line<br>Show `{n}` more lines | `{n}`줄 더 보기 |
| Preview of `{n}` character. The full output loads when this finishes.<br>Preview of `{n}` characters. The full output loads when this finishes. | `{n}`자 미리 보기입니다. 완료되면 전체 출력을 불러옵니다. |
| Preview of `{n}` character. The full output exceeds the detail response limit.<br>Preview of `{n}` characters. The full output exceeds the detail response limit. | `{n}`자 미리 보기입니다. 전체 출력이 상세 응답 한도를 넘습니다. |
| Preview of `{n}` character. The full output is no longer available because its retention period ended.<br>Preview of `{n}` characters. The full output is no longer available because its retention period ended. | `{n}`자 미리 보기입니다. 보관 기간이 끝나 전체 출력을 더 이상 볼 수 없습니다. |
| Loading the full output (`{n}` character)…<br>Loading the full output (`{n}` characters)… | 전체 출력 불러오는 중(`{n}`자)… |
| Failed to load the full output (`{n}` character).<br>Failed to load the full output (`{n}` characters). | 전체 출력을 불러오지 못했습니다(`{n}`자). |
| `{n}` character<br>`{n}` characters | `{n}`자 |
| Generated image: `{name}` | 생성된 이미지: `{name}` |
| Viewed image: `{name}` | 본 이미지: `{name}` |
| Open image preview: `{name}` | 이미지 미리 보기 열기: `{name}` |
| Open `{name}` in full screen preview | `{name}` 전체 화면 미리 보기로 열기 |
| Copy path for `{name}` | `{name}` 경로 복사 |
| Open `{name}` in editor | 편집기에서 `{name}` 열기 |
| `{name}` has no changes to expand | `{name}`에 펼칠 변경 사항이 없음 |
| `{name}` image preview | `{name}` 이미지 미리 보기 |
| Open in editor (`{name}`) | 편집기에서 열기(`{name}`) |
| detached `{name}` | 분리된 `{name}` |
| `{name}` (empty) | `{name}`(비어 있음) |
| Unknown checkout: {message} | 알 수 없는 작업 사본: {message} |
| Could not load models for `{name}`. | `{name}` 모델을 불러오지 못했습니다. |
| `{name}` (current thread) | `{name}`(현재 스레드) |
| Provider, model and reasoning (`{name}`) | 공급자, 모델, 추론(`{name}`) |
| Turn on {label} to use this model | 이 모델을 사용하려면 “{label}” 옵션을 켜세요 |
| Turn off {label} to use this model | 이 모델을 사용하려면 “{label}” 옵션을 끄세요 |
| Not available with {label} set to {label2} | “{label}” 옵션 값이 “{label2}”일 때 사용할 수 없음 |
| Microphone `{n}` | 마이크 `{n}` |
| Attachment only (`{n}` file)<br>Attachment only (`{n}` files) | 첨부 파일만(파일 `{n}`개) |
| Attachment only (`{name}`) | 첨부 파일만(`{name}`) |
| Failed to attach: `{name}` | 첨부하지 못함: `{name}` |
| Failed to attach `{name}`: {message} | 첨부하지 못함(`{name}`): {message} |
| Question `{n}` answer | 질문 `{n}` 답변 |
| Filter and sort: {label}, {label2} | 필터 및 정렬: {label}, {label2} |
| Filter and sort: {label}, {label2}, ascending | 필터 및 정렬: {label}, {label2}, 오름차순 |
| Filter and sort: {label}, {label2}, descending | 필터 및 정렬: {label}, {label2}, 내림차순 |
| {label}, ascending. Sort descending | {label}, 오름차순. 내림차순으로 정렬 |
| {label}, descending. Sort ascending | {label}, 내림차순. 오름차순으로 정렬 |
| Use `{name}`+Enter to open in split. Use Escape to return to commands. | `{name}`+Enter로 분할 창에서 엽니다. Esc로 명령으로 돌아갑니다. |
| {label} (Esc) | {label}(Esc) |
| Thread details: `{name}` | 스레드 세부 정보: `{name}` |
| Thread: `{name}` | 스레드: `{name}` |
| `{n}`+ results | 결과 `{n}`개 이상 |
| A compatible update to `{name}` is still available. Retry when you’re ready. | `{name}` 버전의 호환 업데이트를 계속 사용할 수 있습니다. 준비되면 다시 시도하세요. |
| Abandon only if `{name}` isn't running the server. If it already took over, two servers will run with the same data. | `{name}`에서 서버가 실행되고 있지 않을 때만 이전을 중단하세요. 이미 그쪽으로 넘어갔다면 서버 두 개가 같은 데이터로 실행됩니다. |
| Actions for `{n}` threads | 스레드 `{n}`개 작업 |
| All `{n}` machines are offline. | 머신 `{n}`대가 모두 오프라인입니다. |
| Allow Full Disk Access for `{name}` | `{name}`에 전체 디스크 접근 권한 허용 |
| Already installed for use outside bb at `{name}`, by npm. | bb 밖에서 사용할 수 있도록 npm으로 이미 설치됨: `{name}` |
| Also listed in `{name}` | 다른 마켓플레이스에도 등록됨: `{name}` |
| Also published in `{name}` | 다른 마켓플레이스에도 게시됨: `{name}` |
| Another bb at `{name}` comes first on your PATH. Remove it to install this one. | PATH에서 다른 bb가 먼저 발견됩니다: `{name}`. 이 bb를 설치하려면 그 bb를 제거하세요. |
| Another plugin with the ID “`{name}`” is installed from `{name2}`. Remove it to install this one. | ID가 “`{name}`”인 다른 플러그인이 설치되어 있습니다(출처: `{name2}`). 이 플러그인을 설치하려면 그 플러그인을 제거하세요. |
| Browse {label} plugins | “{label}” 카테고리 플러그인 둘러보기 |
| Browse to the project folder on `{name}`, or edit the path directly. | `{name}`의 프로젝트 폴더를 찾아보거나 경로를 직접 수정하세요. |
| Can't import from `{name}` | `{name}`에서 가져올 수 없음 |
| Can't reach `{name}`. Make sure bb is running there, then retry. | `{name}`에 연결할 수 없습니다. 그곳에서 bb가 실행 중인지 확인한 다음 다시 시도하세요. |
| Cancel signing in to `{name}` | `{name}` 로그인 취소 |
| Category: {label} | 카테고리: {label} |
| Changelog for bb `{name}` | bb `{name}` 변경 로그 |
| Check `{name}`'s CLIs again | `{name}`의 CLI 다시 확인 |
| Chooses `{name}` (from bb). | `{name}` 선택(bb 제공). |
| Chooses `{name}` (`{name2}`). | `{name}` 선택(`{name2}`). |
| Chooses `{name}`. | `{name}` 선택. |
| Cleanup retried for `{name}` | `{name}`에서 정리를 다시 시도함 |
| Collapse finished `{name}` turns | 완료된 `{name}` 턴 접기 |
| Copy plugin path: `{name}` | 플러그인 경로 복사: `{name}` |
| Could not read `{name}`'s cookies. | `{name}`의 쿠키를 읽을 수 없습니다. |
| Couldn't change the permission limit for `{name}`. | `{name}`의 권한 한도를 변경할 수 없습니다. |
| Couldn't change the settings for `{name}`. | `{name}`의 설정을 변경할 수 없습니다. |
| Couldn't check `{name}`. | `{name}` 머신을 확인할 수 없습니다. |
| Couldn't confirm the switch to `{name}` | `{name}` 머신으로의 전환을 확인할 수 없음 |
| Couldn't delete the old server copy on `{name}`. | `{name}`에서 이전 서버 사본을 삭제할 수 없습니다. |
| Couldn't move the server to `{name}` | `{name}`에 서버를 이전할 수 없음 |
| Couldn't remove `{name}`. | `{name}` 머신을 제거할 수 없습니다. |
| Default shortcut for {label} | “{label}” 기본 바로 가기 |
| Default shortcuts for {label} | “{label}” 기본 바로 가기 |
| Deleted the old server copy on `{name}` | `{name}`에서 이전 서버 사본을 삭제함 |
| Deleting `{name}` removes the project and every thread in it, including archived ones. Checkouts stay on disk. | “`{name}`” 프로젝트를 삭제하면 프로젝트와 보관된 스레드를 포함한 모든 스레드가 제거됩니다. 작업 사본은 디스크에 남습니다. |
| Disabling `{name}` failed | `{name}` 비활성화 실패 |
| Enabling `{name}` failed | `{name}` 활성화 실패 |
| Enter an absolute WSL path on `{name}` to the project folder, such as /home/me/repo or /mnt/c/... | `{name}`의 프로젝트 폴더에 대한 WSL 절대 경로를 입력하세요(예: /home/me/repo 또는 /mnt/c/...). |
| Enter an absolute Windows path on `{name}` to the project folder, such as C:\\Users\\me\\repo. | `{name}`의 프로젝트 폴더에 대한 Windows 절대 경로를 입력하세요(예: C:\\Users\\me\\repo). |
| Enter an absolute path on `{name}` to the project folder. | `{name}`의 프로젝트 폴더에 대한 절대 경로를 입력하세요. |
| Every machine and app is switching over to `{name}`. The move can't be cancelled now. | 모든 머신과 앱이 `{name}` 서버로 전환하는 중입니다. 이제 이전을 취소할 수 없습니다. |
| Every thread in `{name}` on `{name2}` can read and write this folder. Pick a folder outside the project's checkout. | `{name2}`에 있는 “`{name}`” 프로젝트의 모든 스레드가 이 폴더를 읽고 쓸 수 있습니다. 프로젝트 작업 사본 밖의 폴더를 선택하세요. |
| Failed to update `{name}`. | `{name}` 업데이트 실패. |
| Files named `{name}` | 파일 이름 `{name}` |
| Filter plugins by category: {label} | 카테고리별 플러그인 필터: {label} |
| From the `{name}` plugin. | `{name}` 플러그인 제공. |
| Global value for `{name}` | `{name}` 전역 값 |
| Global variable `{name}` | 전역 변수 `{name}` |
| If `{name}` isn't running the server, abandon the move to keep the server here. If this server stops, run bb server unlock on this computer. | `{name}`에서 서버가 실행되고 있지 않으면 이전을 중단해 서버를 여기에 유지하세요. 이 서버가 멈추면 이 컴퓨터에서 bb server unlock을 실행하세요. |
| Import `{n}` cookie<br>Import `{n}` cookies | 쿠키 `{n}`개 가져오기 |
| Imported `{n}` cookie from `{name}`<br>Imported `{n}` cookies from `{name}` | `{name}`에서 쿠키 `{n}`개를 가져옴 |
| Install this `{name}` plugin from its listed npm package. | `{name}`에 등록된 npm 패키지로 이 플러그인을 설치합니다. |
| Install this `{name}` plugin from its listed source repository. | `{name}`에 등록된 소스 리포지토리로 이 플러그인을 설치합니다. |
| Installed at `{name}`, but its folder is not on your PATH. Add the folder to your PATH to use bb outside bb. | `{name}`에 설치되었지만 그 폴더가 PATH에 없습니다. bb 밖에서 bb를 사용하려면 그 폴더를 PATH에 추가하세요. |
| Installed at `{name}`. You can control bb from any terminal, and so can agents outside bb, such as Claude Code or Codex. | `{name}`에 설치되었습니다. 어떤 터미널에서든 bb를 제어할 수 있으며, Claude Code나 Codex처럼 bb 밖의 에이전트도 마찬가지입니다. |
| Installed the bb CLI skills on `{name}` | `{name}`에 bb CLI 스킬을 설치함 |
| It isn’t compatible with this bb. `{name}` remains installed. | 이 bb와 호환되지 않습니다. `{name}` 버전이 설치된 상태로 유지됩니다. |
| Requires bb `{name}`, running bb is `{name2}`. `{name3}` remains installed. | 필요한 bb: `{name}`, 실행 중인 bb: `{name2}`. `{name3}` 버전이 설치된 상태로 유지됩니다. |
| Requires bb plugin SDK `{name}`, running SDK is `{name2}`. `{name3}` remains installed. | 필요한 bb 플러그인 SDK: `{name}`, 실행 중인 SDK: `{name2}`. `{name3}` 버전이 설치된 상태로 유지됩니다. |
| Declares invalid engines.bb range "`{name}`". `{name2}` remains installed. | 잘못된 engines.bb 범위를 선언했습니다: "`{name}`". `{name2}` 버전이 설치된 상태로 유지됩니다. |
| Declares invalid engines.bbPluginSdk range "`{name}`". `{name2}` remains installed. | 잘못된 engines.bbPluginSdk 범위를 선언했습니다: "`{name}`". `{name2}` 버전이 설치된 상태로 유지됩니다. |
| Kept as direct installs: `{name}` | 직접 설치로 유지됨: `{name}` |
| Last refresh failed: {message} | 마지막 새로 고침 실패: {message} |
| Line `{n}`: expected NAME=value. | `{n}`번째 줄: NAME=value 형식이어야 합니다. |
| Line `{n}`: unexpected text after closing quote. | `{n}`번째 줄: 닫는 따옴표 뒤에 예상치 못한 텍스트가 있습니다. |
| Line `{n}`: unterminated " quote. | `{n}`번째 줄: " 따옴표가 닫히지 않았습니다. |
| Line `{n}`: unterminated ' quote. | `{n}`번째 줄: ' 따옴표가 닫히지 않았습니다. |
| Marketplace to install `{name}` from | `{name}` 설치에 사용할 마켓플레이스 |
| Moving server to `{name}` | `{name}`에 서버 이전 중 |
| Needs version `{name}` or newer | `{name}` 이상 버전이 필요함 |
| No cookies were imported from `{name}` | `{name}`에서 가져온 쿠키가 없습니다 |
| No old server copy was left on `{name}` | `{name}`에 남아 있는 이전 서버 사본이 없습니다 |
| Nothing to update across `{n}` plugins. | 플러그인 `{n}`개 모두 업데이트할 항목이 없습니다. |
| Plugin for {label} | “{label}” 플러그인 |
| Remove "`{name}`" and all of its threads? This cannot be undone. | “`{name}`” 및 해당 스레드를 모두 제거할까요? 이 작업은 되돌릴 수 없습니다. |
| Remove "`{name}`" from bb and delete its settings, secrets, stored files, and schedules? Its source files stay on disk. To move it to another directory, install the new path instead; that keeps its settings. | bb에서 “`{name}`” 플러그인을 제거하고 설정, 시크릿, 저장된 파일, 일정을 삭제할까요? 소스 파일은 디스크에 남습니다. 다른 디렉터리로 옮기려면 대신 새 경로를 설치하세요. 그러면 설정이 유지됩니다. |
| Remove "`{name}`" from this project? This cannot be undone. | 이 프로젝트에서 “`{name}`” 항목을 제거할까요? 이 작업은 되돌릴 수 없습니다. |
| Remove `{name}` approval | `{name}` 승인 제거 |
| Retry failed updates on `{name}` | `{name}`에서 실패한 업데이트 다시 시도 |
| Retry on `{name}` now | 지금 `{name}`에서 다시 시도 |
| Retry update to `{name}` | `{name}` 버전으로 업데이트 다시 시도 |
| Retry `{name}` update to `{name2}` | `{name}` 업데이트를 `{name2}` 버전으로 다시 시도 |
| Retrying the update on `{name}` | `{name}`에서 업데이트를 다시 시도하는 중 |
| Retrying the update on `{n}` machines | 머신 `{n}`대에서 업데이트를 다시 시도하는 중 |
| Review the update of `{name}` to `{name2}` | `{name}` 업데이트(`{name2}` 버전) 검토 |
| Revokes `{name}`'s access to this server. {label} | 이 서버에 대한 `{name}` 머신의 접근 권한을 취소합니다. {label} |
| Run this command on `{name}` to bring it back online. It keeps the machine's projects, environments and history. | `{name}`에서 이 명령을 실행해 머신을 다시 온라인 상태로 만드세요. 머신의 프로젝트, 환경, 기록은 유지됩니다. |
| Screenshot `{n}` of `{n2}` | 스크린샷 `{n}`/`{n2}` |
| Server moved to `{name}` | `{name}`에 서버를 이전함 |
| The bb machine on this computer added a bb at `{name}` that can run an older bb. Install replaces it with this one. | 이 컴퓨터의 bb 머신이 이전 bb를 실행할 수 있는 bb를 추가했습니다: `{name}`. 설치하면 이 bb로 바뀝니다. |
| The marketplace now lists `{name}`. It may include breaking changes, so bb won’t install it until you review it. | 이제 마켓플레이스에 등록된 범위: `{name}`. 호환성을 깨는 변경이 있을 수 있으므로 검토하기 전까지 bb가 설치하지 않습니다. |
| The marketplace now lists `{name}`. Review it to change the range and update. | 이제 마켓플레이스에 등록된 범위: `{name}`. 범위를 변경하고 업데이트하려면 검토하세요. |
| The new machine will connect to the bb server on `{name}`. Keep that computer on so the new machine can keep working. | 새 머신은 `{name}`의 bb 서버에 연결됩니다. 새 머신이 계속 작동할 수 있도록 그 컴퓨터를 켜 두세요. |
| The server keeps running here. If `{name}` took over anyway, stop the server there. | 서버는 여기에서 계속 실행됩니다. 그래도 `{name}`에서 서버가 시작되었다면 그쪽 서버를 중지하세요. |
| The server moved from `{name}` to `{name2}`. The old server data is still on `{name}`, locked so bb won't start a server from it. Keep it as a backup, or delete it once the new server works. | 서버가 `{name}`에서 `{name2}` 머신으로 이전되었습니다. 이전 서버 데이터는 `{name}`에 남아 있으며, bb가 그 데이터로 서버를 시작하지 않도록 잠겨 있습니다. 백업으로 보관하거나 새 서버가 작동하면 삭제하세요. |
| The server on `{name}` is starting. This page opens `{name2}` as soon as it answers. | `{name}`에서 서버가 시작되는 중입니다. 응답하는 즉시 이 페이지에서 `{name2}` 주소를 엽니다. |
| The server on `{name}` is starting. This page reconnects as soon as it answers. | `{name}`에서 서버가 시작되는 중입니다. 응답하는 즉시 이 페이지가 다시 연결됩니다. |
| The server restarted before the move to `{name}` finished, so nothing switched over. | `{name}` 머신으로의 이전이 끝나기 전에 서버가 다시 시작되어 아무것도 전환되지 않았습니다. |
| This computer, `{name}`, is your bb server. Add laptops or cloud machines that connect to it and run agents. Manage machines anytime in Settings \> Machines. | 이 컴퓨터(`{name}`)가 bb 서버입니다. 노트북이나 클라우드 머신을 추가하면 이 서버에 연결해 에이전트를 실행합니다. 머신은 언제든지 설정 \> 머신에서 관리할 수 있습니다. |
| Uninstall "`{name}`" and delete its managed files, settings, secrets, stored files, and schedules? | “`{name}`” 플러그인을 제거하고 관리되는 파일, 설정, 시크릿, 저장된 파일, 일정을 삭제할까요? |
| Update all `{n}` CLI tool<br>Update all `{n}` CLI tools | CLI 도구 `{n}`개 모두 업데이트 |
| Update retry requested for `{name}` | `{name}` 업데이트 재시도를 요청함 |
| Update to `{name}` failed and was rolled back. | `{name}` 버전으로 업데이트하지 못해 롤백했습니다. |
| Updating bb on `{name}` | `{name}`에서 bb 업데이트 중 |
| Updating `{n}` of `{n2}` | `{n2}`개 중 `{n}`개 업데이트 중 |
| Value for variable `{n}` | 변수 `{n}` 값 |
| Variable name `{n}` | 변수 이름 `{n}` |
| View `{name}` update log | `{name}` 업데이트 로그 보기 |
| You, from `{name}` | 나, `{name}`에서 |
| bb couldn’t activate `{name}` and restored `{name2}`. | bb가 `{name}` 버전을 활성화하지 못해 `{name2}` 버전을 복원했습니다. |
| bb `{name}` has no changelog in the app. | bb `{name}` 버전은 앱에 변경 로그가 없습니다. |
| {label} Nothing is ready, so bb falls back. | {label} 준비된 서비스가 없어 bb가 대체 방법을 사용합니다. |
| {label} Test failed: {message} | {label} 테스트 실패: {message} |
| {label} The `{name}` plugin is not loaded. | {label} `{name}` 플러그인이 로드되지 않았습니다. |
| {label} Using `{name}`. | {label} `{name}` 사용 중. |
| {label} Using `{name}`. Test failed: {message} | {label} `{name}` 사용 중. 테스트 실패: {message} |
| {message}. The last catalog bb validated is still in use. | {message}. bb가 마지막으로 검증한 카탈로그를 계속 사용합니다. |
| `{n}` minutes | `{n}`분 |
| `{n}` new commit on main<br>`{n}` new commits on main | main의 새 커밋 `{n}`개 |
| `{n}` of `{n2}` machines | 머신 `{n2}`대 중 `{n}`대 |
| `{n}` other machines have nothing to update | 다른 머신 `{n}`대는 업데이트할 항목이 없습니다 |
| `{n}` skipped | `{n}`개 건너뜀 |
| `{n}` skipped (`{name}`) | `{n}`개 건너뜀(`{name}`) |
| `{n}` skipped (`{name}` and `{name2}`) | `{n}`개 건너뜀(`{name}`, `{name2}`) |
| `{n}` skipped (`{name}` and `{n2}` more) | `{n}`개 건너뜀(`{name}` 외 `{n2}`개) |
| `{n}` unarchived threads on this machine: | 이 머신의 보관되지 않은 스레드 `{n}`개: |
| `{n}` variable found.<br>`{n}` variables found. | 변수 `{n}`개를 찾았습니다. |
| `{name}` (from bb) | `{name}`(bb 제공) |
| `{name}` (listed by the marketplace) | `{name}`(마켓플레이스 등록) |
| `{name}` (tags `{name2}`vX.Y.Z) | `{name}`(태그 `{name2}`vX.Y.Z) |
| `{name}` authorization code | `{name}` 인증 코드 |
| `{name}` didn't confirm that it took over, so this server stays up but read-only. bb keeps checking and finishes the move as soon as `{name}` answers. | `{name}` 머신이 서버를 넘겨받았는지 확인하지 못해 이 서버는 계속 실행되지만 읽기 전용입니다. bb가 계속 확인하며 `{name}` 머신이 응답하는 즉시 이전을 마칩니다. |
| `{name}` is available outside the version range `{name2}` this plugin follows. | `{name}` 버전을 이 플러그인이 따르는 버전 범위 `{name2}` 밖에서 사용할 수 있습니다. |
| `{name}` is switching over to the new server. This page opens it as soon as it's ready. | `{name}` 머신이 새 서버로 전환하는 중입니다. 준비되는 즉시 이 페이지에서 엽니다. |
| `{name}` isn’t compatible with this bb | `{name}` 버전은 이 bb와 호환되지 않음 |
| `{name}` isn’t compatible with this bb. | `{name}` 버전은 이 bb와 호환되지 않습니다. |
| `{name}` screenshot `{n}` | `{name}` 스크린샷 `{n}` |
| `{name}` setup log copied | `{name}` 설정 로그를 복사함 |
| `{name}` · `{n}` cookie imported<br>`{name}` · `{n}` cookies imported | `{name}` · 쿠키 `{n}`개 가져옴 |
| `{name}` — Previous version and data restored. | `{name}` — 이전 버전과 데이터를 복원했습니다. |
| `{name}` — already installed | `{name}` — 이미 설치됨 |
| `{name}`'s GitHub avatar | `{name}`의 GitHub 아바타 |
| `{name}`'s avatar | `{name}`의 아바타 |
| `{name}`, automatically | `{name}`, 자동 |
| · subdirectory `{name}` | · 하위 디렉터리 `{name}` |
| {label} Test: “`{name}`” from `{name2}` in `{n}` ms. | {label} 테스트: `{name2}`에서 “`{name}`”, `{n}`ms. |
| {label} Using `{name}`. Test: “`{name2}`” from `{name3}` in `{n}` ms. | {label} `{name}` 사용 중. 테스트: `{name3}`에서 “`{name2}`”, `{n}`ms. |
| {label} Nothing is ready, so bb falls back. Test failed: {message} | {label} 준비된 서비스가 없어 bb가 대체 방법을 사용합니다. 테스트 실패: {message} |
| {label} The `{name}` plugin is not loaded. Test failed: {message} | {label} `{name}` 플러그인이 로드되지 않았습니다. 테스트 실패: {message} |
| The server moved from `{name}` to `{name2}`. The old server data is still on `{name}`, locked so bb won't start a server from it. Keep it as a backup, or delete it once the new server works. `{name}` has to be online to delete it. | 서버가 `{name}`에서 `{name2}` 머신으로 이전되었습니다. 이전 서버 데이터는 `{name}`에 남아 있으며, bb가 그 데이터로 서버를 시작하지 않도록 잠겨 있습니다. 백업으로 보관하거나 새 서버가 작동하면 삭제하세요. 삭제하려면 `{name}` 머신이 온라인이어야 합니다. |
| Plugin for `{name}` code blocks | `{name}` 코드 블록 플러그인 |
| Plugin for .`{name}` files | .`{name}` 파일 플러그인 |
| Address and search bar (`{name}`) | 주소 및 검색 표시줄(`{name}`) |
| Find in page (`{name}`) | 페이지에서 찾기(`{name}`) |
| The browser could not reach `{name}`. Start the server, then reload. | 브라우저가 `{name}`에 연결하지 못했습니다. 서버를 시작한 다음 다시 불러오세요. |
| Toggle sidebar (`{name}`) | 사이드바 전환(`{name}`) |
| BB request timed out after `{n}` seconds. | bb 요청이 `{n}`초 후 시간 초과되었습니다. |
| BB request timed out after `{n}` ms. | bb 요청이 `{n}`ms 후 시간 초과되었습니다. |
| Blocked by the "`{name}`" plugin: {message} | “`{name}`” 플러그인이 차단함: {message} |
| {message} Disable that plugin to continue. | {message} 계속하려면 해당 플러그인을 사용 중지하세요. |
| Deleted `{n}` unused cached plugin version.<br>Deleted `{n}` unused cached plugin versions. | 사용하지 않는 캐시된 플러그인 버전 `{n}`개를 삭제했습니다. |
| Freed `{n}` B | `{n}`B 확보됨 |
| Freed `{n}` KB | `{n}`KB 확보됨 |
| Freed `{n}` MB | `{n}`MB 확보됨 |
| Freed `{n}` GB | `{n}`GB 확보됨 |
| Failed to open target: HTTP `{n}` | 앱을 열 수 없습니다: HTTP `{n}` |
| Request failed with status `{n}` | 요청 실패(상태 `{n}`) |
| The clipboard image request failed with `{n}` | 클립보드 이미지 요청이 `{n}` 오류로 실패했습니다 |
| Name must be `{n}` characters or fewer. | 이름은 `{n}`자 이하여야 합니다. |
| `{name}` (`{n}`MB) is too large to upload over this connection | `{name}`(`{n}`MB)은(는) 너무 커서 이 연결로 업로드할 수 없습니다 |
| `{name}` is `{n}`MB, over the `{n2}`MB attachment limit | `{name}`은(는) `{n}`MB로, 첨부 파일 한도 `{n2}`MB를 초과합니다 |
| Applies to `{n}` thread with a parent<br>Applies to `{n}` threads with a parent | 상위 스레드가 있는 스레드 `{n}`개에 적용 |
| Updates once no thread has run for `{n}` minute<br>Updates once no thread has run for `{n}` minutes | `{n}`분 동안 실행된 스레드가 없으면 업데이트 |
| Updates once no thread has run for `{n}` minute (`{n2}` running)<br>Updates once no thread has run for `{n}` minutes (`{n2}` running) | `{n}`분 동안 실행된 스레드가 없으면 업데이트(`{n2}`개 실행 중) |
| `{n}` threads are running. Updating restarts bb and interrupts them. | 스레드 `{n}`개가 실행 중입니다. 업데이트하면 bb가 다시 시작되고 스레드가 중단됩니다. |
| `{n}` threads are running. Updating restarts bb, and they resume after the update. | 스레드 `{n}`개가 실행 중입니다. 업데이트하면 bb가 다시 시작되고, 업데이트 후 스레드가 재개됩니다. |
| `{name}` (`{name2}`) stopped working, so bb drew the {label} header instead. | `{name}`(`{name2}`)이(가) 작동을 멈춰 bb가 대신 “{label}” 헤더를 표시했습니다. |
| `{name}` (`{name2}`) stopped working, so bb drew {label} instead. | `{name}`(`{name2}`)이(가) 작동을 멈춰 bb가 대신 “{label}”을(를) 표시했습니다. |
| The `{name}` plugin's thread list stopped working. | `{name}` 플러그인의 스레드 목록이 작동을 멈췄습니다. |
| The `{name}` plugin's thread list stopped working; showing {label} until you reload it. | `{name}` 플러그인의 스레드 목록이 작동을 멈췄습니다. 다시 불러올 때까지 “{label}”을(를) 표시합니다. |
| The `{name}` plugin's composer stopped working. | `{name}` 플러그인의 입력창이 작동을 멈췄습니다. |
| The `{name}` plugin's composer stopped working; showing {label} until you reload it. | `{name}` 플러그인의 입력창이 작동을 멈췄습니다. 다시 불러올 때까지 “{label}”을(를) 표시합니다. |
| Command exited with code `{n}` | 명령이 코드 `{n}`(으)로 종료되었습니다 |
| Command exited after signal `{name}` | 명령이 신호 `{name}`(으)로 종료되었습니다 |
| Couldn't set up `{name}` on `{name2}`. | `{name2}`에서 `{name}`을(를) 설정할 수 없습니다. |
| That folder no longer exists on `{name}`. | 해당 폴더가 `{name}`에 더 이상 없습니다. |
| Use an existing folder on `{name}` | `{name}`의 기존 폴더 사용 |
| `{name}` doesn't have this project yet. Pick how to get it there — this happens once. | `{name}`에 아직 이 프로젝트가 없습니다. 가져올 방법을 선택하세요. 한 번만 하면 됩니다. |
| `{name}` doesn't have this project yet. Point at the project folder on `{name}` — this happens once. | `{name}`에 아직 이 프로젝트가 없습니다. `{name}`의 프로젝트 폴더를 지정하세요. 한 번만 하면 됩니다. |
| Show threads under `{name}` | “`{name}`” 스레드 표시 |
| Hide threads under `{name}` | “`{name}`” 스레드 숨기기 |
| Needs update · daemon protocol `{n}` · server protocol 297 | 업데이트 필요 · 데몬 프로토콜 `{n}` · 서버 프로토콜 297 |
| `{name}` has no model to use yet | `{name}`에서 아직 사용할 수 있는 모델이 없습니다 |
| `{name}` input control crashed. | `{name}` 입력 컨트롤이 충돌했습니다. |
| `{name}` needs its plugin's control | `{name}`에는 해당 플러그인의 컨트롤이 필요합니다 |
| `{name}` needs its plugin's control. | `{name}`에는 해당 플러그인의 컨트롤이 필요합니다. |
| Choose at least `{n}` options. | 옵션을 `{n}`개 이상 선택하세요. |
| Choose at most `{n}` options. | 옵션을 최대 `{n}`개까지 선택하세요. |
| Enter at least `{n}` characters. | `{n}`자 이상 입력하세요. |
| Enter at most `{n}` characters. | `{n}`자 이하로 입력하세요. |
| Enter a value of at least `{n}`. | `{n}` 이상의 값을 입력하세요. |
| Enter a value of at most `{n}`. | `{n}` 이하의 값을 입력하세요. |
| Source: `{n}` selected | 소스: `{n}`개 선택됨 |
| `{n}` updates available | 업데이트 `{n}`개 사용 가능 |
| Enter a value of at least -`{n}`. | -`{n}` 이상의 값을 입력하세요. |
| Enter a value of at most -`{n}`. | -`{n}` 이하의 값을 입력하세요. |
| Last used `{n}`m ago | 마지막 사용: `{n}`분 전 |
| Last used `{n}`h ago | 마지막 사용: `{n}`시간 전 |
| Last used `{n}`d ago | 마지막 사용: `{n}`일 전 |
| Last moved `{n}`m ago | 마지막 이동: `{n}`분 전 |
| Last moved `{n}`h ago | 마지막 이동: `{n}`시간 전 |
| Last moved `{n}`d ago | 마지막 이동: `{n}`일 전 |
| Last moved `{n}`m ago · `{n2}` moving | 마지막 이동: `{n}`분 전 · `{n2}`개 이동 중 |
| Last moved `{n}`h ago · `{n2}` moving | 마지막 이동: `{n}`시간 전 · `{n2}`개 이동 중 |
| Last moved `{n}`d ago · `{n2}` moving | 마지막 이동: `{n}`일 전 · `{n2}`개 이동 중 |
| scanned `{n}`m ago | `{n}`분 전 검사함 |
| scanned `{n}`h ago | `{n}`시간 전 검사함 |
| scanned `{n}`d ago | `{n}`일 전 검사함 |
| Offline · last seen `{n}`m ago | 오프라인 · 마지막 접속: `{n}`분 전 |
| Offline · last seen `{n}`h ago | 오프라인 · 마지막 접속: `{n}`시간 전 |
| Offline · last seen `{n}`d ago | 오프라인 · 마지막 접속: `{n}`일 전 |
| Last moved just now · `{n}` moving | 마지막 이동: 방금 · `{n}`개 이동 중 |
| `{n}` KB | `{n}`KB |
| `{n}` MB | `{n}`MB |
| `{n}` GB | `{n}`GB |
| `{n}` TB | `{n}`TB |
| `{n}` B free | `{n}`B 사용 가능 |
| `{n}` KB free | `{n}`KB 사용 가능 |
| `{n}` MB free | `{n}`MB 사용 가능 |
| `{n}` GB free | `{n}`GB 사용 가능 |
| `{n}` TB free | `{n}`TB 사용 가능 |
| `{n}` B freed | `{n}`B 확보됨 |
| `{n}` KB freed | `{n}`KB 확보됨 |
| `{n}` MB freed | `{n}`MB 확보됨 |
| `{n}` GB freed | `{n}`GB 확보됨 |
| `{n}` TB freed | `{n}`TB 확보됨 |
| `{n}` B in `{n2}` thread<br>`{n}` B in `{n2}` threads | 스레드 `{n2}`개에 `{n}`B |
| `{n}` KB in `{n2}` thread<br>`{n}` KB in `{n2}` threads | 스레드 `{n2}`개에 `{n}`KB |
| `{n}` MB in `{n2}` thread<br>`{n}` MB in `{n2}` threads | 스레드 `{n2}`개에 `{n}`MB |
| `{n}` GB in `{n2}` thread<br>`{n}` GB in `{n2}` threads | 스레드 `{n2}`개에 `{n}`GB |
| `{n}` TB in `{n2}` thread<br>`{n}` TB in `{n2}` threads | 스레드 `{n2}`개에 `{n}`TB |
| `{n}` B in `{n2}` dev instance<br>`{n}` B in `{n2}` dev instances | 개발 인스턴스 `{n2}`개에 `{n}`B |
| `{n}` KB in `{n2}` dev instance<br>`{n}` KB in `{n2}` dev instances | 개발 인스턴스 `{n2}`개에 `{n}`KB |
| `{n}` MB in `{n2}` dev instance<br>`{n}` MB in `{n2}` dev instances | 개발 인스턴스 `{n2}`개에 `{n}`MB |
| `{n}` GB in `{n2}` dev instance<br>`{n}` GB in `{n2}` dev instances | 개발 인스턴스 `{n2}`개에 `{n}`GB |
| `{n}` TB in `{n2}` dev instance<br>`{n}` TB in `{n2}` dev instances | 개발 인스턴스 `{n2}`개에 `{n}`TB |
| Moved `{n}`m ago · `{n2}` B | `{n}`분 전 이동됨 · `{n2}`B |
| Moved `{n}`h ago · `{n2}` B | `{n}`시간 전 이동됨 · `{n2}`B |
| Moved `{n}`d ago · `{n2}` B | `{n}`일 전 이동됨 · `{n2}`B |
| Moved just now · `{n}` B | 방금 이동됨 · `{n}`B |
| `{n}` thread · `{n2}` B<br>`{n}` threads · `{n2}` B | 스레드 `{n}`개 · `{n2}`B |
| `{n}` match · `{n2}` B<br>`{n}` matches · `{n2}` B | 일치 `{n}`개 · `{n2}`B |
| Moved `{n}`m ago · `{n2}` KB | `{n}`분 전 이동됨 · `{n2}`KB |
| Moved `{n}`h ago · `{n2}` KB | `{n}`시간 전 이동됨 · `{n2}`KB |
| Moved `{n}`d ago · `{n2}` KB | `{n}`일 전 이동됨 · `{n2}`KB |
| Moved just now · `{n}` KB | 방금 이동됨 · `{n}`KB |
| `{n}` thread · `{n2}` KB<br>`{n}` threads · `{n2}` KB | 스레드 `{n}`개 · `{n2}`KB |
| `{n}` match · `{n2}` KB<br>`{n}` matches · `{n2}` KB | 일치 `{n}`개 · `{n2}`KB |
| Moved `{n}`m ago · `{n2}` MB | `{n}`분 전 이동됨 · `{n2}`MB |
| Moved `{n}`h ago · `{n2}` MB | `{n}`시간 전 이동됨 · `{n2}`MB |
| Moved `{n}`d ago · `{n2}` MB | `{n}`일 전 이동됨 · `{n2}`MB |
| Moved just now · `{n}` MB | 방금 이동됨 · `{n}`MB |
| `{n}` thread · `{n2}` MB<br>`{n}` threads · `{n2}` MB | 스레드 `{n}`개 · `{n2}`MB |
| `{n}` match · `{n2}` MB<br>`{n}` matches · `{n2}` MB | 일치 `{n}`개 · `{n2}`MB |
| Moved `{n}`m ago · `{n2}` GB | `{n}`분 전 이동됨 · `{n2}`GB |
| Moved `{n}`h ago · `{n2}` GB | `{n}`시간 전 이동됨 · `{n2}`GB |
| Moved `{n}`d ago · `{n2}` GB | `{n}`일 전 이동됨 · `{n2}`GB |
| Moved just now · `{n}` GB | 방금 이동됨 · `{n}`GB |
| `{n}` thread · `{n2}` GB<br>`{n}` threads · `{n2}` GB | 스레드 `{n}`개 · `{n2}`GB |
| `{n}` match · `{n2}` GB<br>`{n}` matches · `{n2}` GB | 일치 `{n}`개 · `{n2}`GB |
| Moved `{n}`m ago · `{n2}` TB | `{n}`분 전 이동됨 · `{n2}`TB |
| Moved `{n}`h ago · `{n2}` TB | `{n}`시간 전 이동됨 · `{n2}`TB |
| Moved `{n}`d ago · `{n2}` TB | `{n}`일 전 이동됨 · `{n2}`TB |
| Moved just now · `{n}` TB | 방금 이동됨 · `{n}`TB |
| `{n}` thread · `{n2}` TB<br>`{n}` threads · `{n2}` TB | 스레드 `{n}`개 · `{n2}`TB |
| `{n}` match · `{n2}` TB<br>`{n}` matches · `{n2}` TB | 일치 `{n}`개 · `{n2}`TB |
| `{n}` day<br>`{n}` days | `{n}`일 |
| `{n}` week<br>`{n}` weeks | `{n}`주 |
| `{n}` year<br>`{n}` years | `{n}`년 |
| `{n}` worktree<br>`{n}` worktrees | 워크트리 `{n}`개 |
| `{n}` instance<br>`{n}` instances | 인스턴스 `{n}`개 |
| `{n}` development instance<br>`{n}` development instances | 개발 인스턴스 `{n}`개 |
| `{n}` uncommitted change<br>`{n}` uncommitted changes | 커밋하지 않은 변경 `{n}`개 |
| `{n}` commit on no branch<br>`{n}` commits on no branch | 브랜치에 없는 커밋 `{n}`개 |
| `{n}` uncommitted change · `{n2}` commit on no branch<br>`{n}` uncommitted change · `{n2}` commits on no branch<br>`{n}` uncommitted changes · `{n2}` commit on no branch<br>`{n}` uncommitted changes · `{n2}` commits on no branch | 커밋하지 않은 변경 `{n}`개 · 브랜치에 없는 커밋 `{n2}`개 |
| Remove `{n}` checkout<br>Remove `{n}` checkouts | 작업 사본 `{n}`개 제거 |
| Remove `{n}` worktree<br>Remove `{n}` worktrees | 워크트리 `{n}`개 제거 |
| Remove all `{n}` | `{n}`개 모두 제거 |
| Keep the `{n}` with changes | 변경 사항이 있는 `{n}`개 유지 |
| `{n}` storage action completed<br>`{n}` storage actions completed | 저장 공간 작업 `{n}`개 완료 |
| `{n}` instance deleted<br>`{n}` instances deleted | 인스턴스 `{n}`개 삭제됨 |
| `{n}` instance removed · {label} freed<br>`{n}` instances removed · {label} freed | 인스턴스 `{n}`개 제거됨 · {label} 확보됨 |
| Last checked {label} · `{n}` archived · `{n2}` moved to cold storage · `{n3}` deleted | 마지막 확인: {label} · 보관 `{n}`개 · 콜드 스토리지로 이동 `{n2}`개 · 삭제 `{n3}`개 |
| Last checked {label} · `{n}` archived · `{n2}` moved to cold storage · `{n3}` deleted · `{n4}` failed | 마지막 확인: {label} · 보관 `{n}`개 · 콜드 스토리지로 이동 `{n2}`개 · 삭제 `{n3}`개 · 실패 `{n4}`개 |
| Nothing moved yet · `{n}` moving | 아직 옮긴 항목 없음 · `{n}`개 이동 중 |
| Can’t be cleared: its `{name}` checkout belongs to an environment that is being kept open. Delete that environment first. | 지울 수 없음: 작업 사본 `{name}` — 열린 상태로 유지되는 환경에 속해 있습니다. 먼저 해당 환경을 삭제하세요. |
| Can’t be cleared: its `{name}` checkout is still used by “`{name2}`”. Archive or move that work first. | 지울 수 없음: 작업 사본 `{name}` — “`{name2}`”에서 아직 사용 중입니다. 먼저 해당 작업을 보관하거나 옮기세요. |
| Can’t be cleared: its `{name}` checkout is still used by “`{name2}`” and `{n}` other thread. Archive or move that work first.<br>Can’t be cleared: its `{name}` checkout is still used by “`{name2}`” and `{n}` other threads. Archive or move that work first. | 지울 수 없음: 작업 사본 `{name}` — “`{name2}`” 외 스레드 `{n}`개에서 아직 사용 중입니다. 먼저 해당 작업을 보관하거나 옮기세요. |
| Clear stored files of any size from `{n}` archived thread. Pinned and running threads are skipped. Conversations and uploaded attachments are kept.<br>Clear stored files of any size from `{n}` archived threads. Pinned and running threads are skipped. Conversations and uploaded attachments are kept. | 보관된 스레드 `{n}`개에서 크기와 관계없이 저장된 파일을 지웁니다. 고정된 스레드와 실행 중인 스레드는 건너뜁니다. 대화와 업로드한 첨부 파일은 유지됩니다. |
| Delete files of 10 MB or more from `{n}` archived thread. Smaller files and conversation history will be kept. Pinned threads are skipped. This can’t be undone.<br>Delete files of 10 MB or more from `{n}` archived threads. Smaller files and conversation history will be kept. Pinned threads are skipped. This can’t be undone. | 보관된 스레드 `{n}`개에서 10MB 이상인 파일을 삭제합니다. 더 작은 파일과 대화 기록은 유지됩니다. 고정된 스레드는 건너뜁니다. 이 작업은 되돌릴 수 없습니다. |
| Delete their databases, logs, and thread files. Source checkouts are kept. `{n}` dev server running at the last scan is stopped first. This can’t be undone.<br>Delete their databases, logs, and thread files. Source checkouts are kept. `{n}` dev servers running at the last scan are stopped first. This can’t be undone. | 데이터베이스, 로그, 스레드 파일을 삭제합니다. 소스 작업 사본은 유지됩니다. 마지막 검사 때 실행 중이던 개발 서버 `{n}`개를 먼저 중지합니다. 이 작업은 되돌릴 수 없습니다. |
| Delete `{name}` from cold storage permanently | 콜드 스토리지에서 “`{name}`” 영구 삭제 |
| Delete `{n}` large file ({label})?<br>Delete `{n}` large files ({label})? | 대용량 파일 `{n}`개({label})를 삭제할까요? |
| Delete {label} of stored files from `{n}` archived thread on this machine. Conversations and uploaded attachments are kept. Pinned and running threads are skipped. This can’t be undone.<br>Delete {label} of stored files from `{n}` archived threads on this machine. Conversations and uploaded attachments are kept. Pinned and running threads are skipped. This can’t be undone. | 이 머신의 보관된 스레드 `{n}`개에서 저장된 파일({label})을 삭제합니다. 대화와 업로드한 첨부 파일은 유지됩니다. 고정된 스레드와 실행 중인 스레드는 건너뜁니다. 이 작업은 되돌릴 수 없습니다. |
| Free up {label} from archived threads | 보관된 스레드에서 {label} 확보 |
| Kept because it has `{n}` uncommitted change<br>Kept because it has `{n}` uncommitted changes | 커밋하지 않은 변경이 `{n}`개 있어서 유지됨 |
| No threads in cold storage match “`{name}`”. | “`{name}`”에 일치하는 콜드 스토리지 스레드가 없습니다. |
| Remove `{n}` leftover checkout ({label})?<br>Remove `{n}` leftover checkouts ({label})? | 남은 작업 사본 `{n}`개({label})를 제거할까요? |
| Remove `{n}` development instance ({label})?<br>Remove `{n}` development instances ({label})? | 개발 인스턴스 `{n}`개({label})를 제거할까요? |
| Remove {label} of orphaned storage? | 분리된 저장 공간({label})을 제거할까요? |
| Remove `{n}` worktree ({label})?<br>Remove `{n}` worktrees ({label})? | 워크트리 `{n}`개({label})를 제거할까요? |
| Remove `{n}` worktree not used in {label} ({label2})?<br>Remove `{n}` worktrees not used in {label} ({label2})? | {label} 동안 사용하지 않은 워크트리 `{n}`개({label2})를 제거할까요? |
| Remove “`{name}`” anyway ({label})? | 그래도 “`{name}`”({label}) 제거할까요? |
| Stop and remove “`{name}`” ({label})? | “`{name}`”({label}) 중지 후 제거할까요? |
| `{n}` development instance in \~/.bb-dev whose source checkout no longer exists. Servers still running from them are stopped before removal.<br>`{n}` development instances in \~/.bb-dev whose source checkout no longer exists. Servers still running from them are stopped before removal. | 소스 작업 사본이 더 이상 없는 \~/.bb-dev의 개발 인스턴스 `{n}`개입니다. 여기서 아직 실행 중인 서버는 제거 전에 중지됩니다. |
| `{n}` file of 10 MB or more across `{n2}` archived thread. Smaller files and conversation history are kept.<br>`{n}` file of 10 MB or more across `{n2}` archived threads. Smaller files and conversation history are kept.<br>`{n}` files of 10 MB or more across `{n2}` archived thread. Smaller files and conversation history are kept.<br>`{n}` files of 10 MB or more across `{n2}` archived threads. Smaller files and conversation history are kept. | 보관된 스레드 `{n2}`개에 10MB 이상인 파일이 `{n}`개 있습니다. 더 작은 파일과 대화 기록은 유지됩니다. |
| `{n}` file of 10 MB or more sit in the thread storage of `{n2}` archived thread. Deleting them keeps smaller files like reports, and conversation history isn’t affected.<br>`{n}` file of 10 MB or more sit in the thread storage of `{n2}` archived threads. Deleting them keeps smaller files like reports, and conversation history isn’t affected.<br>`{n}` files of 10 MB or more sit in the thread storage of `{n2}` archived thread. Deleting them keeps smaller files like reports, and conversation history isn’t affected.<br>`{n}` files of 10 MB or more sit in the thread storage of `{n2}` archived threads. Deleting them keeps smaller files like reports, and conversation history isn’t affected. | 보관된 스레드 `{n2}`개의 저장소에 10MB 이상인 파일이 `{n}`개 있습니다. 삭제해도 보고서 같은 작은 파일은 유지되며 대화 기록에는 영향이 없습니다. |
| `{n}` of them has uncommitted changes, which are lost if removed. Their branches are kept. This can’t be undone.<br>`{n}` of them have uncommitted changes, which are lost if removed. Their branches are kept. This can’t be undone. | 그중 `{n}`개에 커밋하지 않은 변경이 있으며 제거하면 사라집니다. 브랜치는 유지됩니다. 이 작업은 되돌릴 수 없습니다. |
| · `{n}` with uncommitted changes | · 커밋하지 않은 변경 있음: `{n}`개 |
| "`{name}`" will be permanently removed. Any references in the task description will be removed too. This cannot be undone. | “`{name}`” 첨부 파일이 영구적으로 제거됩니다. 작업 설명에 있는 참조도 함께 제거됩니다. 이 작업은 되돌릴 수 없습니다. |
| "`{name}`" will no longer be listed on this task. The thread itself is not deleted; re-attach it with bb tasks attach. | “`{name}`” 스레드가 이 작업에 더 이상 표시되지 않습니다. 스레드 자체는 삭제되지 않으며 bb tasks attach로 다시 연결할 수 있습니다. |
| Delete folder “`{name}`”? | “`{name}`” 폴더를 삭제하시겠습니까? |
| Delete label “`{name}`”? | “`{name}`” 레이블을 삭제하시겠습니까? |
| Folder “`{name}`” was already deleted. | “`{name}`” 폴더는 이미 삭제되었습니다. |
| Could not load the folder's contents: {message} | 폴더 내용을 불러오지 못했습니다: {message} |
| Sub-task of `{name}`-`{n}`… | `{name}`-`{n}`의 하위 작업… |
| `{n}` agents | 에이전트 `{n}`개 |
| `{n}` agents working | 에이전트 `{n}`개 작업 중 |
| `{n}` labels | 레이블 `{n}`개 |
| `{n}` open tasks | 열린 작업 `{n}`개 |
| Worktree · `{name}` · `{name2}` | 워크트리 · `{name}` · `{name2}` |
| Worktree · `{name}` · default | 워크트리 · `{name}` · 기본값 |
| Worktree · default · `{name}` | 워크트리 · 기본값 · `{name}` |
| Pull request #`{n}`: `{name}` (Open) | 풀 리퀘스트 #`{n}`: `{name}` (열림) |
| Pull request #`{n}`: `{name}` (Draft) | 풀 리퀘스트 #`{n}`: `{name}` (초안) |
| Pull request #`{n}`: `{name}` (Merged) | 풀 리퀘스트 #`{n}`: `{name}` (병합됨) |
| Pull request #`{n}`: `{name}` (Closed) | 풀 리퀘스트 #`{n}`: `{name}` (닫힘) |
| Over the 25 MB attachment limit (`{n}` MB) | 첨부 파일 한도 25MB 초과(`{n}`MB) |
| The comment posted, but `{n}` attachment failed to upload — retry below.<br>The comment posted, but `{n}` attachments failed to upload — retry below. | 댓글은 게시되었지만 첨부 파일 `{n}`개를 업로드하지 못했습니다. 아래에서 다시 시도하세요. |
| Used by `{n}` task — removing it detaches them.<br>Used by `{n}` tasks — removing it detaches them. | 작업 `{n}`개에서 사용 중입니다. 삭제하면 해당 작업에서 제거됩니다. |
| `{n}` project move to the top level. No tasks are deleted.<br>`{n}` projects move to the top level. No tasks are deleted. | 프로젝트 `{n}`개가 최상위로 이동합니다. 작업은 삭제되지 않습니다. |
| `{n}` subfolder move to the top level. No tasks are deleted.<br>`{n}` subfolders move to the top level. No tasks are deleted. | 하위 폴더 `{n}`개가 최상위로 이동합니다. 작업은 삭제되지 않습니다. |
| `{n}` project and `{n2}` subfolder move to the top level. No tasks are deleted.<br>`{n}` project and `{n2}` subfolders move to the top level. No tasks are deleted.<br>`{n}` projects and `{n2}` subfolder move to the top level. No tasks are deleted.<br>`{n}` projects and `{n2}` subfolders move to the top level. No tasks are deleted. | 프로젝트 `{n}`개와 하위 폴더 `{n2}`개가 최상위로 이동합니다. 작업은 삭제되지 않습니다. |
| Could not create a note: {message} | 메모를 만들지 못했습니다: {message} |
| Could not delete `{name}`: {message} | 삭제하지 못함(`{name}`): {message} |
| Could not move `{name}`: {message} | 이동하지 못함(`{name}`): {message} |
| Could not reorder files: {message} | 파일 순서를 바꾸지 못했습니다: {message} |
| Could not save a copy: {message} | 사본을 저장하지 못했습니다: {message} |
| Moved `{name}`, but could not preserve its drop position: {message} | 이동했지만 놓은 위치를 유지하지 못함(`{name}`): {message} |
| Invalid vault path: `{name}` | 잘못된 보관소 경로: `{name}` |
| Changes · `{n}` worktrees | 변경 사항 · 워크트리 `{n}`개 |
| All changes: `{n}` file<br>All changes: `{n}` files | 모든 변경 사항: 파일 `{n}`개 |
| All changes: `{n}` file, +`{n2}` -`{n3}`<br>All changes: `{n}` files, +`{n2}` -`{n3}` | 모든 변경 사항: 파일 `{n}`개, +`{n2}` -`{n3}` |
| All changes in `{n}` worktrees: `{n2}` file<br>All changes in `{n}` worktrees: `{n2}` files | 워크트리 `{n}`개의 모든 변경 사항: 파일 `{n2}`개 |
| All changes in `{n}` worktrees: `{n2}` file, +`{n3}` -`{n4}`<br>All changes in `{n}` worktrees: `{n2}` files, +`{n3}` -`{n4}` | 워크트리 `{n}`개의 모든 변경 사항: 파일 `{n2}`개, +`{n3}` -`{n4}` |
| Changed files: {label}, `{n}` file<br>Changed files: {label}, `{n}` files | 변경된 파일: {label}, 파일 `{n}`개 |
| Changed files: {label}, `{n}` file, +`{n2}` -`{n3}`<br>Changed files: {label}, `{n}` files, +`{n2}` -`{n3}` | 변경된 파일: {label}, 파일 `{n}`개, +`{n2}` -`{n3}` |
| Changed files: {label}, `{n}` file, `{n2}` paused<br>Changed files: {label}, `{n}` files, `{n2}` paused | 변경된 파일: {label}, 파일 `{n}`개, 일시 중지됨 `{n2}`개 |
| Changed files: {label}, `{n}` file, +`{n2}` -`{n3}`, `{n4}` paused<br>Changed files: {label}, `{n}` files, +`{n2}` -`{n3}`, `{n4}` paused | 변경된 파일: {label}, 파일 `{n}`개, +`{n2}` -`{n3}`, 일시 중지됨 `{n4}`개 |
| Couldn't refresh: {message}. Showing the last known status. | 새로 고치지 못했습니다: {message}. 마지막으로 확인된 상태를 표시합니다. |
| No local changes relative to `{name}`. | `{name}` 대비 로컬 변경 사항이 없습니다. |
| Show image preview for `{name}` | `{name}` 이미지 미리 보기 표시 |
| Show raw SVG diff for `{name}` | `{name}` 원본 SVG 차이 표시 |
| `{n}` more file not shown<br>`{n}` more files not shown | 표시되지 않은 파일 `{n}`개 더 있음 |
| Open BB thread `{name}` | BB 스레드 `{name}` 열기 |
| No open pull requests in `{name}`. | `{name}`에 열린 풀 리퀘스트가 없습니다. |
| GitHub CLI could not reach GitHub. Check your network or keychain; the plugin retries by itself. ({message}) | GitHub CLI가 GitHub에 연결하지 못했습니다. 네트워크나 키체인을 확인하세요. 플러그인이 자동으로 다시 시도합니다. ({message}) |
| GitHub CLI is not available or not authenticated. Install it from cli.github.com, run \`gh auth login\`, then reload the plugin. ({message}) | GitHub CLI를 사용할 수 없거나 인증되지 않았습니다. cli.github.com에서 설치하고 \`gh auth login\`을 실행한 다음 플러그인을 다시 불러오세요. ({message}) |
| `{n}` pull request<br>`{n}` pull requests | 풀 리퀘스트 `{n}`개 |
| `{n}` failing | `{n}`개 실패 |
| `{n}` running | `{n}`개 실행 중 |
| `{n}` uploading | `{n}`개 업로드 중 |
| · `{n}` passed | · 통과 `{n}`개 |
| · `{n}` passed, `{n2}` failed | · 통과 `{n}`개, 실패 `{n2}`개 |
| · `{n}` passed, `{n2}` pending | · 통과 `{n}`개, 대기 중 `{n2}`개 |
| · `{n}` passed, `{n2}` failed, `{n3}` pending | · 통과 `{n}`개, 실패 `{n2}`개, 대기 중 `{n3}`개 |
| · `{n}` paused | · 일시 중지됨 `{n}`개 |
| Couldn't load automation: {message} | 자동화를 불러올 수 없습니다: {message} |
| Failed to delete automation: {message} | 자동화를 삭제할 수 없습니다: {message} |
| Failed to run automation: {message} | 자동화를 실행할 수 없습니다: {message} |
| Failed to update automation: {message} | 자동화를 업데이트할 수 없습니다: {message} |
| Failed to pause automation: {message} | 자동화를 일시 중지할 수 없습니다: {message} |
| Failed to resume automation: {message} | 자동화를 재개할 수 없습니다: {message} |
| No automations match "`{name}`" | "`{name}`"에 일치하는 자동화가 없습니다 |
| No automations match "`{name}`" with these filters. | 이 필터에서 "`{name}`"에 일치하는 자동화가 없습니다. |
| Working directory: \~`{name}` | 작업 디렉터리: \~`{name}` |
| Working directory: /`{name}` | 작업 디렉터리: /`{name}` |
| `{n}` env var<br>`{n}` env vars | 환경 변수 `{n}`개 |
| `{n}` environment variable: `{name}`<br>`{n}` environment variables: `{name}` | 환경 변수 `{n}`개: `{name}` |
| `{n}`–`{n2}` of `{n3}` | `{n}`–`{n2}` / `{n3}` |
| Agents in `{name}`, and nowhere else. | `{name}`의 에이전트만 사용할 수 있습니다. |
| Imported `{n}`. | `{n}`개를 가져왔습니다. |
| `{n}` of `{n2}` tools. | 도구 `{n2}`개 중 `{n}`개. |
| The sign-ins could not be read: {message} | 로그인 정보를 읽을 수 없습니다: {message} |
| Threads that use this account switch to `{name}`. | 이 계정을 사용하는 스레드는 `{name}` 계정으로 전환됩니다. |
| This server was started from a thread on `{name}`. Turn this on to send Claude and Codex requests to its pool instead of using the accounts below. | 이 서버는 `{name}`의 스레드에서 시작되었습니다. 켜면 아래 계정 대신 Claude 및 Codex 요청을 해당 풀로 보냅니다. |
| `{name}` has no accounts available right now, so nothing is being sent there. Requests fall back to each provider's own credentials. | `{name}`에 지금 사용할 수 있는 계정이 없어 아무것도 보내지 않습니다. 요청은 각 공급자의 자체 자격 증명을 사용합니다. |
| Claude and Codex requests are sent to the pool on `{name}`. Accounts on this server are not used while this is on. | Claude 및 Codex 요청은 `{name}`의 풀로 보내집니다. 켜져 있는 동안에는 이 서버의 계정을 사용하지 않습니다. |
| Claude requests are sent to the pool on `{name}`. Codex has no accounts there, so those requests fall back to their own credentials. | Claude 요청은 `{name}`의 풀로 보내집니다. Codex는 그곳에 계정이 없어 해당 요청은 자체 자격 증명을 사용합니다. |
| Codex requests are sent to the pool on `{name}`. Claude has no accounts there, so those requests fall back to their own credentials. | Codex 요청은 `{name}`의 풀로 보내집니다. Claude는 그곳에 계정이 없어 해당 요청은 자체 자격 증명을 사용합니다. |
| Image `{n}` | 이미지 `{n}` |
| Image `{n}` name | 이미지 `{n}` 이름 |
| Preset `{n}` name | 프리셋 `{n}` 이름 |
| Preset `{n}` CPU | 프리셋 `{n}` CPU |
| Preset `{n}` memory MiB | 프리셋 `{n}` 메모리(MiB) |
| Image `{n}` Dockerfile | 이미지 `{n}` Dockerfile |
| Image `{n}` Modal image ID | 이미지 `{n}`의 Modal 이미지 ID |
| Image `{n}` source | 이미지 `{n}` 소스 |
| Copy share URL for port `{n}` | 공유된 포트 `{n}`의 URL 복사 |
| Revoke all (`{n}`) shared ports on `{name}` | `{name}`의 공유된 포트 `{n}`개 모두 해지 |
| Your `{name}` account has reached its device limit. Revoke a device you no longer use in the dashboard to pair this phone. | `{name}` 계정의 기기 수가 한도에 도달했습니다. 이 휴대폰을 페어링하려면 대시보드에서 더 이상 사용하지 않는 기기를 해지하세요. |
| · `{n}` viewing remotely | · 원격으로 보는 중: `{n}` |
| Host `{name}` was removed. Run \`bb connect unexpose `{n}` --host `{name}`\` to prune this share. | 호스트가 제거되었습니다: `{name}`. 이 공유를 정리하려면 다음을 실행하세요: \`bb connect unexpose `{n}` --host `{name}`\` |
| Cannot share port `{n}` from host "`{name}`" (`{name2}`): this host has no bb connect machine credential. Enroll it via Connect in Settings \> Machines. | 포트를 공유할 수 없습니다(포트 `{n}`, 호스트 “`{name}`”, `{name2}`): 이 호스트에는 bb connect 머신 자격 증명이 없습니다. 설정 \> 머신의 Connect에서 등록하세요. |
| Cannot share port `{n}` from host "`{name}`" (`{name2}`): this host is not connected right now. Bring the host online and try again. | 포트를 공유할 수 없습니다(포트 `{n}`, 호스트 “`{name}`”, `{name2}`): 이 호스트는 지금 연결되어 있지 않습니다. 호스트를 온라인으로 전환한 뒤 다시 시도하세요. |
| Failed to send to main thread: {message} | 메인 스레드로 보내지 못함: {message} |
| Failed to start side chat: {message} | 사이드 채팅을 시작하지 못함: {message} |
| Gives bb a private HTTPS address at `{name}`. Only devices on your tailnet can open it. | bb에 `{name}`의 비공개 HTTPS 주소를 제공합니다. tailnet의 기기에서만 열 수 있습니다. |
| Give this thread its own worktree of `{name}`, started from that repository's default branch and named like the thread's branch, instead of the shared folder | 공유 폴더 대신 이 스레드에 `{name}`의 전용 워크트리를 제공합니다. 해당 리포지토리의 기본 브랜치에서 시작하고 스레드의 브랜치와 같은 이름을 붙입니다 |
| History unavailable: {message} | 기록을 사용할 수 없음: {message} |
| Starred `{n}`m ago | 별표 표시: `{n}`분 전 |
| Starred `{n}`h ago | 별표 표시: `{n}`시간 전 |
| Starred `{n}`d ago | 별표 표시: `{n}`일 전 |
| Used `{n}`m ago | 사용: `{n}`분 전 |
| Used `{n}`h ago | 사용: `{n}`시간 전 |
| Used `{n}`d ago | 사용: `{n}`일 전 |
| PDF request failed with status `{n}`. | PDF 요청 실패: 상태 `{n}` |
| The registry could not be reached: {message} | 레지스트리에 연결할 수 없습니다: {message} |
| Showing a saved copy. The registry could not be reached: {message} | 저장된 사본을 표시합니다. 레지스트리에 연결할 수 없습니다: {message} |
| `{n}` tokens | 토큰 `{n}`개 |
| `{n}` / `{n2}` tokens | 토큰 `{n}` / `{n2}`개 |
| More, Tasks: `{n}` open task<br>More, Tasks: `{n}` open tasks | 더 보기, 작업: 열린 작업 `{n}`개 |
| Building the `{name}` Modal image (first launch)… | Modal 이미지 `{name}` 빌드 중(첫 실행)… |
| Preparing the `{name}` Modal image… | Modal 이미지 `{name}` 준비 중… |
| Using the `{name}` Modal image… | Modal 이미지 `{name}` 사용 중… |
| Codex authorization failed (HTTP `{n}`). Start again. | Codex 인증에 실패했습니다(HTTP `{n}`). 다시 시작하세요. |
| Codex token exchange failed (HTTP `{n}`). Start again. | Codex 토큰 교환에 실패했습니다(HTTP `{n}`). 다시 시작하세요. |
| Listening for OpenRouter OAuth callback on `{name}` | `{name}`에서 OpenRouter OAuth 콜백을 기다리는 중 |
| An agent in this thread wants to use `{name}`. | 이 스레드의 에이전트가 `{name}` 사용을 원합니다. |
| It goes to `{name}` only; the agent never sees it. | `{name}`에만 전송되며 에이전트는 볼 수 없습니다. |
| This directory belongs to environment `{name}`; reuse that environment instead. | 이 폴더는 `{name}` 환경에 속합니다. 그 환경을 다시 사용하세요. |
| Tailscale Funnel is on for this address, so anyone on the internet can reach bb. Turn it off with \`tailscale funnel --https=`{n}` off\`. | 이 주소에 Tailscale Funnel이 켜져 있어 인터넷의 누구나 bb에 접속할 수 있습니다. \`tailscale funnel --https=`{n}` off\`로 끄세요. |
| `{n}` checkouts couldn’t be removed. First error: {message} | 작업 사본 `{n}`개를 제거하지 못했습니다. 첫 번째 오류: {message} |
| Use "owner/repo" for every entry. Invalid: `{name}` | 모든 항목에 "owner/repo" 형식을 사용하세요. 잘못된 항목: `{name}` |
| bb cloud answered HTTP `{n}` | bb cloud 응답: HTTP `{n}` |
| Path does not exist: `{name}` | 경로가 없습니다: `{name}` |
| Path is not a git repository: `{name}` | 경로가 Git 리포지토리가 아닙니다: `{name}` |
| Environment not found: `{name}` | 환경을 찾을 수 없습니다: `{name}` |
| Folder path no longer exists: `{name}` | 폴더 경로가 더 이상 없습니다: `{name}` |
| GitHub rate limit: retry after `{name}` | GitHub 요청 한도: `{name}` 이후에 다시 시도하세요 |
| gh pr view timed out after `{n}`ms | gh pr view 시간 초과(`{n}`ms) |
| gh api graphql timed out after `{n}`ms | gh api graphql 시간 초과(`{n}`ms) |
| idleMinutes must be a whole number between 0 and `{n}`, not `{name}`. | idleMinutes는 0에서 `{n}` 사이의 정수여야 합니다. 현재 값: `{name}` |
| Kimi Code device token request failed with status `{n}` | Kimi Code 기기 토큰 요청 실패(상태 `{n}`) |
| Kimi Code device token request failed (status `{n}`) | Kimi Code 기기 토큰 요청 실패(상태 `{n}`) |
| Meta device token request failed with status `{n}` | Meta 기기 토큰 요청 실패(상태 `{n}`) |
| OpenAI Codex device auth failed with status `{n}` | OpenAI Codex 기기 인증 실패(상태 `{n}`) |
| Its tools are named `{name}`\_\_\<tool\>. | 도구 이름은 `{name}`\_\_\<tool\> 형식입니다. |
| Now `{name}`. Its sign-in is forgotten. | 현재: `{name}`. 로그인 정보는 삭제됩니다. |
| Project `{name}`. Only the definitions are copied: no keys, and nothing runs. | 프로젝트 `{name}`. 정의만 복사됩니다. 키는 복사되지 않고 아무것도 실행되지 않습니다. |
| its stored header (`{name}`), its sign-in, its switches | 저장된 헤더(`{name}`), 로그인 정보, 스위치 |
| its stored headers (`{name}`), its sign-in, its switches | 저장된 헤더(`{name}`), 로그인 정보, 스위치 |
| its stored header (`{name}`), its switches | 저장된 헤더(`{name}`), 스위치 |
| its stored headers (`{name}`), its switches | 저장된 헤더(`{name}`), 스위치 |
| The address has "`{name}`" in its path, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter. | 주소 경로에 "`{name}`" 값이 있으며 자격 증명처럼 보입니다. 주소의 일부로 저장되고 표시됩니다. 키는 직접 입력하는 헤더에 넣어야 합니다. |
| The address has "`{name}`" in it, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter. | 주소에 "`{name}`" 값이 있으며 자격 증명처럼 보입니다. 주소의 일부로 저장되고 표시됩니다. 키는 직접 입력하는 헤더에 넣어야 합니다. |
| `{name}`: The address has "`{name2}`" in its path, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter. | `{name}`: 주소 경로에 "`{name2}`" 값이 있으며 자격 증명처럼 보입니다. 주소의 일부로 저장되고 표시됩니다. 키는 직접 입력하는 헤더에 넣어야 합니다. |
| `{name}`: The address has "`{name2}`" in it, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter. | `{name}`: 주소에 "`{name2}`" 값이 있으며 자격 증명처럼 보입니다. 주소의 일부로 저장되고 표시됩니다. 키는 직접 입력하는 헤더에 넣어야 합니다. |
| `{n}` keys, which you enter next | 키 `{n}`개(다음 단계에서 입력) |
| `{n}` new keys, which you enter next | 새 키 `{n}`개(다음 단계에서 입력) |

## Hints with the name their place shows

Hints for screen readers (and a tooltip, a touch sheet's title) of one
place in bb that hold the name the place shows
(`dict/ko/patterns.json`, the entries with `place`): a thread's
title in its sidebar row, a project's or a machine's name in its group, its
settings row or page, a folder's path, a plugin's name on its page.
`{name}` is that name, exactly as the place shows it; an entry holds only
in its place, never for another label of the same shape.

| English | Place | Translation |
|---|---|---|
| `{name}` CSV preview | the table of a CSV file's preview (the file's name) | “`{name}`” CSV 미리 보기 |
| `{name}` is offline. Showing last update. | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | “`{name}`” 머신이 오프라인입니다. 마지막 업데이트를 표시합니다. |
| `{name}` is offline. Usage will refresh when it reconnects. | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | “`{name}`” 머신이 오프라인입니다. 다시 연결되면 사용량을 새로 고칩니다. |
| Open `{name}` | the link over a thread's row in the sidebar | “`{name}`” 스레드 열기 |
| Open `{name}` (unsubmitted draft) | the link over a thread's row in the sidebar | “`{name}`” 스레드 열기(제출하지 않은 임시 메시지) |
| New thread in `{name}` | the header of a project's or a machine's group in the sidebar, the tooltip of its new-thread button and a project group's touch sheet | “`{name}`” 섹션에 새 스레드 |
| `{name}` actions | the header of a project's or a machine's group in the sidebar, the tooltip of its new-thread button and a project group's touch sheet | “`{name}`” 섹션 작업 |
| Open `{name}` | a machine's row in Settings → Machines, and its settings page | “`{name}`” 머신 열기 |
| `{name}` actions | a machine's row in Settings → Machines, and its settings page | “`{name}`” 머신 작업 |
| Rotate the token for `{name}` | the Rotate button of a machine's row in the Account Pooler's "Machine tokens" list (the machine's name) | “`{name}`” 머신 토큰 교체 |
| Open `{name}` settings | a project's row in Settings → Projects with the handle that reorders it, and its settings page | “`{name}`” 프로젝트 설정 열기 |
| `{name}` actions | a project's row in Settings → Projects with the handle that reorders it, and its settings page | “`{name}`” 프로젝트 작업 |
| Reorder `{name}` | a project's row in Settings → Projects with the handle that reorders it, and its settings page | “`{name}`” 프로젝트 순서 변경 |
| `{name}` actions | a folder's row on a project's settings page | “`{name}`” 폴더 작업 |
| `{name}` checkout actions | the menu of a machine's checkout on a project's settings page (the machine's name) | “`{name}`” 머신의 작업 사본 작업 |
| `{name}` actions | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | “`{name}`” 플러그인 작업 |
| Enable `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | “`{name}`” 플러그인 사용 |
| Disable `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | “`{name}`” 플러그인 사용 안 함 |
| `{name}` settings | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | “`{name}`” 플러그인 설정 |
| Open `{name}` details | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | “`{name}`” 플러그인 세부 정보 열기 |
| Machine: `{name}` | the machine a terminal starts on: a new tab's "Start terminal" and a file preview's header | 머신: `{name}` |
| `{name}` warm worktrees | a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) | “`{name}`” 프로젝트의 준비된 워크트리 |
| `{name}` warm worktrees on `{name2}` | a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) | “`{name2}`” 머신의 “`{name}`” 프로젝트 준비된 워크트리 |
| `{name}` warm worktrees: worktree of `{name2}` | a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) | “`{name}`” 프로젝트의 준비된 워크트리: “`{name2}`” 폴더의 워크트리 |
| `{name}` warm worktrees on `{name2}`: worktree of `{name3}` | a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) | “`{name2}`” 머신의 “`{name}`” 프로젝트 준비된 워크트리: “`{name3}`” 폴더의 워크트리 |
| Usage machine: `{name}` | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | 사용량 머신: `{name}` |
| `{name}` usage for all accounts | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | `{name}` 모든 계정 사용량 |
| `{name}` `{name2}` usage | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | `{name}` `{name2}` 사용량 |
| Reorder `{name}` | an account's row in the Account Pooler and the titles of its dialogs (its label) | “`{name}`” 계정 순서 변경 |
| Open `{name}` | an account's row in the Account Pooler and the titles of its dialogs (its label) | “`{name}`” 계정 열기 |
| `{name}` actions | an account's row in the Account Pooler and the titles of its dialogs (its label) | “`{name}`” 계정 작업 |
| Open `{name}` details | an account's row in the Account Pooler and the titles of its dialogs (its label) | “`{name}`” 계정 세부 정보 열기 |
| Remove `{name}`? | an account's row in the Account Pooler and the titles of its dialogs (its label) | “`{name}`” 계정을 제거하시겠습니까? |
| Sign in again to `{name}` | an account's row in the Account Pooler and the titles of its dialogs (its label) | “`{name}`” 계정에 다시 로그인 |
| Open `{name}` | an MCP connection's row | “`{name}`” MCP 연결 열기 |
| `{name}` actions | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | “`{name}`” 스킬 작업 |
| Enable `{name}` | an automation's row and the header of its page | “`{name}`” 자동화 사용 |
| Disable `{name}` | an automation's row and the header of its page | “`{name}`” 자동화 사용 안 함 |
| Enable `{name}`. {label} | an automation's row and the header of its page | “`{name}`” 자동화 사용. {label} |
| Disable `{name}`. {label} | an automation's row and the header of its page | “`{name}`” 자동화 사용 안 함. {label} |
| `{name}` actions | an automation's row and the header of its page | “`{name}`” 자동화 작업 |
| `{name}` plugin details | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | “`{name}`” 플러그인 세부 정보 열기 |
| View details for `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | “`{name}`” 플러그인 세부 정보 보기 |
| Install `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | “`{name}`” 플러그인 설치 |
| Install `{name}` — {label} | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | “`{name}`” 플러그인 설치 ({label}) |
| `{name}` installed | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | “`{name}`” 플러그인 설치됨 |
| `{name}` installed — {label} | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | “`{name}`” 플러그인 설치됨 ({label}) |
| Cancel installing `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | “`{name}`” 플러그인 설치 취소 |
| Cancelling `{name}` install | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | “`{name}`” 플러그인 설치 취소 중 |
| Installing `{name}`. Click to cancel. | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | “`{name}`” 플러그인을 설치하는 중입니다. 취소하려면 클릭하세요. |
| Cancelling the `{name}` install | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | “`{name}`” 플러그인 설치 취소 중 |
| View details for `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | “`{name}`” 스킬 세부 정보 보기 |
| Fork `{name}` into a new bb skill | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | “`{name}`” 스킬을 새 bb 스킬로 포크 |
| Fork `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | “`{name}`” 스킬 포크 |
| Reorder `{name}` | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | “`{name}`” 순서 변경 |
| Show `{name}` in sidebar | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | 사이드바에 “`{name}`” 표시 |
| Show `{name}` in footer | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | 바닥글에 “`{name}`” 표시 |
| Add `{name}` to footer | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | 바닥글에 “`{name}`” 추가 |
| Remove `{name}` from footer | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | 바닥글에서 “`{name}`” 제거 |
| `{name}` not installed | the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name) | `{name}` 미설치 |
| `{name}` update required | the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name) | `{name}` 업데이트 필요 |
| Install `{name}` | the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name) | `{name}` 설치 |
| Update `{name}` | the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name) | `{name}` 업데이트 |
| Enable `{name}` | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | “`{name}`” 마켓플레이스 사용 |
| Refresh `{name}` | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | “`{name}`” 마켓플레이스 새로 고침 |
| Remove `{name}` | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | “`{name}`” 마켓플레이스 제거 |
| Copy skill path: `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 스킬 경로 복사: `{name}` |
| Open `{name}` in a new tab | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 새 탭에서 `{name}` 열기 |
| Read by `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 읽는 공급자: `{name}` |
| Bundled with `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | `{name}`에 포함됨 |
| by `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 제공: `{name}` |
| Failed to load `{name}`. | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | 파일을 불러오지 못했습니다: `{name}`. |
| Loading `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | “`{name}`” 스킬 불러오는 중 |
| `{name}` is BB Official | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | “`{name}`” 스킬은 BB Official입니다 |
| `{name}` is shared by {label} | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | “`{name}`” 스킬은 {label}에서 공유됩니다 |
| `{name}` is imported from {label} | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | “`{name}`” 스킬은 {label}에서 가져왔습니다 |
| `{name}` is included with `{name2}` plugin, read by {label} | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | “`{name}`” 스킬은 “`{name2}`” 플러그인에 포함되어 있으며 {label}에서 읽습니다 |
| `{name}` is included with `{name2}` ({label} plugin) | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | “`{name}`” 스킬은 “`{name2}`” 플러그인({label} 플러그인)에 포함되어 있습니다 |
| Disable `{name}` (error, not running) | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | “`{name}`” 플러그인 사용 안 함(오류, 실행 중 아님) |
| Disable `{name}` (incompatible, not running) | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | “`{name}`” 플러그인 사용 안 함(호환되지 않음, 실행 중 아님) |
| Disable `{name}` (missing, not running) | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | “`{name}`” 플러그인 사용 안 함(없음, 실행 중 아님) |
| Turn on `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | “`{name}`” 플러그인 켜기 |
| Turn off `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | “`{name}`” 플러그인 끄기 |
| Added `{name}` | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | “`{name}`” 마켓플레이스를 추가했습니다 |
| Remove `{name}`? | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | “`{name}`” 마켓플레이스를 제거하시겠습니까? |
| `{name}` tab actions | the close button of a tab in a thread's panel and the tab's context menu (the tab's label as the tab shows it) | “`{name}`” 탭 작업 |
| Close `{name}` | the close button of a tab in a thread's panel and the tab's context menu (the tab's label as the tab shows it) | “`{name}`” 탭 닫기 |
| Collapse `{name}` | the button that folds a card's body (the card's title as its toggle shows it) | “`{name}`” 접기 |
| From `{name}` | the sender of a queued message, its hint (the thread that sent it, or bb's "Agent") | 보낸 사람: `{name}` |
| `{name}` finished | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` 완료됨 |
| `{name}` failed | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` 실패함 |
| `{name}` was interrupted | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` 중단됨 |
| `{name}` needs attention | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` 확인 필요 |
| `{name}` assigned to you | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` 나에게 할당됨 |
| `{name}` unassigned | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` 할당 해제됨 |
| Delivered `{name}` result | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | 전달됨: `{name}` 결과 |
| Continued in `{name}` | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | 다음에서 계속됨: `{name}` |
| in `{name}`s | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | `{name}`초 후 |
| in `{name}`m | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | `{name}`분 후 |
| in `{name}`h | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | `{name}`시간 후 |
| in `{name}`d | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | `{name}`일 후 |
| attempt `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | `{name}`번째 시도 |
| retrying at `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | `{name}`에 다시 시도 |
| retrying at Tomorrow `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | 내일 `{name}`에 다시 시도 |
| resuming at `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | `{name}`에 재개 |
| resuming at Tomorrow `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | 내일 `{name}`에 재개 |
| held by `{name}` · `{name2}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | `{name}`에서 보류 · `{name2}` |
| `{name}` answer | the answer field of an agent's question (the question's short label, the agent's) | “`{name}`” 질문 답변 |
| Open in `{name}` | the label of a menu's item or a palette's option that names an app, a viewer or a server | `{name}`에서 열기 |
| Open in `{name}` | a thread's header, the tooltip of the button that opens its folder in an app (the app's name) | `{name}`에서 열기 |
| Open with `{name}` | the label of a menu's item or a palette's option that names an app, a viewer or a server | `{name}`에서 열기 |
| Switch to `{name}` | the label of a menu's item or a palette's option that names an app, a viewer or a server | `{name}` 서버로 전환 |
| `{name}` disconnected | the notice at the end of a thread's timeline while its machine is disconnected (the machine's name) | `{name}` 연결 끊김 |
| Running `{name}` | the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's "Read on \<machine\>") | `{name}` 실행 중 |
| Ran `{name}` | the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's "Read on \<machine\>") | `{name}` 실행함 |
| Model fallback: `{name}` → `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 모델 대체: `{name}` → `{name2}` |
| Reconnecting... `{name}`/`{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 다시 연결하는 중… `{name}`/`{name2}` |
| `{name}` was denied automatically | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` 자동 거부됨 |
| MCP server "`{name}`" needs you to sign in again | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | MCP 서버 "`{name}`"에 다시 로그인해야 함 |
| The agent did not apply `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 에이전트가 적용하지 않음: `{name}` |
| `{name}` could not restore the previous session; continuing in a fresh session without in-agent history. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}`: 이전 세션을 복원하지 못해 에이전트 내 기록 없이 새 세션으로 계속합니다. |
| `{name}` was not shown to the model | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}`: 모델에 표시되지 않음 |
| Prompt blocked by a UserPromptSubmit hook: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | UserPromptSubmit 후크가 프롬프트를 차단함: `{name}` |
| Failed to leave Plan mode: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 계획 모드를 종료하지 못함: `{name}` |
| Unhandled `{name}` event | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 처리되지 않은 `{name}` 이벤트 |
| Provider "`{name}`" exited unexpectedly with code `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 공급자 "`{name}`" 예기치 않게 종료됨(코드 `{name2}`) |
| Provider "`{name}`" exited unexpectedly with signal `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 공급자 "`{name}`" 예기치 않게 종료됨(신호 `{name2}`) |
| Provider "`{name}`" exited unexpectedly with unknown status | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 공급자 "`{name}`" 예기치 않게 종료됨(알 수 없는 상태) |
| The provider failed to start the turn after its request timed out: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 요청 시간이 초과되어 공급자가 턴을 시작하지 못함: `{name}` |
| The provider accepted a turn but did not start it within `{name}`s. The request may be stalled; stopping the thread interrupts it. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 공급자가 턴을 수락했지만 `{name}`초 안에 시작하지 않았습니다. 요청이 멈췄을 수 있으며, 스레드를 중지하면 요청이 중단됩니다. |
| ACP agent "`{name}`" exited unexpectedly | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | ACP 에이전트 "`{name}`" 예기치 않게 종료됨 |
| ACP agent "`{name}`" exited unexpectedly (code `{name2}`) | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | ACP 에이전트 "`{name}`" 예기치 않게 종료됨(코드 `{name2}`) |
| ACP agent "`{name}`" exited unexpectedly: `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | ACP 에이전트 "`{name}`" 예기치 않게 종료됨: `{name2}` |
| ACP agent "`{name}`" exited unexpectedly (code `{name2}`): `{name3}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | ACP 에이전트 "`{name}`" 예기치 않게 종료됨(코드 `{name2}`): `{name3}` |
| Model "`{name}`" has no `{name2}` reasoning variant; launching it at its default effort. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 모델 "`{name}`": `{name2}` 추론 변형이 없어 기본 수준으로 실행합니다. |
| Reasoning level "`{name}`" is not supported by this ACP agent's launch flag; launching it at its default effort. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 추론 수준 "`{name}`": 이 ACP 에이전트의 실행 플래그에서 지원하지 않아 기본 수준으로 실행합니다. |
| Cannot read `{name}`.mcp.json: `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}`.mcp.json을 읽을 수 없음: `{name2}` |
| Ignored `{name}`.mcp.json: `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}`.mcp.json 무시됨: `{name2}` |
| Skipped MCP server "`{name}`" from `{name2}`: name is reserved by bb | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name2}`의 MCP 서버 "`{name}`" 건너뜀: bb가 예약한 이름임 |
| Skipped MCP server "`{name}`" from `{name2}`: unsupported configuration | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name2}`의 MCP 서버 "`{name}`" 건너뜀: 지원되지 않는 구성임 |
| Skipped MCP server "`{name}`" from `{name2}`: the agent does not advertise http MCP support | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name2}`의 MCP 서버 "`{name}`" 건너뜀: 에이전트가 http MCP 지원을 알리지 않음 |
| Skipped MCP server "`{name}`" from `{name2}`: the agent does not advertise sse MCP support | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name2}`의 MCP 서버 "`{name}`" 건너뜀: 에이전트가 sse MCP 지원을 알리지 않음 |
| Skipped MCP server "`{name}`" from `{name2}`: environment variable `{name3}` is not set | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name2}`의 MCP 서버 "`{name}`" 건너뜀: 설정되지 않은 환경 변수 `{name3}` |
| The provider did not start the turn within `{name}` minutes, so bb stopped it. Send a message to try again. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 공급자가 `{name}`분 안에 턴을 시작하지 않아 bb가 중지했습니다. 다시 시도하려면 메시지를 보내세요. |
| The server is moving to `{name}`, so this turn was stopped. Continue with a new turn after the move. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 서버 이전 중(대상: `{name}`)이라 이번 턴이 중지되었습니다. 이전 후 새 턴으로 계속하세요. |
| Model `{name}` is not available | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 사용할 수 없는 모델: `{name}` |
| The run ended without an answer (`{name}`) | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 응답 없이 실행이 끝남(`{name}`) |
| The agent's storage failed and could not be reopened: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 에이전트 저장소에 오류가 발생해 다시 열지 못함: `{name}` |
| The host stopped while the model was answering, on attempt `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 모델이 응답하는 동안 호스트가 중지됨(시도 `{name}`) |
| The host stopped while the deferred answer was fetched, on attempt `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 지연된 응답을 가져오는 동안 호스트가 중지됨(시도 `{name}`) |
| The generation was interrupted once in its `{name}` phase | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` 단계에서 생성이 한 번 중단됨 |
| The generation was interrupted `{name}` times in a row in its `{name2}` phase | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name2}` 단계에서 생성이 `{name}`회 연속 중단됨 |
| Model response ended with stop reason `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 모델 응답 종료, 중지 이유: `{name}` |
| Claude Code result failed: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Claude Code 결과 실패: `{name}` |
| Claude Code API retry `{name}`/`{name2}` after `{name3}`ms: `{name4}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Claude Code API 재시도 `{name}`/`{name2}`, `{name3}`ms 후: `{name4}` |
| Stop reason: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 중지 이유: `{name}` |
| Run codex mcp login `{name}` on the machine running this thread, then send a message. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 이 스레드를 실행하는 머신에서 codex mcp login `{name}` 명령을 실행한 다음 메시지를 보내세요. |
| Switched from `{name}` to `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}`에서 `{name2}` 모델로 전환했습니다. |
| bb answered the agent with `{name}` because it could not show the question: `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 질문을 표시하지 못해(`{name2}`) bb가 `{name}` 값으로 에이전트에 답했습니다. |
| bb answered the agent with an error because it could not show the question: `{name}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 질문을 표시하지 못해(`{name}`) bb가 오류로 에이전트에 답했습니다. |
| bb answered the agent with `{name}` because it stopped waiting for your answer: `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 답변 대기를 멈춰(`{name2}`) bb가 `{name}` 값으로 에이전트에 답했습니다. |
| bb answered the agent with an error because it stopped waiting for your answer: `{name}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 답변 대기를 멈춰(`{name}`) bb가 오류로 에이전트에 답했습니다. |
| bb answered the agent with `{name}` because it could not read the answer it received. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 받은 답변을 읽지 못해 bb가 `{name}` 값으로 에이전트에 답했습니다. |
| bb answered the agent with `{name}` because your answer did not fit the question: `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 답변이 질문에 맞지 않아(`{name2}`) bb가 `{name}` 값으로 에이전트에 답했습니다. |
| bb answered the agent with an error because your answer did not fit the question: `{name}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 답변이 질문에 맞지 않아(`{name}`) bb가 오류로 에이전트에 답했습니다. |
| the agent asked while bb was compacting the conversation | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb가 대화를 압축하는 동안 에이전트가 질문함 |
| the request was malformed | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 요청 형식이 잘못됨 |
| bb does not offer the "`{name}`" elicitation mode | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb가 “`{name}`” 입력 요청 모드를 지원하지 않음 |
| bb cannot show the field "`{name}`" | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb가 “`{name}`” 필드를 표시할 수 없음 |
| bb shows at most `{name}` questions and this form has `{name2}` | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb는 질문을 최대 `{name}`개까지 표시하지만 이 양식에는 `{name2}`개가 있음 |
| the form could not be shown | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 양식을 표시할 수 없음 |
| bb could not read the agent's `{name}` request | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb가 에이전트의 `{name}` 요청을 읽지 못함 |
| the AskUserQuestion input is invalid | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | AskUserQuestion 입력이 잘못됨 |
| the ExitPlanMode input is invalid | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | ExitPlanMode 입력이 잘못됨 |
| Codex secret user input is not supported by the BB question form | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb 질문 양식은 Codex의 시크릿 입력을 지원하지 않음 |
| bb could not read the `{name}` request | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb가 `{name}` 요청을 읽지 못함 |
| the answer was neither Accept nor Decline | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 답변이 Accept도 Decline도 아님 |
| the answer to "`{name}`" does not fit that field | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | “`{name}`”에 대한 답변이 해당 필드에 맞지 않음 |
| the agent offered no option for allow once | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 에이전트가 “한 번 허용” 옵션을 제공하지 않음 |
| the agent offered no option for allow for session | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 에이전트가 “이 세션 동안 허용” 옵션을 제공하지 않음 |
| the agent offered no option for deny | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 에이전트가 “거부” 옵션을 제공하지 않음 |
| a confirm dialog needs yes or no | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 확인 대화 상자에는 “예” 또는 “아니요”가 필요함 |
| a select dialog needs text | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 선택 대화 상자에는 텍스트가 필요함 |
| a input dialog needs text | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 입력 대화 상자에는 텍스트가 필요함 |
| a editor dialog needs text | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 편집기 대화 상자에는 텍스트가 필요함 |
| the answer is not one of the dialog's options | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 답변이 대화 상자의 옵션에 없음 |
| Command approval request did not include a command subject | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 명령 승인 요청에 명령이 없음 |
| Command approval requests must include at least one available decision | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 명령 승인 요청에는 사용 가능한 결정이 하나 이상 있어야 함 |
| Command approval request did not include provider-neutral decisions | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 명령 승인 요청에 공급자 공통 결정이 없음 |
| Approval request did not include decisions compatible with the requested permissions | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 승인 요청에 요청된 권한과 호환되는 결정이 없음 |
| select requests require a non-empty options list | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because it could not show the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 선택 요청에는 비어 있지 않은 옵션 목록이 필요함 |
| title: Extension UI title cannot be blank | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because it could not show the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | title: 확장 UI 제목은 비워 둘 수 없음 |
| Form acceptance requires the requested form values | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 양식을 수락하려면 요청된 값이 필요함 |
| URL acceptance does not include form values | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | URL 수락에는 양식 값이 포함되지 않음 |
| Unsupported elicitations can only be declined or cancelled | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 지원되지 않는 입력 요청은 거절하거나 취소만 할 수 있음 |
| The response contains fields that were not requested | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 응답에 요청하지 않은 필드가 포함되어 있음 |
| Session approval resolution must include granted permissions | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 세션 승인에는 부여된 권한이 포함되어야 함 |
| Permission grant approval must include granted permissions | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | 권한 부여 승인에는 부여된 권한이 포함되어야 함 |
| Missing answer for user question '`{name}`' | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | “`{name}`” 질문에 대한 답변이 없음 |
| Unknown selected option '`{name}`' for user question '`{name2}`' | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | “`{name2}`” 질문에서 알 수 없는 옵션을 선택함: “`{name}`” |
| Answer for user question '`{name}`' is empty | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | “`{name}`” 질문에 대한 답변이 비어 있음 |
| A message shows the model at most `{name}` pictures. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 한 메시지에서 모델에 보여 줄 수 있는 이미지는 최대 `{name}`장입니다. |
| `{name}` cannot see pictures. It was told a picture was attached. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` 모델은 이미지를 볼 수 없습니다. 이미지가 첨부되었다는 사실은 모델에 알렸습니다. |
| It is `{name}`; the most a picture can be is `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 크기는 `{name}`입니다. 이미지는 최대 `{name2}`까지 가능합니다. |
| It is `{name}`; the most a picture can be is `{name2}`. The model was told of it as a file. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 크기는 `{name}`입니다. 이미지는 최대 `{name2}`까지 가능합니다. 모델에는 파일로 알렸습니다. |
| bb could not read it: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb가 읽지 못함: `{name}` |
| Updated environment directory to `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 환경 디렉터리를 다음으로 업데이트함: `{name}` |
| `{name}`. The agent can't use this until it exists. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}`. 이 폴더가 생길 때까지 에이전트가 사용할 수 없습니다. |
| `{name}`. The agent can't use this until they exist. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}`. 이 폴더들이 생길 때까지 에이전트가 사용할 수 없습니다. |
| No provider activity for `{name}`s after `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name2}` 이후 `{name}`초 동안 공급자 활동이 없음 |
| Using folder: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 사용할 폴더: `{name}` |
| Using branch: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 사용할 브랜치: `{name}` |
| Using branch: `{name}` (`{name2}`) | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 사용할 브랜치: `{name}` (`{name2}`) |
| Using a warm worktree at `{name}` (`{name2}`) | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 준비된 워크트리 사용 중: `{name}` (`{name2}`) |
| Using a warm worktree at the last fetched `{name}` (`{name2}`); it may be out of date | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 마지막으로 가져온 준비된 워크트리 사용 중: `{name}` (`{name2}`). 최신이 아닐 수 있음 |
| Moved the warm worktree from `{name}` to `{name2}`; setup runs again | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 준비된 워크트리를 옮김: `{name}` → `{name2}`. 설정을 다시 실행함 |
| Moved the warm worktree of `{name}` from `{name2}` to `{name3}`; its setup runs again | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}`의 준비된 워크트리를 옮김: `{name2}` → `{name3}`. 설정을 다시 실행함 |
| Skipped `{name}`: it is no longer one of this project's folders | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 건너뜀: `{name}`. 더 이상 이 프로젝트의 폴더가 아님 |
| Fetching `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 가져오는 중: `{name}` |
| Fetched `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 가져옴: `{name}` |
| Using the last fetched `{name}` (`{name2}`); it may be out of date | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 마지막으로 가져온 브랜치 사용 중: `{name}` (`{name2}`). 최신이 아닐 수 있음 |
| Copied `{name}` file(s) from .worktreeinclude | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | .worktreeinclude에서 파일 `{name}`개 복사함 |
| Worktree at `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 워크트리: `{name}` |
| Created branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 브랜치 만듦: `{name}` |
| Building the `{name}` Modal image (first launch)… | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Modal 이미지 `{name}` 빌드 중(첫 실행)… |
| Preparing the `{name}` Modal image… | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Modal 이미지 `{name}` 준비 중… |
| Using the `{name}` Modal image… | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Modal 이미지 `{name}` 사용 중… |
| Waiting to create branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 브랜치 생성 대기 중: `{name}` |
| Ready to create branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 브랜치 생성 준비됨: `{name}` |
| Creating branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 브랜치 만드는 중: `{name}` |
| Waiting to switch to branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 브랜치 전환 대기 중: `{name}` |
| Ready to switch to branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 브랜치 전환 준비됨: `{name}` |
| Switching to branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 브랜치 전환 중: `{name}` |
| Switched to branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 브랜치 전환됨: `{name}` |
| Already on branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | 이미 이 브랜치에 있음: `{name}` |
| `{name}` — open in split | the link over a thread's row in the sidebar | `{name}` — 분할 창에서 열림 |
| `{name}` — open in split; {label} | the link over a thread's row in the sidebar | `{name}` — 분할 창에서 열림; {label} |
| `{name}` — contains a thread open in split | the header of a project's or a machine's group in the sidebar, the tooltip of its new-thread button and a project group's touch sheet | `{name}` — 분할 창에서 열린 스레드 있음 |
| `{name}`: an account usage window is at least 80% used. | the title of a provider's tab in the sidebar's usage panel while an account's usage window is nearly used up (the provider's name, its tab's aria-label) | `{name}`: 계정의 사용량 창 중 하나가 80% 이상 사용되었습니다. |
| `{name}`: an account usage window is at least 95% used. | the title of a provider's tab in the sidebar's usage panel while an account's usage window is nearly used up (the provider's name, its tab's aria-label) | `{name}`: 계정의 사용량 창 중 하나가 95% 이상 사용되었습니다. |
| Reading on `{name}` | the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's "Read on \<machine\>") | `{name}`에서 읽는 중 |
| Read on `{name}` | the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's "Read on \<machine\>") | `{name}`에서 읽음 |
| Install `{name}`? | the Plugins page, the title of the dialog that installs a plugin (the plugin's name); the Plugins page, the button of the dialog that installs a plugin (the plugin's name) | “`{name}`” 플러그인을 설치할까요? |
| Install `{name}`? | the Plugins page, the title of the dialog that installs a plugin bb bundles (the plugin's name); the Plugins page, the button of the dialog that installs a plugin bb bundles (the plugin's name) | “`{name}`” 플러그인을 설치할까요? |
| Install `{name}` | the Plugins page, the title of the dialog that installs a plugin bb bundles (the plugin's name); the Plugins page, the button of the dialog that installs a plugin bb bundles (the plugin's name) | “`{name}`” 설치 |
| Install `{name}` | the Plugins page, the title of the dialog that installs a plugin (the plugin's name); the Plugins page, the button of the dialog that installs a plugin (the plugin's name) | `{name}` 설치 |
| Currently `{name}` | the Plugins page, the dialog that updates a plugin: the version it runs, the day an update failed; the Plugins page, a plugin's update badge (the version) | 현재 버전: `{name}` |
| Failed on `{name}`. | the Plugins page, the dialog that updates a plugin: the version it runs, the day an update failed; the Plugins page, a plugin's update badge (the version) | `{name}`에 실패했습니다. |
| Update to `{name}` | the Plugins page, the dialog that updates a plugin: the version it runs, the day an update failed; the Plugins page, a plugin's update badge (the version) | `{name}` 버전으로 업데이트 |
| Currently using `{name}`. | Settings → AI services, the description of the choice "Automatic" (the service bb picks) | 현재 `{name}` 사용 중입니다. |
| `{name}` needs configuration | the composer's notice of a machine provider that needs configuration (the provider's name) | `{name}` 구성 필요 |
| `{name}` needs setting up. | the composer's notice of a machine provider that needs configuration (the provider's name) | `{name}` 설정이 필요합니다. |
| Set up on `{name}`… | the composer's machine picker, the option that sets the project up on a machine (the machine's name) | `{name}`에서 설정… |
| `{name}` is paused | the Git plugin's Diff tab of a worktree whose machine is paused (the machine's name) | “`{name}`” 머신이 일시 중지됨 |
| Behind `{name}` | GitHub PR Status, a pull request's status and its next step (the base branch) | `{name}` 브랜치보다 뒤처짐 |
| Conflicts with `{name}` | GitHub PR Status, a pull request's status and its next step (the base branch) | `{name}` 브랜치와 충돌 |
| Next `{name}` | a plugin's page, a schedule's next run (the date) | 다음 실행: `{name}` |
| Checking `{name}`… | the dialog that imports a browser's cookies into the BB browser: its title (the browser's name) | `{name}` 확인하는 중… |
| Importing from `{name}`… | the dialog that imports a browser's cookies into the BB browser: its title (the browser's name) | `{name}`에서 가져오는 중… |
| Import from `{name}` | the dialog that imports a browser's cookies into the BB browser: its title (the browser's name) | `{name}`에서 가져오기 |
| Sending data to `{name}` | the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address) | `{name}`에 데이터 보내는 중 |
| Starting the server on `{name}`… | the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address) | `{name}`에서 서버를 시작하는 중… |
| Reconnecting to `{name}`… | the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address) | `{name}`에 다시 연결하는 중… |
| Opening the server at `{name}`… | the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address) | `{name}`에서 서버를 여는 중… |
| Already used by `{name}`. | Tasks, the dialog that creates a project: the prefix field's hint (the other project's name) | 이미 “`{name}`” 프로젝트에서 사용 중입니다. |
| `{name}` code blocks | Settings, the plugins that draw code blocks: a choice's label (the languages) and a plugin's description in its menu (the plugin's id, its own description); Settings, the plugins that open files: a choice's label (the extensions) | `{name}` 코드 블록 |
| `{name}` plugin. `{name2}` | Settings, the plugins that draw code blocks: a choice's label (the languages) and a plugin's description in its menu (the plugin's id, its own description); Settings, the plugins that open files: a choice's label (the extensions) | `{name}` 플러그인. `{name2}` |
| `{name}` crashed | a plugin's composer or thread list that crashed: the toast's title and the placeholder (the plugin's title); a sidebar slot's plugin that crashed: the toast's description (the slot's title, the plugin's id) | `{name}`에서 충돌이 발생했습니다 |
| `{name}` stopped working. | a plugin's composer or thread list that crashed: the toast's title and the placeholder (the plugin's title); a sidebar slot's plugin that crashed: the toast's description (the slot's title, the plugin's id) | `{name}`의 작동이 멈췄습니다. |
| `{name}` install failed | a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name) | `{name}` 설치 실패 |
| `{name}` update failed | a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name) | `{name}` 업데이트 실패 |
| `{name}` install log | a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name) | `{name}` 설치 로그 |
| `{name}` update log | a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name) | `{name}` 업데이트 로그 |
| Remove `{name}` | the composer's attachment chips, the button that removes an image or a file (the attachment's name) | “`{name}`” 첨부 파일 제거 |
| Pull request #`{name}`, {label} | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | 풀 리퀘스트 #`{name}`, {label} |
| Pull request `{name}`: {label} | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | 풀 리퀘스트 `{name}`: {label} |
| Worktree `{name}` | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | 워크트리 `{name}` |
| conflicts with `{name}` | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | `{name}` 브랜치와 충돌 |
| behind `{name}` | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | `{name}` 브랜치보다 뒤처짐 |
| Parent of `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | “`{name}`”의 상위 폴더 |
| Rename folder `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | “`{name}`” 폴더 이름 변경 |
| Delete folder `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | “`{name}`” 폴더 삭제 |
| Edit label `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | “`{name}`” 레이블 편집 |
| Delete label `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | “`{name}`” 레이블 삭제 |
| Edit preset `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | “`{name}`” 프리셋 편집 |
| Delete preset `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | “`{name}`” 프리셋 삭제 |
| Detach `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | “`{name}`” 스레드 연결 해제 |
| Notify `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | “`{name}`” 스레드에 알림 |
| View `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | “`{name}`” 보기 |
| Retry upload of `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | “`{name}`” 업로드 다시 시도 |
| Remove `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | “`{name}`” 첨부 파일 제거 |
| `{name}` · `{name2}` KB | Tasks: the hint of a comment's file and of a task's image (the file's name and bb's size) | `{name}` · `{name2}`KB |
| `{name}` · `{name2}` MB | Tasks: the hint of a comment's file and of a task's image (the file's name and bb's size) | `{name}` · `{name2}`MB |
| Open `{name}`: `{name2}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | 작업 `{name}` 열기: `{name2}` |
| Open `{name}` in Tasks | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | ‘작업’에서 `{name}` 열기 |
| Actions for `{name}` | Settings → Providers, a provider's menu (the provider's name) | “`{name}`” 공급자 작업 |
| Override `{name}` | Settings → Projects, a variable's override button and its value field (the variable's name) | `{name}` 재정의 |
| Value for `{name}` | Settings → Projects, a variable's override button and its value field (the variable's name) | `{name}` 값 |
| Value for variable `{name}` | Settings → Projects, a variable's override button and its value field (the variable's name) | 변수 `{name}` 값 |
| Set up on `{name}` | a project's settings page, the button that sets the project up on a machine (the machine's name) | `{name}`에서 설정 |
| Add `{name}` | the dialog that adds a machine: a route's Add button (the route's name) and an address's copy button (the address) | `{name}` 추가 |
| Copy `{name}` | the dialog that adds a machine: a route's Add button (the route's name) and an address's copy button (the address) | `{name}` 복사 |
| Settings (`{name}`) | the sidebar's settings button, with its shortcut | 설정(`{name}`) |
| View all `{name}` | the Plugins page: a catalog shelf's link (the shelf), a plugin's screenshots and its update button (the plugin, the version) | 모두 보기: `{name}` |
| `{name}` screenshots | the Plugins page: a catalog shelf's link (the shelf), a plugin's screenshots and its update button (the plugin, the version) | `{name}` 스크린샷 |
| Update `{name}` to `{name2}` | the Plugins page: a catalog shelf's link (the shelf), a plugin's screenshots and its update button (the plugin, the version) | `{name}` 업데이트: `{name2}` |
| `{name}` failed | Settings → Updates, a machine's status while its provider CLIs failed to update (the provider's name, or their count) | 업데이트 실패: `{name}` |
| Next `{name}` | a thread's info panel, the automations section: an automation's next run (the time) | 다음 실행: `{name}` |
| `{name}` (`{name2}`) stopped working. | a plugin's composer or thread list that crashed: the toast's title and the placeholder (the plugin's title); a sidebar slot's plugin that crashed: the toast's description (the slot's title, the plugin's id) | `{name}`(`{name2}`)의 작동이 멈췄습니다. |
| Update to `{name}` failed | the toast of bb's update that failed (the version) | `{name}` 버전으로 업데이트 실패 |
| Configure `{name}` | the composer's send button while a send is blocked: its hint and its tooltip (the environment provider's name) | `{name}` 설정을 완료하세요 |
| Configure `{name}`. | the composer's send button while a send is blocked: its hint and its tooltip (the environment provider's name) | `{name}` 설정을 완료하세요. |
| Viewed `{name}` | a file's header in a diff: the Git plugin's Viewed checkbox and the GitHub plugin's toggle (the file) | 확인함: `{name}` |
| Expand `{name}` diff | a file's header in a diff: the Git plugin's Viewed checkbox and the GitHub plugin's toggle (the file) | `{name}` diff 펼치기 |
| Collapse `{name}` diff | a file's header in a diff: the Git plugin's Viewed checkbox and the GitHub plugin's toggle (the file) | `{name}` diff 접기 |
| Modified · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | 수정됨 · `{name}` |
| Added · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | 추가됨 · `{name}` |
| Deleted · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | 삭제됨 · `{name}` |
| Renamed · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | 이름 변경함 · `{name}` |
| Copied · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | 복사됨 · `{name}` |
| Conflict · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | 충돌 · `{name}` |
| Unknown · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | 알 수 없음 · `{name}` |
| `{name}` is not running | the sidebar's warning of a plugin that is not running (the plugin's name, its detail) | ‘`{name}`’ 플러그인이 실행 중이 아님 |
| `{name}` is incompatible | the sidebar's warning of a plugin that is not running (the plugin's name, its detail) | ‘`{name}`’ 플러그인이 호환되지 않음 |
| `{name}` is not running: `{name2}` | the sidebar's warning of a plugin that is not running (the plugin's name, its detail) | ‘`{name}`’ 플러그인이 실행 중이 아님: `{name2}` |
| `{name}` is incompatible: `{name2}` | the sidebar's warning of a plugin that is not running (the plugin's name, its detail) | ‘`{name}`’ 플러그인이 호환되지 않음: `{name2}` |
| In project `{name}` | the thread list, the icon of a thread from another project (the project's name) | “`{name}`” 프로젝트에 있음 |
| Search: `{name}` | a list's folded search button, its tooltip (the query typed) | 검색: `{name}` |
| Open `{name}` — {label} | a recent thread's link on a phone's home screen, its title and the row's status (bb's own in the language's words, a plugin's as written) | “`{name}`” 스레드 열기 — {label} |
| Clear `{name}` | a plugin's form field, its clear button (the field's title) | “`{name}`” 지우기 |
| `{name}` in this thread | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | 이 스레드의 `{name}` |
| `{name}` on for agents | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | 에이전트용 `{name}` 켜짐 |
| `{name}` needs more access | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | `{name}`에 추가 액세스 필요 |
| Add `{name}`? | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | “`{name}`” 연결을 추가할까요? |
| Change `{name}`? | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | “`{name}`” 연결을 변경할까요? |
| This project (`{name}`) | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | 이 프로젝트(`{name}`) |
| Project `{name}` | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | 프로젝트 `{name}` |
| Sent as the `{name}` header. | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | `{name}` 헤더로 전송됩니다. |
| Sent as the `{name}` headers. | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | `{name}` 헤더로 전송됩니다. |
| Keys for `{name}` | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | `{name}` 키 |
| Sign in to another `{name}` account | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | 다른 `{name}` 계정에 로그인 |
| Sign in to `{name}` again | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | `{name}`에 다시 로그인 |
| Add an API key for `{name}` | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | `{name}` API 키 추가 |
| Use an API key for `{name}` | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | `{name}`에 API 키 사용 |
| Actions for `{name}` | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | “`{name}`” 계정 작업 |
| New `{name}` account | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | 새 `{name}` 계정 |
| `{name}` API key | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | `{name}` API 키 |
| Name of `{name}` | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | “`{name}`” 이름 |
| Use `{name}` | the checkout picker, the row that uses the branch typed (the branch) | `{name}` 사용 |
| Rendering `{name}` | the PDF viewer, its status while it renders the file (the file) | `{name}` 렌더링 중 |
| Runs `{name}` | the ACP agent registry, an agent's command (the command) | `{name}` 실행 |
| Select `{name}` | storage retention, a BB development instance's checkbox and menu (the thread's title or the folder) | “`{name}`” 선택 |
| Actions for `{name}` | storage retention, a BB development instance's checkbox and menu (the thread's title or the folder) | “`{name}`” 작업 |
| `{name}`, `{name2}` shared ports | bb connect, a machine's group of shared ports (the machine's name, the count) | `{name}`, 공유된 포트 `{name2}`개 |
| .`{name}` files | Settings, the plugins that draw code blocks: a choice's label (the languages) and a plugin's description in its menu (the plugin's id, its own description); Settings, the plugins that open files: a choice's label (the extensions) | .`{name}` 파일 |
| Retry `{name}` on `{name2}` | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | `{name2}`에서 `{name}` 업데이트 다시 시도 |
| Update `{name}` to `{name2}` | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | `{name}` 업데이트: `{name2}` |
| Retry on `{name}` now | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | 지금 `{name}`에서 다시 시도 |
| Check `{name}`'s CLIs again | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | `{name}`의 CLI 다시 확인 |
| Retry failed updates on `{name}` | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | `{name}`에서 실패한 업데이트 다시 시도 |
| Retry `{name}` update to `{name2}` | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | `{name}` 업데이트를 `{name2}` 버전으로 다시 시도 |

## The sidebar's usage panel

A usage window in the panel at the bottom of the sidebar
(`dict/ko/patterns.json`, the entries with
`"place": "usage-window"`). They hold on a window's button only, never
anywhere else: its short name ("5h", "7d · Opus": `{name}` is a model's
name and stays as written), the time left until the reset ("2h 33m",
"now"), and how its hints read: `{label} · {label2}` is the tooltip (the
window, then the reset), `{label}: {label2}. {label3}` what screen readers
announce (the window, how much is used, the reset). Each `{label}` is a
part translated by its own entry ("Weekly limit", "{n}% used", "Resets in
{n} hr"); punctuation is the language's.

| English | Translation |
|---|---|
| `{n}`h | `{n}`시간 |
| `{n}`d | `{n}`일 |
| `{n}`m | `{n}`분 |
| `{n}`h `{n2}`m | `{n}`시간 `{n2}`분 |
| `{n}`d `{n2}`h | `{n}`일 `{n2}`시간 |
| now | 지금 |
| `{n}`h · `{name}` | `{n}`시간 · `{name}` |
| `{n}`d · `{name}` | `{n}`일 · `{name}` |
| `{n}`d usage | `{n}`일 사용량 |
| `{label}` · `{label2}` | `{label}` · `{label2}` |
| `{label}`: `{label2}`. `{label3}` | `{label}`: `{label2}`. `{label3}` |

## Context-dependent translations

Strings translated differently in one place of bb
(`dict/ko/context.json`). The place is what bb shows around the
string, always its English: an element's aria-label (a name screen readers
announce), the text next to it, or the settings section it is in. Everywhere
else the string's own row applies.

| English | Where | Translation | Note |
|---|---|---|---|
| New | inside an element with aria-label "New messages" | 새 메시지 | the divider above unread messages in a thread; elsewhere "New" is a file or a plugin (신규) |
| open | next to the icon "ArrowUpRight" | 열기 | the hover hint of a recent file in a new tab's file search and of a recent page in a browser tab: bb's arrow icon ArrowUpRight and the word, in place of the time (#212); the GitHub plugin's state badges have entries of their own (markup, #221), and its search suggestion is:open stays as bb wrote it |
| open | as the word of bb's markup "github-pr-state" | 열림 | the GitHub plugin: a pull request's state badge (a dot and the word) in its header and in the list of pull requests (#221); the same word in the plugin's search suggestions, a value of is: and state: inserted into the query, stays as bb wrote it |
| draft | as the word of bb's markup "github-pr-state" | 초안 | the GitHub plugin: a pull request's state badge, a draft (#221) |
| merged | as the word of bb's markup "github-pr-state" | 병합됨 | the GitHub plugin: a pull request's state badge (#221); the search suggestion is:merged stays as bb wrote it |
| closed | as the word of bb's markup "github-pr-state" | 닫힘 | the GitHub plugin: a pull request's state badge (#221); the search suggestion is:closed stays as bb wrote it |
| open | as the word of bb's markup "github-issue-state" | 열림 | the GitHub plugin: an issue's state in the list of issues, on the button that opens the menu to change it (#221) |
| closed | as the word of bb's markup "github-issue-state" | 닫힘 | the GitHub plugin: an issue's state in the list of issues, on the button that opens the menu to change it (#221) |
| approved | as the word of bb's markup "github-review-decision" | 승인됨 | the GitHub plugin: a pull request's review decision badge after its state badge, next to "changes requested" and "review required" (#221) |
| approved | as the word of bb's markup "github-review-state" | 승인함 | the GitHub plugin: a review's state after the reviewer's login, in a pull request's activity ("alice approved · 2d ago") and in its list of reviewers, like "requested changes" (#221) |
| commented | as the word of bb's markup "github-review-state" | 댓글을 남김 | the GitHub plugin: a review's state after the reviewer's login, in a pull request's activity and in its list of reviewers (#221) |
| dismissed | as the word of bb's markup "github-review-state" | 검토 해제됨 | the GitHub plugin: a review's state after the reviewer's login whose review was dismissed, in a pull request's activity and in its list of reviewers, like "review requested" (#221) |
| state — open, closed, merged | as the word of bb's markup "github-suggestion-hint" | 상태 — open, closed, merged | the GitHub plugin: the hint beside the search qualifier is: under the filter (the values it lists stay as one types them) (#235) |
| assigned user, or @me | as the word of bb's markup "github-suggestion-hint" | 담당자 또는 @me | the GitHub plugin: the hint beside the search qualifier assignee: under the filter (the values it lists stay as one types them) (#235) |
| opened by | as the word of bb's markup "github-suggestion-hint" | 작성자 | the GitHub plugin: the hint beside the search qualifier author: under the filter (#235) |
| has label | as the word of bb's markup "github-suggestion-hint" | 레이블 있음 | the GitHub plugin: the hint beside the search qualifier label: under the filter (#235) |
| in repository | as the word of bb's markup "github-suggestion-hint" | 리포지토리 내 | the GitHub plugin: the hint beside the search qualifier repo: under the filter (#235) |
| missing — assignee, label | as the word of bb's markup "github-suggestion-hint" | 없음 — assignee, label | the GitHub plugin: the hint beside the search qualifier no: under the filter (the values it lists stay as one types them) (#235) |
| Open | as the word of bb's markup "github-issue-state-choice" | 열림 | the GitHub plugin: the choice "Open" of an issue's state (a dot and the word) in the menu of the list's state button and in the select on an issue's page, the issue's state like the button's "open" (github-issue-state); the general "Open" is the action (#235) |
| Closed | as the word of bb's markup "github-issue-state-choice" | 닫힘 | the GitHub plugin: the choice "Closed" of an issue's state in the menu of the list's state button and in the select on an issue's page, the issue's state like the button's "closed" (github-issue-state) (#235) |
| error | as the word of bb's markup "timeline-row-status" | 오류 | bb's status after a single row of an agent's work that failed, in a thread's timeline ("Ran command npm test 3s error", #271); the same word elsewhere (a plugin's state or value) stays as written |
| interrupted | as the word of bb's markup "timeline-row-status" | 중단 | bb's status after a single row of an agent's work that was interrupted, in a thread's timeline ("Read file src/app.ts interrupted", #271); the same word elsewhere stays as written |
| parent | as the word of bb's markup "mention-relation" | 상위 스레드 | a thread's relation badge in the composer's mention menu (\`@\`), the thread being the parent of the one being written, like "child thread", "same parent" (#302); the row's hint "\<title\> · parent" reads it so too. A timeline row's lone "parent" is no badge (rows.json) |
| elapsed | as the word of bb's markup "workflow-run-time" | 경과 | the workflows plugin's panel of a run (\`Or\`), the line under the run's name of a run without agents: bb's time ("12s"), a space and "elapsed" while it runs (#366); with agents the count comes first and rows.json reads the line. The same word elsewhere stays as written: a row would also read a GitHub login "@elapsed" |
| total | as the word of bb's markup "workflow-run-time" | 소요 | the workflows plugin's panel of a run (\`Or\`), the line under the run's name of a run without agents, once it is over: bb's time, a space and "total" (#366); with agents rows.json reads the line. The same word elsewhere stays as written |
| From | as the word of bb's markup "queued-sender" | 보낸 사람: | bb's "From" before the sender of a queued message in its row (QueuedMessagesList \`Ut\`, #389), in the words of the line's hint "From {name}" (patterns.json, place queued-sender); the general "From" is another place's word |
| Open | in the plugin "bb--github-pr-status" | 열림 | GitHub PR Status: a pull request's state, the only "Open" the plugin writes (\`Y.open.label\`): the state pill of a thread's info row (\`Ds\`), the icon's title and tooltip line alone (\`xo\`, \`Gs\`), and the first piece of its joined labels (#404); the general "Open" is the action |
| open | in the plugin "bb--github-pr-status" | 열림 | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, "Pull request #12, open, checks failing", #404) |
| draft | in the plugin "bb--github-pr-status" | 초안 | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, #404) |
| merged | in the plugin "bb--github-pr-status" | 병합됨 | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, #404) |
| closed | in the plugin "bb--github-pr-status" | 닫힘 | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, #404) |
| Get a new code | next to "getbb.app rejected the new pairing." | *kept in English on purpose* | bb connect, a rejected pairing: "getbb.app rejected the new pairing.", the link "Get a new code" and " and try again." (#330). A row cannot cross the link (#164), and the tail after the link would keep bb's space before it, so the line stays English whole: the lead has an empty value, the link stays English here only (the other lines with this link translate it) |
| . Install one and every agent you use in bb can run it. | next to "Trending agent skills from" | . 하나를 설치하면 bb에서 사용하는 모든 에이전트가 실행할 수 있습니다. | the skills page's intro (bb 0.52, skills plugin \`Ec\`): "Trending agent skills from", the link "skills.sh" and ". Install one and every agent you use in bb can run it." (#469). A row cannot translate the link's text (#164); the tail goes on after the link, so the intro reads whole. Alone the tail stays English (an empty exact value) |
| to see available devices. | next to "Check microphone access" | 후 사용 가능한 기기를 볼 수 있습니다. | Settings → Voice input, no microphone listed (bb 0.52, SettingsView \`va\`): the button "Check microphone access", " " and "to see available devices." (#469). A row cannot translate the button's text (#164); the tail goes on from the button's verb, so the line reads whole. Alone the tail stays English (an empty exact value) |
| Install | next to ", then join the bb beta to install the app on your iPhone." | 먼저 | Settings → Mobile, iOS (bb 0.52, SettingsView \`Si\`): "Install", the link "TestFlight" and ", then join the bb beta to install the app on your iPhone." (#469). A row cannot translate the link's text (#164); the lead and the tail read whole around the app's name. Alone the tail stays English (an empty exact value) |
| , then join the bb beta to install the app on your iPhone. | next to "Install" | 를 설치한 다음 bb 베타에 참여해 iPhone에 앱을 설치하세요. | Settings → Mobile, iOS (bb 0.52, SettingsView \`Si\`): "Install", the link "TestFlight" and ", then join the bb beta to install the app on your iPhone." (#469). A row cannot translate the link's text (#164); the lead and the tail read whole around the app's name. Alone the tail stays English (an empty exact value) |
| Get the latest app | next to "and it signs in for you, or enter a code below." | 최신 앱을 받으면 | the pairing screen of an outdated bb app (bb 0.52, PairingScreen): bb's reason "This version of the bb app can't sign in to bb on its own.", the link "Get the latest app" and "and it signs in for you, or enter a code below." (#469). A row cannot translate the link's text (#164); the link and the tail read as one sentence. Alone the tail stays English (an empty exact value) |
| and it signs in for you, or enter a code below. | next to "Get the latest app" | 자동으로 로그인됩니다. 또는 아래에 코드를 입력하세요. | the pairing screen of an outdated bb app (bb 0.52, PairingScreen): bb's reason "This version of the bb app can't sign in to bb on its own.", the link "Get the latest app" and "and it signs in for you, or enter a code below." (#469). A row cannot translate the link's text (#164); the link and the tail read as one sentence. Alone the tail stays English (an empty exact value) |
| global settings | next to "Managed in" | 전역 설정 | Settings → Projects, a project's environment variables (bb 0.52, ProjectsSettingsSection \`Se\`/\`Ce\`): "Managed in" + the link "global settings" + "." (#469). A row cannot translate a piece inside the link (#164); the link's words go on from the lead here, so the line reads whole. Alone the link stays English (an empty exact value) |
| global settings | next to "Inherited from" | 전역 설정 | Settings → Projects, a project's environment variables (bb 0.52, ProjectsSettingsSection \`Se\`/\`Ce\`): "Inherited from" + the link "global settings" + "." (#469). A row cannot translate a piece inside the link (#164); the link's words go on from the lead here, so the line reads whole. Alone the link stays English (an empty exact value) |
| Sign in | next to "your browser" | *kept in English on purpose* | the first run, an agent's sign-in in the browser when bb knows no host: "Sign in " or "Enter this code " + "in " + the link "your browser" + "." or ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`, #474). A row cannot translate the link's text (#164); the pieces read whole around it here. Alone "in", the link and the tail stay English (an empty exact value) |
| Enter this code | next to "your browser" | *kept in English on purpose* | the first run, an agent's sign-in in the browser when bb knows no host: "Sign in " or "Enter this code " + "in " + the link "your browser" + "." or ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`, #474). A row cannot translate the link's text (#164); the pieces read whole around it here. Alone "in", the link and the tail stay English (an empty exact value) |
| Also used by | next to ". Context determines which command runs." | 다음에서도 사용: | Settings → Keyboard shortcuts, a shortcut that other commands use too: "Also used by " + the commands' titles + ". Context determines which command runs." (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the lead and the tail read whole around them here. Alone the tail stays English (an empty exact value) |
| . Context determines which command runs. | next to "Also used by" | . 어떤 명령이 실행될지는 컨텍스트에 따라 정해집니다. | Settings → Keyboard shortcuts, a shortcut that other commands use too: "Also used by " + the commands' titles + ". Context determines which command runs." (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the lead and the tail read whole around them here. Alone the tail stays English (an empty exact value) |
| Shortcut already used by | next to ". Replace it with" | 이미 사용 중인 단축키: | Settings → Keyboard shortcuts, a new shortcut that another command has: "Shortcut already used by" + " " + the commands' titles + ". Replace it with" + " " + the command's title + "?" (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the pieces read whole around them here. Alone ". Replace it with" stays English (an empty exact value) |
| . Replace it with | next to "Shortcut already used by" | . 다음으로 바꿀까요: | Settings → Keyboard shortcuts, a new shortcut that another command has: "Shortcut already used by" + " " + the commands' titles + ". Replace it with" + " " + the command's title + "?" (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the pieces read whole around them here. Alone ". Replace it with" stays English (an empty exact value) |
| No route is ready yet. Set one up in | next to "Settings → Machines" | 아직 준비된 경로가 없습니다. 다음에서 설정하세요: | Settings → Mobile, Connect your phone with no route (bb 0.52, AddMachineDialog): "No route is ready yet. Set one up in" + " " + the link "Settings → Machines" + "." (#475). A row cannot translate the link's text (#164); the link's words go on from the lead here, so the line reads whole. Alone the lead and the link stay English (an empty exact value) |
| Settings → Machines | next to "No route is ready yet. Set one up in" | 설정 → 머신 | Settings → Mobile, Connect your phone with no route (bb 0.52, AddMachineDialog): "No route is ready yet. Set one up in" + " " + the link "Settings → Machines" + "." (#475). A row cannot translate the link's text (#164); the link's words go on from the lead here, so the line reads whole. Alone the lead and the link stay English (an empty exact value) |
| Signed out here, but getbb.app didn't confirm it revoked this server ( | next to "). Remove it from" | 여기서는 로그아웃했지만 getbb.app이 이 서버의 해지를 확인하지 않았습니다( | bb account, a sign-out whose revocation failed (bb 0.52, bb-account plugin \`Ko\`): "Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + " " + the link "your dashboard" + "." (#475). The message stays as bb wrote it and a row cannot translate the link's text (#164); the pieces read whole around them here. Alone each piece stays English (an empty exact value) |
| ). Remove it from | next to "Signed out here, but getbb.app didn't confirm it revoked this server (" | ). 다음에서 제거하세요: | bb account, a sign-out whose revocation failed (bb 0.52, bb-account plugin \`Ko\`): "Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + " " + the link "your dashboard" + "." (#475). The message stays as bb wrote it and a row cannot translate the link's text (#164); the pieces read whole around them here. Alone each piece stays English (an empty exact value) |
| your dashboard | next to "). Remove it from" | 대시보드 | bb account, a sign-out whose revocation failed (bb 0.52, bb-account plugin \`Ko\`): "Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + " " + the link "your dashboard" + "." (#475). The message stays as bb wrote it and a row cannot translate the link's text (#164); the pieces read whole around them here. Alone each piece stays English (an empty exact value) |

## Sentences translated as one unit

Sentences bb builds from several pieces (`dict/ko/rows.json`): a
timeline row such as "Waiting for approval │ to run │ ls -la", or a dialog
sentence around a number. The pieces are separated by │ and keep their
order; `[…]` is a value bb fills in (a command, a tool name) and that stays
as it is, ∅ a piece left empty. Words may move from one piece to another.
Lines of the English column are spellings of the same sentence.

| English | Translation | Note |
|---|---|---|
| Waiting for approval │ to run │ \[…\] | 실행 승인 │ 기다리는 중: │ \[…\] | timeline: a command waiting for approval; the command follows and stays as it is |
| Waiting for approval │ to use │ \[…\] | 사용 승인 │ 기다리는 중: │ \[…\] | timeline: a tool call waiting for approval; the tool or its summary follows |
| Waiting for permission │ to use │ \[…\] | 사용 권한 │ 기다리는 중: │ \[…\] | timeline: a permission request; the tool name follows |
| Delivering permission │ to use │ \[…\] | 사용 권한 │ 전달 중: │ \[…\] | timeline: an answered permission request on its way to the agent |
| Waiting for approval to edit │ files | 편집 승인 기다리는 중: │ 파일 | timeline: file changes waiting for approval |
| Listed │ files in `{name}` | 파일 목록 조회됨: │ `{name}` | timeline: a finished file listing; {name} is the folder |
| Listing │ files in `{name}` | 파일 목록 조회 중: │ `{name}` | timeline: a file listing in progress; {name} is the folder |
| Its │ `{n}` child thread │ will be deleted too.<br>Its │ `{n}` child threads │ will be deleted too. | 이 스레드의 │ 하위 스레드 `{n}`개도 │ 삭제됩니다. | Delete thread? dialog, a thread with child threads |
| Their │ `{n}` child thread │ will be deleted too.<br>Their │ `{n}` child threads │ will be deleted too. | 이 스레드들의 │ 하위 스레드 `{n}`개도 │ 삭제됩니다. | Delete N threads? dialog, threads with child threads |
| Its │ `{n}` child thread │ will be archived too. Archived threads stay available and can be unarchived.<br>Its │ `{n}` child threads │ will be archived too. Archived threads stay available and can be unarchived. | 이 스레드의 │ 하위 스레드 `{n}`개도 │ 보관됩니다. 보관된 스레드는 계속 사용할 수 있으며 보관을 해제할 수 있습니다. | Archive thread? dialog, a thread with child threads |
| Their │ `{n}` child thread │ will be archived too. Archived threads stay available and can be unarchived.<br>Their │ `{n}` child threads │ will be archived too. Archived threads stay available and can be unarchived. | 이 스레드들의 │ 하위 스레드 `{n}`개도 │ 보관됩니다. 보관된 스레드는 계속 사용할 수 있으며 보관을 해제할 수 있습니다. | Archive N threads? dialog, threads with child threads |
| Waiting │ for approval on `{n}` command<br>Waiting │ for approval on `{n}` commands | 승인 기다리는 중: │ 명령 `{n}`개 | timeline: header of a group of commands waiting for approval |
| Waiting │ for approval on `{n}` file change<br>Waiting │ for approval on `{n}` file changes | 승인 기다리는 중: │ 파일 변경 `{n}`개 | timeline: header of a group of file changes waiting for approval |
| Waiting │ for approval on `{n}` tool<br>Waiting │ for approval on `{n}` tools | 승인 기다리는 중: │ 도구 `{n}`개 | timeline: header of a group of tool calls waiting for approval |
| Searched │ for `{name}` in `{name2}` | 검색함: │ `{name2}`에서 “`{name}`” | timeline: a finished search; {name} is the query, {name2} the folder or file |
| Searched │ for `{name}` | 검색함: │ “`{name}`” | timeline: a finished search; {name} is the query |
| Searched │ in `{name}` | 검색함: │ `{name}`에서 | timeline: a finished search; {name} is the folder or file |
| Searched │ files | 파일 │ 검색함 | timeline: a finished search; no query and no folder |
| Searching │ for `{name}` in `{name2}` | 검색 중: │ `{name2}`에서 “`{name}`” | timeline: a search in progress; {name} is the query, {name2} the folder or file |
| Searching │ for `{name}` | 검색 중: │ “`{name}`” | timeline: a search in progress; {name} is the query |
| Searching │ in `{name}` | 검색 중: │ `{name}`에서 | timeline: a search in progress; {name} is the folder or file |
| Searching │ files | 파일 │ 검색 중 | timeline: a search in progress; no query and no folder |
| Explored │ `{n}` file<br>Explored │ `{n}` files | 탐색함: │ 파일 `{n}`개 | timeline: header of a finished group of files read |
| Explored │ `{n}` search<br>Explored │ `{n}` searches | 탐색함: │ 검색 `{n}`회 | timeline: header of a finished group of searches |
| Explored │ `{n}` list<br>Explored │ `{n}` lists | 탐색함: │ 목록 `{n}`개 | timeline: header of a finished group of file listings |
| Explored │ {list} | 탐색함: │ {list} | timeline: header of a finished group that counts several kinds (files read, searches, file listings) |
| Exploring │ `{n}` file<br>Exploring │ `{n}` files | 탐색 중: │ 파일 `{n}`개 | timeline: header of a running group of files read |
| Exploring │ `{n}` search<br>Exploring │ `{n}` searches | 탐색 중: │ 검색 `{n}`회 | timeline: header of a running group of searches |
| Exploring │ `{n}` list<br>Exploring │ `{n}` lists | 탐색 중: │ 목록 `{n}`개 | timeline: header of a running group of file listings |
| Exploring │ {list} | 탐색 중: │ {list} | timeline: header of a running group that counts several kinds (files read, searches, file listings) |
| Updated │ plan `{n}` time<br>Updated │ plan `{n}` times | 계획 │ `{n}`회 업데이트함 | timeline: header of a finished group of plan updates (bb splits "Updated plan 2 times" at its first space); more concepts of the summary may follow the count (#263) |
| Updating │ plan | 계획 │ 업데이트 중 | timeline: header of a running group of plan updates ("Updating plan" split at its first space); more concepts of the summary may follow (#263) |
| Researched │ {list} | 조사함: │ {list} | timeline: header of a finished group of web research (search queries, web pages); more concepts of the summary may follow (#263) |
| Researching │ {list} | 조사 중: │ {list} | timeline: header of a running group of web research (search queries, web pages); more concepts of the summary may follow (#263) |
| Waiting │ for approval on {list} | 승인 기다리는 중: │ {list} | timeline: header of a group of approvals of several kinds (commands, file changes, tools) waiting (#263) |
| Denied │ {list} | 거부됨: │ {list} | timeline: header of a group of approvals the person denied, one kind or several (commands, file changes, tools) (#263) |
| Searched files │ for `{name}` in `{name2}` | 검색함: │ `{name2}`에서 “`{name}`” | timeline: a search by a tool with its own label (Claude Code's Grep), finished; {name} is the query, {name2} the folder or file |
| Searched files │ for `{name}` | 검색함: │ “`{name}`” | timeline: a search by a tool with its own label (Claude Code's Grep), finished; {name} is the query |
| Searching files │ for `{name}` in `{name2}` | 검색 중: │ `{name2}`에서 “`{name}`” | timeline: a search by a tool with its own label (Claude Code's Grep), in progress; {name} is the query, {name2} the folder or file |
| Searching files │ for `{name}` | 검색 중: │ “`{name}`” | timeline: a search by a tool with its own label (Claude Code's Grep), in progress; {name} is the query |
| Found files │ matching `{name}` in `{name2}` | 파일 찾음: │ `{name2}`에서 패턴 “`{name}`” | timeline: a file search by pattern (Claude Code's Glob), finished; {name} is the pattern, {name2} the folder or file |
| Found files │ matching `{name}` | 파일 찾음: │ 패턴 “`{name}`” | timeline: a file search by pattern (Claude Code's Glob), finished; {name} is the pattern |
| Finding files │ matching `{name}` in `{name2}` | 파일 찾는 중: │ `{name2}`에서 패턴 “`{name}`” | timeline: a file search by pattern (Claude Code's Glob), in progress; {name} is the pattern, {name2} the folder or file |
| Finding files │ matching `{name}` | 파일 찾는 중: │ 패턴 “`{name}`” | timeline: a file search by pattern (Claude Code's Glob), in progress; {name} is the pattern |
| New │ branch | 새 │ 브랜치 | branch picker (project checkout), the item under "Start from:": bb renders "New" and a muted "branch" as two spans |
| `{n}` thread │ selected<br>`{n}` threads │ selected | 스레드 `{n}`개 │ 선택됨 | bulk thread menu (several sidebar threads selected, right-click): bb renders the count and " selected" as two text nodes of one header |
| Open │ \[…\] │ and discard your unsaved changes? | 저장하지 않은 변경 사항을 버리고 │ \[…\] │ 파일을 여시겠습니까? | Monaco editor: another file opened over unsaved edits; the file name stays as it is |
| `{n}` │ to fix | `{n}`개 │ 수정 필요 | Settings → Machines → a machine → Provider CLIs: the badge that links to the updates; bb renders the count and " to fix" as two text nodes |
| `{n}` │ thread<br>`{n}` │ threads | 스레드 `{n}` │ 개 | Settings → Archived threads: the count in the header of a project's group; bb renders the count, a space and "thread" or "threads" as three text nodes of one span (#289) |
| This permanently deletes the database, settings and plugin data │ \[…\] │ kept when the server moved to │ \[…\] │ . The server on │ \[…\] │ is not affected. | 이 작업은 데이터베이스, 설정, 플러그인 데이터를 영구적으로 삭제합니다. 이 데이터는 │ \[…\] │ 머신에 남아 있던 것이며, 서버 이전 대상은 │ \[…\] │ 입니다. │ \[…\] │ 머신의 서버는 영향을 받지 않습니다. | Settings → Machines → the machine the server moved away from → Delete old copy: the confirmation; bb renders the sentence as text nodes around the machine's name and the new server's name (twice), which stay as they are (#153) |
| `{n}` │ of │ `{n2}` | `{n}` │ / │ `{n2}` | question card with several questions: the counter next to the tabs ("1 of 3"); bb renders the position, " of " and the count as three text nodes |
| Sent to │ \[…\] | 받는 사람: │ \[…\] | thread timeline: a message this thread's agent sent to another thread (bb thread tell); bb renders "Sent to" in its own span and the recipient's link right after it, outside that span, so the entry takes that one element as its last slot (trailingSibling, #189); the recipient's title stays as it is |
| Delivered │ \[…\] │ result | 전달됨: │ \[…\] │ 결과 | thread timeline: the title of bb's system message after it delivered a tool's result to the agent (thread-detail \`zL\`, \`tool-result-delivered\`, rendered by \`bL\`): "Delivered", the tool's name and "result" as three spans of one row, the words as the queue's notice "Delivered {name} result" reads them (\`queued-notice\`); the tool's name stays as written (#403) |
| Waiting for approval │ to edit │ \[…\] | 편집 승인 │ 기다리는 중: │ \[…\] | timeline: a file change waiting for approval; the path follows and stays as it is |
| \[…\] │ assigned to │ parent | \[…\] │ 상위 스레드에 │ 할당됨 | timeline: a parent change that names no parent thread; bb writes its own "parent" (no link) in the parent's place, and the form depends on the verb (#213); the child thread's link stays as it is |
| \[…\] │ released from │ parent | \[…\] │ 상위 스레드에서 │ 해제됨 | timeline: a parent change that names no parent thread; bb writes its own "parent" (no link) in the parent's place, and the form depends on the verb (#213); the child thread's link stays as it is |
| \[…\] │ transferred to │ parent | \[…\] │ 상위 스레드로 │ 이동됨 | timeline: a parent change that names no parent thread; bb writes its own "parent" (no link) in the parent's place, and the form depends on the verb (#213); the child thread's link stays as it is |
| Showing the first │ \[…\] │ of │ \[…\] │ lines. | 처음 │ \[…\] │ 줄만 표시합니다(전체 │ \[…\] │ 줄). | file preview: the note under a long text file (BbSourceCode, more than 5,000 lines or 512 KB); bb writes "Showing the first ", the shown count, " of", " ", the total and " lines." as six text nodes of one span, the counts in the browser's number format (toLocaleString: 5,000, 5.000, 5 000), so they are fixed slots and the sentence needs no agreement with them: either may be 1, a file of one line longer than 512 KB shows "1 of 1" (#218) |
| Too large to display ( │ \[…\] │ changed lines). | diff가 너무 커서 표시할 수 없습니다( │ \[…\] │ 줄 변경됨). | Diff tab: a file with more than 20,000 changed lines; bb writes "Too large to display (", the count and " changed lines)." as three text nodes of one span, the count in the browser's number format (toLocaleString: 20,001, 20.001, 20 001), so it is a fixed slot right after the parenthesis and the words after it need no agreement with it; the link "Open file" follows outside the span (#222) |
| Showing the first │ \[…\] │ changed files. Additional changes are omitted. | 처음 │ \[…\] │ 개의 변경된 파일만 표시합니다. 나머지 변경 사항은 생략되었습니다. | Diff tab: a diff with more files than bb lists; bb writes "Showing the first ", the number of files it shows and " changed files. Additional changes are omitted." as three text nodes of one status box, so the count is a fixed slot and no word agrees with it (bb's budget of bytes may cut the list at any length) (#230) |
| Showing the first │ \[…\] │ entries; this project is larger. | 처음 │ \[…\] │ 개 항목만 표시합니다. 이 프로젝트에는 항목이 더 있습니다. | Monaco editor: the note under the file list of a project with more files and folders than bb lists; bb writes "Showing the first ", the count in the browser's number format (toLocaleString: 1,000, 1.000, 1 000) and " entries; this project is larger." as three text nodes of one paragraph, so the count is a fixed slot and no word agrees with it (#230) |
| `{n}`+ file │ · shown<br>`{n}`+ files │ · shown | 파일 `{n}`+개 │ · 표시된 부분 | Diff tab: the toolbar summary of a diff bb cut off with insertions or deletions; bb writes "\<n\>+ file(s)" (the number of files it shows, raw, the plural s by English rules) and " · shown " as two text nodes of the summary span, then its own element with "+\<i\> -\<d\>", which stays as written; alone (no insertions or deletions) the count is the template "{n}+ file\|{n}+ files" (#236) |
| opened this issue · updated │ `{n}`m ago | 님이 이 이슈를 작성함 · │ `{n}`분 전 업데이트됨 | GitHub plugin: the first line of an issue's body, after the author's login (kept as written): bb writes "opened this issue · updated " and the time in minutes ("{n}m ago") as two text nodes (#253) |
| opened this issue · updated │ `{n}`h ago | 님이 이 이슈를 작성함 · │ `{n}`시간 전 업데이트됨 | GitHub plugin: the first line of an issue's body, after the author's login (kept as written): bb writes "opened this issue · updated " and the time in hours ("{n}h ago") as two text nodes (#253) |
| opened this issue · updated │ `{n}`d ago | 님이 이 이슈를 작성함 · │ `{n}`일 전 업데이트됨 | GitHub plugin: the first line of an issue's body, after the author's login (kept as written): bb writes "opened this issue · updated " and the time in days ("{n}d ago") as two text nodes (#253) |
| opened this pull request · updated │ `{n}`m ago | 님이 이 풀 리퀘스트를 작성함 · │ `{n}`분 전 업데이트됨 | GitHub plugin: the first line of a pull request's body, after the author's login (kept as written): bb writes "opened this pull request · updated " and the time in minutes ("{n}m ago") as two text nodes (#253) |
| opened this pull request · updated │ `{n}`h ago | 님이 이 풀 리퀘스트를 작성함 · │ `{n}`시간 전 업데이트됨 | GitHub plugin: the first line of a pull request's body, after the author's login (kept as written): bb writes "opened this pull request · updated " and the time in hours ("{n}h ago") as two text nodes (#253) |
| opened this pull request · updated │ `{n}`d ago | 님이 이 풀 리퀘스트를 작성함 · │ `{n}`일 전 업데이트됨 | GitHub plugin: the first line of a pull request's body, after the author's login (kept as written): bb writes "opened this pull request · updated " and the time in days ("{n}d ago") as two text nodes (#253) |
| `{n}` │ / │ `{n2}` │ passing | `{n}` │ / │ `{n2}` │ 통과 | GitHub plugin: the summary of a pull request's checks, all passing or pending: bb writes the passing count, "/", the count of checks and " passing" as four text nodes (#253) |
| `{n}` │ / │ `{n2}` │ passing │ · `{n3}` failing | `{n}` │ / │ `{n2}` │ 통과 │ · `{n3}` 실패 | GitHub plugin: the summary of a pull request's checks with failing ones: the passing count, "/", the count of checks, " passing" and " · \<n\> failing" as five text nodes (#253) |
| Activity · │ `{n}` | 활동 · │ `{n}` | GitHub plugin: the heading over an issue's comments and a pull request's activity: bb writes "Activity · " and the count as two text nodes (#290) |
| Files changed · │ `{n}` | 변경된 파일 · │ `{n}` | GitHub plugin: the heading over a pull request's changed files: bb writes "Files changed · " and the count as two text nodes, then the additions and deletions (#290) |
| · │ `{n}` │ file | · 파일 │ `{n}`개 │ ∅ | GitHub plugin: a pull request's header, the change summary "+12 −3 · 1 file" after the additions and deletions: bb writes "· ", the count and " file" as three text nodes (#290) |
| · │ `{n}` │ file │ s | · 파일 │ `{n}`개 │ ∅ │ ∅ | GitHub plugin: a pull request's header, the change summary "+12 −3 · 5 files" after the additions and deletions: bb writes "· ", the count, " file" and "s" as four text nodes (#290) |
| \[…\] │ · other accounts preferred from │ `{n}` │ % | \[…\] │ · │ `{n}` │ %부터 다른 계정 우선 | Account Pooler: a usage window's line in an account's details dialog, under the window's bar: bb writes the usage ("42%" or "—", kept as written), then " ", "· other accounts preferred from ", the threshold and "%" as text nodes (#241); a window without a reset time |
| \[…\] │ · resets in `{n}`h `{n2}`m │ · other accounts preferred from │ `{n3}` │ % | \[…\] │ · `{n}`시간 `{n2}`분 후 초기화 │ · │ `{n3}` │ %부터 다른 계정 우선 | Account Pooler: a usage window's line in an account's details dialog, under the window's bar: bb writes the usage ("42%" or "—", kept as written), then " · resets in \<h\>h \<m\>m", " ", "· other accounts preferred from ", the threshold and "%" as text nodes (#241) |
| \[…\] │ · resets in `{n}`m │ · other accounts preferred from │ `{n2}` │ % | \[…\] │ · `{n}`분 후 초기화 │ · │ `{n2}` │ %부터 다른 계정 우선 | Account Pooler: a usage window's line in an account's details dialog, under the window's bar: bb writes the usage ("42%" or "—", kept as written), then " · resets in \<m\>m" (under an hour), " ", "· other accounts preferred from ", the threshold and "%" as text nodes (#241) |
| \[…\] │ · resets `{name}` │ · other accounts preferred from │ `{n}` │ % | \[…\] │ · 초기화: `{name}` │ · │ `{n}` │ %부터 다른 계정 우선 | Account Pooler: a usage window's line in an account's details dialog, under the window's bar: bb writes the usage ("42%" or "—", kept as written), then " · resets \<date\>" (a day or more away; the date in the browser's format, kept as written), " ", "· other accounts preferred from ", the threshold and "%" as text nodes (#241) |
| used │ just now | 마지막 사용: │ 방금 | Account Pooler: an account's row in the list, after its state: bb writes "used " and the time since the account was last used (\`zn\`: "just now", "\<n\> min ago", "\<n\>h ago", "\<n\>d ago") as two text nodes (#306); just now |
| used │ `{n}` min ago | 마지막 사용: │ `{n}`분 전 | Account Pooler: an account's row in the list, after its state: bb writes "used " and the time since the account was last used (\`zn\`: "just now", "\<n\> min ago", "\<n\>h ago", "\<n\>d ago") as two text nodes (#306); under an hour |
| used │ `{n}`h ago | 마지막 사용: │ `{n}`시간 전 | Account Pooler: an account's row in the list, after its state: bb writes "used " and the time since the account was last used (\`zn\`: "just now", "\<n\> min ago", "\<n\>h ago", "\<n\>d ago") as two text nodes (#306); under a day |
| used │ `{n}`d ago | 마지막 사용: │ `{n}`일 전 | Account Pooler: an account's row in the list, after its state: bb writes "used " and the time since the account was last used (\`zn\`: "just now", "\<n\> min ago", "\<n\>h ago", "\<n\>d ago") as two text nodes (#306); a day or more |
| Included with │ `{name}` plugin. | 포함 위치: │ “`{name}`” 플러그인. | skills plugin: the tooltip of a skill's "Included" badge, "Included with", the plugin's icon, then bb's words for the plugin's id and " plugin." (#245) |
| Included with │ `{name}` plugin, read by `{name2}`. | 포함 위치: │ “`{name}`” 플러그인, `{name2}`에서 읽음. | skills plugin: the tooltip of a shared skill's "Included" badge, "Included with", an icon, then the plugin and the providers that read the skill (#245) |
| This bb stays signed in to your bb account. Turn remote access on to reach it again │ at `{name}` │ . | 이 bb는 bb 계정에 로그인된 상태로 유지됩니다. 원격 액세스를 켜면 │ `{name}`에서 다시 접속할 수 있습니다 │ . | Settings → bb connect, remote access off: bb's sentence, the address of this bb, and the period are three text nodes |
| This bb stays signed in to your bb account. Turn remote access on to reach it again │ . | 이 bb는 bb 계정에 로그인된 상태로 유지됩니다. 원격 액세스를 켜면 다시 접속할 수 있습니다 │ . | Settings → bb connect, remote access off, before this bb has an address: the sentence and the period |
| Remote access uses your bb account. Once you sign in, this bb gets a private URL like │ \[…\] │ \[…\] │ . Your code and data stay on this machine. | 원격 액세스는 bb 계정을 사용합니다. 로그인하면 이 bb에 다음과 같은 비공개 URL이 부여됩니다: │ \[…\] │ \[…\] │ . 코드와 데이터는 이 머신에 그대로 남습니다. | Settings → bb connect, signed out: the sentence, then "you." and this server's domain in a code span, then the rest of the sentence; both stay as bb writes them |
| Sign out of │ \[…\] | 로그아웃: │ \[…\] | Settings → Plugins → bb harness: the button that confirms signing out; bb writes "Sign out of " and the provider's or the account's name as two text nodes, and the name stays as written |
| Signed in again to │ \[…\] | 다시 로그인함: │ \[…\] | Account Pooler: the heading after signing in to an account again; the account's label stays as written |
| Couldn't read changes in │ \[…\] │ : │ \[…\] | 변경 사항을 읽을 수 없음: │ \[…\] │ : │ \[…\] | Git panel: a repository whose changes bb could not read; the repository's label or path and the error stay as written |
| Connected │ \[…\] | 연결됨: │ \[…\] | Account Pooler: the heading after signing in to a new account; the account's label stays as written |
| You can revoke your phone’s access from the │ \[…\] │ dashboard. | 휴대폰의 액세스 권한은 │ \[…\] │ 대시보드에서 해지할 수 있습니다. | Settings → bb connect, a phone's pairing code: after "Each new code works once." (or "This code works once."), bb's sentence, the dashboard's host and "dashboard." are text nodes of one line; the host stays as written (#330) |
| Hub │ accepting │ · │ `{n}` │ in flight · used by │ \[…\] | 허브 │ 요청 수락 중 │ · │ `{n}`건 처리 중 │ · 사용 머신: │ \[…\] | Account Pooler, the pool's hub settings: the hub line "Hub accepting · \<n\> in flight · used by \<machines\>", six text nodes; the count and the machines' names stay as written, bb's " · refreshing…" after them is an exact key (#330) |
| Hub │ not accepting │ · │ `{n}` │ in flight · used by │ \[…\] | 허브 │ 요청 수락 안 함 │ · │ `{n}`건 처리 중 │ · 사용 머신: │ \[…\] | Account Pooler: the hub line when the hub does not accept requests; the count and the machines' names stay as written (#330) |
| Hub │ accepting │ · │ `{n}` │ in flight · used by │ no machines | 허브 │ 요청 수락 중 │ · │ `{n}`건 처리 중 │ · 사용 머신: │ 없음 | Account Pooler: the hub line before any machine uses the hub (bb writes "no machines" in the machines' place) (#330) |
| Hub │ not accepting │ · │ `{n}` │ in flight · used by │ no machines | 허브 │ 요청 수락 안 함 │ · │ `{n}`건 처리 중 │ · 사용 머신: │ 없음 | Account Pooler: the hub line when the hub does not accept requests and no machine uses it (#330) |
| Open the │ \[…\] │ sign-in page | ∅ │ \[…\] │ 로그인 페이지 열기 | Settings → Plugins → bb harness, signing in to a model provider: the link button "Open the \<provider\> sign-in page", three text nodes and an icon; the provider's name stays as written (#324) |
| Sends │ today at `{name}` | 보낼 시간: │ 오늘 `{name}` | send time dialog: the time a queued message sends, two text nodes (QueuedMessagesList \`Je\`), the time in the browser's format |
| Sends │ tomorrow at `{name}` | 보낼 시간: │ 내일 `{name}` | send time dialog: the time a queued message sends, two text nodes (QueuedMessagesList \`Je\`), the time in the browser's format |
| Sends │ `{name}` at `{name2}` | 보낼 시간: │ `{name}` `{name2}` | send time dialog: the time a queued message sends, two text nodes (QueuedMessagesList \`Je\`), the time in the browser's format; a later day's date, as the browser writes it |
| Always show │ \[…\] │ with | 항상 │ \[…\] │ 표시에 사용 | a directive's plugin menu (a portal outside the message): the heading over the plugins that can show it, the directive's name between bb's words (thread-detail \`dO\`) |
| `{n}` │ \[…\] │ `{n2}` │ agents | 에이전트 `{n}` │ \[…\] │ `{n2}` │ ∅ | the workflows plugin's card of a run above the composer (\`Mt\`) and in a message (\`Er\`): the count of the run's agents as four text nodes, the finished ones, "/", all of them and " agents" (#366); thread-detail's card writes it as one text, read by the template "{n}/{n2} agents" |
| `{n}`/`{n2}` agents · │ \[…\] │ elapsed | 에이전트 `{n}`/`{n2}` · │ \[…\] │ 경과 | the workflows plugin's panel of a run (\`Or\`), the line under the run's name while it runs: the count of its agents and " · " as one text, the time (a fixed slot, as bb writes it: "1m 34s"), a space and "elapsed" (#366) |
| `{n}`/`{n2}` agents · │ \[…\] │ total | 에이전트 `{n}`/`{n2}` · │ \[…\] │ 소요 | the workflows plugin's panel of a run (\`Or\`), the line under the run's name once it is over: the count of its agents and " · ", the run's whole time (a fixed slot), a space and "total" (#366) |
| `{n}`/`{n2}` agents · │ Not started | 에이전트 `{n}`/`{n2}` · │ 시작되지 않음 | the workflows plugin's panel of a run (\`Or\`), the line under the run's name before it starts: the count of its agents and " · ", then bb's "Not started" (#366) |
| `{n}` worktree │ found<br>`{n}` worktrees │ found | 찾은 워크트리: `{n}`개 │ ∅ | Storage \& retention: the summary of a machine's worktrees created outside BB (\`Xi\`): the count with its noun and " found" as two text nodes (#273) |
| `{n}` instance │ selected · │ \[…\]<br>`{n}` instances │ selected · │ \[…\] | 선택된 인스턴스: `{n}`개 │ · │ \[…\] | Storage \& retention: the BB development storage list's selection (\`nl\`): the count with its noun, " selected ·", a space and the size (a fixed slot, as bb writes it) as text nodes of one paragraph (#273) |
| After │ `{n}` day<br>After │ `{n}` days | ∅ │ `{n}`일 후 | Storage \& retention: an option of a retention policy's period (\`ao\`): "After " and the period (\`so\`: "1 day", "30 days") as two text nodes of the option and of the select's value (#273) |
| After │ `{n}` week<br>After │ `{n}` weeks | ∅ │ `{n}`주 후 | Storage \& retention: an option of a retention policy's period (\`ao\`): "After " and the period (\`so\`: "1 week", "30 weeks") as two text nodes of the option and of the select's value (#273) |
| After │ `{n}` year<br>After │ `{n}` years | ∅ │ `{n}`년 후 | Storage \& retention: an option of a retention policy's period (\`ao\`): "After " and the period (\`so\`: "1 year", "30 years") as two text nodes of the option and of the select's value (#273) |
| `{n}` checkout │ awaiting removal<br>`{n}` checkouts │ awaiting removal | 제거 대기 중인 작업 사본: `{n}`개 │ ∅ | Storage \& retention: the summary of a machine's leftover checkouts: the count with its noun, a space and "awaiting removal" as text nodes of one summary (#273) |
| Also linked to │ `{n}` other thread<br>Also linked to │ `{n}` other threads | 다른 연결된 스레드: │ `{n}`개 | Storage \& retention: a BB development instance linked to several threads (\`nl\`): "Also linked to", a space and the count of the others as text nodes of one paragraph (#273) |
| Create it │ inside `{name}` │ . | 폴더를 │ `{name}` 안에 만듭니다 │ . | Docs: the New folder dialog's description, "Create it", a space, "inside \<folder\>" or "at the vault root" and the period as text nodes of one paragraph (#273) |
| Create it │ at the vault root │ . | 폴더를 │ 보관소 루트에 만듭니다 │ . | Docs: the New folder dialog's description, "Create it", a space, "inside \<folder\>" or "at the vault root" and the period as text nodes of one paragraph (#273) |
| `{n}` │ PRs | PR │ `{n}`개 | GitHub PR Status: a thread row's count of pull requests (\`Os\`), the count, " PRs", and with failing checks " · ", their count and " failing" as text nodes (#273) |
| `{n}` │ PRs │ · │ `{n2}` │ failing | PR │ `{n}`개 │ · 실패 │ `{n2}`개 │ ∅ | GitHub PR Status: a thread row's count of pull requests (\`Os\`), the count, " PRs", and with failing checks " · ", their count and " failing" as text nodes (#273) |
| Revoke all ( │ \[…\] │ ) | 모두 해지 ( │ \[…\] │ ) | bb connect: the button that revokes every shared port of a machine (\`zn\`), "Revoke all (", the count and ")" as three text nodes after a spinner while it works; the count a fixed slot as bb writes it, its aria-label "Revoke all (3) shared ports on \<machine\>" a template (#413) |
| since │ \[…\] | 연결 시작: │ \[…\] | bb connect: the line under "Connected" (\`tl\`), "since " and the time or date in the browser's format (\`ja\`: toLocaleTimeString, toLocaleDateString) as two text nodes, the time a fixed slot; a third node " · 2 viewing remotely" after them is the template "· {n} viewing remotely" (#413) |
| Unavailable — │ unknown reason | 사용할 수 없음 — │ 알 수 없는 이유 | bb connect: a shared port without a URL (\`zn\`), "Unavailable —", a space and bb's fallback "unknown reason" as three text nodes; the reason translated with the row (#413) |
| Unavailable — │ Share URL has not been resolved yet. | 사용할 수 없음 — │ 공유 URL이 아직 확인되지 않았습니다. | bb connect: a shared port without a URL (\`zn\`), "Unavailable —", a space and the connect server's reason as three text nodes: its reason before the share's URL is known (\`seededListing\`, #421) |
| Unavailable — │ Host `{name}` was removed. Run \`bb connect unexpose `{n}` --host `{name2}`\` to prune this share. | 사용할 수 없음 — │ 호스트가 제거되었습니다: `{name}`. 이 공유를 정리하려면 다음을 실행하세요: \`bb connect unexpose `{n}` --host `{name2}`\` | bb connect: … the connect server's reason for a share of a removed machine (\`unavailableReason\`); the command as written (#421) |
| Unavailable — │ Cannot share port `{n}` from host "`{name}`" (`{name2}`): this host has no bb connect machine credential. Enroll it via Connect in Settings \> Machines. | 사용할 수 없음 — │ 포트를 공유할 수 없습니다(포트 `{n}`, 호스트 “`{name}`”, `{name2}`): 이 호스트에는 bb connect 머신 자격 증명이 없습니다. 설정 \> 머신의 Connect에서 등록하세요. | bb connect: … the connect server's reason for a machine without its credential (\`urlFor\`, #421) |
| Unavailable — │ Cannot share port `{n}` from host "`{name}`" (`{name2}`): this host is not connected right now. Bring the host online and try again. | 사용할 수 없음 — │ 포트를 공유할 수 없습니다(포트 `{n}`, 호스트 “`{name}`”, `{name2}`): 이 호스트는 지금 연결되어 있지 않습니다. 호스트를 온라인으로 전환한 뒤 다시 시도하세요. | bb connect: … the connect server's reason for a machine that is offline (\`urlFor\`, #421) |
| Unavailable — │ \[…\] | 사용할 수 없음 — │ \[…\] | bb connect: a shared port without a URL (\`zn\`), "Unavailable —", a space and the server's reason (its \`title\` too) as three text nodes; the reason stays as written (#413) |
| `{n}` │ plugins · | 플러그인 `{n}`개 │ · | Settings → Plugin marketplaces: a marketplace's line under its name (SettingsView \`ql\`), its plugin count and " plugins ·" as two text nodes before a space and its state (\`Kl\`: "Never refreshed", "Last refresh failed: …", "Disabled. …", each translated alone) (#375) |
| `{n}` │ plugins · │ Refreshed `{name}` | 플러그인 `{n}`개 │ · │ 마지막 새로 고침: `{name}` | Settings → Plugin marketplaces: a marketplace's line with its last refresh, "Refreshed" and the browser's date and time in one text node after the count; {name} is the date as the browser writes it (#375) |
| Open this │ \[…\] │ link? | 이 │ \[…\] │ 링크를 여시겠습니까? | the application link dialog (bb 0.52, ApplicationUrlDialogView): the dialog's title "Open this " + the link's scheme + " link?"; the scheme stays as written (#474) |
| Always allow │ \[…\] │ links for this BB site on this device | 이 기기에서 이 BB 사이트의 │ \[…\] │ 링크를 항상 허용 | the application link dialog (bb 0.52, ApplicationUrlDialogView): the checkbox's label "Always allow " + the link's scheme + " links for this BB site on this device"; the scheme stays as written (#474) |
| \[…\] │ is controlling this tab | \[…\] │ 제어 중 | a browser tab an agent controls (bb 0.52, BrowserTabDeck): the controller's label + " is controlling this tab", next to the buttons Stop and Take over, short since bb truncates it on a phone; the label stays as written (#474) |
| Browser Automation │ is controlling this tab | 브라우저 자동화 │ 제어 중 | a browser tab the Browser Automation plugin controls (bb 0.52, BrowserTabDeck; browser-automation's \`controllerLabel\`): the plugin's name as everywhere else + " is controlling this tab", short since bb truncates it on a phone (#474) |
| Your threads, settings and plugin data move to │ \[…\] │ . Every machine and app switches over when it's done, and the current server machine keeps running as a regular machine. | 스레드, 설정, 플러그인 데이터의 이전 대상: │ \[…\] │ . 완료되면 모든 머신과 앱이 전환되고, 현재 서버 머신은 일반 머신으로 계속 실행됩니다. | Settings → Machines → Move the server: the dialog's description "Your threads, settings and plugin data move to " + the machine's name + ". Every machine and app switches over …" (bb 0.52, MachineRenameDialog \`ee\`); the name stays as written (#474) |
| Machines and apps use this address to reach the server on │ \[…\] │ after the move. | 이전 후 머신과 앱은 이 주소로 │ \[…\] │ 의 서버에 접속합니다. | Settings → Machines → Move the server: the hint under the new address, "Machines and apps use this address to reach the server on " + the machine's name + " " + "after the move." (bb 0.52, MachineRenameDialog \`ne\`); the name stays as written (#474) |
| \[…\] │ . bb renames it to a backup folder next to it and never merges it. | \[…\] │ . bb는 이 폴더의 이름을 바꿔 옆에 백업 폴더로 두며 병합하지 않습니다. | Settings → Machines → Move the server, a folder of old bb data on the new machine: the option's description, the folder's size + ". bb renames it to a backup folder next to it and never merges it." (bb 0.52, MachineRenameDialog); the size stays as written (#474) |
| `{n}` B │ . bb renames it to a backup folder next to it and never merges it. | `{n}`B │ . bb는 이 폴더의 이름을 바꿔 옆에 백업 폴더로 두며 병합하지 않습니다. | Settings → Machines → Move the server, a folder of old bb data on the new machine: the option's description, the folder's size + ". bb renames it to a backup folder next to it and never merges it." (bb 0.52, MachineRenameDialog); the size's unit as the language writes it elsewhere ("{n} B") (#474) |
| `{n}` KB │ . bb renames it to a backup folder next to it and never merges it. | `{n}`KB │ . bb는 이 폴더의 이름을 바꿔 옆에 백업 폴더로 두며 병합하지 않습니다. | Settings → Machines → Move the server, a folder of old bb data on the new machine: the option's description, the folder's size + ". bb renames it to a backup folder next to it and never merges it." (bb 0.52, MachineRenameDialog); the size's unit as the language writes it elsewhere ("{n} KB") (#474) |
| `{n}` MB │ . bb renames it to a backup folder next to it and never merges it. | `{n}`MB │ . bb는 이 폴더의 이름을 바꿔 옆에 백업 폴더로 두며 병합하지 않습니다. | Settings → Machines → Move the server, a folder of old bb data on the new machine: the option's description, the folder's size + ". bb renames it to a backup folder next to it and never merges it." (bb 0.52, MachineRenameDialog); the size's unit as the language writes it elsewhere ("{n} MB") (#474) |
| `{n}` GB │ . bb renames it to a backup folder next to it and never merges it. | `{n}`GB │ . bb는 이 폴더의 이름을 바꿔 옆에 백업 폴더로 두며 병합하지 않습니다. | Settings → Machines → Move the server, a folder of old bb data on the new machine: the option's description, the folder's size + ". bb renames it to a backup folder next to it and never merges it." (bb 0.52, MachineRenameDialog); the size's unit as the language writes it elsewhere ("{n} GB") (#474) |
| `{n}` TB │ . bb renames it to a backup folder next to it and never merges it. | `{n}`TB │ . bb는 이 폴더의 이름을 바꿔 옆에 백업 폴더로 두며 병합하지 않습니다. | Settings → Machines → Move the server, a folder of old bb data on the new machine: the option's description, the folder's size + ". bb renames it to a backup folder next to it and never merges it." (bb 0.52, MachineRenameDialog); the size's unit as the language writes it elsewhere ("{n} TB") (#474) |
| On the server machine run │ \[…\] │ , or open Settings → Devices on a device that is already signed in, then enter the code. | 서버 머신에서 다음 명령을 실행하세요: │ \[…\] │ . 또는 이미 로그인한 기기에서 설정 → 기기를 연 다음 코드를 입력하세요. | the pairing screen (bb 0.52, PairingScreen): "On the server machine run " + the command \`bb access pair\` + ", or open Settings → Devices on a device that is already signed in, then enter the code."; the command stays as written (#474) |
| Forwarded to other machines using │ \[…\] │ . The primary machine uses its local Git authentication. | 다음 명령으로 다른 머신에 전달: │ \[…\] │ . 기본 머신은 로컬 Git 인증을 사용합니다. | Settings → Projects, a project's GitHub token: "Forwarded to other machines using" + " " + the command \`gh auth token --hostname \<host\>\` + ". The primary machine uses its local Git authentication." (bb 0.52, ProjectsSettingsSection); the command stays as written (#474) |
| · │ \[…\] │ from bb | · │ \[…\] │ bb에서 보냄 | a thread's queue of messages (bb 0.52, QueuedMessagesList): after "Queue", "· " + the count of bb's own queued messages + " from bb"; the count stays as written (#474) |
| Also from the CLI: │ \[…\] │ and │ \[…\] │ . | CLI에서도 가능: │ \[…\] │ 및 │ \[…\] │ . | Settings → Browser: "Also from the CLI: " + \`bb browser import-sources\` + " and" + " " + \`bb browser import-cookies\` + "." (bb 0.52, SettingsView); the commands stay as written (#474) |
| An https manifest URL, │ \[…\] │ , or │ \[…\] │ on the bb server’s machine. | HTTPS 매니페스트 URL, │ \[…\] │ , 또는 │ \[…\] │ (bb 서버 머신의 경로) | Settings → Plugin marketplaces → Add: the source field's hint "An https manifest URL, " + \`git:\<url\>\[@\<ref\>\]\` + ", or" + " " + \`path:\<directory\>\` + " on the bb server’s machine." (bb 0.52, SettingsView); the forms stay as written (#474) |
| Listed by │ \[…\] │ , a third-party marketplace that BB does not review. | 등록자: │ \[…\] │ (BB가 검토하지 않는 서드파티 마켓플레이스) | a plugin's page, its marketplace: "Listed by" + " " + the marketplace's name + ", a third-party marketplace that BB does not review." (bb 0.52, ToolsView); the name stays as written (#474) |
| Listed by │ \[…\] │ . BB does not review its plugins. | 등록자: │ \[…\] │ . BB는 이 마켓플레이스의 플러그인을 검토하지 않습니다. | a plugin's page, its marketplace when bb marks it official: "Listed by" + " " + the marketplace's name + ". BB does not review its plugins." (bb 0.52, ToolsView); the name stays as written (#474) |
| bb couldn’t activate │ \[…\] │ . It restored │ \[…\] │ and its data. | bb가 다음을 활성화하지 못했습니다: │ \[…\] │ . │ \[…\] │ 버전과 해당 데이터를 복원했습니다. | a plugin's page after a failed update: "bb couldn’t activate " + the plugin's name + ". It restored" + " " + the version + " and its data." (bb 0.52, ToolsView); the name and the version stay as written (#474) |
| Update │ \[…\] │ to │ \[…\] │ ? | 업데이트: │ \[…\] │ → │ \[…\] │ ? | a plugin's page, the update dialog's title: "Update " + the plugin's name + " to " + the version + "?" (bb 0.52, ToolsView); the name and the version stay as written (#474) |
| Keep using │ \[…\] │ and check again when a compatible plugin version is available. | ∅ │ \[…\] │ 버전을 계속 사용하고, 호환되는 플러그인 버전이 나오면 다시 확인하세요. | a plugin's page, an update that waits for a compatible version: "Keep using " + the version + " and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written (#474) |
| Opens these files in a plugin-provided viewer: │ \[…\] │ and files named │ \[…\] | 다음 파일을 플러그인이 제공하는 뷰어에서 엽니다: │ \[…\] │ 및 다음 이름의 파일: │ \[…\] | a plugin's page, the files it opens in its viewer: "Opens these files in a plugin-provided viewer:" + the extensions + "and files named" + the file names, each in a span of its own (bb 0.52, ToolsView); the extensions and the names stay as written (#474) |
| Switched from │ \[…\] │ to │ \[…\] | 전환: │ \[…\] │ → │ \[…\] | a thread's model fallback notice: "Switched from " + the model + " to" + " " + the model, after "Model fallback" (bb 0.52, thread-detail); the models stay as written (#474) |
| \[…\] │ / │ `{n}` │ tokens | \[…\] │ / │ `{n}` │ 토큰 | a thread's context window: the tokens used + " " + "/ " + the model's window + " tokens", both in en-US compact notation, lowercased ("12k / 200k", bb 0.52 thread-detail \`XG\`); the counts stay as written, the window picks the noun's form (#474) |
| \[…\] │ / │ `{n}`k │ tokens | \[…\] │ / │ `{n}`k │ 토큰 | a thread's context window: the tokens used + " " + "/ " + the model's window + " tokens", both in en-US compact notation, lowercased ("12k / 200k", bb 0.52 thread-detail \`XG\`); the counts stay as written, the window picks the noun's form (#474) |
| \[…\] │ / │ `{n}`m │ tokens | \[…\] │ / │ `{n}`m │ 토큰 | a thread's context window: the tokens used + " " + "/ " + the model's window + " tokens", both in en-US compact notation, lowercased ("12k / 200k", bb 0.52 thread-detail \`XG\`); the counts stay as written, the window picks the noun's form (#474) |
| \[…\] │ / │ `{n}`b │ tokens | \[…\] │ / │ `{n}`b │ 토큰 | a thread's context window: the tokens used + " " + "/ " + the model's window + " tokens", both in en-US compact notation, lowercased ("12k / 200k", bb 0.52 thread-detail \`XG\`); the counts stay as written, the window picks the noun's form (#474) |
| The plugin form crashed. │ Cancel │ to continue. | 플러그인 양식이 충돌했습니다. 계속하려면 │ “취소”를 누르세요. │ ∅ | a pending interaction whose plugin form crashed: "The plugin form crashed. " + bb's button label "Cancel" + " to continue.", above the button (bb 0.52, thread-detail); the label reads as the button's (#474) |
| The plugin form crashed. │ Stop turn │ to continue. | 플러그인 양식이 충돌했습니다. 계속하려면 │ “턴 중지”를 누르세요. │ ∅ | a pending interaction whose plugin form crashed: "The plugin form crashed. " + bb's button label "Stop turn" + " to continue.", above the button (bb 0.52, thread-detail); the label reads as the button's (#474) |
| The plugin form is unavailable. │ Cancel │ to continue. | 플러그인 양식을 사용할 수 없습니다. 계속하려면 │ “취소”를 누르세요. │ ∅ | a pending interaction whose plugin form is unavailable: "The plugin form is unavailable. " + bb's button label "Cancel" + " to continue.", above the button (bb 0.52, thread-detail); the label reads as the button's (#474) |
| The plugin form is unavailable. │ Stop turn │ to continue. | 플러그인 양식을 사용할 수 없습니다. 계속하려면 │ “턴 중지”를 누르세요. │ ∅ | a pending interaction whose plugin form is unavailable: "The plugin form is unavailable. " + bb's button label "Stop turn" + " to continue.", above the button (bb 0.52, thread-detail); the label reads as the button's (#474) |
| Browse │ \[…\] │ 's files and point at a checkout you already have. | ∅ │ \[…\] │ 의 파일을 찾아보고 이미 있는 작업 사본을 지정하세요. | New project, an existing folder on a machine: "Browse " + the machine's name + "'s files and point at a checkout you already have." (bb 0.52, root-compose); the name stays as written (#474) |
| Cloning onto │ \[…\] │ … This can take a while. | ∅ │ \[…\] │ 에 복제하는 중… 시간이 걸릴 수 있습니다. | New project, cloning the project onto a machine: "Cloning onto " + the machine's name + "… This can take a while." (bb 0.52, root-compose); the name stays as written (#474) |
| Set up │ \[…\] │ on │ \[…\] | 설정: │ \[…\] │ → │ \[…\] | New project, setting up a project on a machine: the dialog's title "Set up " + the project's name + " on " + the machine's name (bb 0.52, root-compose); the names stay as written (#474) |
| last seen │ just now | 마지막 접속: │ 방금 | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ `{n}`m ago | 마지막 접속: │ `{n}`분 전 | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ `{n}`h ago | 마지막 접속: │ `{n}`시간 전 | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ Yesterday | 마지막 접속: │ 어제 | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ `{n}`d ago | 마지막 접속: │ `{n}`일 전 | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ `{n}`w ago | 마지막 접속: │ `{n}`주 전 | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ \[…\] | 마지막 접속: │ \[…\] | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); a date the browser writes stays as written; worded as the template "last seen {label}" (#474) |
| `{n}` │ s timeout | 제한 시간 `{n}` │ 초 | Automations, a script's details: the timeout, the seconds + "s timeout" (bb 0.52, automations plugin) (#474) |
| `{n}` │ more │ argument │ not shown | 인수 `{n}`개 더 표시 안 함 │ ∅ │ ∅ │ ∅ | Codex, an approval card's arguments: the count + " more" + " " + "argument" + " " + "not shown" (bb 0.52, provider-codex plugin) (#474) |
| `{n}` │ more │ arguments │ not shown | 인수 `{n}`개 더 표시 안 함 │ ∅ │ ∅ │ ∅ | Codex, an approval card's arguments: the count + " more" + " " + "arguments" + " " + "not shown" (bb 0.52, provider-codex plugin) (#474) |
| Enable │ web │ notifications above to receive updates. | 위의 │ 웹 알림을 켜면 업데이트를 받을 수 있습니다. │ ∅ | Push notifications, Settings → Plugins: "Enable " + bb's channel "web" + " notifications above to receive updates." (bb 0.52, push-notifications plugin) (#474) |
| Enable │ desktop │ notifications above to receive updates. | 위의 │ 데스크톱 알림을 켜면 업데이트를 받을 수 있습니다. │ ∅ | Push notifications, Settings → Plugins: "Enable " + bb's channel "desktop" + " notifications above to receive updates." (bb 0.52, push-notifications plugin) (#474) |
| Disk space: │ \[…\] │ free of │ \[…\] | 디스크 공간: │ \[…\] │ 사용 가능 / │ \[…\] | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes stay as written (#474) |
| Disk space: │ `{n}` B │ free of │ `{n2}` B | 디스크 공간: │ `{n}`B │ 사용 가능 / │ `{n2}`B | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` B │ free of │ `{n2}` KB | 디스크 공간: │ `{n}`B │ 사용 가능 / │ `{n2}`KB | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` B │ free of │ `{n2}` MB | 디스크 공간: │ `{n}`B │ 사용 가능 / │ `{n2}`MB | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` B │ free of │ `{n2}` GB | 디스크 공간: │ `{n}`B │ 사용 가능 / │ `{n2}`GB | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` B │ free of │ `{n2}` TB | 디스크 공간: │ `{n}`B │ 사용 가능 / │ `{n2}`TB | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` KB │ free of │ `{n2}` KB | 디스크 공간: │ `{n}`KB │ 사용 가능 / │ `{n2}`KB | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` KB │ free of │ `{n2}` MB | 디스크 공간: │ `{n}`KB │ 사용 가능 / │ `{n2}`MB | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` KB │ free of │ `{n2}` GB | 디스크 공간: │ `{n}`KB │ 사용 가능 / │ `{n2}`GB | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` KB │ free of │ `{n2}` TB | 디스크 공간: │ `{n}`KB │ 사용 가능 / │ `{n2}`TB | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` MB │ free of │ `{n2}` MB | 디스크 공간: │ `{n}`MB │ 사용 가능 / │ `{n2}`MB | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` MB │ free of │ `{n2}` GB | 디스크 공간: │ `{n}`MB │ 사용 가능 / │ `{n2}`GB | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` MB │ free of │ `{n2}` TB | 디스크 공간: │ `{n}`MB │ 사용 가능 / │ `{n2}`TB | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` GB │ free of │ `{n2}` GB | 디스크 공간: │ `{n}`GB │ 사용 가능 / │ `{n2}`GB | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` GB │ free of │ `{n2}` TB | 디스크 공간: │ `{n}`GB │ 사용 가능 / │ `{n2}`TB | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Disk space: │ `{n}` TB │ free of │ `{n2}` TB | 디스크 공간: │ `{n}`TB │ 사용 가능 / │ `{n2}`TB | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes' units as the language writes them elsewhere ("{n} GB") (#474) |
| Active │ agents working now | 활성 │ 지금 작업 중인 에이전트 | Tasks, the Agents view's tab: "Active" + "agents working now", two spans (bb 0.52, tasks plugin) (#474) |
| Agent threads │ `{n}` │ working now | 에이전트 스레드 │ `{n}`개 │ 작업 중 | Tasks, a task's agent threads: "Agent threads" + the count + " working now" (bb 0.52, tasks plugin) (#474) |
| Task │ \[…\] │ was not found. | 작업을 찾을 수 없습니다: │ \[…\] │ ∅ | Tasks, a task that is not there: "Task " + the task's key + " was not found." (bb 0.52, tasks plugin); the key stays as written (#474) |
| Task │ \[…\] │ was created, but │ `{n}` │ attachment │ failed to upload. | 작업 │ \[…\] │ 생성 완료. 단, 첨부 파일 │ `{n}`개를 │ 업로드하지 못했습니다. │ ∅ | Tasks, a new task whose attachment did not upload: "Task " + the task's key + " was created, but " + the count + " attachment" + " failed to upload." (bb 0.52, tasks plugin); the key stays as written (#474) |
| Task │ \[…\] │ was created, but │ `{n}` │ attachment │ s │ failed to upload. | 작업 │ \[…\] │ 생성 완료. 단, 첨부 파일 │ `{n}`개를 │ 업로드하지 못했습니다. │ ∅ │ ∅ | Tasks, a new task whose attachment did not upload: "Task " + the task's key + " was created, but " + the count + " attachment" + "s" + " failed to upload." (bb 0.52, tasks plugin); the key stays as written (#474) |
| Sign in to │ \[…\] │ in the terminal. | 터미널에서 다음에 로그인하세요: │ \[…\] │ ∅ | the first run, an agent's sign-in: "Sign in to " + the agent's name + " in the terminal." (bb 0.52, OnboardingFirstRun \`bn\`); the name stays as written (#474) |
| Sign in to │ \[…\] │ in the terminal below. | 아래 터미널에서 다음에 로그인하세요: │ \[…\] │ ∅ | the first run, an agent's sign-in: "Sign in to " + the agent's name + " in the terminal below." (bb 0.52, OnboardingFirstRun \`bn\`); the name stays as written (#474) |
| Sign in │ on │ \[…\] │ , then paste the code it shows you. | ∅ │ ∅ │ \[…\] │ 에서 로그인한 다음 표시되는 코드를 붙여넣으세요. | the first run, an agent's sign-in in the browser: "Sign in " + "on " + the link with the sign-in page's host + ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`); the host stays as written (#474) |
| Sign in │ on │ \[…\] │ . | ∅ │ ∅ │ \[…\] │ 에서 로그인하세요. | the first run, an agent's sign-in in the browser: "Sign in " + "on " + the link with the sign-in page's host + "." (bb 0.52, OnboardingFirstRun \`bn\`); the host stays as written (#474) |
| Enter this code │ on │ \[…\] │ . | 이 코드를 │ ∅ │ \[…\] │ 에서 입력하세요. | the first run, an agent's sign-in with a code: "Enter this code " + "on " + the link with the sign-in page's host + "." (bb 0.52, OnboardingFirstRun \`bn\`); the host stays as written (#474) |
| Opens these files in a plugin-provided viewer: │ named │ \[…\] | 다음 이름의 파일을 플러그인이 제공하는 뷰어에서 엽니다: │ ∅ │ \[…\] | a plugin's page, the files it opens in its viewer when it names files only: "Opens these files in a plugin-provided viewer:" + "named" + the file names, each in a span of its own (bb 0.52, ToolsView); the names stay as written (#474) |
| Manage │ labels, presets, folders | 관리 │ 레이블, 프리셋, 폴더 | Tasks, the Agents view's tab: "Manage" + "labels, presets, folders", two spans (bb 0.52, tasks plugin) (#474) |
| MCP in │ this project | 이 │ 프로젝트의 MCP | MCP connections, a project's heading for screen readers without the project's name: "MCP in " + bb's "this project" (bb 0.52, mcp-gateway plugin) (#474) |
| Branch from: │ default | 분기 기준: │ 기본값 | the composer's worktree chip (bb 0.52, environment-git-worktree plugin): "Branch from:" + bb's own "default" in place of a branch's name, two spans in the chip's button (#474) |
| Reuse: │ default | 재사용: │ 기본값 | the composer's worktree chip (bb 0.52, environment-git-worktree plugin): "Reuse:" + bb's own "default" in place of a branch's name, two spans in the chip's button (#474) |
| `{name}` isn’t compatible with this bb. │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | `{name}` 버전은 이 bb와 호환되지 않습니다. │ \[…\] │ 버전이 설치된 상태로 유지됩니다. 이 버전을 계속 사용하고, 호환되는 플러그인 버전이 나오면 다시 확인하세요. | a plugin's page, an update that bb blocks: bb's reason ("the version bb blocks, when the server gives no reason") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |
| Requires bb `{name}`, running bb is `{name2}`. │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | 필요한 bb: `{name}`, 실행 중인 bb: `{name2}`. │ \[…\] │ 버전이 설치된 상태로 유지됩니다. 이 버전을 계속 사용하고, 호환되는 플러그인 버전이 나오면 다시 확인하세요. | a plugin's page, an update that bb blocks: bb's reason ("the plugin's engines.bb") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |
| Requires bb plugin SDK `{name}`, running SDK is `{name2}`. │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | 필요한 bb 플러그인 SDK: `{name}`, 실행 중인 SDK: `{name2}`. │ \[…\] │ 버전이 설치된 상태로 유지됩니다. 이 버전을 계속 사용하고, 호환되는 플러그인 버전이 나오면 다시 확인하세요. | a plugin's page, an update that bb blocks: bb's reason ("the plugin's engines.bbPluginSdk") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |
| Declares invalid engines.bb range "`{name}`". │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | 잘못된 engines.bb 범위를 선언했습니다: "`{name}`". │ \[…\] │ 버전이 설치된 상태로 유지됩니다. 이 버전을 계속 사용하고, 호환되는 플러그인 버전이 나오면 다시 확인하세요. | a plugin's page, an update that bb blocks: bb's reason ("an invalid engines.bb") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |
| Declares invalid engines.bbPluginSdk range "`{name}`". │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | 잘못된 engines.bbPluginSdk 범위를 선언했습니다: "`{name}`". │ \[…\] │ 버전이 설치된 상태로 유지됩니다. 이 버전을 계속 사용하고, 호환되는 플러그인 버전이 나오면 다시 확인하세요. | a plugin's page, an update that bb blocks: bb's reason ("an invalid engines.bbPluginSdk") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |

## Window titles

The title of bb's window or browser tab (`dict/ko/titles.json`). An
entry holds on one screen of bb, named by its address (`:pluginId` stands
for any one part, `*` for anything below; `!shelf` means without the
search parameter `shelf`, `view=installed` with that value). `{name}`
is the name of a plugin, a skill or an automation and stays as bb writes
it. On any other screen the title stays English: the title of a thread's
screen is the thread's title, which is never translated.

| English | Screen | Translation | Note |
|---|---|---|---|
| Settings | `/settings/*` | 설정 | every settings page up to bb 0.51; bb 0.52 names the section, plugin, project or machine first (the entries below) |
| General · Settings | `/settings` | 일반 · 설정 | bb 0.52: the settings page opens on its General section |
| General · Settings | `/settings/general` | 일반 · 설정 | bb 0.52: the General section of the settings |
| Providers · Settings | `/settings/providers` | 공급자 · 설정 | bb 0.52: the Providers section of the settings |
| AI services · Settings | `/settings/ai-services` | AI 서비스 · 설정 | bb 0.52: the AI services section of the settings |
| Appearance · Settings | `/settings/appearance` | 모양 · 설정 | bb 0.52: the Appearance section of the settings |
| Keyboard · Settings | `/settings/keyboard` | 키보드 · 설정 | bb 0.52: the Keyboard section of the settings |
| Browser · Settings | `/settings/browser` | 브라우저 · 설정 | bb 0.52: the Browser section of the settings |
| Files · Settings | `/settings/files` | 파일 · 설정 | bb 0.52: the Files section of the settings |
| Projects · Settings | `/settings/projects` | 프로젝트 · 설정 | bb 0.52: the Projects section of the settings |
| Machines · Settings | `/settings/machines` | 머신 · 설정 | bb 0.52: the Machines section of the settings |
| Mobile · Settings | `/settings/mobile` | 모바일 · 설정 | bb 0.52: the Mobile section of the settings |
| Devices · Settings | `/settings/devices` | 기기 · 설정 | bb 0.52: the Devices section of the settings |
| Environment variables · Settings | `/settings/environment-variables` | 환경 변수 · 설정 | bb 0.52: the Environment variables section of the settings |
| Updates · Settings | `/settings/updates` | 업데이트 · 설정 | bb 0.52: the Updates section of the settings |
| Installed plugins · Settings | `/settings/plugins` | 설치된 플러그인 · 설정 | bb 0.52: the Installed plugins section of the settings |
| Plugin marketplaces · Settings | `/settings/marketplaces` | 플러그인 마켓플레이스 · 설정 | bb 0.52: the Plugin marketplaces section of the settings |
| Experiments · Settings | `/settings/experiments` | 실험 기능 · 설정 | bb 0.52: the Experiments section of the settings |
| Help \& community · Settings | `/settings/community` | 도움말 및 커뮤니티 · 설정 | bb 0.52: the Help \& community section of the settings |
| Archived threads · Settings | `/settings/archived` | 보관된 스레드 · 설정 | bb 0.52: the Archived threads section of the settings |
| {label} · Settings | `/settings/plugins/:pluginId` | {label} · 설정 | bb 0.52: a built-in plugin's settings (also /settings/usage, which bb redirects here): its name as the glossary has it; a third-party plugin's name, or a name that is no label, keeps the entry {name} · Settings |
| `{name}` · Settings | `/settings/plugins/:pluginId` | `{name}` · 설정 | bb 0.52: a plugin's settings: the plugin's name |
| `{name}` · Settings | `/settings/projects/:projectId` | `{name}` · 설정 | bb 0.52: a project's settings: the project's name, kept as it is |
| `{name}` · Settings | `/settings/machines/:hostId` | `{name}` · 설정 | bb 0.52: a machine's settings: the machine's name, kept as it is |
| Browse · Plugins | `/plugins !shelf` | 찾아보기 · 플러그인 | the plugin catalog; a ?shelf= collection puts its own name first |
| Installed · Plugins | `/plugins !shelf` | 설치됨 · 플러그인 | the installed plugins (?view=installed); a ?shelf= collection puts its own name first |
| Create a plugin · Plugins | `/plugins !shelf` | 플러그인 만들기 · 플러그인 | ?view=create; a ?shelf= collection puts its own name first |
| {label} · Plugins | `/plugins` | {label} · 플러그인 | a catalog shelf (?shelf=): a category or collection, translated as the page translates it; one that is none of bb's labels (a third-party marketplace's own category) keeps the whole title English |
| {label} · Plugins | `/plugins/:pluginId` | {label} · 플러그인 | a built-in plugin's page: its name as the glossary has it; a third-party plugin's name, or a name that is no label, keeps the entry {name} · Plugins |
| `{name}` · Plugins | `/plugins/:pluginId` | `{name}` · 플러그인 | a plugin's page: its name, or its id when bb does not know it |
| Browse · Skills | `/skills !shelf` | 찾아보기 · 스킬 | the skill catalog; a ?shelf= collection puts its own name first |
| Browse · Skills | `/skills/registry !shelf` | 찾아보기 · 스킬 | the skill catalog; a ?shelf= collection puts its own name first |
| My skills · Skills | `/skills !shelf` | 내 스킬 · 스킬 | the skill library (?view=library); a ?shelf= collection puts its own name first |
| `{name}` · Skills | `/skills/library/:skillId` | `{name}` · 스킬 | a skill of the library: its name |
| `{name}` · Skills | `/skills/registry/:registrySkillId` | `{name}` · 스킬 | a skill of the catalog: its name |
| Browse · Skills | `/plugins/bb--skills/library` | 찾아보기 · 스킬 | bb 0.52: the skill catalog, the Skills plugin's panel (bb 0.52 sends /skills and /extensions/skills here) |
| Browse · Skills | `/plugins/bb--skills/library/registry` | 찾아보기 · 스킬 | bb 0.52: the skill catalog, the Skills plugin's panel |
| My skills · Skills | `/plugins/bb--skills/library/my-skills` | 내 스킬 · 스킬 | bb 0.52: the skill library, the Skills plugin's panel |
| `{name}` · Skills | `/plugins/bb--skills/library/skill/:skillId` | `{name}` · 스킬 | bb 0.52: a skill of the library: its name |
| `{name}` · Skills | `/plugins/bb--skills/library/registry/:registrySkillId` | `{name}` · 스킬 | bb 0.52: a skill of the catalog: its name |
| Installed · Automations | `/plugins/automations/automations` | 설치됨 · 자동화 | the Automations panel |
| Browse · Automations | `/plugins/automations/automations/browse` | 찾아보기 · 자동화 | the Automations panel, catalog |
| `{name}` · Automations | `/plugins/automations/automations/:projectId/:automationId` | `{name}` · 자동화 | an automation, also in its editor: its name, or its id while it loads |
| `{name}` · Automations | `/plugins/automations/automations/:projectId/:automationId/edit` | `{name}` · 자동화 | an automation, also in its editor: its name, or its id while it loads |
| Storage \& retention | `/plugins/bb--storage-retention/storage/*` | 저장 공간 및 보존 | the panel of the experimental Storage \& retention plugin |
