# Brazilian Portuguese glossary for bb

Fixed terminology: one English term = one Portuguese equivalent across the
whole interface. Language code `pt-BR` (directory `dict/pt-BR/`, dictionary
field `"pt-BR"`). Browsers sending `pt-BR` (any case, `_` or `-`, with or
without extensions such as `pt-BR-u-nu-latn`, also `pt-Latn-BR`) get this
dictionary on Automatic. A bare `pt` and every other region (`pt-PT`,
`pt-AO`, `pt-MZ`, …) do not: European and African Portuguese are out of
scope, and `pt` alone is what a European browser lists after `pt-PT`.

Translated from the English source strings. The other dictionaries were read
only to see where and how a string is used; Portuguese terms and word order
are this glossary's own. Terminology decisions are listed under "Decisions" at
the end. The dictionary awaits a review by a native speaker.

## Variant

**Brazilian Portuguese** as Brazilian software writes it (Windows, Android,
Google, GitHub Docs in pt-BR), spelled by the 1990 orthographic agreement as
used in Brazil. Where Brazil and Portugal differ, **the Brazilian word wins**:

| English | pt-BR (used) | pt-PT (never) |
|---|---|---|
| file | arquivo | ficheiro |
| user | usuário | utilizador |
| team | time, equipe | equipa |
| screen | tela | ecrã |
| phone | celular | telemóvel |
| save | salvar | guardar |
| delete | excluir | eliminar, apagar |
| manage | gerenciar | gerir |
| download | baixar | transferir |
| log (noun) | registro | registo |
| contact | contato | contacto |
| app | o app (masculine) | a app |
| loading | Carregando… (gerund) | A carregar… |

Spelling follows Brazil: «econômico», «anônimo», «gênero» (circumflex where
Portugal writes an acute accent), «fato», «ação», «ótimo». Unstressed object
pronouns go before the verb, as Brazilians write: «Não foi possível se
conectar», «Ela se fecha sozinha».

## Core terms

| English | Portuguese | Note |
|---|---|---|
| thread | conversa | a conversa, as conversas; see Decisions |
| new thread | nova conversa | the button "New thread" → «Nova conversa» |
| New (the divider above unread messages in a thread; `context.json`) | Novas | agrees with the aria-label «Novas mensagens»; elsewhere "New" stays «Novo» |
| child thread / parent thread | conversa filha / conversa mãe | the bare key "Parent" is «Mãe» |
| parent, same env (a thread's relation badge in the composer's mention menu, beside "child thread", "same parent", "same environment"; "same env" its short word in a narrow menu, #302) | conversa mãe; mesmo ambiente | lowercase like «conversa filha»; no common short form of «ambiente» |
| Tasks: <item>, Docs: <item>, GitHub issues: <item>, GitHub pull requests: <item> (the hint of a built-in plugin's item in the composer's mention menu, its provider's label as the group's heading reads it; a third-party provider's label and hint stay as written; bb's Tasks item's subtitle "<tracker project> · <status>" reads the status, #312) | Tarefas: …, Documentos: …, Issues do GitHub: …, Pull requests do GitHub: … | the heading's words and the colon of «Projeto: …»; the item and the tracker project as written, the status by its entry |
| conversation | conversa | the same word: in bb a thread is a conversation |
| side chat | chat lateral | also the plugin name |
| turn | turno | «este turno», «turno do agente» |
| session (a provider session) | sessão | |
| project | projeto | |
| environment | ambiente | |
| worktree | worktree | masculine: «o worktree», «os worktrees»; see Decisions |
| workspace | espaço de trabalho | |
| checkout (noun: a project's copy on a machine) | cópia local | the Git verb is «mudar para»; the bare label "Checkout" stays English: one key names both the branch picker's branch-switch item and the HEAD row of the Git panel |
| machine | máquina | |
| host | host | |
| server | servidor | |
| provider | provedor | Claude Code, Codex, Pi |
| model | modelo | |
| reasoning | raciocínio | |
| effort (reasoning effort) | esforço | «nível de esforço» where there is room |
| thinking (indicator) | Pensando | |
| plugin | plugin | o plugin, os plugins |
| marketplace | marketplace | o marketplace |
| skill | habilidade | as in Claude's Brazilian interface |
| prompt | prompt | o prompt |
| tool | ferramenta | |
| agent | agente | |
| subagent | subagente | |
| proxy | proxy | |
| settings | Ajustes | short, as Apple's pt-BR; see Decisions |
| automation | automação | a scheduled agent or script run |
| workflow | fluxo de trabalho | plugin name «Fluxos de trabalho»; «fluxos» alone in a tight label |
| memory (agent memory) | memória | RAM is also «memória» |
| terminal | terminal | o terminal |
| filesystem | sistema de arquivos | |
| fold / unfold (the Monaco editor's commands, as in VS Code; "Monaco: " stays) | dobrar / desdobrar | |
| snapshot (of a sandbox or a filesystem) | snapshot | o snapshot |
| compute (a cloud machine's running resource) | recursos computacionais | plural: «encerrar os recursos computacionais» |
| panel / pane | painel | |
| sidebar | barra lateral | |
| footer (sidebar footer) | rodapé | |
| composer | caixa de mensagem | the message box |
| timeline | histórico | |
| attachment | anexo | |
| goal | objetivo | |
| plan | plano | the permission mode and a plan the agent writes |
| permission mode | modo de permissão | |
| usage | uso | "usage limits" → «limites de uso» |
| limit | limite | |
| steer (a running turn) | guiar | the button "Steer" → «Guiar» |
| follow-up | continuação | a message that runs when the agent stops |
| handoff | transferência | |
| queue / queued message | fila / mensagem na fila | |
| toast / notification | notificação | |
| archive / unarchive | arquivar / desarquivar | |
| pin / unpin | fixar / desafixar | |
| server move | mudança de servidor | |
| desktop app | app para desktop | |
| Desktop (bare label: the desktop-app badge and Web/Desktop labels in Settings → Keyboard, the Updates card title, the machine type in machine settings) | Desktop | one value for both meanings; awaiting a native speaker's look |
| Laptop, Cloud (machine types in Settings → Machines → a machine → Machine type, next to Desktop and Server) | Notebook, Nuvem | «notebook» is the Brazilian word for a laptop |
| mobile app | app para celular | |
| safe mode (plugins) | modo seguro | |
| Default (an option) | Padrão | also the adjective: «branch padrão» |
| System default | Do sistema | |
| Automatic (…) (a file viewer option) | Auto (…) | |
| preset | predefinição | |
| remote access | acesso remoto | |
| pairing / pair | pareamento / parear | as Brazilian Bluetooth settings say |
| "paired <time>", "last seen <time>" in a machine's status line | «pareada há 2 min», «última conexão há 3 h» | máquina is feminine; "Yesterday" reads «ontem» inside the line |
| "<n> to fix" (Provider CLIs badge of a machine) | «2 para corrigir» | |
| approve / approval | aprovar / aprovação | |
| compact (context) | compactar | |
| sandbox | sandbox | o sandbox |
| secret | segredo | |
| vault (Docs plugin) | cofre | |
| route (how machines reach the server) | rota | |
| warm worktrees (set up ahead of time) | worktrees prontos | the separate badge suffix "warm" after a number → «de reserva», the same for one and many |
| cold storage (archived threads moved to files) | armazenamento frio | |
| thread outline | índice da conversa | |
| section (a group in the sidebar, "Collapse … section") | seção | |
| Home (the start page, first button of the navigation rail) | Início | |
| needs attention (a child thread's status after its title, coordinator's timeline) | precisa de atenção; also “terminou”, “falhou”, “foi interrompida”, “foi atribuída a você”, “atribuição removida” | |
| rail (strip beside the conversation) | faixa | |
| directive (Markdown) | diretiva | |
| instructions | instruções | "Custom instructions" → «Instruções próprias» |
| tailnet | tailnet | |
| account | conta | |
| pool (the Account Pooler's pool of accounts) | pool | o pool: «Nenhuma conta no pool», «Cada máquina acessa o pool…» |
| quota (a provider's usage quota) | cota | «cota semanal»; the Account Pooler's option "Expiring quota first" is «Cota a expirar» (a select of 110 px) |
| account selection (the Account Pooler's strategies, a select of 110 px) | Até o limite, Voltar à primeira, Dividir carga, Cota a expirar | "Stay until limit", "Back to first", "Spread load", "Expiring quota first"; the longest, «Voltar à primeira», is about 100 px at bb's 12 px |
| token (a machine's token to the pool); Rotate | token; «Renovar» | the old token keeps working ten minutes |
| failover; metered fallback (an API key the pool uses last) | failover («ordem de failover»); «reserva paga por uso» | |
| threshold | limiar | «Limiar de troca de cota» |
| subscription (a provider's plan) | assinatura | «Conectado com assinatura» |
| model provider (bb harness) | provedor de modelos | |
| run (of an automation) | execução | "Runs" → «Execuções», "Run now" → «Executar agora», "Next run" → «Próxima execução» |
| template (an automation template) | template | «modelo» is the AI model |
| expose (a port, bb connect) | expor | «Expor uma porta» |
| sign in / sign out | entrar / sair | «fazer login» in running text where it reads better |
| repository | repositório | |
| phone | celular | |
| folder / directory | pasta / diretório | |
| browser | navegador | |
| editor | editor | |
| file | arquivo | |
| app | app | o app, os apps |
| string (this plugin's own interface) | string | a string, as strings |
| device (a browser, phone or computer signed in to this bb) | dispositivo | |
| sign-in (noun; device sign-in) | login; «Dispositivos conectados» | |
| Require sign-in (the switch in Settings → Devices) | Exigir login | |
| revoke (a signed-in device) | revogar | |
| MCP connection (an MCP server connected to bb) | conexão MCP | |
| header (HTTP request header) | cabeçalho | |
| switches (an MCP connection's on/off switches for projects and threads; the remove card's "Also deleted", #427) | suas chaves de ativação | |
| script (bb harness, background script) | script; «Script em segundo plano» | |
| gateway (MCP gateway) | gateway (o gateway) | |
| Early access (tag after a plugin name) | Acesso prévio | short: the tag shares the settings sidebar row with the plugin name; the full «Acesso antecipado» stays in the plugin name |

## Permission and session modes

The composer's mode button. A narrow composer shows a mode's compact label
(`data-promptbox-compact-label`), which keeps the word of the full one.

| English | Portuguese |
|---|---|
| Default | Padrão |
| Plan | Plano |
| Accept Edits; Edits (its compact label) | Aceitar edições; «Edições» |
| Approve for me | Aprove por mim |
| Full Access | Acesso total |
| Bypass Permissions | Ignorar permissões |
| Build (a provider's session mode next to Plan, OpenCode's default agent; "Session Mode: Build") | Build, as OpenCode's Brazilian docs name the agent («Agente Build») and the loanword a build reads elsewhere («saídas de build»); «Modo da sessão: Build», «Modo da sessão: Plano» |
| Session Mode (the mode button's hint) | Modo da sessão; a mode bb shows lowercase as the provider wrote it ("Session Mode: build") and one without a word of ours ("Code") stay as written |

## Git and VCS

Git's nouns stay English, as Brazilian developers say them and as GitHub's
Brazilian documentation writes them; merge is Portuguese («mesclar»).

| English | Portuguese |
|---|---|
| commit (noun) | commit (o commit, os commits) |
| commit (verb) | fazer commit |
| branch | branch (a branch, as branches) |
| merge (noun) | mesclagem |
| merge (verb) | mesclar |
| merge base | base de mesclagem |
| Merge base (the label) | Branch base: one key names the composer's chip and the thread-details row with the branch a checkout is compared against; «Base de mesclagem» is clipped in the thread-details label column (#156). Sentences keep «base de mesclagem» |
| diff | diff (in running text often «alterações») |
| pull request | pull request (o pull request; short: PR) |
| fork (verb) | fazer fork |
| stash | stash |
| rebase | rebase |
| checkout (verb) | mudar para; the branch picker's "Checkout:" is «Mudar para:» |
| staged / unstaged | preparadas / não preparadas (alterações) |
| remote | remoto |
| upstream | upstream |
| push / pull | push / pull (fazer push, fazer pull) |
| uncommitted | sem commit |
| committed (changes) | com commit |
| untracked | não rastreado |
| ahead / behind (a branch against its merge base); even with | À frente / Atrás; in the Git status row of the thread details «2 à frente de main», «2 à frente e 1 atrás de main», «Em dia com main» |
| unified / split (the diff view) | Unificado / Dividido |
| whitespace | espaços em branco |

## Actions (buttons: infinitive, no period)

Buttons and menu items use the infinitive, as Windows, Android and Google
write them in Brazil: «Excluir», «Criar conversa».

| English | Portuguese |
|---|---|
| Send | Enviar |
| Stop | Parar |
| Retry | Tentar de novo |
| Cancel | Cancelar |
| Discard (changes) | Descartar; never «Cancelar», which is Cancel in the same dialog |
| Close | Fechar |
| Delete | Excluir |
| Remove | Remover (from a list) |
| Rename | Renomear |
| Edit | Editar |
| Copy | Copiar |
| Save | Salvar |
| Open | Abrir |
| Create | Criar |
| Add | Adicionar |
| Update | Atualizar |
| Install | Instalar |
| Uninstall | Desinstalar |
| Enable | Ativar |
| Disable | Desativar |
| Archive | Arquivar |
| Unarchive | Desarquivar |
| Pin | Fixar |
| Unpin | Desafixar |
| Search | Buscar |
| Loading… | Carregando… |
| Done | Concluído; «Pronto» on a button that closes a dialog |
| Failed | Falhou |
| Running | Em execução |
| Idle | Ocioso |
| Unread | Não lidas |
| Unread thread failed / succeeded | A conversa não lida falhou / A conversa não lida foi concluída com sucesso: the status of a finished run the user has not seen yet, a sentence like the other status rows («A conversa falhou»), never the mark-unread action («Marcar como não lida») |

## Plugin names

Built-in plugins named after what they do are translated, like any other
label. Product names stay English. Inside a sentence a translated plugin name
goes in “” quotes, so it is not read as a common noun: «Excluir “Memória”».
A sentence uses exactly the name the plugin itself shows.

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

| English | Portuguese |
|---|---|
| ACP providers | Provedores ACP |
| Agent Annotations | Anotações do agente |
| Ask User Question | Perguntar ao usuário |
| Automations | Automações |
| Browser Automation | Automação do navegador |
| Claude Code provider | Provedor Claude Code |
| Codex provider | Provedor Codex |
| Concurrency limit | Limite de concorrência |
| Custom instructions | Instruções próprias |
| Docs | Documentos |
| Drafts | Rascunhos |
| File Editor | Editor de arquivos |
| GitHub PR Status | Status de PR no GitHub |
| GitHub Star | Estrela no GitHub |
| Inline visualizations | Visualizações embutidas |
| Keep Awake | Manter acordado |
| Memory | Memória |
| PDF preview | Prévia de PDF |
| Personal workspace | Espaço pessoal |
| Pi provider | Provedor Pi |
| Plugin API Tester | Testador da API de plugins |
| Project checkout | Cópia do projeto |
| Prompt Library | Biblioteca de prompts |
| Provider retry | Nova tentativa do provedor |
| Provider usage | Uso de provedores |
| Remote access | Acesso remoto |
| Secrets | Segredos |
| Server switcher | Seletor de servidor |
| Side chat | Chat lateral |
| Storage & retention | Armazenamento e retenção |
| Tasks | Tarefas |
| Theme Preview | Prévia do tema |
| Workflows | Fluxos de trabalho |
| Worktree | Worktree |
| Bulk reply | Resposta em massa |
| MCP connections | Conexões MCP |
| Personal folder (formerly Personal workspace) | Pasta pessoal |

Kept in English (product names): bb account, bb cloud AI, bb connect, bb harness,
Account Pooler, BB guide, Plugin Guide, Modal Sandbox, BB Official, Tailscale
(and Tailscale Serve, Funnel, MagicDNS). Only a tag next to a product name is
translated: «Modal Sandbox [Experimental]». Third-party plugin names stay as
they are.

The settings section of this plugin keeps the English word so a lost user
finds it: «Idioma · Language» (`languageWord` in `src/messages.ts`).

## Status lines

Tool activity in the timeline ("Loaded skill", "Viewed image") reports what
happened, so it is a short participle phrase: «Habilidade carregada»,
«Imagem vista», «Agentes aguardados». A bare verb that bb puts in front of
a value ("Ran", "Thought", "Worked for") takes the preterite without a
subject, as Brazilian chat apps write it: «Executou», «Pensou», «Trabalhou
por».

## Typography

1. **Quotes** are “”, nested ‘’: «Excluir “Memória”». No «» (that is
   European usage).
2. **Accents** are always written, on capitals too: «É», «Área».
3. **Numbers:** the plugin never formats numbers itself; a decimal comma or a
   thousands separator is bb's business.
4. **Ellipsis:** keep the single `…` of the original («Carregando…»).
5. **Keys, shortcuts, file names, commands and code** in backticks stay as
   they are: «Execute `codex login` na máquina.»
6. **A placeholder that shows an input format shows what bb accepts.** The
   Memory tags field splits on ",", lowercases each tag and accepts only
   ASCII tags (`a-z`, `0-9`, `.`, `_`, `-`), so its placeholder is
   «trabalho, teste»:
   no accents and no spaces inside a tag, which rule 2 would otherwise ask
   for («separado, por vírgula» cannot be saved as tags).

## Rules

1. **Do not translate proper names:** BB, bb, Codex, Claude Code, Claude,
   Cursor, Amp, Pi, GitHub, GitLab, Linear, Jira, Git, npm, ntfy, Ghostty,
   Mermaid, Tailwind, Markdown, JSON, SQLite, macOS, Linux, Windows, MCP,
   ACP, API, CLI, SSH, URL.
2. **Sentence case:** capitalize the first word only («Nova conversa», not
   «Nova Conversa»), as Brazilian software writes titles.
3. **Buttons and menu items use the infinitive** («Excluir»), not a noun
   («Exclusão»). Headings and section names are nouns.
4. **Keep the original's trailing characters:** `…`, `:`, `?`, `!`, arrows.
5. **Headings have no trailing period.** Full-sentence hints keep the period
   if the original has one.
6. **Shorter than the original or about the same.** Portuguese runs about
   20–30 % longer than English, and a string lives in a narrow button,
   sidebar row or the 390px phone layout. Drop words the context makes
   obvious («Criar» rather than «Criar nova conversa» inside the thread
   menu), drop articles in labels («Excluir conversa», not «Excluir a
   conversa») and prefer the shorter of two correct words («Ajustes»,
   «app», «Buscar», «Padrão»).
7. **aria-label and tooltip** are translated the same way as the visible
   label of the same action.
8. **Do not guess:** if a string is a code fragment, an icon name, a file
   path, a technical identifier, or its meaning is unclear without context,
   leave `pt-BR` empty. An empty value is safe: the string stays English. A
   word that is the same in Portuguese (Plugins, Terminal, Status, Total) is
   written as is; the build leaves it out of the dictionary and the review
   sheet marks it *same as English*.
9. **«Você», or impersonal.** Prefer impersonal phrasing («Não foi possível
   excluir», «É preciso entrar») and the passive with «se» («Será atualizado
   ao reiniciar»). When the original is an imperative addressed to the user,
   use the «você» imperative: «Escolha um projeto», «Execute `claude` na
   máquina». The possessive is «seu/sua». Never «tu» forms («escolhe»,
   «teu»), never «o senhor», never «vós».
10. **Plugin names:** descriptive names of built-in plugins are translated,
    product names are not (see "Plugin names").
11. **Gender agreement** follows the noun: «Conversa arquivada», «Máquina
    offline», «Plugin desativado». Loanwords are masculine (o plugin, o
    worktree, o commit, o prompt, o app, o pull request) except «a branch»
    and «a string».
12. **Gerund for ongoing actions**, as Brazil writes it: «Carregando…»,
    «Executando», «Conectando…». Never «a carregar».

## Templates (patterns.json)

Labels with a number or a name filled in go to `dict/pt-BR/patterns.json`;
the format is described in the README ("Templates with numbers and names").

1. **Plural forms in the CLDR order one|many|other:** `{n} conversa|{n}
   conversas`. `many` is the category of round millions; with two forms it
   takes the second one, like `other`. No template needs a third form.
2. **0 and 1 are both `one` in Brazilian Portuguese** (CLDR `pt`: `i = 0..1`;
   European Portuguese differs). So a counter reads «0 conversa», as in
   «zero hora», «0 grau». The plugin keeps CLDR rather than special-casing
   zero; see Decisions.
3. **Avoid agreement where it gets awkward.** A label with a colon or
   parentheses needs one form: «Máquinas offline: {n}», «Recolher conversas
   ({n})».
4. **With two numbers** the form agrees with the last one, as in English
   («Instalado em {n} de {n2} máquina|…máquinas»).
5. **Relative times:** "5m ago" → «há {n} min», "11h ago" → «há {n} h»,
   "1d ago" → «há {n} d», "2w ago" → «há {n} sem».
6. **"Expand/Collapse … threads" carry a name, not a count:** bb puts a
   thread title or environment name there, so the template is `{name}`:
   «Recolher conversas de {name}».
7. **`{name}` is someone's data** (a machine, a version): never inflect it,
   build the phrase around it («Em {name}», «bb atualizado para {name}»).
8. **A name in a sidebar hint** goes in “” quotes: «Recolher a seção
   “{name}”», «Recolher as conversas de “{name}”». bb's own groups are named
   as the sidebar shows them: «Recolher a seção “Conversas”».
9. **Hints with the name of their place** (entries with `"place"` in
   patterns.json, #145, #146, #187) hold only in their place, around the name
   that place shows, quoted as in rule 8: the link over a thread's row «Abrir a
   conversa “{name}”», with a draft «Abrir a conversa “{name}” (rascunho não
   enviado)»; the new-thread button and the menu of a project's or a machine's
   group «Nova conversa na seção “{name}”», «Ações da seção “{name}”», worded
   like the same header's «Recolher a seção “{name}”» and like bb's own
   Personal project. The name is never changed, so the phrase is built around
   it. Outside the sidebar: «Abrir a máquina “{name}”», «Ações da máquina
   “{name}”» (a machine's row in Settings → Machines and its page); «Abrir os
   ajustes do projeto “{name}”», «Ações do projeto “{name}”» (a project's row
   and page); «Ações da pasta “{name}”» (a folder's row, `{name}` is its path);
   «Ações do plugin “{name}”» (a plugin's page). The tooltip of a group's
   new-thread button reads as the button, a project group's touch sheet on a
   phone as the group's menu. Names stay as written; a built-in plugin's name
   is the glossary's, as its page shows it.
10. **Hints with several names** (`warm-worktrees`, #183): the count menus and
   folder checkboxes of a project's warm worktrees (Settings → Plugins →
   Worktree) hold `{name}` the project, `{name2}` the machine or the folder,
   `{name3}` the folder after a machine, in the order bb writes them; the
   translation keeps each once, in the order the language needs:
   «Worktrees prontos do projeto “{name}” na máquina “{name2}”: worktree da pasta “{name3}”». The `title` of the machine a terminal
   starts on (`terminal`) is «Máquina: {name}», like bb's own "Machine: Loading…".
11. **More places with a name** (#195): the menu of a machine's checkout on a
   project's page «Ações da cópia local na máquina “{name}”» (`{name}` is the
   machine); the switch and the settings of a plugin's page and its card in the
   catalog «Ativar o plugin “{name}”», «Desativar o plugin “{name}”», «Ajustes
   do plugin “{name}”», «Ver detalhes do plugin “{name}”»; the drag handle of a
   project in Settings → Projects «Reordenar o projeto “{name}”»; an account's
   row in the Account Pooler «Abrir a conta “{name}”», «Ações da conta
   “{name}”», «Reordenar a conta “{name}”», «Ver detalhes da conta “{name}”»
   (`{name}` is the account's label); an MCP connection's row «Abrir a conexão
   MCP “{name}”»; a skill's page «Ações da habilidade “{name}”»; an
   automation's row and page «Ativar a automação “{name}”», «Desativar a
   automação “{name}”», «Ações da automação “{name}”». A machine group's touch
   sheet on a phone reads as the group's menu. The file preview's "Not found on
   <machine>. Pick another machine above." (#197) is a template that keeps the
   machine's name as written: «Não encontrado na máquina “{name}”. Escolha
   outra máquina acima.»; bb's own "this machine" in its place is an exact
   entry, «Não encontrado nesta máquina. Escolha outra máquina acima.».

12. **The usage panel's machine and the Account Pooler's dialogs** (#217, #209):
   the usage panel's picker «Máquina de uso: {name}», its tab panel «Uso de
   {name} em todas as contas» and «Uso de {name2} em {name}» (`{name}` is the
   machine or the usage source the picker shows, `{name2}` the provider; both
   kept as written); the titles of the Account Pooler's dialogs «Remover a conta
   “{name}”?» and «Entrar de novo na conta “{name}”» (`{name}` is the account's
   label). The details dialog's title is the label alone and stays as written.

13. **Install buttons, banners, skill cards, marketplaces, drag handles and
    shortcuts** (#208, #162): a plugin's card in the catalog «Instalar o plugin
    “{name}”», «Instalar o plugin “{name}” — {label}», «Plugin “{name}”
    instalado — {label}», «Cancelar a instalação do plugin “{name}”», its
    tooltip «Instalando o plugin “{name}”. Clique para cancelar.»; an installed
    plugin's card «Ver detalhes do plugin “{name}”»; the banner of plugins that
    are not running «Ver detalhes do plugin “{name}”». `{name}` is a built-in
    plugin's name as this glossary words it, a third-party plugin's as written;
    `{label}` is bb's count or state after the name («{n} instalação|{n}
    instalações|{n} instalações», New, Built in), translated as that label is
    elsewhere. A skill's card «Ver detalhes da habilidade “{name}”», «Fazer fork
    de “{name}” numa nova habilidade do bb», its tooltip «Fazer fork de
    “{name}”» (the skill's name as written). The handle of a row in a list
    sorted by dragging «Reordenar “{name}”» (`{name}` is the row's label as the
    row shows it). Templates around bb's labels: the shortcut recorder «Gravar
    atalho para “{label}”, atalho atual: {name}» (`{label}` is bb's action in
    this language's words, `{name}` the person's keys as written), «Gravar
    atalho para “{label}”, sem atalho atribuído», «Gravando atalho para
    “{label}”. Pressione as teclas ou Escape para cancelar.», «Limpar o atalho
    de “{label}”», «Redefinir o atalho de “{label}”»; the sort menus «Ordem:
    {label}», «Ordem: {label}, crescente», «Ordem: {label}, decrescente»; a
    provider's notice «Atualização disponível de {name}». A plugin marketplace's
    row in Settings → Plugin marketplaces «Ativar o marketplace “{name}”»,
    «Atualizar o marketplace “{name}”», «Remover o marketplace “{name}”»
    (`{name}` is the marketplace's display name as written).
    The controls of those rows name the same label (#243): «Mostrar “{name}” na
    barra lateral» (the checkbox of the sidebar's customize lists), «Mostrar
    “{name}” no rodapé» (Settings → Sidebar footer), «Adicionar “{name}” ao
    rodapé» and «Remover “{name}” do rodapé» (the footer's customize list);
    `{name}` is the row's label as the row shows it, like the handle's. A
    provider's CLI notices (#244): «CLI de {name} não instalada», its
    description «Instale {name} para que o bb possa iniciar sessões de {name}.»
    (the same provider's name twice), and «Atualização necessária de {name}»;
    the provider's name as written.
    The update notices' descriptions (#293), the versions as written: «{name};
    requer {name2}+», «{name}; requer uma versão mais nova», «{name}; há uma
    versão mais nova»; with bb's "Installed version unknown" for the version
    «Versão instalada desconhecida; requer {name}+», «Versão instalada
    desconhecida; requer uma versão mais nova», «Versão instalada desconhecida;
    há uma versão mais nova», «Versão instalada desconhecida -> {name}» ("0.30.1
    -> 0.41.0" has no words and stays as it is). The composer's notice of a
    provider whose CLI is missing or too old (#294): its title «{name} não
    instalado», «Atualização necessária de {name}» and its button «Instalar
    {name}», «Atualizar {name}» (shown when bb has an install action; name hints
    of the place `provider-notice`), its description «Instale {name} antes de
    iniciar uma conversa.», «Atualize {name} antes de iniciar uma conversa.»,
    and bb's version sentence after it «Versão instalada: {name}; é necessária a
    versão {name2} ou mais nova.», «Versão instalada: {name}; é necessária uma
    versão mais nova.», «É necessária a versão {name} ou mais nova.»; the
    provider's name as written.

14. **The skills plugin's texts and the plugin switches** (#245, #246):
    a skill's badge “A habilidade “{name}” é BB Official”, “A habilidade “{name}” é compartilhada por {label}”, “A habilidade “{name}” foi importada de {label}”, “A habilidade “{name}” vem incluída no plugin “{name2}”, lida por {label}”, “A habilidade “{name}” vem incluída no plugin “{name2}” (plugin do {label})”
    (`{name}` is the skill, `{name2}` bb's words for the plugin it comes
    with, `{label}` the providers, all as written); the badge's tooltip
    “Incluída com o plugin “{name}”.”, “Incluída com o plugin “{name}”, lida por {name2}.” (rows), “Lida por {name}”, and a
    provider's skill's menu “Incluída com {name}”; the registry card's byline “de {name}”
    (the source as written), its counts “{n} estrela|{n} estrelas”, “{n}K instalações” and bb's short
    forms “{n}K estrelas”, “{n}M de instalações” (one form: a thousand of anything), the
    placeholder “Carregando a habilidade “{name}””, a file's note “Falha ao carregar {name}.”, the path's hints
    “Copiar caminho da habilidade: {name}”, “Abrir {name} em uma nova aba”, the delete dialog “Excluir “{name}” do local atual? Esta ação não pode ser desfeita.”, and a person's
    search “Nenhuma habilidade corresponde a “{name}””, “Nenhuma habilidade corresponde a “{name}” com estes filtros.”, “Nenhum recurso do skills.sh corresponde a “{name}””, “Nenhum plugin corresponde a “{name}””. A plugin's switch that
    bb words with its id says the plugin's name as its card or heading shows
    it: “Desativar o plugin “{name}” (erro, não está rodando)” (also with “incompatible” and “missing”); the
    first-run guide's cards “Ativar o plugin “{name}””, “Desativar o plugin “{name}””. A marketplace's toast
    “Marketplace “{name}” adicionado” with “{n} plugin listado. Adicionar um marketplace não instala nada.|{n} plugins listados. Adicionar um marketplace não instala nada.”, and its remove dialog “Remover o marketplace “{name}”?” (the
    marketplace's name as written).

15. **bb harness's sign-in status, the bulk-archive notice and a plugin
    command's description** (#161): «Conectado com chave de API, {n}
    modelo|…{n} modelos», also «Conectado com assinatura, …» and
    «Conectado, …»; without models an exact entry per status, «…, mas este
    provedor não oferece modelos para esse tipo de login». «{n} conversa
    arquivada|{n} conversas arquivadas». "Plugin: <id>" (Settings →
    Keyboard) reads «Plugin: {name}», the same as English; the template
    keeps the line out of the missing-strings report. A hint bb builds
    around a task's status names it as the status shows: «Mudar status,
    atual: Concluído».

## Sentences split into pieces (rows.json)

Sentences that bb renders as several text nodes go to `dict/pt-BR/rows.json`;
the format and the safety rules are in the README ("Sentences split into
pieces"). The translation fills the pieces bb renders; a value (command,
tool, folder) stays where bb puts it, so the sentence is built around it.

1. **Connector words:** "to run" → «para executar», "to use" → «para
   usar»: «Aguardando aprovação para executar ls -la».
2. **Listing:** «Foram listados os arquivos em {name}» (done), «Listando
   arquivos em {name}» (in progress).
3. **Child threads:** «Sua / Suas {n} conversa(s) filha(s) também será /
   serão excluída(s)»; "Its" and "Their" are both «Sua / Suas», agreeing
   with the child threads.
4. **Group headers:** «Aguardando aprovação para {n} comando(s)», also
   «alteração(ões) de arquivo(s)» and «ferramenta(s)».
5. **Search:** «Buscou “{name}” em {name2}» (done), «Buscando “{name}” em
   {name2}» (in progress); without a folder «Buscou “{name}”», without a
   query «Buscou em {name}», with neither «Buscou nos arquivos». The query is
   the user's text and goes in “”.
6. **Exploration headers:** «Explorou {n} arquivo(s) / busca(s) / lista(s)»
   (done), «Explorando {n} arquivo(s)» (in progress): the preterite without a
   subject, like «Executou» and «Buscou». The same text serves the header as
   one text node (`patterns.json`). A header that counts several kinds
   ("Explored 2 files, 1 search") gives every count its own form: «Explorou 2
   arquivos, 1 busca» (`{list}`, #122).
   A summary that also names other work ("…, edited 2 files, ran 1
   command"): item 10.
   The status of a summary's steps after it ("1 error", "2 errors, 1
   interrupted", #264): «{n} erro(s)», «{n} interrompido(s)», the generic
   masculine for steps of any kind (commands, reads, searches), both joined
   with a comma: «2 erros, 1 interrompido».
7. **Tools with their own label:** Claude Code's Grep ("Searched files" +
   "for …") reads as item 5; Glob: «Arquivos encontrados com o padrão
   “{name}” em {name2}» (done), «Procurando arquivos com o padrão “{name}”»
   (in progress).
8. **Bulk thread menu header** ("2 threads" + "selected"): «{n} conversas
   selecionadas»; the participle agrees with «conversa(s)».
9. **A message an agent sent to another thread** ("Sent to" + the thread,
   #189): «Enviado para » + the recipient's thread link, the counterpart of
   «Mensagem de» ("Message from"); the title is a fixed slot and stays as
   written.
10. **Work summaries** (#263). Done, the participle after the count as in
    «{n} arquivos editados»: «{n} arquivo(s) criado(s) / excluído(s) /
    editado(s) / renomeado(s)», «{n} imagem vista / imagens vistas», «{n}
    imagem gerada / imagens geradas»; what bb ran named by its noun alone,
    as a tally: «Comandos: {n}», «Subagentes: {n}», «Ferramentas: {n}»,
    «Etapas de plugin: {n}» (#471; the noun says the work was run:
    «Explorou 1 arquivo, 1 busca; executou 1 comando» took 346 px of a
    phone's row of 326 px, «…; comandos: 1» 289 px; before, «Executou {n}
    comando(s)» of #470),
    «Plano atualizado {n} vez / vezes»; web research as exploration:
    «Pesquisou 2 consultas, 1 página web» («consulta» alone, #396). In progress, the gerund
    first: «Criando / Excluindo / Editando / Renomeando {n} arquivo(s)»,
    «Vendo / Gerando {n} imagem(ns)», «Executando {n} comando(s) /
    subagente(s) / ferramenta(s) / etapa(s) de plugin», «Pesquisando …»,
    «Atualizando plano». A summary of several concepts joins them with «; »
    (a concept may hold its own list with commas), every one after the
    first lowercased: «Explorou 3 arquivos, 1 busca; 2 arquivos editados;
    comandos: 1», «Comandos: 1; ferramentas: 1». Neighbouring concepts
    whose translations start with the same words before the count name them
    once, the later counts going on as items of the first one's list
    (#470): «Executando 2 comandos, 1 ferramenta» (with the gerund
    twice, 359 px; now 272 px). A group's header keeps the pieces of its first
    concept and adds the rest after the second piece; its verb is the
    preterite of «Explorou» («Criou», «Excluiu», «Editou», «Renomeou»,
    «Viu», «Gerou» + «2 arquivos»), what bb ran puts its noun there
    («Comandos:» + «2»), and running work reads «Executando» +
    «2 comandos» (not «Em execução»). Approval groups of
    several kinds: «Aguardando aprovação para 1 comando, 2 alterações de
    arquivos», «Negado: 1 comando, 1 ferramenta».

11. **bb connect with remote access off** (#161): «Este bb continua
    conectado à sua conta bb. Ative o acesso remoto para acessá-lo de novo»
    + «em me.getbb.app» + «.»: bb's order, with " at" translated in the
    address's piece.

## Decisions

1. thread: **conversa**, the word Brazilian chat apps and Claude's own
   Brazilian interface use for one thread of messages. It is a real
   Portuguese word, so the label is translated rather than left as the
   English «thread»; "conversation" is the same word, since in bb a thread
   is a conversation with an agent.
2. Form of address: **«você», impersonal by default**, matching the informal
   register of the Russian, German, Ukrainian and Spanish dictionaries.
   «Você» is the ordinary second person in Brazil; «o senhor» would be stiff
   and «tu» regional.
3. worktree: **worktree**, kept English like in the German and Spanish
   dictionaries: it is a Git command name (`git worktree`) and «árvore de
   trabalho» is unknown to Brazilian developers.
4. Git nouns (commit, branch, diff, stash, rebase, push, pull, pull request)
   stay English, as GitHub's Brazilian documentation writes them; merge is
   «mesclar», which GitHub Docs and VS Code in pt-BR also use.
5. settings: **Ajustes**, not «Configurações»: both are Brazilian (Apple
   says «Ajustes», Windows and Android «Configurações»), and «Ajustes» is
   half the length in a sidebar row or a 390px header.
6. Default (an option): **Padrão**, short, and the same word as the
   adjective («branch padrão»).
7. skill: **habilidade**, as in Claude's Brazilian interface.
8. plugin, prompt, marketplace, sandbox and proxy stay as loanwords: they are
   what Brazilian developer tools say, and the Portuguese alternatives
   («complemento», «instrução», «ambiente isolado») are longer or
   ambiguous.
9. composer: **caixa de mensagem**.
10. timeline: **histórico**, short and clear; «linha do tempo» does not fit.
11. Delete is **Excluir** and Save is **Salvar**, the Brazilian pair;
    «Eliminar», «Apagar» and «Guardar» read as Portugal.
12. Search is **Buscar** (shorter than «Pesquisar», both Brazilian).
13. Zero takes the singular, as CLDR `pt` decides (Templates, rule 2), in
    the templates and in the plugin's own messages alike («0 string no
    dicionário»). Special-casing zero would need engine support and make one
    count read differently from the next; the native review decides whether
    that is worth it.
14. Variant: Brazilian Portuguese only (see "Variant"); the browser tags a
    European or African Portuguese browser sends stay English.

## Approval card and editor prompt (#135, #136)

| English | Brazilian Portuguese |
|---|---|
| Item: {name} (approval card: the provider's item id) | Item: {name} (the same as English: no entry) |
| Command: {name} (approval card) | Comando: {name} |
| Action: {name} (approval card: what a command does) | Ação: {name} |
| Write root: {name} (approval card: the folder the agent may write under) | Raiz de gravação: {name} |
| Session grant: … (approval card: what "Allow for session" grants) | Permissão da sessão: …; «gravar / ler {n} caminho / caminhos», «acesso à rede» |
| Open {file} and discard your unsaved changes? (Monaco editor, `rows.json`; {file} is a fixed slot) | Abrir {file} e descartar suas alterações não salvas? |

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

| English | Brazilian Portuguese |
|---|---|
| System prompt | Prompt do sistema |
| System tools | Ferramentas do sistema |
| MCP tools | Ferramentas MCP |
| Memory files | Arquivos de memória |
| Custom agents | Agentes personalizados |
| Skills | Habilidades |
| Messages | Mensagens |
| Free space | Espaço livre |
| Autocompact buffer | Buffer de compactação automática |
| Manual compact buffer | Buffer de compactação manual |
| Tool results (under Messages, bb's own) | Resultados de ferramentas |
| Tool calls (under Messages, bb's own) | Chamadas de ferramentas |
| Assistant messages (under Messages, bb's own) | Mensagens do assistente |
| User messages (under Messages, bb's own) | Mensagens do usuário |
| Attachments (under Messages, bb's own) | Anexos |
| Redirected context (under Messages, bb's own) | Contexto redirecionado |
| Unattributed (under Messages, bb's own) | Sem atribuição |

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

| English | Brazilian Portuguese |
|---|---|
| Five-hour limit | Limite de cinco horas |
| Daily limit | Limite diário |
| Weekly limit | Limite semanal |
| Weekly · &lt;model&gt; (a window of one model family) | Semanal · Opus |
| Five-hour limit · &lt;model&gt;, Daily limit · &lt;model&gt; (bb names any window with a model so) | Limite de cinco horas · Gemini, Limite diário · Gemini |
| Current session (a provider's label of a window of another kind) | Sessão atual |
| Daily usage, Weekly usage, Monthly usage (an ACP agent's windows by period, bb's `provider-acp`) | Uso diário, Uso semanal, Uso mensal |
| {n}% used | 10% usado |
| Resets in {n} min, in {n} hr, in {n} hr {n2} min | Redefinição em 5 min, em 2 h, em 2 h 33 min |
| Resets &lt;date&gt; | Redefinição: sex., 22:00 |
| Resetting now | Redefinindo agora |

## The sidebar's usage panel (#193)

The usage panel in the sidebar shows bb's short names of the windows and
the time left until a reset. They are entries with `"place":
"usage-window"` in `patterns.json` and hold only in the panel: elsewhere
"5h" is five hours ago and "2m" two million tokens. The units are the symbols «h», «min» and «d», without a dot. A model's
name stays as bb writes it, and so does the plan's badge beside the
account's name (Max, Team, …), also where a key reads the same. A window's
hover hints are translated only when every part is bb's (the two hints
of a button are read together); their parts are the long names and resets
of the section above, the frame is the language's.

| English | Portuguese |
|---|---|
| 5h, 1d, 7d (a window's short name; the time left too) | 5 h, 1 d, 7 d |
| 7d · &lt;model&gt;, 5h · &lt;model&gt; | 7 d · Opus, 5 h · Gemini |
| 7d usage (an ACP agent's weekly window, from "Weekly usage") | Uso de 7 d |
| 33m, 2h 33m, 3d 4h (the time left) | 33 min, 2 h 33 min, 3 d 4 h |
| now (the time left of a window resetting now) | agora |
| {n} day limit, {n} hour limit (the Account Pooler's windows by length; everywhere, the number as bb writes it) | Limite de 2 dias, Limite de 3 horas |
| &lt;window&gt; · &lt;reset&gt; (a window's tooltip) | the frame as in English |
| &lt;window&gt;: &lt;usage&gt;. &lt;reset&gt; (its aria-label) | the frame as in English |

The notes of the usage panel and Settings → Usage (#219) are bb's sentences: the
plugin's own messages; the same and bb's other messages with "Showing last
update." after them, each an exact entry of the whole note in `core.json` (a
provider's own message keeps the whole note English); and the offline notices,
name hints of the usage panel's machine read only in the status line of the
usage views, the machine's name kept as written (a provider's message that
reads the same in an account's note stays English).

| English | Portuguese |
|---|---|
| Usage could not be refreshed. | Não foi possível atualizar o uso. |
| Usage resources could not be listed. | Não foi possível listar os recursos de uso. |
| Usage could not be refreshed. Showing last update. (an exact entry per message) | Não foi possível atualizar o uso. Mostrando a última atualização. |
| &lt;machine&gt; is offline. Showing last update. | Server está offline. Mostrando a última atualização. |
| &lt;machine&gt; is offline. Usage will refresh when it reconnects. | Server está offline. O uso será atualizado quando a máquina se reconectar. |
| Usage could not be collected for this account. Try refreshing usage. (the Account Pooler's messages, #229) | Não foi possível coletar o uso desta conta. Tente atualizar o uso. |
| &lt;provider&gt; is rate-limiting usage checks for this account. (an exact entry per provider: Anthropic, OpenAI) | A Anthropic está limitando a frequência das verificações de uso desta conta. |
| Couldn’t check usage for this account. | Não foi possível verificar o uso desta conta. |
| Usage has not been observed for this account. | O uso desta conta ainda não foi observado. |
| Couldn’t check usage for this account. Showing last update. (each of the Account Pooler's messages after a failed refresh, an exact entry per message) | Não foi possível verificar o uso desta conta. Mostrando a última atualização. |
| Usage could not be collected for this account. Try refreshing usage. Showing last update. | Não foi possível coletar o uso desta conta. Tente atualizar o uso. Mostrando a última atualização. |
| Loading provider usage… (bb 0.43's panel without a machine, #234) | Carregando uso de provedores… |
| No machines are enrolled. (bb 0.43) | Nenhuma máquina registrada. |

The Account Pooler's details dialog writes "Last used" as the relative time and,
when it knows it, " · " and the machine the account was last used on (#231). The
time is translated by its own entries ("{n}h ago", "just now"); the " · " and the
machine's name stay as bb wrote them: "há 3 h · Server".

The same dialog's line under each usage window (#241) is a row entry: bb's usage
("42%" or "—") stays as written, then the reset if the window has one, then
"· other accounts preferred from <n>%" as "a partir de {n}% outras contas têm preferência". The reset in the words of the usage views' “Redefinição em …” in lower case:
"— · a partir de 98% outras contas têm preferência", "42% · redefinição em 2 h 5 min · a partir de 90% outras contas têm preferência"; the other forms “redefinição em 45 min”, “redefinição: Dec 22” (the date in the
browser's format, kept as written).

An account's state (#300), in its row and as the dialog's last badge: "Exhausted" as
“Limite esgotado”, "Held" as “Em pausa”; with the reset worded as in the window's line above
(“Limite esgotado · redefinição em 2 h 5 min”, “Limite esgotado · redefinição: Dec 22”) or the time of the next try, kept as the browser
writes it (“Em pausa · nova tentativa: 14:05”). A Codex window named by its length, "3 hour",
"30 minute", "2 day": “3 horas, 30 minutos, 2 dias”.

The row's "used" and the time since the account was last used (#306) is a row entry
per form of the time: “usada há 3 h”, “usada agora mesmo”.

The account's plan (#307), the first badge after the label in the row and in the
dialog ("Max", "Ultra", "Pro", "Team"), is the provider's name and stays as
written, as on Settings → Usage. bb's own "API key" and "OAuth" in its place, for an
account without a plan, are labels.

The "Machine tokens" list of the pool's hub (#309): a machine's token "issued <time>" and
"used <time>" or "never used", the time as bb's relative times read on their own, the
participle agreeing with «token» (masculine; the account's row of #306 reads «usada», the
conta): «emitido há 3 h», «emitido agora mesmo», «usado há 5 min», «nunca usado».

An account's badge "Active", on each account selected for new conversations (#315), after the plan in the
row and in the dialog, is one account: «Ativa», agreeing with «conta» as «usada» does (a
context entry of its markup; bb's general "Active" of lists and filters stays «Ativo»).

## Question card with several questions (#180)

| English | Brazilian Portuguese |
|---|---|
| {n} questions (the card's label; the timeline's "Waiting for answers to …") | 2 perguntas |
| Question {n} (bb's label of a question's tab when the agent gave none; the agent's own short label stays as written) | Pergunta 2 |
| {n} of {n} (the counter beside the tabs, a row entry) | 1 de 3 |
| {n} of {n} and Question {n} of {n} (a parent thread with several child threads waiting: the counter between "Previous question" and "Next question", one text there, and the screen readers' announcement) | 1 de 3, Pergunta 2 de 3 |
| {n} active child thread(s), and while a child waits for an answer ", needs input: &lt;title&gt;: &lt;question&gt;" (the child threads card's toggle, its hint for screen readers, #270; the child's title and question stay as written) | 1 conversa filha ativa, 3 conversas filhas ativas; 3 conversas filhas ativas, aguardando resposta: &lt;title&gt;: &lt;question&gt; |

## The timeline's leads and parent changes (#201)

| English | Brazilian Portuguese |
|---|---|
| Running &lt;tool&gt; / Ran &lt;tool&gt; (a provider's label built from a tool's name, in the tool's row of the timeline, and "Running &lt;tool&gt;" as the title of the approval card of the tool's call without a reason, #379: the name hints of `tool-row`, #358; bb's own "Running tool", "Ran command" keep their entries) | «Rodando mcp__notes» (short: a phone's row has no room for «Em execução:» or «Executando» beside the provider's title), «Executado: mcp__notes», as «Executado: {name}» before; the tool's name as written |
| Model fallback: &lt;model&gt; → &lt;model&gt; / Reconnecting... 2/5 / Warning (the title of a warning's or an error's row in the timeline: bb's sentences around a provider's values, the name hints of `notice-row`, #380; the provider's own message there stays as written) | «Modelo alternativo: a → b», like «Modelo alternativo»; «Reconectando... 2/5»; «Aviso»; the values as written, a server's name in “” |
| Unhandled &lt;provider&gt; event / Provider "&lt;id&gt;" exited unexpectedly with code 1 / ACP agent "&lt;command&gt;" exited unexpectedly / Skipped MCP server "&lt;name&gt;" from &lt;file&gt;: … (a diagnostic event's row, the host daemon's and ACP's errors, ACP's warnings about an agent's launch and the workspace's MCP servers: the name hints of `notice-row`, #385; an error's body reads the same way) | “Evento de Codex não tratado”; “O provedor “codex” saiu inesperadamente com o código 1”; “O agente ACP “…” saiu inesperadamente”, like “O agente ACP saiu”; “Servidor MCP “notes” de … pulado: …”; “iniciando com o esforço padrão” for "launching it at its default effort"; the values as written, a reasoning level (“xhigh”), a signal and a transport (“http”) too; “{name}.mcp.json” keeps the file's name |
| Permission granted for this turn: / …for this session: | Permissão concedida para este turno: / para esta sessão: |
| Failed to create / delete / rename / edit (the path after it) | Falha ao criar / excluir / renomear / editar |
| Interrupted while creating / deleting / renaming / editing | Interrompido ao criar / excluir / renomear / editar |
| Waiting for approval to edit &lt;path&gt; (a row entry, the path kept) | Aguardando aprovação para editar &lt;path&gt; |
| file changes, web search | alterações de arquivos, busca na web |
| &lt;thread&gt; assigned to / released from / transferred to &lt;parent&gt; (a parent change; both threads stay as written) | atribuída a, liberada de, transferida para |
| &lt;thread&gt; assigned to / released from / transferred to parent (bb's fallback when a change names no parent; a row entry per verb, the thread kept) | atribuída à conversa mãe, liberada da conversa mãe, transferida para a conversa mãe |
| error / interrupted (bb's status after a single row of an agent's work that failed or was interrupted, "Ran command npm test 3s error"; a context entry, `markup: timeline-row-status`, no general entry: a plugin's lowercase "error" stays as written; #271) | erro, interrompido (as the summary's «{n} erro», «{n} interrompido»); the hint «Arquivo lido (3s, erro)» |

The verbs of a parent change agree with «conversa» (feminine). bb's fallback "parent" (a change that names no parent) is a row entry per verb (#213); «a» and «de» contract with the article, so they move to the parent's piece: «atribuída» + «à conversa mãe», «liberada» + «da conversa mãe», «transferida para» + «a conversa mãe».

## bb's small labels (#212, #215)

| English | Brazilian Portuguese |
|---|---|
| open (bb's hover hint beside the arrow icon of a recent file or page, in place of the time; a context entry, `siblingIcon: ArrowUpRight`; a lowercase "open" elsewhere stays English, #212; the GitHub plugin's badges have entries of their own, #221) | abrir |
| Open file / Show full diff (the Diff tab's links after its notices, #215) | Abrir arquivo / Mostrar diff completo |
| Open folder in {name} / Open folder in {name} ({name2}) (the workspace's open button and its command, #261; `{name}` is the app, `{name2}` its shortcut, both as bb writes them) | Abrir pasta em {name} / Abrir pasta em {name} ({name2}) |

## File preview, Diff tab and the right panel's tabs (#218, #222, #224)

| English | Brazilian Portuguese |
|---|---|
| row / column (a CSV file's table) | linha / coluna |
| line (of a text file, of a diff) | linha |
| Column {n} (bb's header of a column the file leaves unnamed) | Coluna {n} |
| Showing the first {n} rows. / … columns. / … rows and … columns. (the note under a CSV file's table) | Mostrando as primeiras {n} linhas. / Mostrando as primeiras {n} colunas. / Mostrando as primeiras {n} linhas e {n2} colunas. |
| {name} CSV preview (the table's `aria-label`, the file's name) | Prévia CSV de “{name}” |
| Showing the first &lt;n&gt; of &lt;total&gt; lines. (a long file's note, a row entry) | Mostrando as primeiras linhas: 5.000 de 12.000 no total. |
| Too large to display (&lt;n&gt; changed lines). (the Diff tab, a row entry) | Diff grande demais para exibir (20.001 linhas alteradas). |
| Show diff panel / Show thread info panel (the right panel's tabs) | Mostrar painel de diff / Mostrar painel de info da conversa |
| Show {name} panel (the tab of a plugin's panel; bb lowercases the title) | Mostrar painel “{name}” |

bb writes these counts with the browser's number format («5.000» in a
Brazilian browser). The CSV notes have one form only, the plural: bb's
caps are 500 rows and 100 columns, and a «1.000» would read as a decimal
one. In the two row entries the counts are fixed slots without a plural
form. The Diff tab's count is always above 20,000, so the plural fits; a
long file's note may read «1 de 1» (a file of one line longer than 512
KB), so its words agree with neither count: «Mostrando as primeiras
linhas: 5.000 de 12.000 no total.»

## GitHub plugin's state badges (#221)

| English | Brazilian Portuguese |
|---|---|
| open (a pull request's state, the badge with a dot in its header and in the list; `markup: github-pr-state`) | aberto |
| draft (a pull request's state; `markup: github-pr-state`) | rascunho |
| merged (a pull request's state; `markup: github-pr-state`) | mesclado |
| Open (GitHub PR Status: a pull request's state, `plugin: bb--github-pr-status`; the general "Open" is the action, #404) | Aberto |
| closed (a pull request's state; `markup: github-pr-state`) | fechado |
| open (an issue's state, its menu button in the list; `markup: github-issue-state`) | aberta |
| closed (an issue's state; `markup: github-issue-state`) | fechada |
| approved (a pull request's review decision, the badge after its state; `markup: github-review-decision`) | aprovado |
| approved (a review's state after the reviewer's name in Activity and Reviewers; `markup: github-review-state`) | aprovou |
| commented (a review's state; `markup: github-review-state`) | comentou |
| dismissed (a review's state; `markup: github-review-state`) | revisão descartada |

A pull request is masculine («o pull request»): «aberto», «mesclado»,
«fechado»; an issue is feminine («a issue»): «aberta», «fechada»;
«rascunho» is a noun. The review decision «aprovado» agrees with the pull
request. A review's state follows the reviewer's name as a preterite, like
the existing «pediu alterações»: «aprovou», «comentou»; a dismissed review
is «revisão descartada» (someone else dismissed it). The plugin's search
suggestions ("open" after `is:`) stay English: they go into the query.

## Count notes of the Diff tab and the Monaco editor (#230)

| English | Brazilian Portuguese |
|---|---|
| {n} changed lines. (a file whose diff loads on demand, 501 to 20,000 lines) | {n} linhas alteradas. |
| Showing the first {n} changed files; shown slice: {n2} insertions, {n3} deletions (the toolbar's hint of a cut-off diff, all plural spellings) | Mostrando os primeiros arquivos alterados: {n}; na parte exibida, inserções: {n2}, exclusões: {n3} |
| Showing the first &lt;n&gt; changed files. Additional changes are omitted. (over a cut-off diff, a row entry) | Mostrando os primeiros arquivos alterados: 300 — as demais alterações foram omitidas. |
| Showing the first &lt;n&gt; entries; this project is larger. (under the Monaco editor's cut-off file list, a row entry) | Mostrando as primeiras entradas: 10.000 — o projeto é maior. |

The count of "{n} changed lines." leads a plural noun phrase («linhas
alteradas»): bb shows this note only for more than 500 lines. The note
over a cut-off diff and the one under the Monaco editor's cut-off file
list are row entries whose count is a fixed slot: the words never agree
with it (a colon before it, a dash after it). The toolbar's hint of a
cut-off diff has a template for each of bb's eight plural spellings, one
form, the counts after colons.

## GitHub plugin's filter hints, issue state and column header (#235, #240)

| English | Brazilian Portuguese |
|---|---|
| state — open, closed, merged (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | status — open, closed, merged |
| assigned user, or @me (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | responsável ou @me |
| opened by (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | autor |
| has label (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | com etiqueta |
| in repository (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | no repositório |
| missing — assignee, label (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | ausente — assignee, label |
| Change issue #{n} state, currently open (the aria-label of an issue's state button in the list) | Alterar status da issue #{n}, atualmente aberta |
| Change issue #{n} state, currently closed (the aria-label of an issue's state button in the list) | Alterar status da issue #{n}, atualmente fechada |
| #{n} closed (the toast after an issue's state changed) | Issue #{n} fechada |
| #{n} reopened (the toast after an issue's state changed) | Issue #{n} reaberta |
| Open / Closed (a choice of an issue's state, its dot first, in the state button's menu and the select on an issue's page; `markup: github-issue-state-choice`) | Aberta / Fechada |
| Assignee (the uppercase column header of the list of issues and pull requests; `markup: github-list-header`) | Atribuído |

The hints keep what one types in English: the states after `is:`, `@me`,
and `assignee`, `label` after `no:` are the values the query takes, the
same that the suggestions show as written (#238). "opened by" is «autor»:
an issue is feminine, a pull request masculine. «status» is the column's
«Status»; «etiqueta» is the plugin's «Etiquetas». The button's hint and
the choices of the menu and of the select on an issue's page agree with
«issue» («atualmente aberta», «Aberta», «Fechada»); the general "Open" is
the action «Abrir». The toasts name the issue: «Issue #12 fechada», «Issue
#12 reaberta»; the number is the issue's, not a count, so one form. The
list's uppercase column header "Assignee" is 80 px wide: «RESPONSÁVEL» (88
px at 11 px) runs into «STATUS», so the column reads «Atribuído» (the
list's header only, `markup: github-list-header`); "Assignee" elsewhere
stays «Responsável». «Atualizado» is wider than its 56 px column too, but
the column after it has no header, so nothing collides.

## GitHub plugin's sync line, a body's first line, checks, assign toasts and the list's times (#253, #254, #257)

| English | Brazilian Portuguese |
|---|---|
| {n} repo · synced {label} / {n} repos · synced {label} (the sync line in the plugin's page header; `{label}` is a time, "5m ago") | {n} repositório · sincronizado {label} / {n} repositórios · sincronizados {label} |
| {n} repo · synced never (the same line before the first sync) | {n} repositório · nunca sincronizado / {n} repositórios · nunca sincronizados |
| &lt;login&gt; opened this issue · updated &lt;time&gt; (the first line of an issue's body, a row entry; the login stays as written) | &lt;login&gt; abriu esta issue · atualizada há 5 min |
| &lt;login&gt; opened this pull request · updated &lt;time&gt; (the first line of a pull request's body, a row entry) | &lt;login&gt; abriu este pull request · atualizado há 1 d |
| &lt;n&gt;/&lt;all&gt; passing (the summary of a pull request's checks, a row entry) | 12/14 passando |
| &lt;n&gt;/&lt;all&gt; passing · &lt;n&gt; failing (the same with failing checks, a row entry) | 12/14 passando · 2 falhando |
| Assigned to #{n} (the toast after "Assign to me" in a row's menu) | Issue #{n} atribuída a você |
| Unassigned from #{n} (the toast after "Unassign me") | Issue #{n} não está mais atribuída a você |
| {n}m ago / {n}h ago / {n}d ago (the time in the column "Updated" of the list of issues and pull requests; `"place": "github-list-time"`) | {n} min / {n} h / {n} d |

The login opens the body's first line and stays as written; «abriu» follows
the review states («aprovou»), and the participle agrees with «issue»
(feminine) or «pull request» (masculine), as the states do. The checks'
gerunds agree with nothing, like «checagens passando». The sync line's
participle agrees with the repositories («3 repositórios ·
sincronizados»). The toasts name the
issue like «Issue #12 fechada» and say «você». The list's column "Updated"
(«Atualizado», 56 px) holds a short time («12 h», «44 min», «3 d»,
`"place": "github-list-time"`): «há 44 min» (57 px) does not fit and wraps;
every other time keeps «há». Titles, labels, check names and logins in the
plugin stay as their authors wrote them (#257).

## GitHub plugin's counts, change summary, check link and agent badge (#290)

| English | Brazilian Portuguese |
|---|---|
| Activity · &lt;n&gt; (the heading over an issue's comments and a pull request's activity, a row entry) | Atividade · 3 |
| Files changed · &lt;n&gt; (the heading over a pull request's files, a row entry; bb's "+12 −3" after it stays) | Arquivos alterados · 5 |
| +12 −3 · &lt;n&gt; file(s) (a pull request's change summary in its header, two row entries: one file, several) | +12 −3 · 1 arquivo / 5 arquivos |
| details ↗ (the link after a check's name in a pull request's checks) | detalhes ↗ |
| ⚡ agent (the badge of a thread linked to an issue or a pull request; " 2" after it when several are, a text of its own) | ⚡ agente, ⚡ agente 2 |

The headings keep the words of the general entries («Atividade», «Arquivos
alterados») with bb's count after «·». «detalhes ↗» and «⚡ agente» keep bb's
lowercase. Check names and labels beside them stay as their authors wrote
them (#257).

## Names after bb's words and lines bb builds around a value (#330, #324)

Texts that bb renders as several text nodes around a name or a value. Each is
a `rows.json` entry (or the template `Sign in as {name}.`) that keeps the name,
the host, the count and the machines as bb wrote them: an account named
"Email" or a repository named "Schedule" keeps its name.

| English | Portuguese |
|---|---|
| Sign out of &lt;name&gt; (bb harness: the provider's or the account's name) | Sair de &lt;name&gt; |
| Signed in again to &lt;account&gt;; Connected &lt;account&gt; (Account Pooler, the heading after a sign-in) | Login refeito em &lt;account&gt;; Conta conectada: &lt;account&gt; |
| Couldn't read changes in &lt;repository&gt;: &lt;error&gt; (Git panel) | Não foi possível ler as alterações em &lt;repository&gt;: &lt;error&gt; |
| … a private URL like you.&lt;domain&gt;. Your code and data stay on this machine. (bb connect, signed out) | … uma URL privada como you.getbb.app. Seu código e seus dados ficam nesta máquina. |
| You can revoke your phone’s access from the &lt;host&gt; dashboard. (bb connect, a phone's pairing code) | Você pode revogar o acesso do seu celular no painel do getbb.app. |
| Hub accepting · &lt;n&gt; in flight · used by &lt;machines&gt;; Hub not accepting · … · no machines · refreshing… (the Account Pooler's hub line) | Hub aceita solicitações · 3 em andamento · usado por: Server; Hub não aceita solicitações · 0 em andamento · nenhuma máquina o usa · atualizando… |
| Open the &lt;provider&gt; sign-in page (bb harness, signing in to a model provider, #324) | Entrar em Anthropic (the words of "Sign in to {name}": shorter than the English, so the button, which does not wrap, fits a 390 px phone) |
| Sign in as &lt;account&gt;. (Account Pooler, signing in to an account again) | Entre como &lt;account&gt;. |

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
link "Get a new code" + " and try again.") reads whole: a context entry
translates the tail next to that lead (`siblingText`), going on from the
link's infinitive: «O getbb.app rejeitou o novo pareamento. Obter um novo código e tentar novamente.» Alone the tail
has an empty value (#330).

The lines bb splits with a link or a button (#469): a row cannot translate
the control's text (#164), so a context entry (`siblingText`) translates the
text after it, or the link's own words, where the line reads whole, and alone
each such text has an empty value:

- the skills page's intro ("Trending agent skills from" + the link "skills.sh" + ". Install one and every agent you use in bb can run it."): «Habilidades de agentes em alta de skills.sh. Instale uma e qualquer agente que você use no bb poderá executá-la.»
- Settings → Voice input with no microphone listed (the button "Check microphone access" + "to see available devices."): «Verificar acesso ao microfone para ver os dispositivos disponíveis.»
- the iOS card under Settings → Mobile ("Install" + the link "TestFlight" + ", then join the bb beta to install the app on your iPhone."); "Install" is «Instale o» there only: «Instale o TestFlight, depois entre no beta do bb para instalar o app no seu iPhone.»
- the pairing screen of an outdated bb app (bb's reason "This version of the bb app can't sign in to bb on its own." + the link "Get the latest app" + "and it signs in for you, or enter a code below."); the link is «Baixe o app mais recente» there only: «Esta versão do app do bb não consegue entrar no bb sozinha. Baixe o app mais recente e ele entra para você, ou digite um código abaixo.»
- Settings → Projects, a project's environment variables ("Managed in" / "Inherited from" + the link "global settings" + "."); the link's words go on from each lead; the leads are «Gerenciado nos» and «Herdado dos» there only, contracted with the article: «Gerenciado nos ajustes globais.», «Herdado dos ajustes globais.»

The lines bb splits around a value (#474): a row (`rows.json`) takes each
line, the value (a name, a version, a command, a count, a host) as a fixed
slot that stays as written, the words around it in this language's order.
Where the value is one of bb's own labels (a command's title) or bb's
words in a link ("your browser"), context entries (`siblingText`) translate
the pieces around it instead, and alone those pieces have an empty value.
The test `src/split-lines.test.ts` fails on a line of bb's that reads half
translated, `src/split-line-rows.test.ts` reads these on bb's markup:

- a plugin update that waits ("Keep using " + the version + " and check again …"): «Continue usando a versão 1.2.0 e verifique de novo quando houver uma versão compatível do plugin.»
- a failed activation ("bb couldn’t activate " + the name + ". It restored" + the version + " and its data."): «O bb não conseguiu ativar Acme Tools. Ele restaurou a versão 1.2.0 e os dados dela.»
- a plugin's marketplace ("Listed by" + the name + ", a third-party marketplace that BB does not review."): «Listado por Acme Plugins, um marketplace de terceiros que o BB não revisa.»
- Move the server ("Your threads, settings and plugin data move to " + the machine + ". Every machine …"): «Suas conversas, ajustes e dados de plugins vão para studio. Quando terminar, todas as máquinas e apps passam a usá-la, e a máquina servidor atual continua funcionando como uma máquina comum.»
- New project, an existing folder ("Browse " + the machine + "'s files and point at a checkout you already have."): «Navegue pelos arquivos de studio, para apontar uma cópia local que você já tenha.»
- New project, cloning ("Cloning onto " + the machine + "… This can take a while."): «Clonando em studio… Isso pode levar algum tempo.»
- New project, the machine picker ("last seen" + the time), worded as the template "last seen {label}": «última conexão há 3 h»
- Storage & retention ("Disk space: " + the free space + " free of" + the size): «Espaço em disco: 12.3 GB livres de 500 GB»
- a thread's context window (the tokens used + "/ " + the window + " tokens", both compact: "12k / 200k"): «12k / 200k tokens»
- the pairing screen ("On the server machine run " + `bb access pair` + ", or open Settings → Devices …"): «Na máquina do servidor, execute bb access pair, ou abra Ajustes → Dispositivos em um dispositivo que já esteja conectado e digite o código.»
- the first run, an agent's sign-in in the terminal ("Sign in to " + the agent + " in the terminal below."): «Entre no Claude Code pelo terminal abaixo.»
- the first run, an agent's sign-in in the browser ("Sign in " + "on " + the link with the host + ", then paste the code it shows you."): «Entre em github.com, depois cole o código que aparecer.»
- the same without a host ("Sign in " + "in " + the link "your browser" + …), by context entries: «Entre no seu navegador, depois cole o código que aparecer.»
- Settings → Keyboard shortcuts ("Also used by " + the commands + ". Context determines which command runs."), by context entries; the commands' titles, one text node, read title by title, each by its own exact entry, joined as a list ("、" after Han or kana), a title without one (a third-party plugin's command) as written (#480): «Também usado por: Abrir ajustes, Nova conversa. O contexto determina qual comando é executado.»
- a shortcut another command has ("Shortcut already used by" + the command + ". Replace it with" + the command + "?"), by context entries: «Atalho já usado por: Abrir ajustes. Substituir por: Nova conversa?»

Two lines bb splits with a link read whole by context entries (#475), as
those of #469, and alone each piece has an empty value:

- Settings → Mobile without a route ("No route is ready yet. Set one up in" + the link "Settings → Machines" + "."): «Nenhuma rota pronta ainda. Configure uma em Ajustes → Máquinas.»
- bb account, a sign-out whose revocation failed ("Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + the link "your dashboard" + "."), bb's message as written: «… ). Remova-o no seu painel.»

## First-run steps, a machine's token, bb harness (#318, #320, #335, #338)

| English | pt-BR |
|---|---|
| &lt;step&gt; (skipped): the hint of a skipped step of the first-run guide (#318) | «Projetos (etapa pulada)»: «etapa» keeps the agreement the same for every step's label |
| Rotate the token for &lt;machine&gt; (the Account Pooler's Machine tokens, #320) | «Renovar o token da máquina “studio-mac”», the name as written |
| &lt;product&gt; through Account Pooler (bb harness's pooled model providers, #335) | «Claude via Account Pooler»: both names kept as written |
| Google AI Ultra plan (a model provider) | «Plano Google AI Ultra» |
| &lt;provider&gt; (&lt;plan&gt; subscription), &lt;product&gt; (subscription) (a model provider's sign-in with a subscription, bb harness, #338) | «OpenAI (assinatura do ChatGPT)», «Kimi Code (assinatura)»: «assinatura» as in «Conectado com assinatura», the names as written; a sign-in of product names only (Anthropic (Claude Pro/Max), OpenAI (ChatGPT Plus/Pro), GitHub Copilot) stays as written |
| tool modes: Code mode only, Code mode and direct tools, Direct tools only (a select of 176 px; worded like the setting's description) | «Só modo código», «Código e direto», «Só direto» |
| API key (the placeholder of bb harness's API key form, in its lists "Model providers" and "Signed in"; `context.json`, #336) | «Chave»: the general «Chave de API» (102 px) does not fit the field on a 390 px phone, which «Salvar» and «Cancelar» leave 86 px; the form's button «Usar uma chave de API» and its note name the key |
| an agent tool's description (a plugin's page → Capabilities, #342) | written for the agent, translated as what the tool does: "you" (the agent) is «o agente», "the person" «o usuário», an instruction to the agent a statement of what the agent does; tool names, parameters (`query`, `names`, `secrets`), commands and placeholders (`<connection>__<tool>`) stay as written, and so do the words the agent writes or reads literally ("(Recommended)", "needs you to sign in") |
| a CLI command's summary and bb's detail of a skill or a mention provider (a plugin's page → Capabilities, #363) | the summary as an action, an infinitive like the other commands' («Rodar e inspecionar fluxos de trabalho persistentes do BB»); a summary without a verb stays a noun phrase; the command (`bb workflows`), names and an address with its placeholders (`https://<handle>.getbb.app`) stay as written. A skill's row: «Habilidade que este plugin adiciona aos seus agentes»; a mention provider's: «Menções com @, #», the triggers as written
| card (what bb shows the person to approve: a connection, a sign-in) | cartão; «cartão de login», «mostra a ele um cartão» |

## A thread's screen: queue, prompt cache, background work (#273)

| English | pt-BR |
|---|---|
| prompt cache | cache do prompt: «O cache do prompt expirou: …» |
| &lt;n&gt; tokens, the count as bb writes it ("950", "12k", "1m") | «950 tokens», «12k tokens» |
| queued message &lt;n&gt; | «a mensagem 2 da fila»: «Excluir a mensagem 2 da fila» |
| Sends / Sending today at, tomorrow at, &lt;date&gt; at &lt;time&gt; | «Será enviada hoje às 17:30», «… em Dec 5 às …» |
| Split left, right, top, bottom (drop zones, next to "Move left": «Mover para a esquerda») | «Dividir à esquerda», «… à direita», «Dividir acima», «Dividir abaixo» |
| Close &lt;tab&gt;, Collapse &lt;card&gt; (a panel tab's close button, a card's fold button, #353) | «Fechar a aba “README.md”», «Recolher “Plano”» |
| From &lt;sender&gt;, &lt;short label&gt; answer (a queued message's sender; an agent's question's answer field, #353) | «De Fix the login», «Resposta à pergunta “Database”» |
| a queued message's row (#389, #390, #399): bb's "From" before the sender (the words of the hint "From {name}"), a system notice ("&lt;thread&gt; finished"), the countdown after a scheduled send ("in 5m") and bb's words of a retry's status ("held by &lt;plugin&gt; · &lt;reason&gt;", "retrying at &lt;time&gt;", "attempt 2"); the thread, the tool, the path, the plugin and the reasons as written | «De Fix the login», «Fix the login terminou» as in the timeline, «Resultado de Bash entregue», «em 5 min», «retido por Tasks · …», «nova tentativa: 17:30», «retomada: 17:30», «tentativa 2»; a status there is no longer than its English where it can be: «Envio: 17:30», «Envio ao parar a conversa» |
| &lt;machine&gt; disconnected (the timeline's notice, #353) | «studio-mac desconectado», as bb's own «Host desconectado» |

## A workflow's card and panel: progress, count of agents (#364, #366)

| English | pt-BR |
|---|---|
| side panel ("Open workflow &lt;name&gt; in side panel", the workflows plugin's card) | painel lateral: «Abrir o fluxo de trabalho “release-checks” no painel lateral»; «Controles do fluxo de trabalho “release-checks”» for its controls |
| &lt;n&gt;/&lt;total&gt; agents (the count of a run's agents; the plugin's card writes it in four texts, its panel with " · " before the time) | «2/5 agentes», «0/1 agente», as thread-detail's card; the panel «2/5 agentes · 1m 34s de execução» |
| &lt;time&gt; elapsed / &lt;time&gt; total (a run's time in the plugin's panel, bb's "1m 34s" as written) | «1m 34s de execução» while it runs (no agreement with the time), «1m 34s no total» once it is over |
| not started (a phase's count before its first agent) | «não iniciado», lowercase as bb writes it; bb's capitalized «Não iniciado» elsewhere |
| a phase's title, an agent's label and error, a run's error or summary (#364) | stay as the workflow's author and its agents wrote them, also "Settings"; only the plugin's own "Other work" for calls without a phase, its last phase with agents, is «Outro trabalho» |

## Settings, the Plugins page, machines, the server's move (#273)

| English | pt-BR |
|---|---|
| cookies (the BB browser's import, with a count) | «{n} cookie|{n} cookies», masculine: «1 cookie importado de Chrome», «3 ignorados» |
| old server copy | cópia antiga do servidor |
| switch over / take over (the server's move) | passar para, assumir: «Todas as máquinas e apps estão passando para {name}.» |
| version range | faixa de versões (as «faixa semver») |
| rolled back | foi revertida: «A atualização para 1.2.0 falhou e foi revertida.» |
| screenshot, avatar | captura de tela, avatar |
| authorization code | código de autorização |
| log (a provider CLI's setup or update log) | log da configuração, log da atualização (as «Copiar log da atualização») |

## The composer, bb's toasts, the sidebar and plugin forms (#273, part 3)

| English | pt-BR |
|---|---|
| crashed / stopped working | travou / parou de funcionar |
| input control | controle de entrada |
| a plugin form's checks | imperative: «Escolha pelo menos 2 opções.», «Digite no máximo 80 caracteres.» |
| threads with a parent | conversas com mãe (as «Notificar a mãe») |
| B, KB, MB, GB | as bb writes them, a space after the number: «12 MB liberados» |
| exit code, signal | código, sinal |

## Storage & retention (#273, tier 2, part 1)

| English | pt-BR |
|---|---|
| B, KB, MB, GB, TB (the plugin's sizes) | as bb writes them: «40 GB livres»; a size in bytes has no template («512 B») |
| a relative time after a label | «Último uso: há 5 min», «Última movimentação: há 2 d»; the row's status in lowercase: «varrido há 3 h» |
| development instance, dev instance | instância de desenvolvimento; in a machine's short row of sizes instância de dev («1.2 GB em 2 instâncias de dev») |
| dev server | servidor de dev |
| leftover checkout | cópia local restante |
| orphaned storage | armazenamento órfão |
| uncommitted change, commit on no branch | alteração sem commit, commit fora de qualquer branch |
| storage action | ação de armazenamento |
| a size freed after a count | «espaço liberado: 1.2 GB», no agreement with the count before it |
| a retention policy's option "After 1 week" | Após 1 semana (a row) |

## Docs, Tasks, Git, GitHub, GitHub PR Status (#273, tier 2, part 2)

| English | pt-BR |
|---|---|
| Docs inside a sentence ("Open in Docs", "Add this file to a Docs vault…", "Invalid Docs link…", #388) | the plugin's name in quotes: Abrir em “Documentos”, um cofre de “Documentos”, Link de “Documentos” inválido (the link is the plugin's `::docs{…}` directive in a message, no `docs:` address to keep) |
| a task's key in a sentence ("Sub-task of QA-4…") | as bb writes it: “Subtarefa de QA-4…” |
| bb's fallback "default" (a preset's branch or machine) | padrão: “Worktree · main · padrão” |
| the checks' counts ("3 passed, 1 failed, 2 pending"; checagens, feminine) | after a colon each: “aprovadas: 3, com falha: 1, pendentes: 2”; alone in a badge the count first: “2 falhando”, “1 em execução” |
| the Git plugin's tally ("3 files, +10 -2") after a label | “Arquivos alterados (Sem commit): 3, +10 -2”, “Todas as alterações — arquivos: 3, +10 -2” |
| paused (worktrees on a paused machine) | pausados: “· pausados: 1” |
| pull request (masculine) | “Nenhum pull request aberto em …” |

## Automations, thread list, MCP gateway, Modal, bb harness, Account Pooler (#273, tier 2, part 3)

| English | pt-BR |
|---|---|
| image (a Modal sandbox's container image) | imagem: “Imagem 2”, “Dockerfile da imagem 2” |
| a script's environment variables ("3 env vars") | “3 variáveis de ambiente”, “1 variável de ambiente” |
| a thread open in split (the sidebar's mini-map) | “<title> — aberta em divisão” (a conversa), as “Abrir em divisão” |
| a row action's slot ("Row action 1: Archive") | “Ação da linha 1: …”, as “Ações da linha” |
| the Account Pooler's parent pool | “são enviadas ao pool em <host>”; a provider's own credentials “credenciais próprias” |

## bb connect, side chat, Prompt Library, navigation, checkout picker, Codex's goal (#273, tier 2, part 4)

| English | pt-BR |
|---|---|
| a shared port's URL (bb connect) | «a URL da porta compartilhada 5173» |
| an account's usage window (the usage panel's warning) | janela de uso |
| a starred prompt's time (Prompt Library) | «Marcado com estrela há 3 min», «Usado há 2 d» |
| an in-progress Git operation (the checkout picker) | «uma mesclagem em andamento», «um rebase em andamento»; cherry-pick and revert stay English |
| a panel open in split (the navigation's mini-map) | «Documentos, aberto em divisão» (o painel) |
| LLM tokens (Codex's goal) | token, tokens ("800 tokens" reads as English) |
