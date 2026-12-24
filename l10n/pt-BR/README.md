<!-- GENERATED FILE, do not edit by hand. Source: dict/pt-BR/, build: npm run dict -->

# pt-BR review sheet

Every string of the pt-BR dictionary next to its English original, for a
review by a native speaker.

Terms, plugin names and the form of address are fixed in
[GLOSSARY.md](../../dict/pt-BR/GLOSSARY.md). A term that is wrong there is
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
- **File**: the dictionary file under `dict/pt-BR/` the translation comes
  from. `core.json` overrides the files in `src/`.

  A string that needs another translation in one place of bb has a second
  row right after it, with the file `context.json`: its translation is
  marked *only …* with the place, and the first row is what bb shows
  everywhere else. See [Context-dependent translations](#context-dependent-translations).

## Counts

| Strings | Count |
|---|---|
| translated | 5196 |
| kept in English on purpose | 71 |
| same as English | 48 |
| not used: sentence fragment | 0 |
| no translation of its own, but shown through a related entry or a template | 0 |
| templates | 861 |
| hints with the name their place shows | 361 |
| texts and hints of the sidebar's usage panel | 11 |
| short times of the GitHub plugin's list | 3 |
| context-dependent translations | 59 |
| sentences translated as one unit | 203 |
| window titles | 45 |

## Strings

In alphabetical order of the English text.

| Page | From | To |
|---|---|---|
| [1](strings-01.md) | % left | Copy Codex sign-in code |
| [2](strings-02.md) | Copy command | Hand off to new thread |
| [3](strings-03.md) | Handoff to new thread | Open Folder |
| [4](strings-04.md) | Open folder in… | Select elements in a Browser tab, commen… |
| [5](strings-05.md) | Select Existing worktree to load worktre… | Update in terminal |
| [6](strings-06.md) | Update it to keep using bb when sign-in… | ⚡ agent |

## Templates

Labels that bb builds with a number or a name (`dict/pt-BR/patterns.json`).
`{n}`, `{n2}`, … stand for a number, `{name}`, `{name2}`, … for a name
(a project, a machine, a plugin), `{label}`, `{label2}`, … for bb's own
labels, translated on their own ("Online", "2m ago"), `{message}`,
`{message2}`, … for a server's or a provider's message (an error), kept as
written unless it is one of bb's own messages, `{list}` for counts
bb joins with ", " ("2 files, 1 search"), each translated by its own count
template below. Lines of the English column are spellings
of the same label. Lines of the translation are its plural forms
(one, many, other in pt-BR), each led by
examples of the numbers it is used for.

| English | Translation |
|---|---|
| `{n}` project<br>`{n}` projects | **0, 1:** `{n}` projeto<br>**1000000, 2, 3, 4:** `{n}` projetos |
| `{n}` machine<br>`{n}` machines | **0, 1:** `{n}` máquina<br>**1000000, 2, 3, 4:** `{n}` máquinas |
| `{n}` thread<br>`{n}` threads | **0, 1:** `{n}` conversa<br>**1000000, 2, 3, 4:** `{n}` conversas |
| On `{name}` | Em `{name}` |
| Import `{n}` project<br>Import `{n}` projects | **0, 1:** Importar `{n}` projeto<br>**1000000, 2, 3, 4:** Importar `{n}` projetos |
| `{n}` machines need attention | Máquinas que precisam de atenção: `{n}` |
| `{n}` machines are offline | Máquinas offline: `{n}` |
| Installed on `{n}` machines | Instalado em `{n}` máquinas |
| Installed on `{n}` of `{n2}` machines | **0, 1:** Instalado em `{n}` de `{n2}` máquina<br>**1000000, 2, 3, 4:** Instalado em `{n}` de `{n2}` máquinas |
| Update all `{n}` machines now | Atualizar as `{n}` máquinas agora |
| Update all `{n}` plugin<br>Update all `{n}` plugins | **0, 1:** Atualizar `{n}` plugin<br>**1000000, 2, 3, 4:** Atualizar os `{n}` plugins |
| `{n}` plugins aren’t running<br>`{n}` plugins are not running | Plugins parados: `{n}` |
| `{n}` thread running<br>`{n}` threads running | **0, 1:** `{n}` conversa em execução<br>**1000000, 2, 3, 4:** `{n}` conversas em execução |
| Updates when all threads are idle (`{n}` running) | Atualiza quando todas as conversas estiverem ociosas (`{n}` em execução) |
| Expand `{name}` threads | Expandir as conversas de “`{name}`” |
| Collapse `{name}` threads | Recolher as conversas de “`{name}`” |
| Archive `{n}` threads? | Arquivar `{n}` conversas? |
| Delete `{n}` threads? | Excluir `{n}` conversas? |
| Delete `{n}` thread<br>Delete `{n}` threads | **0, 1:** Excluir `{n}` conversa<br>**1000000, 2, 3, 4:** Excluir `{n}` conversas |
| Archive `{n}` thread<br>Archive `{n}` threads | **0, 1:** Arquivar `{n}` conversa<br>**1000000, 2, 3, 4:** Arquivar `{n}` conversas |
| Unarchive `{n}` thread<br>Unarchive `{n}` threads | **0, 1:** Desarquivar `{n}` conversa<br>**1000000, 2, 3, 4:** Desarquivar `{n}` conversas |
| Mention `{n}` threads | Mencionar `{n}` conversas |
| `{n}` threads updated | Conversas atualizadas: `{n}` |
| Show `{n}` more | Mostrar mais `{n}` |
| `{n}` more | mais `{n}` |
| Step `{n}` of `{n2}` | Etapa `{n}` de `{n2}` |
| Context window `{n}`% used | Janela de contexto `{n}`% usada |
| Updated bb to `{name}` | bb atualizado para `{name}` |
| `{n}` file<br>`{n}` files | **0, 1:** `{n}` arquivo<br>**1000000, 2, 3, 4:** `{n}` arquivos |
| `{n}` tool<br>`{n}` tools | **0, 1:** `{n}` ferramenta<br>**1000000, 2, 3, 4:** `{n}` ferramentas |
| `{n}` command<br>`{n}` commands | **0, 1:** `{n}` comando<br>**1000000, 2, 3, 4:** `{n}` comandos |
| `{n}` search<br>`{n}` searches | **0, 1:** `{n}` busca<br>**1000000, 2, 3, 4:** `{n}` buscas |
| `{n}` image<br>`{n}` images | **0, 1:** `{n}` imagem<br>**1000000, 2, 3, 4:** `{n}` imagens |
| `{n}` subagent<br>`{n}` subagents | **0, 1:** `{n}` subagente<br>**1000000, 2, 3, 4:** `{n}` subagentes |
| `{n}` web page<br>`{n}` web pages | **0, 1:** `{n}` página web<br>**1000000, 2, 3, 4:** `{n}` páginas web |
| `{n}`m ago<br>`{n}` min ago | há `{n}` min |
| `{n}`h ago | há `{n}` h |
| `{n}`d ago | há `{n}` d |
| `{n}`w ago | há `{n}` sem |
| `{n}` warm worktree<br>`{n}` warm worktrees | **0, 1:** `{n}` worktree pronto<br>**1000000, 2, 3, 4:** `{n}` worktrees prontos |
| Update `{n}` CLIs and plugins | Atualizar CLIs e plugins (`{n}`) |
| Update `{n}` agent CLI<br>Update `{n}` agent CLIs | Atualizar CLIs de agentes (`{n}`) |
| Update `{n}` plugin<br>Update `{n}` plugins | **0, 1:** Atualizar `{n}` plugin<br>**1000000, 2, 3, 4:** Atualizar `{n}` plugins |
| Restart into bb `{name}` now | Reiniciar no bb `{name}` agora |
| ::`{name}` directives | Diretivas ::`{name}` |
| Use the repository's default branch. `{n}` warm worktree ready, so the thread starts right away.<br>Use the repository's default branch. `{n}` warm worktrees ready, so the thread starts right away. | **0, 1:** Usar a branch padrão do repositório. `{n}` worktree pronto, então a conversa começa na hora.<br>**1000000, 2, 3, 4:** Usar a branch padrão do repositório. `{n}` worktrees prontos, então a conversa começa na hora. |
| Open workspace in `{name}` | Abrir espaço de trabalho em `{name}` |
| Ran `{n}` tool<br>Ran `{n}` tools | Ferramentas: `{n}` |
| Collapse `{n}` child thread<br>Collapse `{n}` child threads | **0, 1:** Recolher `{n}` conversa filha<br>**1000000, 2, 3, 4:** Recolher `{n}` conversas filhas |
| `{n}` active child thread<br>`{n}` active child threads | **0, 1:** `{n}` conversa filha ativa<br>**1000000, 2, 3, 4:** `{n}` conversas filhas ativas |
| `{n}` active child thread, needs input: `{name}`<br>`{n}` active child threads, needs input: `{name}` | **0, 1:** `{n}` conversa filha ativa, aguardando resposta: `{name}`<br>**1000000, 2, 3, 4:** `{n}` conversas filhas ativas, aguardando resposta: `{name}` |
| Allow network connection to `{name}`? | Permitir conexão de rede com `{name}`? |
| Tool: `{name}` | Ferramenta: `{name}` |
| Permission: Read `{n}` path<br>Permission: Read `{n}` paths | **0, 1:** Permissão: ler `{n}` caminho<br>**1000000:** Permissão: ler `{n}` caminhos<br>**2, 3, 4:** Permissão: ler `{n}` caminhos |
| Permission: Write `{n}` path<br>Permission: Write `{n}` paths | **0, 1:** Permissão: gravar `{n}` caminho<br>**1000000:** Permissão: gravar `{n}` caminhos<br>**2, 3, 4:** Permissão: gravar `{n}` caminhos |
| Command: `{name}` | Comando: `{name}` |
| Action: `{name}` | Ação: `{name}` |
| Write root: `{name}` | Raiz de gravação: `{name}` |
| Session grant: Read `{n}` path<br>Session grant: Read `{n}` paths | **0, 1:** Permissão da sessão: ler `{n}` caminho<br>**1000000:** Permissão da sessão: ler `{n}` caminhos<br>**2, 3, 4:** Permissão da sessão: ler `{n}` caminhos |
| Session grant: Write `{n}` path<br>Session grant: Write `{n}` paths | **0, 1:** Permissão da sessão: gravar `{n}` caminho<br>**1000000:** Permissão da sessão: gravar `{n}` caminhos<br>**2, 3, 4:** Permissão da sessão: gravar `{n}` caminhos |
| Today, `{n}`:`{n2}` | Hoje, `{n}`:`{n2}` |
| Today, `{n}`:`{n2}` AM | Hoje, `{n}`:`{n2}` AM |
| Today, `{n}`:`{n2}` PM | Hoje, `{n}`:`{n2}` PM |
| Explored `{n}` file<br>Explored `{n}` files | **0, 1:** Explorou `{n}` arquivo<br>**1000000, 2, 3, 4:** Explorou `{n}` arquivos |
| Explored `{n}` search<br>Explored `{n}` searches | **0, 1:** Explorou `{n}` busca<br>**1000000, 2, 3, 4:** Explorou `{n}` buscas |
| Explored `{n}` list<br>Explored `{n}` lists | **0, 1:** Explorou `{n}` lista<br>**1000000, 2, 3, 4:** Explorou `{n}` listas |
| Exploring `{n}` file<br>Exploring `{n}` files | **0, 1:** Explorando `{n}` arquivo<br>**1000000, 2, 3, 4:** Explorando `{n}` arquivos |
| Exploring `{n}` search<br>Exploring `{n}` searches | **0, 1:** Explorando `{n}` busca<br>**1000000, 2, 3, 4:** Explorando `{n}` buscas |
| Exploring `{n}` list<br>Exploring `{n}` lists | **0, 1:** Explorando `{n}` lista<br>**1000000, 2, 3, 4:** Explorando `{n}` listas |
| Reply to `{n}` thread<br>Reply to `{n}` threads | **0, 1:** Responder a `{n}` conversa<br>**1000000, 2, 3, 4:** Responder a `{n}` conversas |
| Sent to `{n}` thread<br>Sent to `{n}` threads | **0, 1:** Enviado para `{n}` conversa<br>**1000000, 2, 3, 4:** Enviado para `{n}` conversas |
| Couldn't send to `{n}` thread<br>Couldn't send to `{n}` threads | **0, 1:** Não foi possível enviar para `{n}` conversa<br>**1000000, 2, 3, 4:** Não foi possível enviar para `{n}` conversas |
| Write a follow-up for all `{n}` threads | Escreva uma continuação para as `{n}` conversas |
| Running `{n}` background script<br>Running `{n}` background scripts | **0, 1:** Executando `{n}` script em segundo plano<br>**1000000, 2, 3, 4:** Executando `{n}` scripts em segundo plano |
| Running `{n}` background agent<br>Running `{n}` background agents | **0, 1:** Executando `{n}` agente em segundo plano<br>**1000000, 2, 3, 4:** Executando `{n}` agentes em segundo plano |
| Running `{n}` background command<br>Running `{n}` background commands | **0, 1:** Executando `{n}` comando em segundo plano<br>**1000000, 2, 3, 4:** Executando `{n}` comandos em segundo plano |
| Running `{n}` background activities | Executando `{n}` atividades em segundo plano |
| Running `{n}` background script: `{name}`<br>Running `{n}` background scripts: `{name}` | **0, 1:** Executando `{n}` script em segundo plano: `{name}`<br>**1000000, 2, 3, 4:** Executando `{n}` scripts em segundo plano: `{name}` |
| Running `{n}` background agent: `{name}`<br>Running `{n}` background agents: `{name}` | **0, 1:** Executando `{n}` agente em segundo plano: `{name}`<br>**1000000, 2, 3, 4:** Executando `{n}` agentes em segundo plano: `{name}` |
| Running `{n}` background command: `{name}`<br>Running `{n}` background commands: `{name}` | **0, 1:** Executando `{n}` comando em segundo plano: `{name}`<br>**1000000, 2, 3, 4:** Executando `{n}` comandos em segundo plano: `{name}` |
| Running `{n}` background activities: `{name}` | Executando `{n}` atividades em segundo plano: `{name}` |
| Send to `{n}` thread (Enter)<br>Send to `{n}` threads (Enter) | **0, 1:** Enviar para `{n}` conversa (Enter)<br>**1000000, 2, 3, 4:** Enviar para `{n}` conversas (Enter) |
| Sign in to `{name}` | Entrar em `{name}` |
| Sign in as `{name}`. | Entre como `{name}`. |
| Connections in `{name}` | Conexões em `{name}` |
| Who can use `{name}` | Quem pode usar `{name}` |
| Signed in · until `{name}` | Conectado · até `{name}` |
| Collapse `{name}` section | Recolher a seção “`{name}`” |
| Expand `{name}` section | Expandir a seção “`{name}`” |
| New thread in `{name}` section | Nova conversa na seção “`{name}`” |
| `{name}` section actions | Ações da seção “`{name}`” |
| Project: `{name}` | Projeto: `{name}` |
| Section: `{name}` | Seção: `{name}` |
| Attachment: `{name}` | Anexo: `{name}` |
| Folder: `{name}` | Pasta: `{name}` |
| Thread storage: `{name}` | Armazenamento da conversa: `{name}` |
| Tasks: `{name}` | Tarefas: `{name}` |
| Docs: `{name}` | Documentos: `{name}` |
| GitHub issues: `{name}` | Issues do GitHub: `{name}` |
| GitHub pull requests: `{name}` | Pull requests do GitHub: `{name}` |
| Environment: `{name}` | Ambiente: `{name}` |
| Nothing to update on `{name}`. | Nada a atualizar em `{name}`. |
| Copy branch name: `{name}` | Copiar nome da branch: `{name}` |
| Detached HEAD: `{name}` | HEAD desanexado: `{name}` |
| Empty branch: `{name}` | Branch vazia: `{name}` |
| Current: `{name}` | Atual: `{name}` |
| Checkout branch: `{name}` | Mudar para a branch `{name}` |
| Create a new branch from `{name}` | Criar uma nova branch a partir de `{name}` |
| Even with `{name}` | Em dia com `{name}` |
| `{n}` ahead of `{name}` | `{n}` à frente de `{name}` |
| `{n}` behind `{name}` | `{n}` atrás de `{name}` |
| `{n}` ahead, `{n2}` behind `{name}` | `{n}` à frente e `{n2}` atrás de `{name}` |
| `{n}` ahead, `{n2}` behind relative to `{name}` | `{n}` à frente e `{n2}` atrás de `{name}` |
| `{n}` ahead | `{n}` à frente |
| `{n}` behind | `{n}` atrás |
| `{n}` ahead, `{n2}` behind | `{n}` à frente e `{n2}` atrás |
| `{name}` is offline | A máquina “`{name}`” está offline |
| `{name}` cleanup failed | Falha na limpeza da máquina “`{name}`” |
| `{name}` is offline. | `{name}` está offline. |
| The skills go in \~/.agents/skills and \~/.claude/skills on `{name}`, replacing any copy already there. | As habilidades vão para \~/.agents/skills e \~/.claude/skills em `{name}`, substituindo qualquer cópia já existente. |
| Nothing to update on all `{n}` machines. | Nada a atualizar nas `{n}` máquinas. |
| `{name}` thread limit | Limite de conversas em `{name}` |
| Create a worktree from `{name}` | Criar um worktree a partir de `{name}` |
| Ran `{name}` | Executado: `{name}` |
| Ran `{n}` command<br>Ran `{n}` commands | Comandos: `{n}` |
| Ran `{n}` plugin step<br>Ran `{n}` plugin steps | Etapas de plugin: `{n}` |
| Nothing to update on `{n}` machine. `{n2}` offline.<br>Nothing to update on `{n}` machines. `{n2}` offline. | Nada a atualizar nas máquinas online (`{n}`). Offline: `{n2}`. |
| Create a worktree from `{name}`, and worktrees of `{name2}` from their default branches | Criar um worktree a partir de `{name}`, e worktrees de `{name2}` a partir das branches padrão deles |
| Steer current run (Enter), `{name}` to queue | Guiar a execução atual (Enter), `{name}` para pôr na fila |
| Steer when ready (Enter), `{name}` to queue | Guiar quando pronto (Enter), `{name}` para pôr na fila |
| Queue follow-up (Enter), `{name}` to steer | Pôr a continuação na fila (Enter), `{name}` para guiar |
| When enabled, localhost URLs are rewritten to use the same host or IP address you use to open BB. For example: `{name}` → `{name2}` | Quando ativado, URLs de localhost são reescritas para usar o mesmo host ou endereço IP que você usa para abrir o BB. Por exemplo: `{name}` → `{name2}` |
| Archived `{n}` thread<br>Archived `{n}` threads | **0, 1:** `{n}` conversa arquivada<br>**1000000, 2, 3, 4:** `{n}` conversas arquivadas |
| Plugin: `{name}` | Plugin: `{name}` |
| Signed in with an API key, `{n}` model<br>Signed in with an API key, `{n}` models | **0, 1:** Conectado com chave de API, `{n}` modelo<br>**1000000, 2, 3, 4:** Conectado com chave de API, `{n}` modelos |
| Signed in with a subscription, `{n}` model<br>Signed in with a subscription, `{n}` models | **0, 1:** Conectado com assinatura, `{n}` modelo<br>**1000000, 2, 3, 4:** Conectado com assinatura, `{n}` modelos |
| Signed in, `{n}` model<br>Signed in, `{n}` models | **0, 1:** Conectado, `{n}` modelo<br>**1000000, 2, 3, 4:** Conectado, `{n}` modelos |
| Uploading `{name}` | Enviando `{name}` |
| bb puts this in front of every branch it creates for a worktree, such as `{name}`. Leave it empty for no prefix. | O bb coloca isto no início de cada branch que cria para um worktree, por exemplo `{name}`. Deixe vazio para não usar prefixo. |
| {label} (skipped) | {label} (etapa pulada) |
| {label} · paired {label2} | {label} · pareada {label2} |
| {label} · paired Yesterday | {label} · pareada ontem |
| last seen {label} | última conexão {label} |
| `{n}` question<br>`{n}` questions | **0, 1:** `{n}` pergunta<br>**1000000, 2, 3, 4:** `{n}` perguntas |
| Question `{n}` | Pergunta `{n}` |
| Question `{n}` of `{n2}` | Pergunta `{n}` de `{n2}` |
| `{n}` of `{n2}` | `{n}` de `{n2}` |
| `{n}`% used | `{n}`% usado |
| Resets in `{n}` min | Redefinição em `{n}` min |
| Resets in `{n}` hr | Redefinição em `{n}` h |
| Resets in `{n}` hr `{n2}` min | Redefinição em `{n}` h `{n2}` min |
| Resets `{name}` | Redefinição: `{name}` |
| Weekly · `{name}` | Semanal · `{name}` |
| Five-hour limit · `{name}` | Limite de cinco horas · `{name}` |
| Daily limit · `{name}` | Limite diário · `{name}` |
| `{n}` day limit | **0, 1:** Limite de `{n}` dia<br>**1000000, 2, 3, 4:** Limite de `{n}` dias |
| `{n}` hour limit | **0, 1:** Limite de `{n}` hora<br>**1000000, 2, 3, 4:** Limite de `{n}` horas |
| Exhausted · resets in `{n}`h `{n2}`m | Limite esgotado · redefinição em `{n}` h `{n2}` min |
| Exhausted · resets in `{n}`m | Limite esgotado · redefinição em `{n}` min |
| Exhausted · resets `{name}` | Limite esgotado · redefinição: `{name}` |
| Held · retry at `{name}` | Em pausa · nova tentativa: `{name}` |
| `{n}` hour | **0, 1:** `{n}` hora<br>**1000000, 2, 3, 4:** `{n}` horas |
| `{n}` minute | **0, 1:** `{n}` minuto<br>**1000000, 2, 3, 4:** `{n}` minutos |
| `{n}` day | **0, 1:** `{n}` dia<br>**1000000, 2, 3, 4:** `{n}` dias |
| issued `{n}` min ago | emitido há `{n}` min |
| issued `{n}`h ago | emitido há `{n}` h |
| issued `{n}`d ago | emitido há `{n}` d |
| used `{n}` min ago | usado há `{n}` min |
| used `{n}`h ago | usado há `{n}` h |
| used `{n}`d ago | usado há `{n}` d |
| Column `{n}` | Coluna `{n}` |
| Showing the first `{n}` rows. | Mostrando as primeiras `{n}` linhas. |
| Showing the first `{n}` columns. | Mostrando as primeiras `{n}` colunas. |
| Showing the first `{n}` rows and `{n2}` columns. | Mostrando as primeiras `{n}` linhas e `{n2}` colunas. |
| Mentions with `{name}` | Menções com `{name}` |
| Show `{name}` panel | Mostrar painel “`{name}`” |
| `{n}` processor<br>`{n}` processors | **0, 1:** `{n}` processador<br>**1000000, 2, 3, 4:** `{n}` processadores |
| Auto (`{n}`) | Auto (`{n}`) |
| `{n}` ready | **0, 1:** `{n}` pronto<br>**1000000, 2, 3, 4:** `{n}` prontos |
| `{n}` setting up | `{n}` em configuração |
| Project (`{n}`) | Projeto (`{n}`) |
| Not found on `{name}`. Pick another machine above. | Não encontrado na máquina “`{name}`”. Escolha outra máquina acima. |
| `{n}` changed lines. | `{n}` linhas alteradas. |
| Showing the first `{n}` changed file; shown slice: `{n2}` insertion, `{n3}` deletion<br>Showing the first `{n}` changed file; shown slice: `{n2}` insertion, `{n3}` deletions<br>Showing the first `{n}` changed file; shown slice: `{n2}` insertions, `{n3}` deletion<br>Showing the first `{n}` changed file; shown slice: `{n2}` insertions, `{n3}` deletions<br>Showing the first `{n}` changed files; shown slice: `{n2}` insertion, `{n3}` deletion<br>Showing the first `{n}` changed files; shown slice: `{n2}` insertion, `{n3}` deletions<br>Showing the first `{n}` changed files; shown slice: `{n2}` insertions, `{n3}` deletion<br>Showing the first `{n}` changed files; shown slice: `{n2}` insertions, `{n3}` deletions | Mostrando os primeiros arquivos alterados: `{n}`; na parte exibida, inserções: `{n2}`, exclusões: `{n3}` |
| Fork `{name}` into a new bb skill | Fazer fork de “`{name}`” numa nova habilidade do bb |
| `{n}` install<br>`{n}` installs | **0, 1:** `{n}` instalação<br>**1000000, 2, 3, 4:** `{n}` instalações |
| Record shortcut for {label}, current shortcut `{name}` | Gravar atalho para “{label}”, atalho atual: `{name}` |
| Record shortcut for {label}, current shortcut unassigned | Gravar atalho para “{label}”, sem atalho atribuído |
| Recording shortcut for {label}. Press keys or Escape to cancel. | Gravando atalho para “{label}”. Pressione as teclas ou Escape para cancelar. |
| Clear shortcut for {label} | Limpar o atalho de “{label}” |
| Reset shortcut for {label} | Redefinir o atalho de “{label}” |
| Sort: {label} | Ordem: {label} |
| Sort: {label}, ascending | Ordem: {label}, crescente |
| Sort: {label}, descending | Ordem: {label}, decrescente |
| `{name}` update available | Atualização disponível de `{name}` |
| `{name}` CLI not installed | CLI de `{name}` não instalada |
| `{name}` update needed | Atualização necessária de `{name}` |
| Install `{name}` so bb can start `{name}` sessions. | Instale `{name}` para que o bb possa iniciar sessões de `{name}`. |
| `{name}`; required `{name2}`+ | `{name}`; requer `{name2}`+ |
| Installed version unknown; required `{name}`+ | Versão instalada desconhecida; requer `{name}`+ |
| `{name}`; requires a newer version | `{name}`; requer uma versão mais nova |
| `{name}`; newer release available | `{name}`; há uma versão mais nova |
| Installed version unknown -\> `{name}` | Versão instalada desconhecida -\> `{name}` |
| Install `{name}` before starting a thread. | Instale `{name}` antes de iniciar uma conversa. |
| Update `{name}` before starting a thread. | Atualize `{name}` antes de iniciar uma conversa. |
| Installed `{name}`; version `{name2}` or newer is required. | Versão instalada: `{name}`; é necessária a versão `{name2}` ou mais nova. |
| Installed `{name}`; a newer version is required. | Versão instalada: `{name}`; é necessária uma versão mais nova. |
| Version `{name}` or newer is required. | É necessária a versão `{name}` ou mais nova. |
| Change issue #`{n}` state, currently open | Alterar status da issue #`{n}`, atualmente aberta |
| Change issue #`{n}` state, currently closed | Alterar status da issue #`{n}`, atualmente fechada |
| #`{n}` closed | Issue #`{n}` fechada |
| #`{n}` reopened | Issue #`{n}` reaberta |
| `{n}` repo · synced {label}<br>`{n}` repos · synced {label} | **0, 1:** `{n}` repositório · sincronizado {label}<br>**1000000, 2, 3, 4:** `{n}` repositórios · sincronizados {label} |
| `{n}` repo · synced never<br>`{n}` repos · synced never | **0, 1:** `{n}` repositório · nunca sincronizado<br>**1000000, 2, 3, 4:** `{n}` repositórios · nunca sincronizados |
| Assigned to #`{n}` | Issue #`{n}` atribuída a você |
| Unassigned from #`{n}` | Issue #`{n}` não está mais atribuída a você |
| `{n}` list<br>`{n}` lists | **0, 1:** `{n}` lista<br>**1000000, 2, 3, 4:** `{n}` listas |
| Explored {list} | Explorou {list} |
| Exploring {list} | Explorando {list} |
| Created `{n}` file<br>Created `{n}` files | **0, 1:** `{n}` arquivo criado<br>**1000000, 2, 3, 4:** `{n}` arquivos criados |
| Deleted `{n}` file<br>Deleted `{n}` files | **0, 1:** `{n}` arquivo excluído<br>**1000000, 2, 3, 4:** `{n}` arquivos excluídos |
| Edited `{n}` file<br>Edited `{n}` files | **0, 1:** `{n}` arquivo editado<br>**1000000, 2, 3, 4:** `{n}` arquivos editados |
| Renamed `{n}` file<br>Renamed `{n}` files | **0, 1:** `{n}` arquivo renomeado<br>**1000000, 2, 3, 4:** `{n}` arquivos renomeados |
| Creating `{n}` file<br>Creating `{n}` files | **0, 1:** Criando `{n}` arquivo<br>**1000000, 2, 3, 4:** Criando `{n}` arquivos |
| Deleting `{n}` file<br>Deleting `{n}` files | **0, 1:** Excluindo `{n}` arquivo<br>**1000000, 2, 3, 4:** Excluindo `{n}` arquivos |
| Editing `{n}` file<br>Editing `{n}` files | **0, 1:** Editando `{n}` arquivo<br>**1000000, 2, 3, 4:** Editando `{n}` arquivos |
| Renaming `{n}` file<br>Renaming `{n}` files | **0, 1:** Renomeando `{n}` arquivo<br>**1000000, 2, 3, 4:** Renomeando `{n}` arquivos |
| Running `{n}` command<br>Running `{n}` commands | **0, 1:** Executando `{n}` comando<br>**1000000, 2, 3, 4:** Executando `{n}` comandos |
| Ran `{n}` subagent<br>Ran `{n}` subagents | Subagentes: `{n}` |
| Running `{n}` subagent<br>Running `{n}` subagents | **0, 1:** Executando `{n}` subagente<br>**1000000, 2, 3, 4:** Executando `{n}` subagentes |
| Running `{n}` tool<br>Running `{n}` tools | **0, 1:** Executando `{n}` ferramenta<br>**1000000, 2, 3, 4:** Executando `{n}` ferramentas |
| Running `{n}` plugin step<br>Running `{n}` plugin steps | **0, 1:** Executando `{n}` etapa de plugin<br>**1000000, 2, 3, 4:** Executando `{n}` etapas de plugin |
| Viewed `{n}` image<br>Viewed `{n}` images | **0, 1:** `{n}` imagem vista<br>**1000000, 2, 3, 4:** `{n}` imagens vistas |
| Viewing `{n}` image<br>Viewing `{n}` images | **0, 1:** Vendo `{n}` imagem<br>**1000000, 2, 3, 4:** Vendo `{n}` imagens |
| Generated `{n}` image<br>Generated `{n}` images | **0, 1:** `{n}` imagem gerada<br>**1000000, 2, 3, 4:** `{n}` imagens geradas |
| Generating `{n}` image<br>Generating `{n}` images | **0, 1:** Gerando `{n}` imagem<br>**1000000, 2, 3, 4:** Gerando `{n}` imagens |
| Updated plan `{n}` time<br>Updated plan `{n}` times | **0, 1:** Plano atualizado `{n}` vez<br>**1000000, 2, 3, 4:** Plano atualizado `{n}` vezes |
| `{n}` search query<br>`{n}` search queries | **0, 1:** `{n}` consulta<br>**1000000, 2, 3, 4:** `{n}` consultas |
| `{n}` plugin step<br>`{n}` plugin steps | **0, 1:** `{n}` etapa de plugin<br>**1000000, 2, 3, 4:** `{n}` etapas de plugin |
| Researched {list} | Pesquisou {list} |
| Researching {list} | Pesquisando {list} |
| `{n}` file change<br>`{n}` file changes | **0, 1:** `{n}` alteração de arquivo<br>**1000000, 2, 3, 4:** `{n}` alterações de arquivos |
| Waiting for approval on {list} | Aguardando aprovação para {list} |
| Denied {list} | Negado: {list} |
| `{n}` error<br>`{n}` errors | **0, 1:** `{n}` erro<br>**1000000, 2, 3, 4:** `{n}` erros |
| `{n}` interrupted | **0, 1:** `{n}` interrompido<br>**1000000, 2, 3, 4:** `{n}` interrompidos |
| {list} | {list} |
| Open folder in `{name}` | Abrir pasta em `{name}` |
| Open folder in `{name}` (`{name2}`) | Abrir pasta em `{name}` (`{name2}`) |
| Cleanup failed: {message} | Falha na limpeza: {message} |
| Machine resume failed: {message} | Não foi possível retomar a máquina: {message} |
| Machine suspension failed: {message} | Não foi possível pausar a máquina: {message} |
| Needs recovery: {message} | Precisa de recuperação: {message} |
| Needs recovery: {message} Inspect its folder, then run bb environment cleanup `{name}` --recover. | Precisa de recuperação: {message} Verifique a pasta do ambiente e depois execute bb environment cleanup `{name}` --recover. |
| The "`{name}`" machine provider (plugin "`{name2}`") failed: {message} | O provedor de máquinas “`{name}`” (plugin “`{name2}`”) falhou: {message} |
| Creating `{name}`… | Criando `{name}`… |
| `{n}`+ file<br>`{n}`+ files | **0, 1:** `{n}`+ arquivo<br>**1000000, 2, 3, 4:** `{n}`+ arquivos |
| `{n}` of `{n2}` files | **0, 1:** `{n}` de `{n2}` arquivo<br>**1000000, 2, 3, 4:** `{n}` de `{n2}` arquivos |
| `{n}` of `{n2}`+ files | **0, 1:** `{n}` de `{n2}`+ arquivo<br>**1000000, 2, 3, 4:** `{n}` de `{n2}`+ arquivos |
| `{n}` of `{n2}` changed files match the filter | Arquivos alterados que correspondem ao filtro: `{n}` de `{n2}` |
| `{n}` of `{n2}`+ changed files match the filter | Arquivos alterados que correspondem ao filtro: `{n}` de `{n2}`+ |
| No files match “`{name}`” | Nenhum arquivo corresponde a “`{name}`” |
| `{n}` star<br>`{n}` stars | **0, 1:** `{n}` estrela<br>**1000000, 2, 3, 4:** `{n}` estrelas |
| `{n}`K stars | `{n}`K estrelas |
| `{n}`M stars | `{n}`M de estrelas |
| `{n}`K installs | `{n}`K instalações |
| `{n}`M installs | `{n}`M de instalações |
| No skills match "`{name}`" | Nenhuma habilidade corresponde a “`{name}`” |
| No skills match "`{name}`" with these filters. | Nenhuma habilidade corresponde a “`{name}`” com estes filtros. |
| No skills.sh resources match "`{name}`" | Nenhum recurso do skills.sh corresponde a “`{name}`” |
| No plugins match "`{name}`" | Nenhum plugin corresponde a “`{name}`” |
| No plugins match "`{name}`" with these filters. | Nenhum plugin corresponde a “`{name}`” com estes filtros. |
| Delete "`{name}`" from its current location? This cannot be undone. | Excluir “`{name}`” do local atual? Esta ação não pode ser desfeita. |
| `{n}` plugins listed. Adding a marketplace installs nothing. | **0, 1:** `{n}` plugin listado. Adicionar um marketplace não instala nada.<br>**1000000, 2, 3, 4:** `{n}` plugins listados. Adicionar um marketplace não instala nada. |
| Change when queued message `{n}` sends | Alterar o horário de envio da mensagem `{n}` na fila |
| Delete queued message `{n}` | Excluir a mensagem `{n}` da fila |
| Edit queued message `{n}` | Editar a mensagem `{n}` da fila |
| Editing queued message `{n}` | Editando a mensagem `{n}` da fila |
| Reorder queued message `{n}` | Reordenar a mensagem `{n}` da fila |
| Send queued message `{n}` now | Enviar agora a mensagem `{n}` da fila |
| Steer queued message `{n}` when ready | Guiar com a mensagem `{n}` da fila quando pronto |
| Queued message `{n}` actions | Ações da mensagem `{n}` da fila |
| `{n}` attachment<br>`{n}` attachments | **0, 1:** `{n}` anexo<br>**1000000, 2, 3, 4:** `{n}` anexos |
| Sending today at `{name}` | Será enviada hoje às `{name}` |
| Sending tomorrow at `{name}` | Será enviada amanhã às `{name}` |
| Sending `{name}` at `{name2}` | Será enviada em `{name}` às `{name2}` |
| Local time · `{name}` | Horário local · `{name}` |
| Local time · `{name}` (`{name2}`) | Horário local · `{name}` (`{name2}`) |
| Compact `{n}` tokens before sending | **0, 1:** Compactar `{n}` token antes de enviar<br>**1000000, 2, 3, 4:** Compactar `{n}` tokens antes de enviar |
| Compact `{n}`k tokens before sending | Compactar `{n}`k tokens antes de enviar |
| Compact `{n}`m tokens before sending | Compactar `{n}`m tokens antes de enviar |
| Keep all `{n}` tokens of history | **0, 1:** Manter o histórico completo (`{n}` token)<br>**1000000, 2, 3, 4:** Manter o histórico completo (`{n}` tokens) |
| Keep all `{n}`k tokens of history | Manter o histórico completo (`{n}`k tokens) |
| Keep all `{n}`m tokens of history | Manter o histórico completo (`{n}`m tokens) |
| Compact `{n}` | Compactar `{n}` |
| Compact `{n}`k | Compactar `{n}`k |
| Compact `{n}`m | Compactar `{n}`m |
| Compact `{n}` tokens, then send (Enter) | **0, 1:** Compactar `{n}` token e depois enviar (Enter)<br>**1000000, 2, 3, 4:** Compactar `{n}` tokens e depois enviar (Enter) |
| Compact `{n}`k tokens, then send (Enter) | Compactar `{n}`k tokens e depois enviar (Enter) |
| Compact `{n}`m tokens, then send (Enter) | Compactar `{n}`m tokens e depois enviar (Enter) |
| Send with all `{n}` tokens. | **0, 1:** Enviar com `{n}` token.<br>**1000000, 2, 3, 4:** Enviar com todos os `{n}` tokens. |
| Send with all `{n}`k tokens. | Enviar com todos os `{n}`k tokens. |
| Send with all `{n}`m tokens. | Enviar com todos os `{n}`m tokens. |
| Prompt cache expired: compacting `{n}` tokens before sending | **0, 1:** O cache do prompt expirou: `{n}` token será compactado antes do envio<br>**1000000, 2, 3, 4:** O cache do prompt expirou: `{n}` tokens serão compactados antes do envio |
| Prompt cache expired: compacting `{n}`k tokens before sending | O cache do prompt expirou: `{n}`k tokens serão compactados antes do envio |
| Prompt cache expired: compacting `{n}`m tokens before sending | O cache do prompt expirou: `{n}`m tokens serão compactados antes do envio |
| Prompt cache expired: keeping all `{n}` tokens | **0, 1:** O cache do prompt expirou: `{n}` token será mantido<br>**1000000, 2, 3, 4:** O cache do prompt expirou: todos os `{n}` tokens serão mantidos |
| Prompt cache expired: keeping all `{n}`k tokens | O cache do prompt expirou: todos os `{n}`k tokens serão mantidos |
| Prompt cache expired: keeping all `{n}`m tokens | O cache do prompt expirou: todos os `{n}`m tokens serão mantidos |
| The next send keeps all `{n}` tokens. Click to compact first | **0, 1:** O próximo envio mantém `{n}` token. Clique para compactar antes<br>**1000000, 2, 3, 4:** O próximo envio mantém todos os `{n}` tokens. Clique para compactar antes |
| The next send keeps all `{n}`k tokens. Click to compact first | O próximo envio mantém todos os `{n}`k tokens. Clique para compactar antes |
| The next send keeps all `{n}`m tokens. Click to compact first | O próximo envio mantém todos os `{n}`m tokens. Clique para compactar antes |
| The prompt cache expired. The next send compacts `{n}` tokens first. Click to keep full history | **0, 1:** O cache do prompt expirou. O próximo envio compacta antes `{n}` token. Clique para manter o histórico completo<br>**1000000, 2, 3, 4:** O cache do prompt expirou. O próximo envio compacta antes `{n}` tokens. Clique para manter o histórico completo |
| The prompt cache expired. The next send compacts `{n}`k tokens first. Click to keep full history | O cache do prompt expirou. O próximo envio compacta antes `{n}`k tokens. Clique para manter o histórico completo |
| The prompt cache expired. The next send compacts `{n}`m tokens first. Click to keep full history | O cache do prompt expirou. O próximo envio compacta antes `{n}`m tokens. Clique para manter o histórico completo |
| This thread sat idle past its prompt cache, so your next message re-processes all `{n}` tokens, which is slower and costs more. | **0, 1:** Esta conversa ficou em repouso além do cache do prompt, então sua próxima mensagem vai reprocessar `{n}` token, o que é mais lento e custa mais.<br>**1000000, 2, 3, 4:** Esta conversa ficou em repouso além do cache do prompt, então sua próxima mensagem vai reprocessar todos os `{n}` tokens, o que é mais lento e custa mais. |
| This thread sat idle past its prompt cache, so your next message re-processes all `{n}`k tokens, which is slower and costs more. | Esta conversa ficou em repouso além do cache do prompt, então sua próxima mensagem vai reprocessar todos os `{n}`k tokens, o que é mais lento e custa mais. |
| This thread sat idle past its prompt cache, so your next message re-processes all `{n}`m tokens, which is slower and costs more. | Esta conversa ficou em repouso além do cache do prompt, então sua próxima mensagem vai reprocessar todos os `{n}`m tokens, o que é mais lento e custa mais. |
| Asked by the agent through `{name}` | Pergunta do agente por meio de `{name}` |
| Requested by `{name}` | Solicitado por `{name}` |
| Loading the `{name}` form | Carregando o formulário de `{name}` |
| Waiting for `{name}` to load. | Aguardando `{name}` carregar. |
| `{name}` didn't load. | `{name}` não carregou. |
| Show `{name}` with | Mostrar `{name}` com |
| Collapse workflow `{name}` | Recolher o fluxo de trabalho “`{name}`” |
| Workflow: `{name}` | Fluxo de trabalho: `{name}` |
| Workflow controls: `{name}` | Controles do fluxo de trabalho “`{name}`” |
| Open workflow `{name}` in side panel | Abrir o fluxo de trabalho “`{name}`” no painel lateral |
| Collapse `{n}` workflow<br>Collapse `{n}` workflows | **0, 1:** Recolher `{n}` fluxo de trabalho<br>**1000000, 2, 3, 4:** Recolher `{n}` fluxos de trabalho |
| `{n}` workflow running. Show all<br>`{n}` workflows running. Show all | **0, 1:** `{n}` fluxo de trabalho em execução. Mostrar todos<br>**1000000, 2, 3, 4:** `{n}` fluxos de trabalho em execução. Mostrar todos |
| `{n}`/`{n2}` agents | **0, 1:** `{n}`/`{n2}` agente<br>**1000000, 2, 3, 4:** `{n}`/`{n2}` agentes |
| Background agent: `{name}` | Agente em segundo plano: `{name}` |
| Background agent: `{name}` · Model `{name2}` | Agente em segundo plano: `{name}` · Modelo `{name2}` |
| Background command: `{name}` | Comando em segundo plano: `{name}` |
| Background script: `{name}` | Script em segundo plano: `{name}` |
| Stop background agent: `{name}` | Parar o agente em segundo plano: `{name}` |
| Stop background command: `{name}` | Parar o comando em segundo plano: `{name}` |
| Stop background script: `{name}` | Parar o script em segundo plano: `{name}` |
| What `{name}` is doing | O que `{name}` está fazendo |
| Model: `{name}` | Modelo: `{name}` |
| To-do list: `{n}` of `{n2}` item complete<br>To-do list: `{n}` of `{n2}` items complete | **0, 1:** Lista de tarefas: `{n}` de `{n2}` item concluído<br>**1000000, 2, 3, 4:** Lista de tarefas: `{n}` de `{n2}` itens concluídos |
| `{n}`/`{n2}` complete | **0, 1:** `{n}`/`{n2}` concluído<br>**1000000, 2, 3, 4:** `{n}`/`{n2}` concluídos |
| `{n}`/`{n2}` steps done | **0, 1:** `{n}`/`{n2}` etapa concluída<br>**1000000, 2, 3, 4:** `{n}`/`{n2}` etapas concluídas |
| Retry failed turn from {label} | Repetir turno com falha de {label} |
| Scheduled for {label} | Envio: {label} |
| Scheduled for Tomorrow `{name}` | Envio: amanhã, `{name}` |
| Held by `{name}` · {message} | Retido por `{name}` · {message} |
| Waiting for `{name}` to be ready | Aguardando `{name}` ficar pronto |
| Ownership changed for `{n}` thread<br>Ownership changed for `{n}` threads | **0, 1:** A responsabilidade de `{n}` conversa mudou<br>**1000000, 2, 3, 4:** A responsabilidade de `{n}` conversas mudou |
| Show `{n}` more line<br>Show `{n}` more lines | **0, 1:** Mostrar mais `{n}` linha<br>**1000000, 2, 3, 4:** Mostrar mais `{n}` linhas |
| Preview of `{n}` character. The full output loads when this finishes.<br>Preview of `{n}` characters. The full output loads when this finishes. | **0, 1:** Prévia de `{n}` caractere. A saída completa será carregada quando isto terminar.<br>**1000000, 2, 3, 4:** Prévia de `{n}` caracteres. A saída completa será carregada quando isto terminar. |
| Preview of `{n}` character. The full output exceeds the detail response limit.<br>Preview of `{n}` characters. The full output exceeds the detail response limit. | **0, 1:** Prévia de `{n}` caractere. A saída completa excede o limite da resposta de detalhes.<br>**1000000, 2, 3, 4:** Prévia de `{n}` caracteres. A saída completa excede o limite da resposta de detalhes. |
| Preview of `{n}` character. The full output is no longer available because its retention period ended.<br>Preview of `{n}` characters. The full output is no longer available because its retention period ended. | **0, 1:** Prévia de `{n}` caractere. A saída completa não está mais disponível porque o período de retenção terminou.<br>**1000000, 2, 3, 4:** Prévia de `{n}` caracteres. A saída completa não está mais disponível porque o período de retenção terminou. |
| Loading the full output (`{n}` character)…<br>Loading the full output (`{n}` characters)… | **0, 1:** Carregando a saída completa (`{n}` caractere)…<br>**1000000, 2, 3, 4:** Carregando a saída completa (`{n}` caracteres)… |
| Failed to load the full output (`{n}` character).<br>Failed to load the full output (`{n}` characters). | **0, 1:** Não foi possível carregar a saída completa (`{n}` caractere).<br>**1000000, 2, 3, 4:** Não foi possível carregar a saída completa (`{n}` caracteres). |
| `{n}` character<br>`{n}` characters | **0, 1:** `{n}` caractere<br>**1000000, 2, 3, 4:** `{n}` caracteres |
| Generated image: `{name}` | Imagem gerada: `{name}` |
| Viewed image: `{name}` | Imagem vista: `{name}` |
| Open image preview: `{name}` | Abrir a prévia da imagem: `{name}` |
| Open `{name}` in full screen preview | Abrir `{name}` na prévia em tela cheia |
| Copy path for `{name}` | Copiar o caminho de `{name}` |
| Open `{name}` in editor | Abrir `{name}` no editor |
| `{name}` has no changes to expand | `{name}` não tem alterações para expandir |
| `{name}` image preview | Prévia da imagem `{name}` |
| Open in editor (`{name}`) | Abrir no editor (`{name}`) |
| detached `{name}` | `{name}` desanexado |
| `{name}` (empty) | `{name}` (vazia) |
| Unknown checkout: {message} | Cópia local desconhecida: {message} |
| Could not load models for `{name}`. | Não foi possível carregar os modelos de `{name}`. |
| `{name}` (current thread) | `{name}` (conversa atual) |
| Provider, model and reasoning (`{name}`) | Provedor, modelo e raciocínio (`{name}`) |
| Turn on {label} to use this model | Ative “{label}” para usar este modelo |
| Turn off {label} to use this model | Desative “{label}” para usar este modelo |
| Not available with {label} set to {label2} | Indisponível com “{label}” definido como {label2} |
| Microphone `{n}` | Microfone `{n}` |
| Attachment only (`{n}` file)<br>Attachment only (`{n}` files) | **0, 1:** Só anexo (`{n}` arquivo)<br>**1000000, 2, 3, 4:** Só anexos (`{n}` arquivos) |
| Attachment only (`{name}`) | Só anexo (`{name}`) |
| Failed to attach: `{name}` | Não foi possível anexar: `{name}` |
| Failed to attach `{name}`: {message} | Não foi possível anexar `{name}`: {message} |
| Question `{n}` answer | Resposta à pergunta `{n}` |
| Filter and sort: {label}, {label2} | Filtro e ordem: {label}, {label2} |
| Filter and sort: {label}, {label2}, ascending | Filtro e ordem: {label}, {label2}, crescente |
| Filter and sort: {label}, {label2}, descending | Filtro e ordem: {label}, {label2}, decrescente |
| {label}, ascending. Sort descending | {label}, crescente. Ordenar de forma decrescente |
| {label}, descending. Sort ascending | {label}, decrescente. Ordenar de forma crescente |
| Use `{name}`+Enter to open in split. Use Escape to return to commands. | Use `{name}`+Enter para abrir em divisão. Use Escape para voltar aos comandos. |
| {label} (Esc) | {label} (Esc) |
| Thread details: `{name}` | Detalhes da conversa: `{name}` |
| Thread: `{name}` | Conversa: `{name}` |
| `{n}`+ results | `{n}`+ resultados |
| A compatible update to `{name}` is still available. Retry when you’re ready. | Uma atualização compatível para `{name}` continua disponível. Tente de novo quando quiser. |
| Abandon only if `{name}` isn't running the server. If it already took over, two servers will run with the same data. | Abandone a mudança só se o servidor não estiver rodando em `{name}`. Se a mudança já tiver terminado lá, dois servidores vão rodar com os mesmos dados. |
| Actions for `{n}` threads | Ações de `{n}` conversas |
| All `{n}` machines are offline. | Todas as `{n}` máquinas estão offline. |
| Allow Full Disk Access for `{name}` | Permitir Acesso Total ao Disco para `{name}` |
| Already installed for use outside bb at `{name}`, by npm. | Já instalada pelo npm para uso fora do bb em `{name}`. |
| Also listed in `{name}` | Também listado em `{name}` |
| Also published in `{name}` | Também publicado em `{name}` |
| Another bb at `{name}` comes first on your PATH. Remove it to install this one. | Outro bb em `{name}` vem antes no seu PATH. Remova-o para instalar este. |
| Another plugin with the ID “`{name}`” is installed from `{name2}`. Remove it to install this one. | Outro plugin com o ID “`{name}`” está instalado de `{name2}`. Remova-o para instalar este. |
| Browse {label} plugins | Ver plugins da categoria “{label}” |
| Browse to the project folder on `{name}`, or edit the path directly. | Navegue até a pasta do projeto em `{name}` ou edite o caminho diretamente. |
| Can't import from `{name}` | Não foi possível importar de `{name}` |
| Can't reach `{name}`. Make sure bb is running there, then retry. | Não foi possível acessar `{name}`. Verifique se o bb está rodando lá e tente de novo. |
| Cancel signing in to `{name}` | Cancelar o login em `{name}` |
| Category: {label} | Categoria: {label} |
| Changelog for bb `{name}` | Novidades do bb `{name}` |
| Check `{name}`'s CLIs again | Verificar de novo as CLIs de `{name}` |
| Chooses `{name}` (from bb). | Escolhe `{name}` (do bb). |
| Chooses `{name}` (`{name2}`). | Escolhe `{name}` (`{name2}`). |
| Chooses `{name}`. | Escolhe `{name}`. |
| Cleanup retried for `{name}` | Limpeza tentada de novo em `{name}` |
| Collapse finished `{name}` turns | Recolher turnos concluídos de `{name}` |
| Copy plugin path: `{name}` | Copiar caminho do plugin: `{name}` |
| Could not read `{name}`'s cookies. | Não foi possível ler os cookies de `{name}`. |
| Couldn't change the permission limit for `{name}`. | Não foi possível alterar o limite de permissão de `{name}`. |
| Couldn't change the settings for `{name}`. | Não foi possível alterar os ajustes de `{name}`. |
| Couldn't check `{name}`. | Não foi possível verificar `{name}`. |
| Couldn't confirm the switch to `{name}` | Não foi possível confirmar a troca para `{name}` |
| Couldn't delete the old server copy on `{name}`. | Não foi possível excluir a cópia antiga do servidor em `{name}`. |
| Couldn't move the server to `{name}` | Não foi possível mudar o servidor para `{name}` |
| Couldn't remove `{name}`. | Não foi possível remover `{name}`. |
| Default shortcut for {label} | Atalho padrão de “{label}” |
| Default shortcuts for {label} | Atalhos padrão de “{label}” |
| Deleted the old server copy on `{name}` | Cópia antiga do servidor excluída em `{name}` |
| Deleting `{name}` removes the project and every thread in it, including archived ones. Checkouts stay on disk. | Excluir “`{name}`” remove o projeto e todas as conversas dele, inclusive as arquivadas. As cópias locais continuam no disco. |
| Disabling `{name}` failed | Falha ao desativar `{name}` |
| Enabling `{name}` failed | Falha ao ativar `{name}` |
| Enter an absolute WSL path on `{name}` to the project folder, such as /home/me/repo or /mnt/c/... | Digite um caminho absoluto do WSL até a pasta do projeto em `{name}`, como /home/me/repo ou /mnt/c/... |
| Enter an absolute Windows path on `{name}` to the project folder, such as C:\\Users\\me\\repo. | Digite um caminho absoluto do Windows até a pasta do projeto em `{name}`, como C:\\Users\\me\\repo. |
| Enter an absolute path on `{name}` to the project folder. | Digite um caminho absoluto até a pasta do projeto em `{name}`. |
| Every machine and app is switching over to `{name}`. The move can't be cancelled now. | Todas as máquinas e apps estão passando para `{name}`. Não dá mais para cancelar a mudança. |
| Every thread in `{name}` on `{name2}` can read and write this folder. Pick a folder outside the project's checkout. | Todas as conversas de “`{name}`” em `{name2}` podem ler e gravar nesta pasta. Escolha uma pasta fora da cópia local do projeto. |
| Failed to update `{name}`. | Não foi possível atualizar `{name}`. |
| Files named `{name}` | Arquivos chamados `{name}` |
| Filter plugins by category: {label} | Filtrar plugins por categoria: {label} |
| From the `{name}` plugin. | Do plugin `{name}`. |
| Global value for `{name}` | Valor global de `{name}` |
| Global variable `{name}` | Variável global `{name}` |
| If `{name}` isn't running the server, abandon the move to keep the server here. If this server stops, run bb server unlock on this computer. | Se o servidor não estiver rodando em `{name}`, abandone a mudança para manter o servidor aqui. Se este servidor parar, execute bb server unlock neste computador. |
| Import `{n}` cookie<br>Import `{n}` cookies | **0, 1:** Importar `{n}` cookie<br>**1000000, 2, 3, 4:** Importar `{n}` cookies |
| Imported `{n}` cookie from `{name}`<br>Imported `{n}` cookies from `{name}` | **0, 1:** `{n}` cookie importado de `{name}`<br>**1000000, 2, 3, 4:** `{n}` cookies importados de `{name}` |
| Install this `{name}` plugin from its listed npm package. | Instalar este plugin de `{name}` pelo pacote npm listado. |
| Install this `{name}` plugin from its listed source repository. | Instalar este plugin de `{name}` pelo repositório de código listado. |
| Installed at `{name}`, but its folder is not on your PATH. Add the folder to your PATH to use bb outside bb. | Instalada em `{name}`, mas a pasta não está no seu PATH. Adicione a pasta ao seu PATH para usar o bb fora do bb. |
| Installed at `{name}`. You can control bb from any terminal, and so can agents outside bb, such as Claude Code or Codex. | Instalada em `{name}`. Você pode controlar o bb de qualquer terminal, e agentes fora do bb também, como Claude Code ou Codex. |
| Installed the bb CLI skills on `{name}` | Skills da CLI do bb instaladas em `{name}` |
| It isn’t compatible with this bb. `{name}` remains installed. | Não é compatível com este bb. A versão `{name}` continua instalada. |
| Requires bb `{name}`, running bb is `{name2}`. `{name3}` remains installed. | Requer o bb `{name}`; o bb em execução é `{name2}`. A versão `{name3}` continua instalada. |
| Requires bb plugin SDK `{name}`, running SDK is `{name2}`. `{name3}` remains installed. | Requer o SDK de plugins do bb `{name}`; o SDK em execução é `{name2}`. A versão `{name3}` continua instalada. |
| Declares invalid engines.bb range "`{name}`". `{name2}` remains installed. | Declara uma faixa de engines.bb inválida: "`{name}`". A versão `{name2}` continua instalada. |
| Declares invalid engines.bbPluginSdk range "`{name}`". `{name2}` remains installed. | Declara uma faixa de engines.bbPluginSdk inválida: "`{name}`". A versão `{name2}` continua instalada. |
| Kept as direct installs: `{name}` | Mantidos como instalações diretas: `{name}` |
| Last refresh failed: {message} | Falha na última atualização: {message} |
| Line `{n}`: expected NAME=value. | Linha `{n}`: esperado NAME=value. |
| Line `{n}`: unexpected text after closing quote. | Linha `{n}`: texto inesperado depois da aspa de fechamento. |
| Line `{n}`: unterminated " quote. | Linha `{n}`: aspa " não fechada. |
| Line `{n}`: unterminated ' quote. | Linha `{n}`: aspa ' não fechada. |
| Marketplace to install `{name}` from | Marketplace de onde instalar `{name}` |
| Moving server to `{name}` | Mudando o servidor para `{name}` |
| Needs version `{name}` or newer | Precisa da versão `{name}` ou mais recente |
| No cookies were imported from `{name}` | Nenhum cookie foi importado de `{name}` |
| No old server copy was left on `{name}` | Nenhuma cópia antiga do servidor ficou em `{name}` |
| Nothing to update across `{n}` plugins. | Nada para atualizar nos `{n}` plugins. |
| Plugin for {label} | Plugin para “{label}” |
| Remove "`{name}`" and all of its threads? This cannot be undone. | Remover “`{name}`” e todas as conversas dele? Isto não pode ser desfeito. |
| Remove "`{name}`" from bb and delete its settings, secrets, stored files, and schedules? Its source files stay on disk. To move it to another directory, install the new path instead; that keeps its settings. | Remover “`{name}`” do bb e excluir os ajustes, segredos, arquivos armazenados e agendamentos dele? Os arquivos de origem continuam no disco. Para movê-lo para outro diretório, instale o novo caminho; assim os ajustes são mantidos. |
| Remove "`{name}`" from this project? This cannot be undone. | Remover “`{name}`” deste projeto? Isto não pode ser desfeito. |
| Remove `{name}` approval | Remover a aprovação de `{name}` |
| Retry failed updates on `{name}` | Tentar de novo as atualizações com falha em `{name}` |
| Retry on `{name}` now | Tentar de novo em `{name}` agora |
| Retry update to `{name}` | Tentar de novo a atualização para `{name}` |
| Retry `{name}` update to `{name2}` | Tentar de novo a atualização de `{name}` para `{name2}` |
| Retrying the update on `{name}` | Tentando a atualização de novo em `{name}` |
| Retrying the update on `{n}` machines | Tentando a atualização de novo em `{n}` máquinas |
| Review the update of `{name}` to `{name2}` | Revisar a atualização de `{name}` para `{name2}` |
| Revokes `{name}`'s access to this server. {label} | Revoga o acesso de `{name}` a este servidor. {label} |
| Run this command on `{name}` to bring it back online. It keeps the machine's projects, environments and history. | Execute este comando em `{name}` para que ela volte a ficar online. Os projetos, ambientes e histórico da máquina são mantidos. |
| Screenshot `{n}` of `{n2}` | Captura de tela `{n}` de `{n2}` |
| Server moved to `{name}` | Servidor mudou para `{name}` |
| The bb machine on this computer added a bb at `{name}` that can run an older bb. Install replaces it with this one. | A máquina bb deste computador adicionou um bb em `{name}` que pode rodar um bb mais antigo. Instalar o substitui por este. |
| The marketplace now lists `{name}`. It may include breaking changes, so bb won’t install it until you review it. | O marketplace agora lista `{name}`. Pode incluir mudanças incompatíveis, então o bb não vai instalá-la até você revisar. |
| The marketplace now lists `{name}`. Review it to change the range and update. | O marketplace agora lista `{name}`. Revise para alterar a faixa e atualizar. |
| The new machine will connect to the bb server on `{name}`. Keep that computer on so the new machine can keep working. | A nova máquina vai se conectar ao servidor do bb em `{name}`. Mantenha aquele computador ligado para que a nova máquina continue funcionando. |
| The server keeps running here. If `{name}` took over anyway, stop the server there. | O servidor continua rodando aqui. Se o servidor iniciou mesmo assim em `{name}`, pare-o lá. |
| The server moved from `{name}` to `{name2}`. The old server data is still on `{name}`, locked so bb won't start a server from it. Keep it as a backup, or delete it once the new server works. | O servidor mudou de `{name}` para `{name2}`. Os dados antigos do servidor continuam em `{name}`, bloqueados para que o bb não inicie um servidor a partir deles. Guarde-os como backup ou exclua-os quando o novo servidor funcionar. |
| The server on `{name}` is starting. This page opens `{name2}` as soon as it answers. | O servidor em `{name}` está iniciando. Esta página abre `{name2}` assim que ele responder. |
| The server on `{name}` is starting. This page reconnects as soon as it answers. | O servidor em `{name}` está iniciando. Esta página se reconecta assim que ele responder. |
| The server restarted before the move to `{name}` finished, so nothing switched over. | O servidor reiniciou antes de a mudança para `{name}` terminar, então nada foi trocado. |
| This computer, `{name}`, is your bb server. Add laptops or cloud machines that connect to it and run agents. Manage machines anytime in Settings \> Machines. | Este computador, `{name}`, é o seu servidor do bb. Adicione notebooks ou máquinas na nuvem que se conectam a ele e rodam agentes. Gerencie as máquinas quando quiser em Ajustes \> Máquinas. |
| Uninstall "`{name}`" and delete its managed files, settings, secrets, stored files, and schedules? | Desinstalar “`{name}`” e excluir os arquivos gerenciados, ajustes, segredos, arquivos armazenados e agendamentos dele? |
| Update all `{n}` CLI tool<br>Update all `{n}` CLI tools | **0, 1:** Atualizar `{n}` ferramenta CLI<br>**1000000, 2, 3, 4:** Atualizar todas as `{n}` ferramentas CLI |
| Update retry requested for `{name}` | Nova tentativa de atualização solicitada para `{name}` |
| Update to `{name}` failed and was rolled back. | A atualização para `{name}` falhou e foi revertida. |
| Updating bb on `{name}` | Atualizando o bb em `{name}` |
| Updating `{n}` of `{n2}` | Atualizando `{n}` de `{n2}` |
| Value for variable `{n}` | Valor da variável `{n}` |
| Variable name `{n}` | Nome da variável `{n}` |
| View `{name}` update log | Ver o log da atualização de `{name}` |
| You, from `{name}` | Você, de `{name}` |
| bb couldn’t activate `{name}` and restored `{name2}`. | O bb não conseguiu ativar `{name}` e restaurou `{name2}`. |
| bb `{name}` has no changelog in the app. | O bb `{name}` não tem novidades no app. |
| {label} Nothing is ready, so bb falls back. | {label} Nada está pronto, então o bb usa a alternativa. |
| {label} Test failed: {message} | {label} Falha no teste: {message} |
| {label} The `{name}` plugin is not loaded. | {label} O plugin `{name}` não está carregado. |
| {label} Using `{name}`. | {label} Usando `{name}`. |
| {label} Using `{name}`. Test failed: {message} | {label} Usando `{name}`. Falha no teste: {message} |
| {message}. The last catalog bb validated is still in use. | {message}. O último catálogo validado pelo bb continua em uso. |
| `{n}` minutes | **0, 1:** `{n}` minuto<br>**1000000, 2, 3, 4:** `{n}` minutos |
| `{n}` new commit on main<br>`{n}` new commits on main | **0, 1:** `{n}` commit novo na main<br>**1000000, 2, 3, 4:** `{n}` commits novos na main |
| `{n}` of `{n2}` machines | **0, 1:** `{n}` de `{n2}` máquina<br>**1000000, 2, 3, 4:** `{n}` de `{n2}` máquinas |
| `{n}` other machines have nothing to update | `{n}` outras máquinas não têm nada para atualizar |
| `{n}` skipped | **0, 1:** `{n}` ignorado<br>**1000000, 2, 3, 4:** `{n}` ignorados |
| `{n}` skipped (`{name}`) | **0, 1:** `{n}` ignorado (`{name}`)<br>**1000000, 2, 3, 4:** `{n}` ignorados (`{name}`) |
| `{n}` skipped (`{name}` and `{name2}`) | `{n}` ignorados (`{name}` e `{name2}`) |
| `{n}` skipped (`{name}` and `{n2}` more) | `{n}` ignorados (`{name}` e mais `{n2}`) |
| `{n}` unarchived threads on this machine: | `{n}` conversas não arquivadas nesta máquina: |
| `{n}` variable found.<br>`{n}` variables found. | **0, 1:** `{n}` variável encontrada.<br>**1000000, 2, 3, 4:** `{n}` variáveis encontradas. |
| `{name}` (from bb) | `{name}` (do bb) |
| `{name}` (listed by the marketplace) | `{name}` (listada pelo marketplace) |
| `{name}` (tags `{name2}`vX.Y.Z) | `{name}` (tags `{name2}`vX.Y.Z) |
| `{name}` authorization code | Código de autorização do `{name}` |
| `{name}` didn't confirm that it took over, so this server stays up but read-only. bb keeps checking and finishes the move as soon as `{name}` answers. | `{name}` não confirmou que assumiu, então este servidor continua ativo, mas somente leitura. O bb continua verificando e conclui a mudança assim que `{name}` responder. |
| `{name}` is available outside the version range `{name2}` this plugin follows. | `{name}` está disponível fora da faixa de versões `{name2}` que este plugin segue. |
| `{name}` is switching over to the new server. This page opens it as soon as it's ready. | `{name}` está passando para o novo servidor. Esta página o abre assim que ele estiver pronto. |
| `{name}` isn’t compatible with this bb | `{name}` não é compatível com este bb |
| `{name}` isn’t compatible with this bb. | `{name}` não é compatível com este bb. |
| `{name}` screenshot `{n}` | `{name}`: captura de tela `{n}` |
| `{name}` setup log copied | Log da configuração de `{name}` copiado |
| `{name}` · `{n}` cookie imported<br>`{name}` · `{n}` cookies imported | **0, 1:** `{name}` · `{n}` cookie importado<br>**1000000, 2, 3, 4:** `{name}` · `{n}` cookies importados |
| `{name}` — Previous version and data restored. | `{name}`: versão anterior e dados restaurados. |
| `{name}` — already installed | `{name}`: já instalada |
| `{name}`'s GitHub avatar | Avatar do GitHub de `{name}` |
| `{name}`'s avatar | Avatar de `{name}` |
| `{name}`, automatically | `{name}`, automaticamente |
| · subdirectory `{name}` | · subdiretório `{name}` |
| {label} Test: “`{name}`” from `{name2}` in `{n}` ms. | {label} Teste: “`{name}`” de `{name2}` em `{n}` ms. |
| {label} Using `{name}`. Test: “`{name2}`” from `{name3}` in `{n}` ms. | {label} Usando `{name}`. Teste: “`{name2}`” de `{name3}` em `{n}` ms. |
| {label} Nothing is ready, so bb falls back. Test failed: {message} | {label} Nada está pronto, então o bb usa a alternativa. Falha no teste: {message} |
| {label} The `{name}` plugin is not loaded. Test failed: {message} | {label} O plugin `{name}` não está carregado. Falha no teste: {message} |
| The server moved from `{name}` to `{name2}`. The old server data is still on `{name}`, locked so bb won't start a server from it. Keep it as a backup, or delete it once the new server works. `{name}` has to be online to delete it. | O servidor mudou de `{name}` para `{name2}`. Os dados antigos do servidor continuam em `{name}`, bloqueados para que o bb não inicie um servidor a partir deles. Guarde-os como backup ou exclua-os quando o novo servidor funcionar. Para excluí-los, `{name}` precisa estar online. |
| Plugin for `{name}` code blocks | Plugin para blocos de código `{name}` |
| Plugin for .`{name}` files | Plugin para arquivos .`{name}` |
| Address and search bar (`{name}`) | Barra de endereço e busca (`{name}`) |
| Find in page (`{name}`) | Buscar na página (`{name}`) |
| The browser could not reach `{name}`. Start the server, then reload. | O navegador não conseguiu acessar `{name}`. Inicie o servidor e recarregue. |
| Toggle sidebar (`{name}`) | Alternar barra lateral (`{name}`) |
| BB request timed out after `{n}` seconds. | **0, 1:** A solicitação ao bb expirou após `{n}` segundo.<br>**1000000, 2, 3, 4:** A solicitação ao bb expirou após `{n}` segundos. |
| BB request timed out after `{n}` ms. | A solicitação ao bb expirou após `{n}` ms. |
| Blocked by the "`{name}`" plugin: {message} | Bloqueado pelo plugin “`{name}`”: {message} |
| {message} Disable that plugin to continue. | {message} Desative esse plugin para continuar. |
| Deleted `{n}` unused cached plugin version.<br>Deleted `{n}` unused cached plugin versions. | **0, 1:** `{n}` versão de plugin em cache sem uso foi excluída.<br>**1000000, 2, 3, 4:** `{n}` versões de plugins em cache sem uso foram excluídas. |
| Freed `{n}` B | **0, 1:** `{n}` B liberado<br>**1000000, 2, 3, 4:** `{n}` B liberados |
| Freed `{n}` KB | **0, 1:** `{n}` KB liberado<br>**1000000, 2, 3, 4:** `{n}` KB liberados |
| Freed `{n}` MB | **0, 1:** `{n}` MB liberado<br>**1000000, 2, 3, 4:** `{n}` MB liberados |
| Freed `{n}` GB | **0, 1:** `{n}` GB liberado<br>**1000000, 2, 3, 4:** `{n}` GB liberados |
| Failed to open target: HTTP `{n}` | Não foi possível abrir o app: HTTP `{n}` |
| Request failed with status `{n}` | A solicitação falhou com o status `{n}` |
| The clipboard image request failed with `{n}` | A solicitação da imagem da área de transferência falhou com `{n}` |
| Name must be `{n}` characters or fewer. | **0, 1:** O nome deve ter no máximo `{n}` caractere.<br>**1000000, 2, 3, 4:** O nome deve ter no máximo `{n}` caracteres. |
| `{name}` (`{n}`MB) is too large to upload over this connection | `{name}` (`{n}` MB) é grande demais para enviar por esta conexão |
| `{name}` is `{n}`MB, over the `{n2}`MB attachment limit | `{name}` tem `{n}` MB, acima do limite de anexos de `{n2}` MB |
| Applies to `{n}` thread with a parent<br>Applies to `{n}` threads with a parent | **0, 1:** Aplica-se a `{n}` conversa com mãe<br>**1000000, 2, 3, 4:** Aplica-se a `{n}` conversas com mãe |
| Updates once no thread has run for `{n}` minute<br>Updates once no thread has run for `{n}` minutes | **0, 1:** Atualiza depois de `{n}` minuto sem nenhuma conversa em execução<br>**1000000, 2, 3, 4:** Atualiza depois de `{n}` minutos sem nenhuma conversa em execução |
| Updates once no thread has run for `{n}` minute (`{n2}` running)<br>Updates once no thread has run for `{n}` minutes (`{n2}` running) | Atualiza depois de `{n}` min sem nenhuma conversa em execução (`{n2}` em execução) |
| `{n}` threads are running. Updating restarts bb and interrupts them. | **0, 1:** `{n}` conversa em execução. A atualização reinicia o bb e a interrompe.<br>**1000000, 2, 3, 4:** `{n}` conversas em execução. A atualização reinicia o bb e as interrompe. |
| `{n}` threads are running. Updating restarts bb, and they resume after the update. | **0, 1:** `{n}` conversa em execução. A atualização reinicia o bb, e ela é retomada depois da atualização.<br>**1000000, 2, 3, 4:** `{n}` conversas em execução. A atualização reinicia o bb, e elas são retomadas depois da atualização. |
| `{name}` (`{name2}`) stopped working, so bb drew the {label} header instead. | `{name}` (`{name2}`) parou de funcionar, então o bb mostrou o cabeçalho “{label}” no lugar. |
| `{name}` (`{name2}`) stopped working, so bb drew {label} instead. | `{name}` (`{name2}`) parou de funcionar, então o bb mostrou “{label}” no lugar. |
| The `{name}` plugin's thread list stopped working. | A lista de conversas do plugin `{name}` parou de funcionar. |
| The `{name}` plugin's thread list stopped working; showing {label} until you reload it. | A lista de conversas do plugin `{name}` parou de funcionar; “{label}” aparece até você recarregá-la. |
| The `{name}` plugin's composer stopped working. | A caixa de mensagem do plugin `{name}` parou de funcionar. |
| The `{name}` plugin's composer stopped working; showing {label} until you reload it. | A caixa de mensagem do plugin `{name}` parou de funcionar; “{label}” aparece até você recarregá-la. |
| Command exited with code `{n}` | O comando terminou com o código `{n}` |
| Command exited after signal `{name}` | O comando terminou pelo sinal `{name}` |
| Couldn't set up `{name}` on `{name2}`. | Não foi possível configurar `{name}` em `{name2}`. |
| That folder no longer exists on `{name}`. | Essa pasta não existe mais em `{name}`. |
| Use an existing folder on `{name}` | Usar uma pasta existente em `{name}` |
| `{name}` doesn't have this project yet. Pick how to get it there — this happens once. | `{name}` ainda não tem este projeto. Escolha como levá-lo até lá — isso acontece uma vez só. |
| `{name}` doesn't have this project yet. Point at the project folder on `{name}` — this happens once. | `{name}` ainda não tem este projeto. Indique a pasta do projeto em `{name}` — isso acontece uma vez só. |
| Show threads under `{name}` | Mostrar as conversas de “`{name}`” |
| Hide threads under `{name}` | Ocultar as conversas de “`{name}`” |
| Needs update · daemon protocol `{n}` · server protocol 297 | Precisa de atualização · protocolo do daemon `{n}` · protocolo do servidor 297 |
| `{name}` has no model to use yet | `{name}` ainda não tem nenhum modelo para usar |
| `{name}` input control crashed. | O controle de entrada de `{name}` travou. |
| `{name}` needs its plugin's control | `{name}` precisa do controle do seu plugin |
| `{name}` needs its plugin's control. | `{name}` precisa do controle do seu plugin. |
| Choose at least `{n}` options. | **0, 1:** Escolha pelo menos `{n}` opção.<br>**1000000, 2, 3, 4:** Escolha pelo menos `{n}` opções. |
| Choose at most `{n}` options. | **0, 1:** Escolha no máximo `{n}` opção.<br>**1000000, 2, 3, 4:** Escolha no máximo `{n}` opções. |
| Enter at least `{n}` characters. | **0, 1:** Digite pelo menos `{n}` caractere.<br>**1000000, 2, 3, 4:** Digite pelo menos `{n}` caracteres. |
| Enter at most `{n}` characters. | **0, 1:** Digite no máximo `{n}` caractere.<br>**1000000, 2, 3, 4:** Digite no máximo `{n}` caracteres. |
| Enter a value of at least `{n}`. | Digite um valor de pelo menos `{n}`. |
| Enter a value of at most `{n}`. | Digite um valor de no máximo `{n}`. |
| Source: `{n}` selected | **0, 1:** Origem: `{n}` selecionada<br>**1000000, 2, 3, 4:** Origem: `{n}` selecionadas |
| `{n}` updates available | **0, 1:** `{n}` atualização disponível<br>**1000000, 2, 3, 4:** `{n}` atualizações disponíveis |
| Enter a value of at least -`{n}`. | Digite um valor de pelo menos -`{n}`. |
| Enter a value of at most -`{n}`. | Digite um valor de no máximo -`{n}`. |
| Last used `{n}`m ago | Último uso: há `{n}` min |
| Last used `{n}`h ago | Último uso: há `{n}` h |
| Last used `{n}`d ago | Último uso: há `{n}` d |
| Last moved `{n}`m ago | Última movimentação: há `{n}` min |
| Last moved `{n}`h ago | Última movimentação: há `{n}` h |
| Last moved `{n}`d ago | Última movimentação: há `{n}` d |
| Last moved `{n}`m ago · `{n2}` moving | Última movimentação: há `{n}` min · em andamento: `{n2}` |
| Last moved `{n}`h ago · `{n2}` moving | Última movimentação: há `{n}` h · em andamento: `{n2}` |
| Last moved `{n}`d ago · `{n2}` moving | Última movimentação: há `{n}` d · em andamento: `{n2}` |
| scanned `{n}`m ago | varrido há `{n}` min |
| scanned `{n}`h ago | varrido há `{n}` h |
| scanned `{n}`d ago | varrido há `{n}` d |
| Offline · last seen `{n}`m ago | Offline · última conexão há `{n}` min |
| Offline · last seen `{n}`h ago | Offline · última conexão há `{n}` h |
| Offline · last seen `{n}`d ago | Offline · última conexão há `{n}` d |
| Last moved just now · `{n}` moving | Última movimentação: agora mesmo · em andamento: `{n}` |
| `{n}` KB | `{n}` KB |
| `{n}` MB | `{n}` MB |
| `{n}` GB | `{n}` GB |
| `{n}` TB | `{n}` TB |
| `{n}` B free | **0, 1:** `{n}` B livre<br>**1000000, 2, 3, 4:** `{n}` B livres |
| `{n}` KB free | **0, 1:** `{n}` KB livre<br>**1000000, 2, 3, 4:** `{n}` KB livres |
| `{n}` MB free | **0, 1:** `{n}` MB livre<br>**1000000, 2, 3, 4:** `{n}` MB livres |
| `{n}` GB free | **0, 1:** `{n}` GB livre<br>**1000000, 2, 3, 4:** `{n}` GB livres |
| `{n}` TB free | **0, 1:** `{n}` TB livre<br>**1000000, 2, 3, 4:** `{n}` TB livres |
| `{n}` B freed | **0, 1:** `{n}` B liberado<br>**1000000, 2, 3, 4:** `{n}` B liberados |
| `{n}` KB freed | **0, 1:** `{n}` KB liberado<br>**1000000, 2, 3, 4:** `{n}` KB liberados |
| `{n}` MB freed | **0, 1:** `{n}` MB liberado<br>**1000000, 2, 3, 4:** `{n}` MB liberados |
| `{n}` GB freed | **0, 1:** `{n}` GB liberado<br>**1000000, 2, 3, 4:** `{n}` GB liberados |
| `{n}` TB freed | **0, 1:** `{n}` TB liberado<br>**1000000, 2, 3, 4:** `{n}` TB liberados |
| `{n}` B in `{n2}` thread<br>`{n}` B in `{n2}` threads | **0, 1:** `{n}` B em `{n2}` conversa<br>**1000000, 2, 3, 4:** `{n}` B em `{n2}` conversas |
| `{n}` KB in `{n2}` thread<br>`{n}` KB in `{n2}` threads | **0, 1:** `{n}` KB em `{n2}` conversa<br>**1000000, 2, 3, 4:** `{n}` KB em `{n2}` conversas |
| `{n}` MB in `{n2}` thread<br>`{n}` MB in `{n2}` threads | **0, 1:** `{n}` MB em `{n2}` conversa<br>**1000000, 2, 3, 4:** `{n}` MB em `{n2}` conversas |
| `{n}` GB in `{n2}` thread<br>`{n}` GB in `{n2}` threads | **0, 1:** `{n}` GB em `{n2}` conversa<br>**1000000, 2, 3, 4:** `{n}` GB em `{n2}` conversas |
| `{n}` TB in `{n2}` thread<br>`{n}` TB in `{n2}` threads | **0, 1:** `{n}` TB em `{n2}` conversa<br>**1000000, 2, 3, 4:** `{n}` TB em `{n2}` conversas |
| `{n}` B in `{n2}` dev instance<br>`{n}` B in `{n2}` dev instances | **0, 1:** `{n}` B em `{n2}` instância de dev<br>**1000000, 2, 3, 4:** `{n}` B em `{n2}` instâncias de dev |
| `{n}` KB in `{n2}` dev instance<br>`{n}` KB in `{n2}` dev instances | **0, 1:** `{n}` KB em `{n2}` instância de dev<br>**1000000, 2, 3, 4:** `{n}` KB em `{n2}` instâncias de dev |
| `{n}` MB in `{n2}` dev instance<br>`{n}` MB in `{n2}` dev instances | **0, 1:** `{n}` MB em `{n2}` instância de dev<br>**1000000, 2, 3, 4:** `{n}` MB em `{n2}` instâncias de dev |
| `{n}` GB in `{n2}` dev instance<br>`{n}` GB in `{n2}` dev instances | **0, 1:** `{n}` GB em `{n2}` instância de dev<br>**1000000, 2, 3, 4:** `{n}` GB em `{n2}` instâncias de dev |
| `{n}` TB in `{n2}` dev instance<br>`{n}` TB in `{n2}` dev instances | **0, 1:** `{n}` TB em `{n2}` instância de dev<br>**1000000, 2, 3, 4:** `{n}` TB em `{n2}` instâncias de dev |
| Moved `{n}`m ago · `{n2}` B | Movida há `{n}` min · `{n2}` B |
| Moved `{n}`h ago · `{n2}` B | Movida há `{n}` h · `{n2}` B |
| Moved `{n}`d ago · `{n2}` B | Movida há `{n}` d · `{n2}` B |
| Moved just now · `{n}` B | Movida agora mesmo · `{n}` B |
| `{n}` thread · `{n2}` B<br>`{n}` threads · `{n2}` B | Conversas: `{n}` · `{n2}` B |
| `{n}` match · `{n2}` B<br>`{n}` matches · `{n2}` B | Correspondências: `{n}` · `{n2}` B |
| Moved `{n}`m ago · `{n2}` KB | Movida há `{n}` min · `{n2}` KB |
| Moved `{n}`h ago · `{n2}` KB | Movida há `{n}` h · `{n2}` KB |
| Moved `{n}`d ago · `{n2}` KB | Movida há `{n}` d · `{n2}` KB |
| Moved just now · `{n}` KB | Movida agora mesmo · `{n}` KB |
| `{n}` thread · `{n2}` KB<br>`{n}` threads · `{n2}` KB | Conversas: `{n}` · `{n2}` KB |
| `{n}` match · `{n2}` KB<br>`{n}` matches · `{n2}` KB | Correspondências: `{n}` · `{n2}` KB |
| Moved `{n}`m ago · `{n2}` MB | Movida há `{n}` min · `{n2}` MB |
| Moved `{n}`h ago · `{n2}` MB | Movida há `{n}` h · `{n2}` MB |
| Moved `{n}`d ago · `{n2}` MB | Movida há `{n}` d · `{n2}` MB |
| Moved just now · `{n}` MB | Movida agora mesmo · `{n}` MB |
| `{n}` thread · `{n2}` MB<br>`{n}` threads · `{n2}` MB | Conversas: `{n}` · `{n2}` MB |
| `{n}` match · `{n2}` MB<br>`{n}` matches · `{n2}` MB | Correspondências: `{n}` · `{n2}` MB |
| Moved `{n}`m ago · `{n2}` GB | Movida há `{n}` min · `{n2}` GB |
| Moved `{n}`h ago · `{n2}` GB | Movida há `{n}` h · `{n2}` GB |
| Moved `{n}`d ago · `{n2}` GB | Movida há `{n}` d · `{n2}` GB |
| Moved just now · `{n}` GB | Movida agora mesmo · `{n}` GB |
| `{n}` thread · `{n2}` GB<br>`{n}` threads · `{n2}` GB | Conversas: `{n}` · `{n2}` GB |
| `{n}` match · `{n2}` GB<br>`{n}` matches · `{n2}` GB | Correspondências: `{n}` · `{n2}` GB |
| Moved `{n}`m ago · `{n2}` TB | Movida há `{n}` min · `{n2}` TB |
| Moved `{n}`h ago · `{n2}` TB | Movida há `{n}` h · `{n2}` TB |
| Moved `{n}`d ago · `{n2}` TB | Movida há `{n}` d · `{n2}` TB |
| Moved just now · `{n}` TB | Movida agora mesmo · `{n}` TB |
| `{n}` thread · `{n2}` TB<br>`{n}` threads · `{n2}` TB | Conversas: `{n}` · `{n2}` TB |
| `{n}` match · `{n2}` TB<br>`{n}` matches · `{n2}` TB | Correspondências: `{n}` · `{n2}` TB |
| `{n}` day<br>`{n}` days | **0, 1:** `{n}` dia<br>**1000000, 2, 3, 4:** `{n}` dias |
| `{n}` week<br>`{n}` weeks | **0, 1:** `{n}` semana<br>**1000000, 2, 3, 4:** `{n}` semanas |
| `{n}` year<br>`{n}` years | **0, 1:** `{n}` ano<br>**1000000, 2, 3, 4:** `{n}` anos |
| `{n}` worktree<br>`{n}` worktrees | **0, 1:** `{n}` worktree<br>**1000000, 2, 3, 4:** `{n}` worktrees |
| `{n}` instance<br>`{n}` instances | **0, 1:** `{n}` instância<br>**1000000, 2, 3, 4:** `{n}` instâncias |
| `{n}` development instance<br>`{n}` development instances | **0, 1:** `{n}` instância de desenvolvimento<br>**1000000, 2, 3, 4:** `{n}` instâncias de desenvolvimento |
| `{n}` uncommitted change<br>`{n}` uncommitted changes | **0, 1:** `{n}` alteração sem commit<br>**1000000, 2, 3, 4:** `{n}` alterações sem commit |
| `{n}` commit on no branch<br>`{n}` commits on no branch | **0, 1:** `{n}` commit fora de qualquer branch<br>**1000000, 2, 3, 4:** `{n}` commits fora de qualquer branch |
| `{n}` uncommitted change · `{n2}` commit on no branch<br>`{n}` uncommitted change · `{n2}` commits on no branch<br>`{n}` uncommitted changes · `{n2}` commit on no branch<br>`{n}` uncommitted changes · `{n2}` commits on no branch | Alterações sem commit: `{n}` · commits fora de qualquer branch: `{n2}` |
| Remove `{n}` checkout<br>Remove `{n}` checkouts | **0, 1:** Remover `{n}` cópia local<br>**1000000, 2, 3, 4:** Remover `{n}` cópias locais |
| Remove `{n}` worktree<br>Remove `{n}` worktrees | **0, 1:** Remover `{n}` worktree<br>**1000000, 2, 3, 4:** Remover `{n}` worktrees |
| Remove all `{n}` | Remover tudo (`{n}`) |
| Keep the `{n}` with changes | Manter com alterações (`{n}`) |
| `{n}` storage action completed<br>`{n}` storage actions completed | **0, 1:** `{n}` ação de armazenamento concluída<br>**1000000, 2, 3, 4:** `{n}` ações de armazenamento concluídas |
| `{n}` instance deleted<br>`{n}` instances deleted | **0, 1:** `{n}` instância excluída<br>**1000000, 2, 3, 4:** `{n}` instâncias excluídas |
| `{n}` instance removed · {label} freed<br>`{n}` instances removed · {label} freed | **0, 1:** `{n}` instância removida · espaço liberado: {label}<br>**1000000, 2, 3, 4:** `{n}` instâncias removidas · espaço liberado: {label} |
| Last checked {label} · `{n}` archived · `{n2}` moved to cold storage · `{n3}` deleted | Última verificação: {label} · arquivadas: `{n}` · movidas para o armazenamento frio: `{n2}` · excluídas: `{n3}` |
| Last checked {label} · `{n}` archived · `{n2}` moved to cold storage · `{n3}` deleted · `{n4}` failed | Última verificação: {label} · arquivadas: `{n}` · movidas para o armazenamento frio: `{n2}` · excluídas: `{n3}` · com falha: `{n4}` |
| Nothing moved yet · `{n}` moving | Nada movido ainda · em andamento: `{n}` |
| Can’t be cleared: its `{name}` checkout belongs to an environment that is being kept open. Delete that environment first. | Não é possível limpar: a cópia local `{name}` pertence a um ambiente que está sendo mantido aberto. Exclua esse ambiente primeiro. |
| Can’t be cleared: its `{name}` checkout is still used by “`{name2}`”. Archive or move that work first. | Não é possível limpar: a cópia local `{name}` ainda é usada por “`{name2}`”. Arquive ou mova esse trabalho primeiro. |
| Can’t be cleared: its `{name}` checkout is still used by “`{name2}`” and `{n}` other thread. Archive or move that work first.<br>Can’t be cleared: its `{name}` checkout is still used by “`{name2}`” and `{n}` other threads. Archive or move that work first. | **0, 1:** Não é possível limpar: a cópia local `{name}` ainda é usada por “`{name2}`” e mais `{n}` conversa. Arquive ou mova esse trabalho primeiro.<br>**1000000, 2, 3, 4:** Não é possível limpar: a cópia local `{name}` ainda é usada por “`{name2}`” e mais `{n}` conversas. Arquive ou mova esse trabalho primeiro. |
| Clear stored files of any size from `{n}` archived thread. Pinned and running threads are skipped. Conversations and uploaded attachments are kept.<br>Clear stored files of any size from `{n}` archived threads. Pinned and running threads are skipped. Conversations and uploaded attachments are kept. | **0, 1:** Limpa os arquivos guardados de qualquer tamanho de `{n}` conversa arquivada. Conversas fixadas e em execução são ignoradas. O histórico e os anexos enviados são mantidos.<br>**1000000, 2, 3, 4:** Limpa os arquivos guardados de qualquer tamanho de `{n}` conversas arquivadas. Conversas fixadas e em execução são ignoradas. O histórico e os anexos enviados são mantidos. |
| Delete files of 10 MB or more from `{n}` archived thread. Smaller files and conversation history will be kept. Pinned threads are skipped. This can’t be undone.<br>Delete files of 10 MB or more from `{n}` archived threads. Smaller files and conversation history will be kept. Pinned threads are skipped. This can’t be undone. | **0, 1:** Exclui os arquivos de 10 MB ou mais de `{n}` conversa arquivada. Arquivos menores e o histórico serão mantidos. Conversas fixadas são ignoradas. Não é possível desfazer.<br>**1000000, 2, 3, 4:** Exclui os arquivos de 10 MB ou mais de `{n}` conversas arquivadas. Arquivos menores e o histórico serão mantidos. Conversas fixadas são ignoradas. Não é possível desfazer. |
| Delete their databases, logs, and thread files. Source checkouts are kept. `{n}` dev server running at the last scan is stopped first. This can’t be undone.<br>Delete their databases, logs, and thread files. Source checkouts are kept. `{n}` dev servers running at the last scan are stopped first. This can’t be undone. | **0, 1:** Exclui os bancos de dados, logs e arquivos de conversas. As cópias locais de origem são mantidas. Primeiro é parado `{n}` servidor de dev que estava rodando na última varredura. Não é possível desfazer.<br>**1000000, 2, 3, 4:** Exclui os bancos de dados, logs e arquivos de conversas. As cópias locais de origem são mantidas. Primeiro são parados `{n}` servidores de dev que estavam rodando na última varredura. Não é possível desfazer. |
| Delete `{name}` from cold storage permanently | Excluir “`{name}`” do armazenamento frio permanentemente |
| Delete `{n}` large file ({label})?<br>Delete `{n}` large files ({label})? | **0, 1:** Excluir `{n}` arquivo grande ({label})?<br>**1000000, 2, 3, 4:** Excluir `{n}` arquivos grandes ({label})? |
| Delete {label} of stored files from `{n}` archived thread on this machine. Conversations and uploaded attachments are kept. Pinned and running threads are skipped. This can’t be undone.<br>Delete {label} of stored files from `{n}` archived threads on this machine. Conversations and uploaded attachments are kept. Pinned and running threads are skipped. This can’t be undone. | **0, 1:** Exclui {label} de arquivos guardados de `{n}` conversa arquivada nesta máquina. O histórico e os anexos enviados são mantidos. Conversas fixadas e em execução são ignoradas. Não é possível desfazer.<br>**1000000, 2, 3, 4:** Exclui {label} de arquivos guardados de `{n}` conversas arquivadas nesta máquina. O histórico e os anexos enviados são mantidos. Conversas fixadas e em execução são ignoradas. Não é possível desfazer. |
| Free up {label} from archived threads | Libere {label} das conversas arquivadas |
| Kept because it has `{n}` uncommitted change<br>Kept because it has `{n}` uncommitted changes | **0, 1:** Mantido porque tem `{n}` alteração sem commit<br>**1000000, 2, 3, 4:** Mantido porque tem `{n}` alterações sem commit |
| No threads in cold storage match “`{name}`”. | Nenhuma conversa no armazenamento frio corresponde a “`{name}`”. |
| Remove `{n}` leftover checkout ({label})?<br>Remove `{n}` leftover checkouts ({label})? | **0, 1:** Remover `{n}` cópia local restante ({label})?<br>**1000000, 2, 3, 4:** Remover `{n}` cópias locais restantes ({label})? |
| Remove `{n}` development instance ({label})?<br>Remove `{n}` development instances ({label})? | **0, 1:** Remover `{n}` instância de desenvolvimento ({label})?<br>**1000000, 2, 3, 4:** Remover `{n}` instâncias de desenvolvimento ({label})? |
| Remove {label} of orphaned storage? | Remover {label} de armazenamento órfão? |
| Remove `{n}` worktree ({label})?<br>Remove `{n}` worktrees ({label})? | **0, 1:** Remover `{n}` worktree ({label})?<br>**1000000, 2, 3, 4:** Remover `{n}` worktrees ({label})? |
| Remove `{n}` worktree not used in {label} ({label2})?<br>Remove `{n}` worktrees not used in {label} ({label2})? | **0, 1:** Remover `{n}` worktree sem uso há {label} ({label2})?<br>**1000000, 2, 3, 4:** Remover `{n}` worktrees sem uso há {label} ({label2})? |
| Remove “`{name}`” anyway ({label})? | Remover “`{name}`” mesmo assim ({label})? |
| Stop and remove “`{name}`” ({label})? | Parar e remover “`{name}`” ({label})? |
| `{n}` development instance in \~/.bb-dev whose source checkout no longer exists. Servers still running from them are stopped before removal.<br>`{n}` development instances in \~/.bb-dev whose source checkout no longer exists. Servers still running from them are stopped before removal. | **0, 1:** `{n}` instância de desenvolvimento em \~/.bb-dev cuja cópia local de origem não existe mais. Servidores ainda rodando a partir dela são parados antes da remoção.<br>**1000000, 2, 3, 4:** `{n}` instâncias de desenvolvimento em \~/.bb-dev cuja cópia local de origem não existe mais. Servidores ainda rodando a partir delas são parados antes da remoção. |
| `{n}` file of 10 MB or more across `{n2}` archived thread. Smaller files and conversation history are kept.<br>`{n}` file of 10 MB or more across `{n2}` archived threads. Smaller files and conversation history are kept.<br>`{n}` files of 10 MB or more across `{n2}` archived thread. Smaller files and conversation history are kept.<br>`{n}` files of 10 MB or more across `{n2}` archived threads. Smaller files and conversation history are kept. | Arquivos de 10 MB ou mais: `{n}`, em conversas arquivadas: `{n2}`. Arquivos menores e o histórico são mantidos. |
| `{n}` file of 10 MB or more sit in the thread storage of `{n2}` archived thread. Deleting them keeps smaller files like reports, and conversation history isn’t affected.<br>`{n}` file of 10 MB or more sit in the thread storage of `{n2}` archived threads. Deleting them keeps smaller files like reports, and conversation history isn’t affected.<br>`{n}` files of 10 MB or more sit in the thread storage of `{n2}` archived thread. Deleting them keeps smaller files like reports, and conversation history isn’t affected.<br>`{n}` files of 10 MB or more sit in the thread storage of `{n2}` archived threads. Deleting them keeps smaller files like reports, and conversation history isn’t affected. | Arquivos de 10 MB ou mais no armazenamento de conversas arquivadas: `{n}` (conversas: `{n2}`). Ao excluí-los, arquivos menores como relatórios são mantidos, e o histórico não é afetado. |
| `{n}` of them has uncommitted changes, which are lost if removed. Their branches are kept. This can’t be undone.<br>`{n}` of them have uncommitted changes, which are lost if removed. Their branches are kept. This can’t be undone. | **0, 1:** `{n}` delas tem alterações sem commit, que se perdem na remoção. Os branches são mantidos. Não é possível desfazer.<br>**1000000, 2, 3, 4:** `{n}` delas têm alterações sem commit, que se perdem na remoção. Os branches são mantidos. Não é possível desfazer. |
| · `{n}` with uncommitted changes | · com alterações sem commit: `{n}` |
| "`{name}`" will be permanently removed. Any references in the task description will be removed too. This cannot be undone. | “`{name}`” será removido permanentemente. As referências a ele na descrição da tarefa também serão removidas. Isso não pode ser desfeito. |
| "`{name}`" will no longer be listed on this task. The thread itself is not deleted; re-attach it with bb tasks attach. | “`{name}`” deixará de aparecer nesta tarefa. A conversa em si não é excluída; vincule de novo com bb tasks attach. |
| Delete folder “`{name}`”? | Excluir a pasta “`{name}`”? |
| Delete label “`{name}`”? | Excluir a etiqueta “`{name}`”? |
| Folder “`{name}`” was already deleted. | A pasta “`{name}`” já foi excluída. |
| Could not load the folder's contents: {message} | Não foi possível carregar o conteúdo da pasta: {message} |
| Sub-task of `{name}`-`{n}`… | Subtarefa de `{name}`-`{n}`… |
| `{n}` agents | **0, 1:** `{n}` agente<br>**1000000, 2, 3, 4:** `{n}` agentes |
| `{n}` agents working | **0, 1:** `{n}` agente trabalhando<br>**1000000, 2, 3, 4:** `{n}` agentes trabalhando |
| `{n}` labels | **0, 1:** `{n}` etiqueta<br>**1000000, 2, 3, 4:** `{n}` etiquetas |
| `{n}` open tasks | **0, 1:** `{n}` tarefa aberta<br>**1000000, 2, 3, 4:** `{n}` tarefas abertas |
| Worktree · `{name}` · `{name2}` | Worktree · `{name}` · `{name2}` |
| Worktree · `{name}` · default | Worktree · `{name}` · padrão |
| Worktree · default · `{name}` | Worktree · padrão · `{name}` |
| Pull request #`{n}`: `{name}` (Open) | Pull request #`{n}`: `{name}` (aberto) |
| Pull request #`{n}`: `{name}` (Draft) | Pull request #`{n}`: `{name}` (rascunho) |
| Pull request #`{n}`: `{name}` (Merged) | Pull request #`{n}`: `{name}` (mesclado) |
| Pull request #`{n}`: `{name}` (Closed) | Pull request #`{n}`: `{name}` (fechado) |
| Over the 25 MB attachment limit (`{n}` MB) | Acima do limite de 25 MB por anexo (`{n}` MB) |
| The comment posted, but `{n}` attachment failed to upload — retry below.<br>The comment posted, but `{n}` attachments failed to upload — retry below. | **0, 1:** O comentário foi publicado, mas `{n}` anexo não foi enviado — tente de novo abaixo.<br>**1000000, 2, 3, 4:** O comentário foi publicado, mas `{n}` anexos não foram enviados — tente de novo abaixo. |
| Used by `{n}` task — removing it detaches them.<br>Used by `{n}` tasks — removing it detaches them. | **0, 1:** Usada por `{n}` tarefa — ao excluí-la, ela é removida da tarefa.<br>**1000000, 2, 3, 4:** Usada por `{n}` tarefas — ao excluí-la, ela é removida delas. |
| `{n}` project move to the top level. No tasks are deleted.<br>`{n}` projects move to the top level. No tasks are deleted. | **0, 1:** `{n}` projeto vai para o nível superior. Nenhuma tarefa é excluída.<br>**1000000, 2, 3, 4:** `{n}` projetos vão para o nível superior. Nenhuma tarefa é excluída. |
| `{n}` subfolder move to the top level. No tasks are deleted.<br>`{n}` subfolders move to the top level. No tasks are deleted. | **0, 1:** `{n}` subpasta vai para o nível superior. Nenhuma tarefa é excluída.<br>**1000000, 2, 3, 4:** `{n}` subpastas vão para o nível superior. Nenhuma tarefa é excluída. |
| `{n}` project and `{n2}` subfolder move to the top level. No tasks are deleted.<br>`{n}` project and `{n2}` subfolders move to the top level. No tasks are deleted.<br>`{n}` projects and `{n2}` subfolder move to the top level. No tasks are deleted.<br>`{n}` projects and `{n2}` subfolders move to the top level. No tasks are deleted. | Projetos (`{n}`) e subpastas (`{n2}`) vão para o nível superior. Nenhuma tarefa é excluída. |
| Could not create a note: {message} | Não foi possível criar a nota: {message} |
| Could not delete `{name}`: {message} | Não foi possível excluir `{name}`: {message} |
| Could not move `{name}`: {message} | Não foi possível mover `{name}`: {message} |
| Could not reorder files: {message} | Não foi possível reordenar os arquivos: {message} |
| Could not save a copy: {message} | Não foi possível salvar uma cópia: {message} |
| Moved `{name}`, but could not preserve its drop position: {message} | `{name}` foi movido, mas não foi possível manter a posição em que foi solto: {message} |
| Invalid vault path: `{name}` | Caminho do cofre inválido: `{name}` |
| Changes · `{n}` worktrees | Alterações · `{n}` worktrees |
| All changes: `{n}` file<br>All changes: `{n}` files | **0, 1:** Todas as alterações: `{n}` arquivo<br>**1000000, 2, 3, 4:** Todas as alterações: `{n}` arquivos |
| All changes: `{n}` file, +`{n2}` -`{n3}`<br>All changes: `{n}` files, +`{n2}` -`{n3}` | Todas as alterações — arquivos: `{n}`, +`{n2}` -`{n3}` |
| All changes in `{n}` worktrees: `{n2}` file<br>All changes in `{n}` worktrees: `{n2}` files | **0, 1:** Todas as alterações em `{n}` worktrees: `{n2}` arquivo<br>**1000000, 2, 3, 4:** Todas as alterações em `{n}` worktrees: `{n2}` arquivos |
| All changes in `{n}` worktrees: `{n2}` file, +`{n3}` -`{n4}`<br>All changes in `{n}` worktrees: `{n2}` files, +`{n3}` -`{n4}` | Todas as alterações em `{n}` worktrees — arquivos: `{n2}`, +`{n3}` -`{n4}` |
| Changed files: {label}, `{n}` file<br>Changed files: {label}, `{n}` files | Arquivos alterados ({label}): `{n}` |
| Changed files: {label}, `{n}` file, +`{n2}` -`{n3}`<br>Changed files: {label}, `{n}` files, +`{n2}` -`{n3}` | Arquivos alterados ({label}): `{n}`, +`{n2}` -`{n3}` |
| Changed files: {label}, `{n}` file, `{n2}` paused<br>Changed files: {label}, `{n}` files, `{n2}` paused | Arquivos alterados ({label}): `{n}`, pausados: `{n2}` |
| Changed files: {label}, `{n}` file, +`{n2}` -`{n3}`, `{n4}` paused<br>Changed files: {label}, `{n}` files, +`{n2}` -`{n3}`, `{n4}` paused | Arquivos alterados ({label}): `{n}`, +`{n2}` -`{n3}`, pausados: `{n4}` |
| Couldn't refresh: {message}. Showing the last known status. | Não foi possível atualizar: {message}. Mostrando o último status conhecido. |
| No local changes relative to `{name}`. | Nenhuma alteração local em relação a `{name}`. |
| Show image preview for `{name}` | Mostrar a pré-visualização da imagem de `{name}` |
| Show raw SVG diff for `{name}` | Mostrar o diff SVG bruto de `{name}` |
| `{n}` more file not shown<br>`{n}` more files not shown | **0, 1:** Mais `{n}` arquivo não exibido<br>**1000000, 2, 3, 4:** Mais `{n}` arquivos não exibidos |
| Open BB thread `{name}` | Abrir a conversa do BB `{name}` |
| No open pull requests in `{name}`. | Nenhum pull request aberto em `{name}`. |
| GitHub CLI could not reach GitHub. Check your network or keychain; the plugin retries by itself. ({message}) | O GitHub CLI não conseguiu acessar o GitHub. Verifique a rede ou o chaveiro; o plugin tenta de novo sozinho. ({message}) |
| GitHub CLI is not available or not authenticated. Install it from cli.github.com, run \`gh auth login\`, then reload the plugin. ({message}) | O GitHub CLI não está disponível ou não está autenticado. Instale-o em cli.github.com, execute \`gh auth login\` e recarregue o plugin. ({message}) |
| `{n}` pull request<br>`{n}` pull requests | **0, 1:** `{n}` pull request<br>**1000000, 2, 3, 4:** `{n}` pull requests |
| `{n}` failing | `{n}` falhando |
| `{n}` running | `{n}` em execução |
| `{n}` uploading | **0, 1:** `{n}` sendo enviado<br>**1000000, 2, 3, 4:** `{n}` sendo enviados |
| · `{n}` passed | · aprovadas: `{n}` |
| · `{n}` passed, `{n2}` failed | · aprovadas: `{n}`, com falha: `{n2}` |
| · `{n}` passed, `{n2}` pending | · aprovadas: `{n}`, pendentes: `{n2}` |
| · `{n}` passed, `{n2}` failed, `{n3}` pending | · aprovadas: `{n}`, com falha: `{n2}`, pendentes: `{n3}` |
| · `{n}` paused | · pausados: `{n}` |
| Couldn't load automation: {message} | Não foi possível carregar a automação: {message} |
| Failed to delete automation: {message} | Não foi possível excluir a automação: {message} |
| Failed to run automation: {message} | Não foi possível executar a automação: {message} |
| Failed to update automation: {message} | Não foi possível atualizar a automação: {message} |
| Failed to pause automation: {message} | Não foi possível pausar a automação: {message} |
| Failed to resume automation: {message} | Não foi possível retomar a automação: {message} |
| No automations match "`{name}`" | Nenhuma automação corresponde a “`{name}`” |
| No automations match "`{name}`" with these filters. | Nenhuma automação corresponde a “`{name}`” com estes filtros. |
| Working directory: \~`{name}` | Diretório de trabalho: \~`{name}` |
| Working directory: /`{name}` | Diretório de trabalho: /`{name}` |
| `{n}` env var<br>`{n}` env vars | **0, 1:** `{n}` variável de ambiente<br>**1000000:** `{n}` variáveis de ambiente<br>**2, 3, 4:** `{n}` variáveis de ambiente |
| `{n}` environment variable: `{name}`<br>`{n}` environment variables: `{name}` | **0, 1:** `{n}` variável de ambiente: `{name}`<br>**1000000:** `{n}` variáveis de ambiente: `{name}`<br>**2, 3, 4:** `{n}` variáveis de ambiente: `{name}` |
| `{n}`–`{n2}` of `{n3}` | `{n}`–`{n2}` de `{n3}` |
| Agents in `{name}`, and nowhere else. | Agentes em `{name}` e em nenhum outro lugar. |
| Imported `{n}`. | Importados: `{n}`. |
| `{n}` of `{n2}` tools. | **0, 1:** `{n}` de `{n2}` ferramenta.<br>**1000000:** `{n}` de `{n2}` ferramentas.<br>**2, 3, 4:** `{n}` de `{n2}` ferramentas. |
| The sign-ins could not be read: {message} | Não foi possível ler os logins: {message} |
| Threads that use this account switch to `{name}`. | As conversas que usam esta conta passam para `{name}`. |
| This server was started from a thread on `{name}`. Turn this on to send Claude and Codex requests to its pool instead of using the accounts below. | Este servidor foi iniciado a partir de uma conversa em `{name}`. Ative para enviar as solicitações do Claude e do Codex ao pool dele em vez de usar as contas abaixo. |
| `{name}` has no accounts available right now, so nothing is being sent there. Requests fall back to each provider's own credentials. | `{name}` não tem contas disponíveis no momento, então nada está sendo enviado para lá. As solicitações usam as credenciais próprias de cada provedor. |
| Claude and Codex requests are sent to the pool on `{name}`. Accounts on this server are not used while this is on. | As solicitações do Claude e do Codex são enviadas ao pool em `{name}`. Enquanto isto estiver ativado, as contas deste servidor não são usadas. |
| Claude requests are sent to the pool on `{name}`. Codex has no accounts there, so those requests fall back to their own credentials. | As solicitações do Claude são enviadas ao pool em `{name}`. O Codex não tem contas lá, então essas solicitações usam as próprias credenciais. |
| Codex requests are sent to the pool on `{name}`. Claude has no accounts there, so those requests fall back to their own credentials. | As solicitações do Codex são enviadas ao pool em `{name}`. O Claude não tem contas lá, então essas solicitações usam as próprias credenciais. |
| Image `{n}` | Imagem `{n}` |
| Image `{n}` name | Nome da imagem `{n}` |
| Preset `{n}` name | Nome da predefinição `{n}` |
| Preset `{n}` CPU | CPU da predefinição `{n}` |
| Preset `{n}` memory MiB | Memória da predefinição `{n}` (MiB) |
| Image `{n}` Dockerfile | Dockerfile da imagem `{n}` |
| Image `{n}` Modal image ID | ID da imagem Modal da imagem `{n}` |
| Image `{n}` source | Origem da imagem `{n}` |
| Copy share URL for port `{n}` | Copiar a URL da porta compartilhada `{n}` |
| Revoke all (`{n}`) shared ports on `{name}` | Revogar todas as portas compartilhadas em `{name}` (`{n}`) |
| Your `{name}` account has reached its device limit. Revoke a device you no longer use in the dashboard to pair this phone. | Sua conta do `{name}` atingiu o limite de dispositivos. Revogue no painel um dispositivo que você não usa mais para parear este celular. |
| · `{n}` viewing remotely | · `{n}` vendo remotamente |
| Host `{name}` was removed. Run \`bb connect unexpose `{n}` --host `{name}`\` to prune this share. | O host `{name}` foi removido. Execute \`bb connect unexpose `{n}` --host `{name}`\` para remover este compartilhamento. |
| Cannot share port `{n}` from host "`{name}`" (`{name2}`): this host has no bb connect machine credential. Enroll it via Connect in Settings \> Machines. | Não é possível compartilhar a porta `{n}` do host “`{name}`” (`{name2}`): este host não tem credencial de máquina do bb connect. Registre-o pelo Connect em Ajustes \> Máquinas. |
| Cannot share port `{n}` from host "`{name}`" (`{name2}`): this host is not connected right now. Bring the host online and try again. | Não é possível compartilhar a porta `{n}` do host “`{name}`” (`{name2}`): este host não está conectado agora. Conecte o host de novo e tente outra vez. |
| Failed to send to main thread: {message} | Falha ao enviar para a conversa principal: {message} |
| Failed to start side chat: {message} | Falha ao iniciar o chat lateral: {message} |
| Gives bb a private HTTPS address at `{name}`. Only devices on your tailnet can open it. | Dá ao bb um endereço HTTPS privado em `{name}`. Só dispositivos na sua tailnet podem abri-lo. |
| Give this thread its own worktree of `{name}`, started from that repository's default branch and named like the thread's branch, instead of the shared folder | Dar a esta conversa um worktree próprio de `{name}`, criado a partir da branch padrão desse repositório e com o nome da branch da conversa, em vez da pasta compartilhada |
| History unavailable: {message} | Histórico indisponível: {message} |
| Starred `{n}`m ago | Marcado com estrela há `{n}` min |
| Starred `{n}`h ago | Marcado com estrela há `{n}` h |
| Starred `{n}`d ago | Marcado com estrela há `{n}` d |
| Used `{n}`m ago | Usado há `{n}` min |
| Used `{n}`h ago | Usado há `{n}` h |
| Used `{n}`d ago | Usado há `{n}` d |
| PDF request failed with status `{n}`. | A solicitação do PDF falhou com o status `{n}`. |
| The registry could not be reached: {message} | Não foi possível acessar o registro: {message} |
| Showing a saved copy. The registry could not be reached: {message} | Mostrando uma cópia salva. Não foi possível acessar o registro: {message} |
| `{n}` tokens | **0, 1:** `{n}` token<br>**1000000, 2, 3, 4:** `{n}` tokens |
| `{n}` / `{n2}` tokens | **0, 1:** `{n}` / `{n2}` token<br>**1000000, 2, 3, 4:** `{n}` / `{n2}` tokens |
| More, Tasks: `{n}` open task<br>More, Tasks: `{n}` open tasks | **0, 1:** Mais, Tarefas: `{n}` tarefa aberta<br>**1000000, 2, 3, 4:** Mais, Tarefas: `{n}` tarefas abertas |
| Building the `{name}` Modal image (first launch)… | Gerando a imagem Modal `{name}` (primeira execução)… |
| Preparing the `{name}` Modal image… | Preparando a imagem Modal `{name}`… |
| Using the `{name}` Modal image… | Usando a imagem Modal `{name}`… |
| Codex authorization failed (HTTP `{n}`). Start again. | A autorização do Codex falhou (HTTP `{n}`). Comece de novo. |
| Codex token exchange failed (HTTP `{n}`). Start again. | A troca de token do Codex falhou (HTTP `{n}`). Comece de novo. |
| Listening for OpenRouter OAuth callback on `{name}` | Aguardando o callback OAuth do OpenRouter em `{name}` |
| An agent in this thread wants to use `{name}`. | Um agente nesta conversa quer usar `{name}`. |
| It goes to `{name}` only; the agent never sees it. | Vai só para `{name}`; o agente nunca vê. |
| This directory belongs to environment `{name}`; reuse that environment instead. | Esta pasta pertence ao ambiente `{name}`; reutilize esse ambiente. |
| Tailscale Funnel is on for this address, so anyone on the internet can reach bb. Turn it off with \`tailscale funnel --https=`{n}` off\`. | O Tailscale Funnel está ativado para este endereço, então qualquer pessoa na internet pode acessar o bb. Desative com \`tailscale funnel --https=`{n}` off\`. |
| `{n}` checkouts couldn’t be removed. First error: {message} | Não foi possível remover `{n}` cópias locais. Primeiro erro: {message} |
| Use "owner/repo" for every entry. Invalid: `{name}` | Use “owner/repo” em todas as entradas. Inválidas: `{name}` |
| bb cloud answered HTTP `{n}` | O bb cloud respondeu HTTP `{n}` |
| Path does not exist: `{name}` | O caminho não existe: `{name}` |
| Path is not a git repository: `{name}` | O caminho não é um repositório git: `{name}` |
| Environment not found: `{name}` | Ambiente não encontrado: `{name}` |
| Folder path no longer exists: `{name}` | O caminho da pasta não existe mais: `{name}` |
| GitHub rate limit: retry after `{name}` | Limite de requisições do GitHub: tente de novo depois de `{name}` |
| gh pr view timed out after `{n}`ms | gh pr view excedeu o tempo limite após `{n}` ms |
| gh api graphql timed out after `{n}`ms | gh api graphql excedeu o tempo limite após `{n}` ms |
| idleMinutes must be a whole number between 0 and `{n}`, not `{name}`. | idleMinutes deve ser um número inteiro entre 0 e `{n}`, não `{name}`. |
| Kimi Code device token request failed with status `{n}` | A solicitação do token de dispositivo do Kimi Code falhou com o status `{n}` |
| Kimi Code device token request failed (status `{n}`) | A solicitação do token de dispositivo do Kimi Code falhou (status `{n}`) |
| Meta device token request failed with status `{n}` | A solicitação do token de dispositivo da Meta falhou com o status `{n}` |
| OpenAI Codex device auth failed with status `{n}` | A autorização do dispositivo do OpenAI Codex falhou com o status `{n}` |
| Its tools are named `{name}`\_\_\<tool\>. | As ferramentas dela se chamam `{name}`\_\_\<tool\>. |
| Now `{name}`. Its sign-in is forgotten. | Atualmente `{name}`. O login dela é esquecido. |
| Project `{name}`. Only the definitions are copied: no keys, and nothing runs. | Projeto `{name}`. Só as definições são copiadas: sem chaves, e nada é executado. |
| its stored header (`{name}`), its sign-in, its switches | seu cabeçalho salvo (`{name}`), seu login e suas chaves de ativação |
| its stored headers (`{name}`), its sign-in, its switches | seus cabeçalhos salvos (`{name}`), seu login e suas chaves de ativação |
| its stored header (`{name}`), its switches | seu cabeçalho salvo (`{name}`) e suas chaves de ativação |
| its stored headers (`{name}`), its switches | seus cabeçalhos salvos (`{name}`) e suas chaves de ativação |
| The address has "`{name}`" in its path, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter. | O endereço tem “`{name}`” no caminho, o que parece uma credencial. Esse valor seria salvo e mostrado como parte do endereço; uma chave deve ir em um cabeçalho que você informa. |
| The address has "`{name}`" in it, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter. | O endereço tem “`{name}`”, o que parece uma credencial. Esse valor seria salvo e mostrado como parte do endereço; uma chave deve ir em um cabeçalho que você informa. |
| `{name}`: The address has "`{name2}`" in its path, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter. | `{name}`: O endereço tem “`{name2}`” no caminho, o que parece uma credencial. Esse valor seria salvo e mostrado como parte do endereço; uma chave deve ir em um cabeçalho que você informa. |
| `{name}`: The address has "`{name2}`" in it, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter. | `{name}`: O endereço tem “`{name2}`”, o que parece uma credencial. Esse valor seria salvo e mostrado como parte do endereço; uma chave deve ir em um cabeçalho que você informa. |
| `{n}` keys, which you enter next | **0, 1:** `{n}` chave, que você informa a seguir<br>**1000000, 2, 3, 4:** `{n}` chaves, que você informa a seguir |
| `{n}` new keys, which you enter next | **0, 1:** `{n}` chave nova, que você informa a seguir<br>**1000000, 2, 3, 4:** `{n}` chaves novas, que você informa a seguir |

## Hints with the name their place shows

Hints for screen readers (and a tooltip, a touch sheet's title) of one
place in bb that hold the name the place shows
(`dict/pt-BR/patterns.json`, the entries with `place`): a thread's
title in its sidebar row, a project's or a machine's name in its group, its
settings row or page, a folder's path, a plugin's name on its page.
`{name}` is that name, exactly as the place shows it; an entry holds only
in its place, never for another label of the same shape.

| English | Place | Translation |
|---|---|---|
| `{name}` CSV preview | the table of a CSV file's preview (the file's name) | Prévia CSV de “`{name}`” |
| `{name}` is offline. Showing last update. | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | `{name}` está offline. Mostrando a última atualização. |
| `{name}` is offline. Usage will refresh when it reconnects. | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | `{name}` está offline. O uso será atualizado quando a máquina se reconectar. |
| Open `{name}` | the link over a thread's row in the sidebar | Abrir a conversa “`{name}`” |
| Open `{name}` (unsubmitted draft) | the link over a thread's row in the sidebar | Abrir a conversa “`{name}`” (rascunho não enviado) |
| New thread in `{name}` | the header of a project's or a machine's group in the sidebar, the tooltip of its new-thread button and a project group's touch sheet | Nova conversa na seção “`{name}`” |
| `{name}` actions | the header of a project's or a machine's group in the sidebar, the tooltip of its new-thread button and a project group's touch sheet | Ações da seção “`{name}`” |
| Open `{name}` | a machine's row in Settings → Machines, and its settings page | Abrir a máquina “`{name}`” |
| `{name}` actions | a machine's row in Settings → Machines, and its settings page | Ações da máquina “`{name}`” |
| Rotate the token for `{name}` | the Rotate button of a machine's row in the Account Pooler's "Machine tokens" list (the machine's name) | Renovar o token da máquina “`{name}`” |
| Open `{name}` settings | a project's row in Settings → Projects with the handle that reorders it, and its settings page | Abrir os ajustes do projeto “`{name}`” |
| `{name}` actions | a project's row in Settings → Projects with the handle that reorders it, and its settings page | Ações do projeto “`{name}`” |
| Reorder `{name}` | a project's row in Settings → Projects with the handle that reorders it, and its settings page | Reordenar o projeto “`{name}`” |
| `{name}` actions | a folder's row on a project's settings page | Ações da pasta “`{name}`” |
| `{name}` checkout actions | the menu of a machine's checkout on a project's settings page (the machine's name) | Ações da cópia local na máquina “`{name}`” |
| `{name}` actions | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Ações do plugin “`{name}`” |
| Enable `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Ativar o plugin “`{name}`” |
| Disable `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Desativar o plugin “`{name}`” |
| `{name}` settings | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Ajustes do plugin “`{name}`” |
| Open `{name}` details | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Ver detalhes do plugin “`{name}`” |
| Machine: `{name}` | the machine a terminal starts on: a new tab's "Start terminal" and a file preview's header | Máquina: `{name}` |
| `{name}` warm worktrees | a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) | Worktrees prontos do projeto “`{name}`” |
| `{name}` warm worktrees on `{name2}` | a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) | Worktrees prontos do projeto “`{name}`” na máquina “`{name2}`” |
| `{name}` warm worktrees: worktree of `{name2}` | a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) | Worktrees prontos do projeto “`{name}`”: worktree da pasta “`{name2}`” |
| `{name}` warm worktrees on `{name2}`: worktree of `{name3}` | a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) | Worktrees prontos do projeto “`{name}`” na máquina “`{name2}`”: worktree da pasta “`{name3}`” |
| Usage machine: `{name}` | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | Máquina de uso: `{name}` |
| `{name}` usage for all accounts | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | Uso de `{name}` em todas as contas |
| `{name}` `{name2}` usage | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | Uso de `{name2}` em `{name}` |
| Reorder `{name}` | an account's row in the Account Pooler and the titles of its dialogs (its label) | Reordenar a conta “`{name}`” |
| Open `{name}` | an account's row in the Account Pooler and the titles of its dialogs (its label) | Abrir a conta “`{name}`” |
| `{name}` actions | an account's row in the Account Pooler and the titles of its dialogs (its label) | Ações da conta “`{name}`” |
| Open `{name}` details | an account's row in the Account Pooler and the titles of its dialogs (its label) | Ver detalhes da conta “`{name}`” |
| Remove `{name}`? | an account's row in the Account Pooler and the titles of its dialogs (its label) | Remover a conta “`{name}`”? |
| Sign in again to `{name}` | an account's row in the Account Pooler and the titles of its dialogs (its label) | Entrar de novo na conta “`{name}`” |
| Open `{name}` | an MCP connection's row | Abrir a conexão MCP “`{name}`” |
| `{name}` actions | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Ações da habilidade “`{name}`” |
| Enable `{name}` | an automation's row and the header of its page | Ativar a automação “`{name}`” |
| Disable `{name}` | an automation's row and the header of its page | Desativar a automação “`{name}`” |
| Enable `{name}`. {label} | an automation's row and the header of its page | Ativar a automação “`{name}`”. {label} |
| Disable `{name}`. {label} | an automation's row and the header of its page | Desativar a automação “`{name}`”. {label} |
| `{name}` actions | an automation's row and the header of its page | Ações da automação “`{name}`” |
| `{name}` plugin details | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Ver detalhes do plugin “`{name}`” |
| View details for `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Ver detalhes do plugin “`{name}`” |
| Install `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Instalar o plugin “`{name}`” |
| Install `{name}` — {label} | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Instalar o plugin “`{name}`” — {label} |
| `{name}` installed | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Plugin “`{name}`” instalado |
| `{name}` installed — {label} | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Plugin “`{name}`” instalado — {label} |
| Cancel installing `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Cancelar a instalação do plugin “`{name}`” |
| Cancelling `{name}` install | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Cancelando a instalação do plugin “`{name}`” |
| Installing `{name}`. Click to cancel. | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Instalando o plugin “`{name}`”. Clique para cancelar. |
| Cancelling the `{name}` install | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Cancelando a instalação do plugin “`{name}`” |
| View details for `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Ver detalhes da habilidade “`{name}`” |
| Fork `{name}` into a new bb skill | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Fazer fork de “`{name}`” numa nova habilidade do bb |
| Fork `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Fazer fork de “`{name}`” |
| Reorder `{name}` | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | Reordenar “`{name}`” |
| Show `{name}` in sidebar | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | Mostrar “`{name}`” na barra lateral |
| Show `{name}` in footer | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | Mostrar “`{name}`” no rodapé |
| Add `{name}` to footer | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | Adicionar “`{name}`” ao rodapé |
| Remove `{name}` from footer | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | Remover “`{name}`” do rodapé |
| `{name}` not installed | the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name) | `{name}` não instalado |
| `{name}` update required | the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name) | Atualização necessária de `{name}` |
| Install `{name}` | the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name) | Instalar `{name}` |
| Update `{name}` | the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name) | Atualizar `{name}` |
| Enable `{name}` | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | Ativar o marketplace “`{name}`” |
| Refresh `{name}` | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | Atualizar o marketplace “`{name}`” |
| Remove `{name}` | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | Remover o marketplace “`{name}`” |
| Copy skill path: `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Copiar caminho da habilidade: `{name}` |
| Open `{name}` in a new tab | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Abrir `{name}` em uma nova aba |
| Read by `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Lida por `{name}` |
| Bundled with `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Incluída com `{name}` |
| by `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | de `{name}` |
| Failed to load `{name}`. | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Falha ao carregar `{name}`. |
| Loading `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Carregando a habilidade “`{name}`” |
| `{name}` is BB Official | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | A habilidade “`{name}`” é BB Official |
| `{name}` is shared by {label} | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | A habilidade “`{name}`” é compartilhada por {label} |
| `{name}` is imported from {label} | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | A habilidade “`{name}`” foi importada de {label} |
| `{name}` is included with `{name2}` plugin, read by {label} | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | A habilidade “`{name}`” vem incluída no plugin “`{name2}`”, lida por {label} |
| `{name}` is included with `{name2}` ({label} plugin) | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | A habilidade “`{name}`” vem incluída no plugin “`{name2}`” (plugin do {label}) |
| Disable `{name}` (error, not running) | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Desativar o plugin “`{name}`” (erro, não está rodando) |
| Disable `{name}` (incompatible, not running) | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Desativar o plugin “`{name}`” (incompatível, não está rodando) |
| Disable `{name}` (missing, not running) | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Desativar o plugin “`{name}`” (ausente, não está rodando) |
| Turn on `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Ativar o plugin “`{name}`” |
| Turn off `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Desativar o plugin “`{name}`” |
| Added `{name}` | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | Marketplace “`{name}`” adicionado |
| Remove `{name}`? | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | Remover o marketplace “`{name}`”? |
| `{name}` tab actions | the close button of a tab in a thread's panel and the tab's context menu (the tab's label as the tab shows it) | Ações da aba “`{name}`” |
| Close `{name}` | the close button of a tab in a thread's panel and the tab's context menu (the tab's label as the tab shows it) | Fechar a aba “`{name}`” |
| Collapse `{name}` | the button that folds a card's body (the card's title as its toggle shows it) | Recolher “`{name}`” |
| From `{name}` | the sender of a queued message, its hint (the thread that sent it, or bb's "Agent") | De `{name}` |
| `{name}` finished | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` terminou |
| `{name}` failed | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` falhou |
| `{name}` was interrupted | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` foi interrompida |
| `{name}` needs attention | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` precisa de atenção |
| `{name}` assigned to you | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` foi atribuída a você |
| `{name}` unassigned | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` atribuição removida |
| Delivered `{name}` result | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | Resultado de `{name}` entregue |
| Continued in `{name}` | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | Continuado em `{name}` |
| in `{name}`s | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | em `{name}` s |
| in `{name}`m | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | em `{name}` min |
| in `{name}`h | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | em `{name}` h |
| in `{name}`d | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | em `{name}` d |
| attempt `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | tentativa `{name}` |
| retrying at `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | nova tentativa: `{name}` |
| retrying at Tomorrow `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | nova tentativa: amanhã, `{name}` |
| resuming at `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | retomada: `{name}` |
| resuming at Tomorrow `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | retomada: amanhã, `{name}` |
| held by `{name}` · `{name2}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | retido por `{name}` · `{name2}` |
| `{name}` answer | the answer field of an agent's question (the question's short label, the agent's) | Resposta à pergunta “`{name}`” |
| Open in `{name}` | the label of a menu's item or a palette's option that names an app, a viewer or a server | Abrir em `{name}` |
| Open in `{name}` | a thread's header, the tooltip of the button that opens its folder in an app (the app's name) | Abrir em `{name}` |
| Open with `{name}` | the label of a menu's item or a palette's option that names an app, a viewer or a server | Abrir com `{name}` |
| Switch to `{name}` | the label of a menu's item or a palette's option that names an app, a viewer or a server | Mudar para `{name}` |
| `{name}` disconnected | the notice at the end of a thread's timeline while its machine is disconnected (the machine's name) | `{name}` desconectado |
| Running `{name}` | the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's "Read on \<machine\>") | Rodando `{name}` |
| Ran `{name}` | the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's "Read on \<machine\>") | Executado: `{name}` |
| Model fallback: `{name}` → `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Modelo alternativo: `{name}` → `{name2}` |
| Reconnecting... `{name}`/`{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Reconectando... `{name}`/`{name2}` |
| `{name}` was denied automatically | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` foi negado automaticamente |
| MCP server "`{name}`" needs you to sign in again | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | O servidor MCP “`{name}`” pede que você entre de novo |
| The agent did not apply `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | O agente não aplicou `{name}` |
| `{name}` could not restore the previous session; continuing in a fresh session without in-agent history. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` não conseguiu restaurar a sessão anterior; continuando em uma sessão nova sem o histórico do agente. |
| `{name}` was not shown to the model | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` não foi mostrado ao modelo |
| Prompt blocked by a UserPromptSubmit hook: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Prompt bloqueado por um hook UserPromptSubmit: `{name}` |
| Failed to leave Plan mode: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Falha ao sair do modo plano: `{name}` |
| Unhandled `{name}` event | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Evento de `{name}` não tratado |
| Provider "`{name}`" exited unexpectedly with code `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | O provedor “`{name}`” saiu inesperadamente com o código `{name2}` |
| Provider "`{name}`" exited unexpectedly with signal `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | O provedor “`{name}`” saiu inesperadamente com o sinal `{name2}` |
| Provider "`{name}`" exited unexpectedly with unknown status | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | O provedor “`{name}`” saiu inesperadamente com status desconhecido |
| The provider failed to start the turn after its request timed out: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | O provedor não iniciou o turno depois que a solicitação expirou: `{name}` |
| The provider accepted a turn but did not start it within `{name}`s. The request may be stalled; stopping the thread interrupts it. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | O provedor aceitou um turno, mas não o iniciou em `{name}` s. A solicitação pode estar travada; parar a conversa a interrompe. |
| ACP agent "`{name}`" exited unexpectedly | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | O agente ACP “`{name}`” saiu inesperadamente |
| ACP agent "`{name}`" exited unexpectedly (code `{name2}`) | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | O agente ACP “`{name}`” saiu inesperadamente (código `{name2}`) |
| ACP agent "`{name}`" exited unexpectedly: `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | O agente ACP “`{name}`” saiu inesperadamente: `{name2}` |
| ACP agent "`{name}`" exited unexpectedly (code `{name2}`): `{name3}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | O agente ACP “`{name}`” saiu inesperadamente (código `{name2}`): `{name3}` |
| Model "`{name}`" has no `{name2}` reasoning variant; launching it at its default effort. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | O modelo “`{name}`” não tem a variante de raciocínio `{name2}`; iniciando com o esforço padrão. |
| Reasoning level "`{name}`" is not supported by this ACP agent's launch flag; launching it at its default effort. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | O nível de raciocínio “`{name}`” não é suportado pela flag de inicialização deste agente ACP; iniciando com o esforço padrão. |
| Cannot read `{name}`.mcp.json: `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Não foi possível ler `{name}`.mcp.json: `{name2}` |
| Ignored `{name}`.mcp.json: `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}`.mcp.json ignorado: `{name2}` |
| Skipped MCP server "`{name}`" from `{name2}`: name is reserved by bb | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Servidor MCP “`{name}`” de `{name2}` pulado: o nome é reservado pelo bb |
| Skipped MCP server "`{name}`" from `{name2}`: unsupported configuration | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Servidor MCP “`{name}`” de `{name2}` pulado: configuração não suportada |
| Skipped MCP server "`{name}`" from `{name2}`: the agent does not advertise http MCP support | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Servidor MCP “`{name}`” de `{name2}` pulado: o agente não anuncia suporte a MCP via http |
| Skipped MCP server "`{name}`" from `{name2}`: the agent does not advertise sse MCP support | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Servidor MCP “`{name}`” de `{name2}` pulado: o agente não anuncia suporte a MCP via sse |
| Skipped MCP server "`{name}`" from `{name2}`: environment variable `{name3}` is not set | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Servidor MCP “`{name}`” de `{name2}` pulado: a variável de ambiente `{name3}` não está definida |
| The provider did not start the turn within `{name}` minutes, so bb stopped it. Send a message to try again. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | O provedor não iniciou o turno em `{name}` minutos, então o bb o interrompeu. Envie uma mensagem para tentar de novo. |
| The server is moving to `{name}`, so this turn was stopped. Continue with a new turn after the move. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | O servidor está sendo movido para `{name}`, então este turno foi interrompido. Continue com um novo turno depois da mudança. |
| Model `{name}` is not available | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | O modelo `{name}` não está disponível |
| The run ended without an answer (`{name}`) | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | A execução terminou sem resposta (`{name}`) |
| The agent's storage failed and could not be reopened: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | O armazenamento do agente falhou e não pôde ser reaberto: `{name}` |
| The host stopped while the model was answering, on attempt `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | O host parou enquanto o modelo respondia, na tentativa `{name}` |
| The host stopped while the deferred answer was fetched, on attempt `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | O host parou enquanto a resposta adiada era obtida, na tentativa `{name}` |
| The generation was interrupted once in its `{name}` phase | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | A geração foi interrompida uma vez na fase `{name}` |
| The generation was interrupted `{name}` times in a row in its `{name2}` phase | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | A geração foi interrompida `{name}` vezes seguidas na fase `{name2}` |
| Model response ended with stop reason `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | A resposta do modelo terminou com o motivo de parada `{name}` |
| Claude Code result failed: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | O resultado do Claude Code falhou: `{name}` |
| Claude Code API retry `{name}`/`{name2}` after `{name3}`ms: `{name4}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Nova tentativa da API do Claude Code `{name}`/`{name2}` após `{name3}` ms: `{name4}` |
| Stop reason: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Motivo da parada: `{name}` |
| Run codex mcp login `{name}` on the machine running this thread, then send a message. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Execute codex mcp login `{name}` na máquina em que esta conversa roda e depois envie uma mensagem. |
| Switched from `{name}` to `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Trocado de `{name}` para `{name2}`. |
| bb answered the agent with `{name}` because it could not show the question: `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | O bb respondeu ao agente com `{name}` porque não conseguiu mostrar a pergunta: `{name2}`. |
| bb answered the agent with an error because it could not show the question: `{name}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | O bb respondeu ao agente com um erro porque não conseguiu mostrar a pergunta: `{name}`. |
| bb answered the agent with `{name}` because it stopped waiting for your answer: `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | O bb respondeu ao agente com `{name}` porque parou de esperar sua resposta: `{name2}`. |
| bb answered the agent with an error because it stopped waiting for your answer: `{name}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | O bb respondeu ao agente com um erro porque parou de esperar sua resposta: `{name}`. |
| bb answered the agent with `{name}` because it could not read the answer it received. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | O bb respondeu ao agente com `{name}` porque não conseguiu ler a resposta que recebeu. |
| bb answered the agent with `{name}` because your answer did not fit the question: `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | O bb respondeu ao agente com `{name}` porque sua resposta não combinava com a pergunta: `{name2}`. |
| bb answered the agent with an error because your answer did not fit the question: `{name}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | O bb respondeu ao agente com um erro porque sua resposta não combinava com a pergunta: `{name}`. |
| the agent asked while bb was compacting the conversation | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | o agente perguntou enquanto o bb compactava a conversa |
| the request was malformed | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | a solicitação estava malformada |
| bb does not offer the "`{name}`" elicitation mode | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | o bb não oferece o modo de solicitação “`{name}`” |
| bb cannot show the field "`{name}`" | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | o bb não consegue mostrar o campo “`{name}`” |
| bb shows at most `{name}` questions and this form has `{name2}` | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | o bb mostra no máximo `{name}` perguntas e este formulário tem `{name2}` |
| the form could not be shown | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | não foi possível mostrar o formulário |
| bb could not read the agent's `{name}` request | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | o bb não conseguiu ler a solicitação `{name}` do agente |
| the AskUserQuestion input is invalid | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | a entrada de AskUserQuestion é inválida |
| the ExitPlanMode input is invalid | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | a entrada de ExitPlanMode é inválida |
| Codex secret user input is not supported by the BB question form | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | o formulário de perguntas do bb não aceita entradas de segredos do Codex |
| bb could not read the `{name}` request | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | o bb não conseguiu ler a solicitação `{name}` |
| the answer was neither Accept nor Decline | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | a resposta não foi nem Accept nem Decline |
| the answer to "`{name}`" does not fit that field | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | a resposta a “`{name}`” não combina com esse campo |
| the agent offered no option for allow once | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | o agente não ofereceu nenhuma opção para “Permitir uma vez” |
| the agent offered no option for allow for session | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | o agente não ofereceu nenhuma opção para “Permitir na sessão” |
| the agent offered no option for deny | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | o agente não ofereceu nenhuma opção para “Negar” |
| a confirm dialog needs yes or no | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | uma caixa de diálogo de confirmação precisa de “Sim” ou “Não” |
| a select dialog needs text | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | uma caixa de diálogo de seleção precisa de texto |
| a input dialog needs text | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | uma caixa de diálogo de entrada precisa de texto |
| a editor dialog needs text | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | uma caixa de diálogo de editor precisa de texto |
| the answer is not one of the dialog's options | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | a resposta não é uma das opções da caixa de diálogo |
| Command approval request did not include a command subject | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | a solicitação de aprovação do comando não incluía o comando |
| Command approval requests must include at least one available decision | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | as solicitações de aprovação de comandos devem incluir pelo menos uma decisão disponível |
| Command approval request did not include provider-neutral decisions | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | a solicitação de aprovação do comando não incluía decisões independentes do provedor |
| Approval request did not include decisions compatible with the requested permissions | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | a solicitação de aprovação não incluía decisões compatíveis com as permissões solicitadas |
| select requests require a non-empty options list | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because it could not show the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | as solicitações de seleção precisam de uma lista de opções não vazia |
| title: Extension UI title cannot be blank | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because it could not show the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | title: o título da interface da extensão não pode ficar em branco |
| Form acceptance requires the requested form values | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | aceitar um formulário exige os valores solicitados |
| URL acceptance does not include form values | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | aceitar uma URL não inclui valores de formulário |
| Unsupported elicitations can only be declined or cancelled | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | solicitações sem suporte só podem ser recusadas ou canceladas |
| The response contains fields that were not requested | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | a resposta contém campos que não foram pedidos |
| Session approval resolution must include granted permissions | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | a aprovação para a sessão deve incluir as permissões concedidas |
| Permission grant approval must include granted permissions | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | a aprovação de permissões deve incluir as permissões concedidas |
| Missing answer for user question '`{name}`' | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | falta a resposta à pergunta “`{name}`” |
| Unknown selected option '`{name}`' for user question '`{name2}`' | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | opção desconhecida “`{name}`” escolhida para a pergunta “`{name2}`” |
| Answer for user question '`{name}`' is empty | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | a resposta à pergunta “`{name}`” está vazia |
| A message shows the model at most `{name}` pictures. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Uma mensagem mostra ao modelo no máximo `{name}` imagens. |
| `{name}` cannot see pictures. It was told a picture was attached. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` não consegue ver imagens. O modelo foi informado de que havia uma imagem anexada. |
| It is `{name}`; the most a picture can be is `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Tem `{name}`; uma imagem pode ter no máximo `{name2}`. |
| It is `{name}`; the most a picture can be is `{name2}`. The model was told of it as a file. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Tem `{name}`; uma imagem pode ter no máximo `{name2}`. O modelo foi informado dela como arquivo. |
| bb could not read it: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | O bb não conseguiu lê-lo: `{name}` |
| Updated environment directory to `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Diretório do ambiente atualizado para `{name}` |
| `{name}`. The agent can't use this until it exists. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}`. O agente não poderá usar esta pasta até que ela exista. |
| `{name}`. The agent can't use this until they exist. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}`. O agente não poderá usar estas pastas até que elas existam. |
| No provider activity for `{name}`s after `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Nenhuma atividade do provedor por `{name}` s após `{name2}` |
| Using folder: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Usando a pasta: `{name}` |
| Using branch: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Usando a branch: `{name}` |
| Using branch: `{name}` (`{name2}`) | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Usando a branch: `{name}` (`{name2}`) |
| Using a warm worktree at `{name}` (`{name2}`) | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Usando um worktree pronto em `{name}` (`{name2}`) |
| Using a warm worktree at the last fetched `{name}` (`{name2}`); it may be out of date | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Usando um worktree pronto na última versão buscada de `{name}` (`{name2}`); pode estar desatualizado |
| Moved the warm worktree from `{name}` to `{name2}`; setup runs again | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Worktree pronto movido de `{name}` para `{name2}`; a configuração roda de novo |
| Moved the warm worktree of `{name}` from `{name2}` to `{name3}`; its setup runs again | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Worktree pronto de `{name}` movido de `{name2}` para `{name3}`; a configuração dele roda de novo |
| Skipped `{name}`: it is no longer one of this project's folders | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Pasta `{name}` ignorada: não faz mais parte deste projeto |
| Fetching `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Buscando `{name}` |
| Fetched `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Busca de `{name}` concluída |
| Using the last fetched `{name}` (`{name2}`); it may be out of date | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Usando a última versão buscada de `{name}` (`{name2}`); pode estar desatualizada |
| Copied `{name}` file(s) from .worktreeinclude | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` arquivo(s) copiado(s) de .worktreeinclude |
| Worktree at `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Worktree em `{name}` |
| Created branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Branch `{name}` criada |
| Building the `{name}` Modal image (first launch)… | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Gerando a imagem Modal `{name}` (primeira execução)… |
| Preparing the `{name}` Modal image… | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Preparando a imagem Modal `{name}`… |
| Using the `{name}` Modal image… | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Usando a imagem Modal `{name}`… |
| Waiting to create branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Aguardando para criar a branch `{name}` |
| Ready to create branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Pronto para criar a branch `{name}` |
| Creating branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Criando a branch `{name}` |
| Waiting to switch to branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Aguardando para mudar para a branch `{name}` |
| Ready to switch to branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Pronto para mudar para a branch `{name}` |
| Switching to branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Mudando para a branch `{name}` |
| Switched to branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Mudou para a branch `{name}` |
| Already on branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Já na branch `{name}` |
| `{name}` — open in split | the link over a thread's row in the sidebar | `{name}` — aberta em divisão |
| `{name}` — open in split; {label} | the link over a thread's row in the sidebar | `{name}` — aberta em divisão; {label} |
| `{name}` — contains a thread open in split | the header of a project's or a machine's group in the sidebar, the tooltip of its new-thread button and a project group's touch sheet | `{name}` — contém uma conversa aberta em divisão |
| `{name}`: an account usage window is at least 80% used. | the title of a provider's tab in the sidebar's usage panel while an account's usage window is nearly used up (the provider's name, its tab's aria-label) | `{name}`: uma janela de uso de uma conta já está pelo menos 80% usada. |
| `{name}`: an account usage window is at least 95% used. | the title of a provider's tab in the sidebar's usage panel while an account's usage window is nearly used up (the provider's name, its tab's aria-label) | `{name}`: uma janela de uso de uma conta já está pelo menos 95% usada. |
| Reading on `{name}` | the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's "Read on \<machine\>") | Lendo em `{name}` |
| Read on `{name}` | the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's "Read on \<machine\>") | Lido em `{name}` |
| Install `{name}`? | the Plugins page, the title of the dialog that installs a plugin (the plugin's name); the Plugins page, the button of the dialog that installs a plugin (the plugin's name) | Instalar o plugin “`{name}`”? |
| Install `{name}`? | the Plugins page, the title of the dialog that installs a plugin bb bundles (the plugin's name); the Plugins page, the button of the dialog that installs a plugin bb bundles (the plugin's name) | Instalar o plugin “`{name}`”? |
| Install `{name}` | the Plugins page, the title of the dialog that installs a plugin bb bundles (the plugin's name); the Plugins page, the button of the dialog that installs a plugin bb bundles (the plugin's name) | Instalar “`{name}`” |
| Install `{name}` | the Plugins page, the title of the dialog that installs a plugin (the plugin's name); the Plugins page, the button of the dialog that installs a plugin (the plugin's name) | Instalar `{name}` |
| Currently `{name}` | the Plugins page, the dialog that updates a plugin: the version it runs, the day an update failed; the Plugins page, a plugin's update badge (the version) | Versão atual: `{name}` |
| Failed on `{name}`. | the Plugins page, the dialog that updates a plugin: the version it runs, the day an update failed; the Plugins page, a plugin's update badge (the version) | Falhou em `{name}`. |
| Update to `{name}` | the Plugins page, the dialog that updates a plugin: the version it runs, the day an update failed; the Plugins page, a plugin's update badge (the version) | Atualizar para `{name}` |
| Currently using `{name}`. | Settings → AI services, the description of the choice "Automatic" (the service bb picks) | Usando `{name}` no momento. |
| `{name}` needs configuration | the composer's notice of a machine provider that needs configuration (the provider's name) | `{name}` precisa de configuração |
| `{name}` needs setting up. | the composer's notice of a machine provider that needs configuration (the provider's name) | `{name}` precisa ser configurado. |
| Set up on `{name}`… | the composer's machine picker, the option that sets the project up on a machine (the machine's name) | Configurar em `{name}`… |
| `{name}` is paused | the Git plugin's Diff tab of a worktree whose machine is paused (the machine's name) | A máquina “`{name}`” está pausada |
| Behind `{name}` | GitHub PR Status, a pull request's status and its next step (the base branch) | Atrás de `{name}` |
| Conflicts with `{name}` | GitHub PR Status, a pull request's status and its next step (the base branch) | Conflitos com `{name}` |
| Next `{name}` | a plugin's page, a schedule's next run (the date) | Próxima execução: `{name}` |
| Checking `{name}`… | the dialog that imports a browser's cookies into the BB browser: its title (the browser's name) | Verificando `{name}`… |
| Importing from `{name}`… | the dialog that imports a browser's cookies into the BB browser: its title (the browser's name) | Importando de `{name}`… |
| Import from `{name}` | the dialog that imports a browser's cookies into the BB browser: its title (the browser's name) | Importar de `{name}` |
| Sending data to `{name}` | the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address) | Enviando dados para `{name}` |
| Starting the server on `{name}`… | the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address) | Iniciando o servidor em `{name}`… |
| Reconnecting to `{name}`… | the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address) | Reconectando a `{name}`… |
| Opening the server at `{name}`… | the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address) | Abrindo o servidor em `{name}`… |
| Already used by `{name}`. | Tasks, the dialog that creates a project: the prefix field's hint (the other project's name) | Já usado pelo projeto “`{name}`”. |
| `{name}` code blocks | Settings, the plugins that draw code blocks: a choice's label (the languages) and a plugin's description in its menu (the plugin's id, its own description); Settings, the plugins that open files: a choice's label (the extensions) | Blocos de código `{name}` |
| `{name}` plugin. `{name2}` | Settings, the plugins that draw code blocks: a choice's label (the languages) and a plugin's description in its menu (the plugin's id, its own description); Settings, the plugins that open files: a choice's label (the extensions) | Plugin `{name}`. `{name2}` |
| `{name}` crashed | a plugin's composer or thread list that crashed: the toast's title and the placeholder (the plugin's title); a sidebar slot's plugin that crashed: the toast's description (the slot's title, the plugin's id) | `{name}` travou |
| `{name}` stopped working. | a plugin's composer or thread list that crashed: the toast's title and the placeholder (the plugin's title); a sidebar slot's plugin that crashed: the toast's description (the slot's title, the plugin's id) | `{name}` parou de funcionar. |
| `{name}` install failed | a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name) | Falha ao instalar `{name}` |
| `{name}` update failed | a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name) | Falha ao atualizar `{name}` |
| `{name}` install log | a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name) | Log da instalação de `{name}` |
| `{name}` update log | a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name) | Log da atualização de `{name}` |
| Remove `{name}` | the composer's attachment chips, the button that removes an image or a file (the attachment's name) | Remover o anexo “`{name}`” |
| Pull request #`{name}`, {label} | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | Pull request #`{name}`, {label} |
| Pull request `{name}`: {label} | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | Pull request `{name}`: {label} |
| Worktree `{name}` | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | Worktree `{name}` |
| conflicts with `{name}` | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | conflitos com `{name}` |
| behind `{name}` | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | atrás de `{name}` |
| Parent of `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Pasta superior de “`{name}`” |
| Rename folder `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Renomear a pasta “`{name}`” |
| Delete folder `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Excluir a pasta “`{name}`” |
| Edit label `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Editar a etiqueta “`{name}`” |
| Delete label `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Excluir a etiqueta “`{name}`” |
| Edit preset `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Editar a predefinição “`{name}`” |
| Delete preset `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Excluir a predefinição “`{name}`” |
| Detach `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Desvincular a conversa “`{name}`” |
| Notify `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Notificar a conversa “`{name}`” |
| View `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Ver “`{name}`” |
| Retry upload of `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Tentar de novo o envio de “`{name}`” |
| Remove `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Remover o anexo “`{name}`” |
| `{name}` · `{name2}` KB | Tasks: the hint of a comment's file and of a task's image (the file's name and bb's size) | `{name}` · `{name2}` KB |
| `{name}` · `{name2}` MB | Tasks: the hint of a comment's file and of a task's image (the file's name and bb's size) | `{name}` · `{name2}` MB |
| Open `{name}`: `{name2}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Abrir a tarefa `{name}`: `{name2}` |
| Open `{name}` in Tasks | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Abrir `{name}` em “Tarefas” |
| Actions for `{name}` | Settings → Providers, a provider's menu (the provider's name) | Ações do provedor “`{name}`” |
| Override `{name}` | Settings → Projects, a variable's override button and its value field (the variable's name) | Substituir `{name}` |
| Value for `{name}` | Settings → Projects, a variable's override button and its value field (the variable's name) | Valor de `{name}` |
| Value for variable `{name}` | Settings → Projects, a variable's override button and its value field (the variable's name) | Valor da variável `{name}` |
| Set up on `{name}` | a project's settings page, the button that sets the project up on a machine (the machine's name) | Configurar em `{name}` |
| Add `{name}` | the dialog that adds a machine: a route's Add button (the route's name) and an address's copy button (the address) | Adicionar `{name}` |
| Copy `{name}` | the dialog that adds a machine: a route's Add button (the route's name) and an address's copy button (the address) | Copiar `{name}` |
| Settings (`{name}`) | the sidebar's settings button, with its shortcut | Ajustes (`{name}`) |
| View all `{name}` | the Plugins page: a catalog shelf's link (the shelf), a plugin's screenshots and its update button (the plugin, the version) | Ver tudo: `{name}` |
| `{name}` screenshots | the Plugins page: a catalog shelf's link (the shelf), a plugin's screenshots and its update button (the plugin, the version) | `{name}`: capturas de tela |
| Update `{name}` to `{name2}` | the Plugins page: a catalog shelf's link (the shelf), a plugin's screenshots and its update button (the plugin, the version) | Atualizar `{name}` para `{name2}` |
| `{name}` failed | Settings → Updates, a machine's status while its provider CLIs failed to update (the provider's name, or their count) | Falha na atualização: `{name}` |
| Next `{name}` | a thread's info panel, the automations section: an automation's next run (the time) | Próxima: `{name}` |
| `{name}` (`{name2}`) stopped working. | a plugin's composer or thread list that crashed: the toast's title and the placeholder (the plugin's title); a sidebar slot's plugin that crashed: the toast's description (the slot's title, the plugin's id) | `{name}` (`{name2}`) parou de funcionar. |
| Update to `{name}` failed | the toast of bb's update that failed (the version) | Falha ao atualizar para `{name}` |
| Configure `{name}` | the composer's send button while a send is blocked: its hint and its tooltip (the environment provider's name) | Configure `{name}` |
| Configure `{name}`. | the composer's send button while a send is blocked: its hint and its tooltip (the environment provider's name) | Configure `{name}`. |
| Viewed `{name}` | a file's header in a diff: the Git plugin's Viewed checkbox and the GitHub plugin's toggle (the file) | Visto: `{name}` |
| Expand `{name}` diff | a file's header in a diff: the Git plugin's Viewed checkbox and the GitHub plugin's toggle (the file) | Expandir o diff de `{name}` |
| Collapse `{name}` diff | a file's header in a diff: the Git plugin's Viewed checkbox and the GitHub plugin's toggle (the file) | Recolher o diff de `{name}` |
| Modified · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | Modificado · `{name}` |
| Added · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | Adicionado · `{name}` |
| Deleted · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | Excluído · `{name}` |
| Renamed · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | Renomeado · `{name}` |
| Copied · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | Copiado · `{name}` |
| Conflict · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | Conflito · `{name}` |
| Unknown · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | Desconhecido · `{name}` |
| `{name}` is not running | the sidebar's warning of a plugin that is not running (the plugin's name, its detail) | O plugin “`{name}`” está parado |
| `{name}` is incompatible | the sidebar's warning of a plugin that is not running (the plugin's name, its detail) | O plugin “`{name}`” é incompatível |
| `{name}` is not running: `{name2}` | the sidebar's warning of a plugin that is not running (the plugin's name, its detail) | O plugin “`{name}`” está parado: `{name2}` |
| `{name}` is incompatible: `{name2}` | the sidebar's warning of a plugin that is not running (the plugin's name, its detail) | O plugin “`{name}`” é incompatível: `{name2}` |
| In project `{name}` | the thread list, the icon of a thread from another project (the project's name) | No projeto “`{name}`” |
| Search: `{name}` | a list's folded search button, its tooltip (the query typed) | Buscar: `{name}` |
| Open `{name}` — {label} | a recent thread's link on a phone's home screen, its title and the row's status (bb's own in the language's words, a plugin's as written) | Abrir a conversa “`{name}`” — {label} |
| Clear `{name}` | a plugin's form field, its clear button (the field's title) | Limpar “`{name}`” |
| `{name}` in this thread | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | `{name}` nesta conversa |
| `{name}` on for agents | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | `{name}` ativado para agentes |
| `{name}` needs more access | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | `{name}` precisa de mais acesso |
| Add `{name}`? | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | Adicionar `{name}`? |
| Change `{name}`? | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | Alterar `{name}`? |
| This project (`{name}`) | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | Este projeto (`{name}`) |
| Project `{name}` | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | Projeto `{name}` |
| Sent as the `{name}` header. | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | Enviado no cabeçalho `{name}`. |
| Sent as the `{name}` headers. | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | Enviados nos cabeçalhos `{name}`. |
| Keys for `{name}` | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | Chaves de `{name}` |
| Sign in to another `{name}` account | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | Entrar em outra conta de `{name}` |
| Sign in to `{name}` again | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | Entrar de novo em `{name}` |
| Add an API key for `{name}` | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | Adicionar uma chave de API para `{name}` |
| Use an API key for `{name}` | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | Usar uma chave de API para `{name}` |
| Actions for `{name}` | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | Ações da conta “`{name}`” |
| New `{name}` account | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | Nova conta de `{name}` |
| `{name}` API key | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | Chave de API de `{name}` |
| Name of `{name}` | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | Nome de “`{name}`” |
| Use `{name}` | the checkout picker, the row that uses the branch typed (the branch) | Usar `{name}` |
| Rendering `{name}` | the PDF viewer, its status while it renders the file (the file) | Renderizando `{name}` |
| Runs `{name}` | the ACP agent registry, an agent's command (the command) | Executa `{name}` |
| Select `{name}` | storage retention, a BB development instance's checkbox and menu (the thread's title or the folder) | Selecionar “`{name}`” |
| Actions for `{name}` | storage retention, a BB development instance's checkbox and menu (the thread's title or the folder) | Ações de “`{name}`” |
| `{name}`, `{name2}` shared ports | bb connect, a machine's group of shared ports (the machine's name, the count) | `{name}`, portas compartilhadas: `{name2}` |
| .`{name}` files | Settings, the plugins that draw code blocks: a choice's label (the languages) and a plugin's description in its menu (the plugin's id, its own description); Settings, the plugins that open files: a choice's label (the extensions) | Arquivos .`{name}` |
| Retry `{name}` on `{name2}` | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | Tentar de novo a atualização de `{name}` em `{name2}` |
| Update `{name}` to `{name2}` | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | Atualizar `{name}` para `{name2}` |
| Retry on `{name}` now | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | Tentar de novo em `{name}` agora |
| Check `{name}`'s CLIs again | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | Verificar de novo as CLIs de `{name}` |
| Retry failed updates on `{name}` | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | Tentar de novo as atualizações com falha em `{name}` |
| Retry `{name}` update to `{name2}` | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | Tentar de novo a atualização de `{name}` para `{name2}` |

## The sidebar's usage panel

A usage window in the panel at the bottom of the sidebar
(`dict/pt-BR/patterns.json`, the entries with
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
| `{n}`h | `{n}` h |
| `{n}`d | `{n}` d |
| `{n}`m | `{n}` min |
| `{n}`h `{n2}`m | `{n}` h `{n2}` min |
| `{n}`d `{n2}`h | `{n}` d `{n2}` h |
| now | agora |
| `{n}`h · `{name}` | `{n}` h · `{name}` |
| `{n}`d · `{name}` | `{n}` d · `{name}` |
| `{n}`d usage | Uso de `{n}` d |
| `{label}` · `{label2}` | `{label}` · `{label2}` |
| `{label}`: `{label2}`. `{label3}` | `{label}`: `{label2}`. `{label3}` |

## The GitHub plugin's list: column "Updated"

The time in the column "Updated" of the GitHub plugin's list of issues and
pull requests (`dict/pt-BR/patterns.json`, the entries with
`"place": "github-list-time"`). The column is 56 px wide, too narrow for
the general times above ("12h ago"), which would wrap to two lines; these
shorter forms hold in that column only, under its header "Updated". Every
other time keeps the general templates.

| English | Translation |
|---|---|
| `{n}`m ago | `{n}` min |
| `{n}`h ago | `{n}` h |
| `{n}`d ago | `{n}` d |

## Context-dependent translations

Strings translated differently in one place of bb
(`dict/pt-BR/context.json`). The place is what bb shows around the
string, always its English: an element's aria-label (a name screen readers
announce), the text next to it, or the settings section it is in. Everywhere
else the string's own row applies.

| English | Where | Translation | Note |
|---|---|---|---|
| New | inside an element with aria-label "New messages" | Novas | the divider above unread messages in a thread |
| open | next to the icon "ArrowUpRight" | abrir | the hover hint of a recent file in a new tab's file search and of a recent page in a browser tab: bb's arrow icon ArrowUpRight and the word, in place of the time (#212); the GitHub plugin's state badges have entries of their own (markup, #221), and its search suggestion is:open stays as bb wrote it |
| open | as the word of bb's markup "github-pr-state" | aberto | the GitHub plugin: a pull request's state badge (a dot and the word) in its header and in the list of pull requests (#221); the same word in the plugin's search suggestions, a value of is: and state: inserted into the query, stays as bb wrote it |
| draft | as the word of bb's markup "github-pr-state" | rascunho | the GitHub plugin: a pull request's state badge, a draft (#221) |
| merged | as the word of bb's markup "github-pr-state" | mesclado | the GitHub plugin: a pull request's state badge (#221); the search suggestion is:merged stays as bb wrote it |
| closed | as the word of bb's markup "github-pr-state" | fechado | the GitHub plugin: a pull request's state badge (#221); the search suggestion is:closed stays as bb wrote it |
| open | as the word of bb's markup "github-issue-state" | aberta | the GitHub plugin: an issue's state in the list of issues, on the button that opens the menu to change it (#221) |
| closed | as the word of bb's markup "github-issue-state" | fechada | the GitHub plugin: an issue's state in the list of issues, on the button that opens the menu to change it (#221) |
| approved | as the word of bb's markup "github-review-decision" | aprovado | the GitHub plugin: a pull request's review decision badge after its state badge, next to "changes requested" and "review required" (#221) |
| approved | as the word of bb's markup "github-review-state" | aprovou | the GitHub plugin: a review's state after the reviewer's login, in a pull request's activity ("alice approved · 2d ago") and in its list of reviewers, like "requested changes" (#221) |
| commented | as the word of bb's markup "github-review-state" | comentou | the GitHub plugin: a review's state after the reviewer's login, in a pull request's activity and in its list of reviewers (#221) |
| dismissed | as the word of bb's markup "github-review-state" | revisão descartada | the GitHub plugin: a review's state after the reviewer's login whose review was dismissed, in a pull request's activity and in its list of reviewers, like "review requested" (#221) |
| state — open, closed, merged | as the word of bb's markup "github-suggestion-hint" | status — open, closed, merged | the GitHub plugin: the hint beside the search qualifier is: under the filter (the values it lists stay as one types them) (#235) |
| assigned user, or @me | as the word of bb's markup "github-suggestion-hint" | responsável ou @me | the GitHub plugin: the hint beside the search qualifier assignee: under the filter (the values it lists stay as one types them) (#235) |
| opened by | as the word of bb's markup "github-suggestion-hint" | autor | the GitHub plugin: the hint beside the search qualifier author: under the filter (#235) |
| has label | as the word of bb's markup "github-suggestion-hint" | com etiqueta | the GitHub plugin: the hint beside the search qualifier label: under the filter (#235) |
| in repository | as the word of bb's markup "github-suggestion-hint" | no repositório | the GitHub plugin: the hint beside the search qualifier repo: under the filter (#235) |
| missing — assignee, label | as the word of bb's markup "github-suggestion-hint" | ausente — assignee, label | the GitHub plugin: the hint beside the search qualifier no: under the filter (the values it lists stay as one types them) (#235) |
| Open | as the word of bb's markup "github-issue-state-choice" | Aberta | the GitHub plugin: the choice "Open" of an issue's state (a dot and the word) in the menu of the list's state button and in the select on an issue's page, the issue's state like the button's "open" (github-issue-state); the general "Open" is the action (#235) |
| Closed | as the word of bb's markup "github-issue-state-choice" | Fechada | the GitHub plugin: the choice "Closed" of an issue's state in the menu of the list's state button and in the select on an issue's page, the issue's state like the button's "closed" (github-issue-state) (#235) |
| Assignee | as the word of bb's markup "github-list-header" | Atribuído | the GitHub plugin: the uppercase column header of the list of issues and pull requests, a column 80 px wide at 11 px; the general «Responsável» is wider than the column and runs into the next header, "Status" (#240) |
| error | as the word of bb's markup "timeline-row-status" | erro | bb's status after a single row of an agent's work that failed, in a thread's timeline ("Ran command npm test 3s error", #271); the same word elsewhere (a plugin's state or value) stays as written |
| interrupted | as the word of bb's markup "timeline-row-status" | interrompido | bb's status after a single row of an agent's work that was interrupted, in a thread's timeline ("Read file src/app.ts interrupted", #271); the same word elsewhere stays as written |
| parent | as the word of bb's markup "mention-relation" | conversa mãe | a thread's relation badge in the composer's mention menu (\`@\`), the thread being the parent of the one being written, like "child thread", "same parent" (#302); the row's hint "\<title\> · parent" reads it so too. A timeline row's lone "parent" is no badge (rows.json) |
| Active | as the word of bb's markup "account-active" | Ativa | the Account Pooler's badge on each account selected for new conversations (one badge per account), after the plan's badge in the account's row and in its details dialog (#315), so one account, agreeing with the account («conta», as «usada» in its row); bb's general "Active" («Ativo») names several things in bb's lists and filters (threads, automations, tasks) |
| API key | inside an element with aria-label "Model providers" | Chave | bb harness: the placeholder of a model provider's API key form (one row with Save and Cancel that does not wrap), in its list "Model providers"; the general entry does not fit the field on a 390 px phone (#336). Elsewhere "API key" (the Account Pooler's account kind, the plugin API docs) keeps the general entry |
| API key | inside an element with aria-label "Signed in" | Chave | bb harness: the placeholder of a model provider's API key form (one row with Save and Cancel that does not wrap), in its list "Signed in"; the general entry does not fit the field on a 390 px phone (#336). Elsewhere "API key" (the Account Pooler's account kind, the plugin API docs) keeps the general entry |
| elapsed | as the word of bb's markup "workflow-run-time" | de execução | the workflows plugin's panel of a run (\`Or\`), the line under the run's name of a run without agents: bb's time ("12s"), a space and "elapsed" while it runs (#366); with agents the count comes first and rows.json reads the line. The same word elsewhere stays as written: a row would also read a GitHub login "@elapsed" |
| total | as the word of bb's markup "workflow-run-time" | no total | the workflows plugin's panel of a run (\`Or\`), the line under the run's name of a run without agents, once it is over: bb's time, a space and "total" (#366); with agents rows.json reads the line. The same word elsewhere stays as written |
| From | as the word of bb's markup "queued-sender" | De | bb's "From" before the sender of a queued message in its row (QueuedMessagesList \`Ut\`, #389), in the words of the line's hint "From {name}" (patterns.json, place queued-sender); the general "From" is another place's word |
| Open | in the plugin "bb--github-pr-status" | Aberto | GitHub PR Status: a pull request's state, the only "Open" the plugin writes (\`Y.open.label\`): the state pill of a thread's info row (\`Ds\`), the icon's title and tooltip line alone (\`xo\`, \`Gs\`), and the first piece of its joined labels (#404); the general "Open" is the action |
| open | in the plugin "bb--github-pr-status" | aberto | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, "Pull request #12, open, checks failing", #404) |
| draft | in the plugin "bb--github-pr-status" | rascunho | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, #404) |
| merged | in the plugin "bb--github-pr-status" | mesclado | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, #404) |
| closed | in the plugin "bb--github-pr-status" | fechado | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, #404) |
| and try again. | next to "getbb.app rejected the new pairing." | e tentar novamente. | bb connect, a rejected pairing: "getbb.app rejected the new pairing.", the link "Get a new code" and " and try again." (#330). A row cannot cross the link (#164); the tail goes on from the link's infinitive, so the line reads whole. Alone the fragment stays English (an empty exact value) |
| . Install one and every agent you use in bb can run it. | next to "Trending agent skills from" | . Instale uma e qualquer agente que você use no bb poderá executá-la. | the skills page's intro (bb 0.52, skills plugin \`Ec\`): "Trending agent skills from", the link "skills.sh" and ". Install one and every agent you use in bb can run it." (#469). A row cannot translate the link's text (#164); the tail goes on after the link, so the intro reads whole. Alone the tail stays English (an empty exact value) |
| to see available devices. | next to "Check microphone access" | para ver os dispositivos disponíveis. | Settings → Voice input, no microphone listed (bb 0.52, SettingsView \`va\`): the button "Check microphone access", " " and "to see available devices." (#469). A row cannot translate the button's text (#164); the tail goes on from the button's verb, so the line reads whole. Alone the tail stays English (an empty exact value) |
| Install | next to ", then join the bb beta to install the app on your iPhone." | Instale o | Settings → Mobile, iOS (bb 0.52, SettingsView \`Si\`): "Install", the link "TestFlight" and ", then join the bb beta to install the app on your iPhone." (#469). A row cannot translate the link's text (#164); the lead and the tail read whole around the app's name. Alone the tail stays English (an empty exact value) |
| , then join the bb beta to install the app on your iPhone. | next to "Install" | , depois entre no beta do bb para instalar o app no seu iPhone. | Settings → Mobile, iOS (bb 0.52, SettingsView \`Si\`): "Install", the link "TestFlight" and ", then join the bb beta to install the app on your iPhone." (#469). A row cannot translate the link's text (#164); the lead and the tail read whole around the app's name. Alone the tail stays English (an empty exact value) |
| Get the latest app | next to "and it signs in for you, or enter a code below." | Baixe o app mais recente | the pairing screen of an outdated bb app (bb 0.52, PairingScreen): bb's reason "This version of the bb app can't sign in to bb on its own.", the link "Get the latest app" and "and it signs in for you, or enter a code below." (#469). A row cannot translate the link's text (#164); the link and the tail read as one sentence. Alone the tail stays English (an empty exact value) |
| and it signs in for you, or enter a code below. | next to "Get the latest app" | e ele entra para você, ou digite um código abaixo. | the pairing screen of an outdated bb app (bb 0.52, PairingScreen): bb's reason "This version of the bb app can't sign in to bb on its own.", the link "Get the latest app" and "and it signs in for you, or enter a code below." (#469). A row cannot translate the link's text (#164); the link and the tail read as one sentence. Alone the tail stays English (an empty exact value) |
| Managed in | next to "global settings" | Gerenciado nos | Settings → Projects, a project's environment variables (bb 0.52, ProjectsSettingsSection \`Se\`/\`Ce\`): "Managed in" + the link "global settings" + "." (#469). A row cannot translate a piece inside the link (#164); the link's words go on from the lead here, so the line reads whole. Alone the link stays English (an empty exact value); the lead is worded for the link's words here only |
| global settings | next to "Managed in" | ajustes globais | Settings → Projects, a project's environment variables (bb 0.52, ProjectsSettingsSection \`Se\`/\`Ce\`): "Managed in" + the link "global settings" + "." (#469). A row cannot translate a piece inside the link (#164); the link's words go on from the lead here, so the line reads whole. Alone the link stays English (an empty exact value) |
| Inherited from | next to "global settings" | Herdado dos | Settings → Projects, a project's environment variables (bb 0.52, ProjectsSettingsSection \`Se\`/\`Ce\`): "Inherited from" + the link "global settings" + "." (#469). A row cannot translate a piece inside the link (#164); the link's words go on from the lead here, so the line reads whole. Alone the link stays English (an empty exact value); the lead is worded for the link's words here only |
| global settings | next to "Inherited from" | ajustes globais | Settings → Projects, a project's environment variables (bb 0.52, ProjectsSettingsSection \`Se\`/\`Ce\`): "Inherited from" + the link "global settings" + "." (#469). A row cannot translate a piece inside the link (#164); the link's words go on from the lead here, so the line reads whole. Alone the link stays English (an empty exact value) |
| Sign in | next to "your browser" | Entre | the first run, an agent's sign-in in the browser when bb knows no host: "Sign in " or "Enter this code " + "in " + the link "your browser" + "." or ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`, #474). A row cannot translate the link's text (#164); the pieces read whole around it here. Alone "in", the link and the tail stay English (an empty exact value) |
| in | next to "your browser" | no | the first run, an agent's sign-in in the browser when bb knows no host: "Sign in " or "Enter this code " + "in " + the link "your browser" + "." or ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`, #474). A row cannot translate the link's text (#164); the pieces read whole around it here. Alone "in", the link and the tail stay English (an empty exact value) |
| your browser | next to "in" | seu navegador | the first run, an agent's sign-in in the browser when bb knows no host: "Sign in " or "Enter this code " + "in " + the link "your browser" + "." or ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`, #474). A row cannot translate the link's text (#164); the pieces read whole around it here. Alone "in", the link and the tail stay English (an empty exact value) |
| , then paste the code it shows you. | next to "your browser" | , depois cole o código que aparecer. | the first run, an agent's sign-in in the browser when bb knows no host: "Sign in " or "Enter this code " + "in " + the link "your browser" + "." or ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`, #474). A row cannot translate the link's text (#164); the pieces read whole around it here. Alone "in", the link and the tail stay English (an empty exact value) |
| Also used by | next to ". Context determines which command runs." | Também usado por: | Settings → Keyboard shortcuts, a shortcut that other commands use too: "Also used by " + the commands' titles + ". Context determines which command runs." (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the lead and the tail read whole around them here. Alone the tail stays English (an empty exact value) |
| . Context determines which command runs. | next to "Also used by" | . O contexto determina qual comando é executado. | Settings → Keyboard shortcuts, a shortcut that other commands use too: "Also used by " + the commands' titles + ". Context determines which command runs." (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the lead and the tail read whole around them here. Alone the tail stays English (an empty exact value) |
| Shortcut already used by | next to ". Replace it with" | Atalho já usado por: | Settings → Keyboard shortcuts, a new shortcut that another command has: "Shortcut already used by" + " " + the commands' titles + ". Replace it with" + " " + the command's title + "?" (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the pieces read whole around them here. Alone ". Replace it with" stays English (an empty exact value) |
| . Replace it with | next to "Shortcut already used by" | . Substituir por: | Settings → Keyboard shortcuts, a new shortcut that another command has: "Shortcut already used by" + " " + the commands' titles + ". Replace it with" + " " + the command's title + "?" (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the pieces read whole around them here. Alone ". Replace it with" stays English (an empty exact value) |
| No route is ready yet. Set one up in | next to "Settings → Machines" | Nenhuma rota pronta ainda. Configure uma em | Settings → Mobile, Connect your phone with no route (bb 0.52, AddMachineDialog): "No route is ready yet. Set one up in" + " " + the link "Settings → Machines" + "." (#475). A row cannot translate the link's text (#164); the link's words go on from the lead here, so the line reads whole. Alone the lead and the link stay English (an empty exact value) |
| Settings → Machines | next to "No route is ready yet. Set one up in" | Ajustes → Máquinas | Settings → Mobile, Connect your phone with no route (bb 0.52, AddMachineDialog): "No route is ready yet. Set one up in" + " " + the link "Settings → Machines" + "." (#475). A row cannot translate the link's text (#164); the link's words go on from the lead here, so the line reads whole. Alone the lead and the link stay English (an empty exact value) |
| Signed out here, but getbb.app didn't confirm it revoked this server ( | next to "). Remove it from" | Você saiu aqui, mas o getbb.app não confirmou que revogou este servidor ( | bb account, a sign-out whose revocation failed (bb 0.52, bb-account plugin \`Ko\`): "Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + " " + the link "your dashboard" + "." (#475). The message stays as bb wrote it and a row cannot translate the link's text (#164); the pieces read whole around them here. Alone each piece stays English (an empty exact value) |
| ). Remove it from | next to "Signed out here, but getbb.app didn't confirm it revoked this server (" | ). Remova-o no | bb account, a sign-out whose revocation failed (bb 0.52, bb-account plugin \`Ko\`): "Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + " " + the link "your dashboard" + "." (#475). The message stays as bb wrote it and a row cannot translate the link's text (#164); the pieces read whole around them here. Alone each piece stays English (an empty exact value) |
| your dashboard | next to "). Remove it from" | seu painel | bb account, a sign-out whose revocation failed (bb 0.52, bb-account plugin \`Ko\`): "Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + " " + the link "your dashboard" + "." (#475). The message stays as bb wrote it and a row cannot translate the link's text (#164); the pieces read whole around them here. Alone each piece stays English (an empty exact value) |

## Sentences translated as one unit

Sentences bb builds from several pieces (`dict/pt-BR/rows.json`): a
timeline row such as "Waiting for approval │ to run │ ls -la", or a dialog
sentence around a number. The pieces are separated by │ and keep their
order; `[…]` is a value bb fills in (a command, a tool name) and that stays
as it is, ∅ a piece left empty. Words may move from one piece to another.
Lines of the English column are spellings of the same sentence.

| English | Translation | Note |
|---|---|---|
| Waiting for approval │ to run │ \[…\] | Aguardando aprovação │ para executar │ \[…\] | timeline: a command waiting for approval; the command follows and stays as it is |
| Waiting for approval │ to use │ \[…\] | Aguardando aprovação │ para usar │ \[…\] | timeline: a tool call waiting for approval; the tool or its summary follows |
| Waiting for permission │ to use │ \[…\] | Aguardando permissão │ para usar │ \[…\] | timeline: a permission request; the tool name follows |
| Delivering permission │ to use │ \[…\] | Entregando permissão │ para usar │ \[…\] | timeline: an answered permission request on its way to the agent |
| Waiting for approval to edit │ files | Aguardando aprovação para editar │ arquivos | timeline: file changes waiting for approval |
| Listed │ files in `{name}` | Foram listados │ os arquivos em `{name}` | timeline: a finished file listing; {name} is the folder |
| Listing │ files in `{name}` | Listando │ arquivos em `{name}` | timeline: a file listing in progress; {name} is the folder |
| Its │ `{n}` child thread │ will be deleted too.<br>Its │ `{n}` child threads │ will be deleted too. | **0, 1:** Sua │ `{n}` conversa filha │ também será excluída.<br>**1000000:** Suas │ `{n}` conversas filhas │ também serão excluídas.<br>**2, 3, 4:** Suas │ `{n}` conversas filhas │ também serão excluídas. | Delete thread? dialog, a thread with child threads |
| Their │ `{n}` child thread │ will be deleted too.<br>Their │ `{n}` child threads │ will be deleted too. | **0, 1:** Sua │ `{n}` conversa filha │ também será excluída.<br>**1000000:** Suas │ `{n}` conversas filhas │ também serão excluídas.<br>**2, 3, 4:** Suas │ `{n}` conversas filhas │ também serão excluídas. | Delete N threads? dialog, threads with child threads |
| Its │ `{n}` child thread │ will be archived too. Archived threads stay available and can be unarchived.<br>Its │ `{n}` child threads │ will be archived too. Archived threads stay available and can be unarchived. | **0, 1:** Sua │ `{n}` conversa filha │ também será arquivada. As conversas arquivadas continuam disponíveis e podem ser desarquivadas.<br>**1000000:** Suas │ `{n}` conversas filhas │ também serão arquivadas. As conversas arquivadas continuam disponíveis e podem ser desarquivadas.<br>**2, 3, 4:** Suas │ `{n}` conversas filhas │ também serão arquivadas. As conversas arquivadas continuam disponíveis e podem ser desarquivadas. | Archive thread? dialog, a thread with child threads |
| Their │ `{n}` child thread │ will be archived too. Archived threads stay available and can be unarchived.<br>Their │ `{n}` child threads │ will be archived too. Archived threads stay available and can be unarchived. | **0, 1:** Sua │ `{n}` conversa filha │ também será arquivada. As conversas arquivadas continuam disponíveis e podem ser desarquivadas.<br>**1000000:** Suas │ `{n}` conversas filhas │ também serão arquivadas. As conversas arquivadas continuam disponíveis e podem ser desarquivadas.<br>**2, 3, 4:** Suas │ `{n}` conversas filhas │ também serão arquivadas. As conversas arquivadas continuam disponíveis e podem ser desarquivadas. | Archive N threads? dialog, threads with child threads |
| Waiting │ for approval on `{n}` command<br>Waiting │ for approval on `{n}` commands | **0, 1:** Aguardando │ aprovação para `{n}` comando<br>**1000000, 2, 3, 4:** Aguardando │ aprovação para `{n}` comandos | timeline: header of a group of commands waiting for approval |
| Waiting │ for approval on `{n}` file change<br>Waiting │ for approval on `{n}` file changes | **0, 1:** Aguardando │ aprovação para `{n}` alteração de arquivo<br>**1000000, 2, 3, 4:** Aguardando │ aprovação para `{n}` alterações de arquivos | timeline: header of a group of file changes waiting for approval |
| Waiting │ for approval on `{n}` tool<br>Waiting │ for approval on `{n}` tools | **0, 1:** Aguardando │ aprovação para `{n}` ferramenta<br>**1000000, 2, 3, 4:** Aguardando │ aprovação para `{n}` ferramentas | timeline: header of a group of tool calls waiting for approval |
| Searched │ for `{name}` in `{name2}` | Buscou │ “`{name}`” em `{name2}` | timeline: a finished search; {name} is the query, {name2} the folder or file |
| Searched │ for `{name}` | Buscou │ “`{name}`” | timeline: a finished search; {name} is the query |
| Searched │ in `{name}` | Buscou │ em `{name}` | timeline: a finished search; {name} is the folder or file |
| Searched │ files | Buscou │ nos arquivos | timeline: a finished search; no query and no folder |
| Searching │ for `{name}` in `{name2}` | Buscando │ “`{name}`” em `{name2}` | timeline: a search in progress; {name} is the query, {name2} the folder or file |
| Searching │ for `{name}` | Buscando │ “`{name}`” | timeline: a search in progress; {name} is the query |
| Searching │ in `{name}` | Buscando │ em `{name}` | timeline: a search in progress; {name} is the folder or file |
| Searching │ files | Buscando │ nos arquivos | timeline: a search in progress; no query and no folder |
| Explored │ `{n}` file<br>Explored │ `{n}` files | **0, 1:** Explorou │ `{n}` arquivo<br>**1000000, 2, 3, 4:** Explorou │ `{n}` arquivos | timeline: header of a finished group of files read |
| Explored │ `{n}` search<br>Explored │ `{n}` searches | **0, 1:** Explorou │ `{n}` busca<br>**1000000, 2, 3, 4:** Explorou │ `{n}` buscas | timeline: header of a finished group of searches |
| Explored │ `{n}` list<br>Explored │ `{n}` lists | **0, 1:** Explorou │ `{n}` lista<br>**1000000, 2, 3, 4:** Explorou │ `{n}` listas | timeline: header of a finished group of file listings |
| Explored │ {list} | Explorou │ {list} | timeline: header of a finished group that counts several kinds (files read, searches, file listings) |
| Exploring │ `{n}` file<br>Exploring │ `{n}` files | **0, 1:** Explorando │ `{n}` arquivo<br>**1000000, 2, 3, 4:** Explorando │ `{n}` arquivos | timeline: header of a running group of files read |
| Exploring │ `{n}` search<br>Exploring │ `{n}` searches | **0, 1:** Explorando │ `{n}` busca<br>**1000000, 2, 3, 4:** Explorando │ `{n}` buscas | timeline: header of a running group of searches |
| Exploring │ `{n}` list<br>Exploring │ `{n}` lists | **0, 1:** Explorando │ `{n}` lista<br>**1000000, 2, 3, 4:** Explorando │ `{n}` listas | timeline: header of a running group of file listings |
| Exploring │ {list} | Explorando │ {list} | timeline: header of a running group that counts several kinds (files read, searches, file listings) |
| Ran │ `{n}` command<br>Ran │ `{n}` commands | Comandos: │ `{n}` | timeline: header of a group of commands run (bb splits "Ran 2 commands" at its first space); more concepts of the summary may follow the count (#263). The noun carries the concept, as the one-node template (#471). |
| Ran │ `{n}` subagent<br>Ran │ `{n}` subagents | Subagentes: │ `{n}` | timeline: header of a group of subagents run (bb splits "Ran 2 subagents" at its first space); more concepts of the summary may follow the count (#263). The noun carries the concept, as the one-node template (#471). |
| Ran │ `{n}` tool<br>Ran │ `{n}` tools | Ferramentas: │ `{n}` | timeline: header of a group of tools run (bb splits "Ran 2 tools" at its first space); more concepts of the summary may follow the count (#263). The noun carries the concept, as the one-node template (#471). |
| Ran │ `{n}` plugin step<br>Ran │ `{n}` plugin steps | Etapas de plugin: │ `{n}` | timeline: header of a group of plugin steps run (bb splits "Ran 2 plugin steps" at its first space); more concepts of the summary may follow the count (#263). The noun carries the concept, as the one-node template (#471). |
| Updated │ plan `{n}` time<br>Updated │ plan `{n}` times | **0, 1:** Plano atualizado │ `{n}` vez<br>**1000000, 2, 3, 4:** Plano atualizado │ `{n}` vezes | timeline: header of a finished group of plan updates (bb splits "Updated plan 2 times" at its first space); more concepts of the summary may follow the count (#263) |
| Updating │ plan | Atualizando │ plano | timeline: header of a running group of plan updates ("Updating plan" split at its first space); more concepts of the summary may follow (#263) |
| Researched │ {list} | Pesquisou │ {list} | timeline: header of a finished group of web research (search queries, web pages); more concepts of the summary may follow (#263) |
| Researching │ {list} | Pesquisando │ {list} | timeline: header of a running group of web research (search queries, web pages); more concepts of the summary may follow (#263) |
| Waiting │ for approval on {list} | Aguardando │ aprovação para {list} | timeline: header of a group of approvals of several kinds (commands, file changes, tools) waiting (#263) |
| Denied │ {list} | Negado: │ {list} | timeline: header of a group of approvals the person denied, one kind or several (commands, file changes, tools) (#263) |
| Running │ `{n}` command<br>Running │ `{n}` commands | **0, 1:** Executando │ `{n}` comando<br>**1000000, 2, 3, 4:** Executando │ `{n}` comandos | timeline: header of a group of running commands (bb splits "Running 2 commands" at its first space); more concepts of the summary may follow the count (#263). As the one-node template; the bare «Em execução» takes no count. |
| Running │ `{n}` subagent<br>Running │ `{n}` subagents | **0, 1:** Executando │ `{n}` subagente<br>**1000000, 2, 3, 4:** Executando │ `{n}` subagentes | timeline: header of a group of running subagents (bb splits "Running 2 subagents" at its first space); more concepts of the summary may follow the count (#263). As the one-node template; the bare «Em execução» takes no count. |
| Running │ `{n}` tool<br>Running │ `{n}` tools | **0, 1:** Executando │ `{n}` ferramenta<br>**1000000, 2, 3, 4:** Executando │ `{n}` ferramentas | timeline: header of a group of running tools (bb splits "Running 2 tools" at its first space); more concepts of the summary may follow the count (#263). As the one-node template; the bare «Em execução» takes no count. |
| Running │ `{n}` plugin step<br>Running │ `{n}` plugin steps | **0, 1:** Executando │ `{n}` etapa de plugin<br>**1000000, 2, 3, 4:** Executando │ `{n}` etapas de plugin | timeline: header of a group of running plugin steps (bb splits "Running 2 plugin steps" at its first space); more concepts of the summary may follow the count (#263). As the one-node template; the bare «Em execução» takes no count. |
| Created │ `{n}` file<br>Created │ `{n}` files | **0, 1:** Criou │ `{n}` arquivo<br>**1000000, 2, 3, 4:** Criou │ `{n}` arquivos | timeline: header of a group of created files (bb splits "Created 2 files" at its first space); more concepts of the summary may follow the count (#263). The preterite without a subject, as «Explorou» and «Executou». |
| Deleted │ `{n}` file<br>Deleted │ `{n}` files | **0, 1:** Excluiu │ `{n}` arquivo<br>**1000000, 2, 3, 4:** Excluiu │ `{n}` arquivos | timeline: header of a group of deleted files (bb splits "Deleted 2 files" at its first space); more concepts of the summary may follow the count (#263). The preterite without a subject, as «Explorou» and «Executou». |
| Edited │ `{n}` file<br>Edited │ `{n}` files | **0, 1:** Editou │ `{n}` arquivo<br>**1000000, 2, 3, 4:** Editou │ `{n}` arquivos | timeline: header of a group of edited files (bb splits "Edited 2 files" at its first space); more concepts of the summary may follow the count (#263). The preterite without a subject, as «Explorou» and «Executou». |
| Renamed │ `{n}` file<br>Renamed │ `{n}` files | **0, 1:** Renomeou │ `{n}` arquivo<br>**1000000, 2, 3, 4:** Renomeou │ `{n}` arquivos | timeline: header of a group of renamed files (bb splits "Renamed 2 files" at its first space); more concepts of the summary may follow the count (#263). The preterite without a subject, as «Explorou» and «Executou». |
| Viewed │ `{n}` image<br>Viewed │ `{n}` images | **0, 1:** Viu │ `{n}` imagem<br>**1000000, 2, 3, 4:** Viu │ `{n}` imagens | timeline: header of a group of viewed images (bb splits "Viewed 2 images" at its first space); more concepts of the summary may follow the count (#263). The preterite without a subject, as «Explorou» and «Executou». |
| Generated │ `{n}` image<br>Generated │ `{n}` images | **0, 1:** Gerou │ `{n}` imagem<br>**1000000, 2, 3, 4:** Gerou │ `{n}` imagens | timeline: header of a group of generated images (bb splits "Generated 2 images" at its first space); more concepts of the summary may follow the count (#263). The preterite without a subject, as «Explorou» and «Executou». |
| Searched files │ for `{name}` in `{name2}` | Buscou │ “`{name}`” em `{name2}` | timeline: a search by a tool with its own label (Claude Code's Grep), finished; {name} is the query, {name2} the folder or file |
| Searched files │ for `{name}` | Buscou │ “`{name}`” | timeline: a search by a tool with its own label (Claude Code's Grep), finished; {name} is the query |
| Searching files │ for `{name}` in `{name2}` | Buscando │ “`{name}`” em `{name2}` | timeline: a search by a tool with its own label (Claude Code's Grep), in progress; {name} is the query, {name2} the folder or file |
| Searching files │ for `{name}` | Buscando │ “`{name}`” | timeline: a search by a tool with its own label (Claude Code's Grep), in progress; {name} is the query |
| Found files │ matching `{name}` in `{name2}` | Arquivos encontrados │ com o padrão “`{name}`” em `{name2}` | timeline: a file search by pattern (Claude Code's Glob), finished; {name} is the pattern, {name2} the folder or file |
| Found files │ matching `{name}` | Arquivos encontrados │ com o padrão “`{name}`” | timeline: a file search by pattern (Claude Code's Glob), finished; {name} is the pattern |
| Finding files │ matching `{name}` in `{name2}` | Procurando arquivos │ com o padrão “`{name}`” em `{name2}` | timeline: a file search by pattern (Claude Code's Glob), in progress; {name} is the pattern, {name2} the folder or file |
| Finding files │ matching `{name}` | Procurando arquivos │ com o padrão “`{name}`” | timeline: a file search by pattern (Claude Code's Glob), in progress; {name} is the pattern |
| New │ branch | Nova │ branch | branch picker (project checkout), the item under "Start from:": bb renders "New" and a muted "branch" as two spans |
| `{n}` thread │ selected<br>`{n}` threads │ selected | **0, 1:** `{n}` conversa │ selecionada<br>**1000000, 2, 3, 4:** `{n}` conversas │ selecionadas | bulk thread menu (several sidebar threads selected, right-click): bb renders the count and " selected" as two text nodes of one header |
| Open │ \[…\] │ and discard your unsaved changes? | Abrir │ \[…\] │ e descartar suas alterações não salvas? | Monaco editor: another file opened over unsaved edits; the file name stays as it is |
| `{n}` │ to fix | `{n}` │ para corrigir | Settings → Machines → a machine → Provider CLIs: the badge that links to the updates; bb renders the count and " to fix" as two text nodes |
| `{n}` │ thread<br>`{n}` │ threads | **0, 1:** `{n}` │ conversa<br>**1000000, 2, 3, 4:** `{n}` │ conversas | Settings → Archived threads: the count in the header of a project's group; bb renders the count, a space and "thread" or "threads" as three text nodes of one span (#289) |
| This permanently deletes the database, settings and plugin data │ \[…\] │ kept when the server moved to │ \[…\] │ . The server on │ \[…\] │ is not affected. | Isso exclui permanentemente o banco de dados, os ajustes e os dados de plugins que │ \[…\] │ manteve quando o servidor mudou para │ \[…\] │ . O servidor em │ \[…\] │ não é afetado. | Settings → Machines → the machine the server moved away from → Delete old copy: the confirmation; bb renders the sentence as text nodes around the machine's name and the new server's name (twice), which stay as they are (#153) |
| `{n}` │ of │ `{n2}` | `{n}` │ de │ `{n2}` | question card with several questions: the counter next to the tabs ("1 of 3"); bb renders the position, " of " and the count as three text nodes |
| Sent to │ \[…\] | Enviado para │ \[…\] | thread timeline: a message this thread's agent sent to another thread (bb thread tell); bb renders "Sent to" in its own span and the recipient's link right after it, outside that span, so the entry takes that one element as its last slot (trailingSibling, #189); the recipient's title stays as it is |
| Delivered │ \[…\] │ result | Resultado de │ \[…\] │ entregue | thread timeline: the title of bb's system message after it delivered a tool's result to the agent (thread-detail \`zL\`, \`tool-result-delivered\`, rendered by \`bL\`): "Delivered", the tool's name and "result" as three spans of one row, the words as the queue's notice "Delivered {name} result" reads them (\`queued-notice\`); the tool's name stays as written (#403) |
| Waiting for approval │ to edit │ \[…\] | Aguardando aprovação │ para editar │ \[…\] | timeline: a file change waiting for approval; the path follows and stays as it is |
| \[…\] │ assigned to │ parent | \[…\] │ atribuída │ à conversa mãe | timeline: a parent change that names no parent thread; bb writes its own "parent" (no link) in the parent's place, and the form depends on the verb (#213); the child thread's link stays as it is |
| \[…\] │ released from │ parent | \[…\] │ liberada │ da conversa mãe | timeline: a parent change that names no parent thread; bb writes its own "parent" (no link) in the parent's place, and the form depends on the verb (#213); the child thread's link stays as it is |
| \[…\] │ transferred to │ parent | \[…\] │ transferida para │ a conversa mãe | timeline: a parent change that names no parent thread; bb writes its own "parent" (no link) in the parent's place, and the form depends on the verb (#213); the child thread's link stays as it is |
| Showing the first │ \[…\] │ of │ \[…\] │ lines. | Mostrando as primeiras linhas: │ \[…\] │ de │ \[…\] │ no total. | file preview: the note under a long text file (BbSourceCode, more than 5,000 lines or 512 KB); bb writes "Showing the first ", the shown count, " of", " ", the total and " lines." as six text nodes of one span, the counts in the browser's number format (toLocaleString: 5,000, 5.000, 5 000), so they are fixed slots and the sentence needs no agreement with them: either may be 1, a file of one line longer than 512 KB shows "1 of 1" (#218) |
| Too large to display ( │ \[…\] │ changed lines). | Diff grande demais para exibir ( │ \[…\] │ linhas alteradas). | Diff tab: a file with more than 20,000 changed lines; bb writes "Too large to display (", the count and " changed lines)." as three text nodes of one span, the count in the browser's number format (toLocaleString: 20,001, 20.001, 20 001), so it is a fixed slot right after the parenthesis and the words after it need no agreement with it; the link "Open file" follows outside the span (#222) |
| Showing the first │ \[…\] │ changed files. Additional changes are omitted. | Mostrando os primeiros arquivos alterados: │ \[…\] │ — as demais alterações foram omitidas. | Diff tab: a diff with more files than bb lists; bb writes "Showing the first ", the number of files it shows and " changed files. Additional changes are omitted." as three text nodes of one status box, so the count is a fixed slot and no word agrees with it (bb's budget of bytes may cut the list at any length) (#230) |
| Showing the first │ \[…\] │ entries; this project is larger. | Mostrando as primeiras entradas: │ \[…\] │ — o projeto é maior. | Monaco editor: the note under the file list of a project with more files and folders than bb lists; bb writes "Showing the first ", the count in the browser's number format (toLocaleString: 1,000, 1.000, 1 000) and " entries; this project is larger." as three text nodes of one paragraph, so the count is a fixed slot and no word agrees with it (#230) |
| `{n}`+ file │ · shown<br>`{n}`+ files │ · shown | **0, 1:** `{n}`+ arquivo │ · exibido:<br>**1000000, 2, 3, 4:** `{n}`+ arquivos │ · exibido: | Diff tab: the toolbar summary of a diff bb cut off with insertions or deletions; bb writes "\<n\>+ file(s)" (the number of files it shows, raw, the plural s by English rules) and " · shown " as two text nodes of the summary span, then its own element with "+\<i\> -\<d\>", which stays as written; alone (no insertions or deletions) the count is the template "{n}+ file\|{n}+ files" (#236) |
| opened this issue · updated │ `{n}`m ago | abriu esta issue · atualizada │ há `{n}` min | GitHub plugin: the first line of an issue's body, after the author's login (kept as written): bb writes "opened this issue · updated " and the time in minutes ("{n}m ago") as two text nodes (#253) |
| opened this issue · updated │ `{n}`h ago | abriu esta issue · atualizada │ há `{n}` h | GitHub plugin: the first line of an issue's body, after the author's login (kept as written): bb writes "opened this issue · updated " and the time in hours ("{n}h ago") as two text nodes (#253) |
| opened this issue · updated │ `{n}`d ago | abriu esta issue · atualizada │ há `{n}` d | GitHub plugin: the first line of an issue's body, after the author's login (kept as written): bb writes "opened this issue · updated " and the time in days ("{n}d ago") as two text nodes (#253) |
| opened this pull request · updated │ `{n}`m ago | abriu este pull request · atualizado │ há `{n}` min | GitHub plugin: the first line of a pull request's body, after the author's login (kept as written): bb writes "opened this pull request · updated " and the time in minutes ("{n}m ago") as two text nodes (#253) |
| opened this pull request · updated │ `{n}`h ago | abriu este pull request · atualizado │ há `{n}` h | GitHub plugin: the first line of a pull request's body, after the author's login (kept as written): bb writes "opened this pull request · updated " and the time in hours ("{n}h ago") as two text nodes (#253) |
| opened this pull request · updated │ `{n}`d ago | abriu este pull request · atualizado │ há `{n}` d | GitHub plugin: the first line of a pull request's body, after the author's login (kept as written): bb writes "opened this pull request · updated " and the time in days ("{n}d ago") as two text nodes (#253) |
| `{n}` │ / │ `{n2}` │ passing | `{n}` │ / │ `{n2}` │ passando | GitHub plugin: the summary of a pull request's checks, all passing or pending: bb writes the passing count, "/", the count of checks and " passing" as four text nodes (#253) |
| `{n}` │ / │ `{n2}` │ passing │ · `{n3}` failing | `{n}` │ / │ `{n2}` │ passando │ · `{n3}` falhando | GitHub plugin: the summary of a pull request's checks with failing ones: the passing count, "/", the count of checks, " passing" and " · \<n\> failing" as five text nodes (#253) |
| Activity · │ `{n}` | Atividade · │ `{n}` | GitHub plugin: the heading over an issue's comments and a pull request's activity: bb writes "Activity · " and the count as two text nodes (#290) |
| Files changed · │ `{n}` | Arquivos alterados · │ `{n}` | GitHub plugin: the heading over a pull request's changed files: bb writes "Files changed · " and the count as two text nodes, then the additions and deletions (#290) |
| · │ `{n}` │ file | · │ `{n}` │ arquivo | GitHub plugin: a pull request's header, the change summary "+12 −3 · 1 file" after the additions and deletions: bb writes "· ", the count and " file" as three text nodes (#290) |
| · │ `{n}` │ file │ s | **0, 1:** · │ `{n}` │ arquivo │ ∅<br>**1000000, 2, 3, 4:** · │ `{n}` │ arquivos │ ∅ | GitHub plugin: a pull request's header, the change summary "+12 −3 · 5 files" after the additions and deletions: bb writes "· ", the count, " file" and "s" as four text nodes (#290) |
| \[…\] │ · other accounts preferred from │ `{n}` │ % | \[…\] │ · a partir de │ `{n}` │ % outras contas têm preferência | Account Pooler: a usage window's line in an account's details dialog, under the window's bar: bb writes the usage ("42%" or "—", kept as written), then " ", "· other accounts preferred from ", the threshold and "%" as text nodes (#241); a window without a reset time |
| \[…\] │ · resets in `{n}`h `{n2}`m │ · other accounts preferred from │ `{n3}` │ % | \[…\] │ · redefinição em `{n}` h `{n2}` min │ · a partir de │ `{n3}` │ % outras contas têm preferência | Account Pooler: a usage window's line in an account's details dialog, under the window's bar: bb writes the usage ("42%" or "—", kept as written), then " · resets in \<h\>h \<m\>m", " ", "· other accounts preferred from ", the threshold and "%" as text nodes (#241) |
| \[…\] │ · resets in `{n}`m │ · other accounts preferred from │ `{n2}` │ % | \[…\] │ · redefinição em `{n}` min │ · a partir de │ `{n2}` │ % outras contas têm preferência | Account Pooler: a usage window's line in an account's details dialog, under the window's bar: bb writes the usage ("42%" or "—", kept as written), then " · resets in \<m\>m" (under an hour), " ", "· other accounts preferred from ", the threshold and "%" as text nodes (#241) |
| \[…\] │ · resets `{name}` │ · other accounts preferred from │ `{n}` │ % | \[…\] │ · redefinição: `{name}` │ · a partir de │ `{n}` │ % outras contas têm preferência | Account Pooler: a usage window's line in an account's details dialog, under the window's bar: bb writes the usage ("42%" or "—", kept as written), then " · resets \<date\>" (a day or more away; the date in the browser's format, kept as written), " ", "· other accounts preferred from ", the threshold and "%" as text nodes (#241) |
| used │ just now | usada │ agora mesmo | Account Pooler: an account's row in the list, after its state: bb writes "used " and the time since the account was last used (\`zn\`: "just now", "\<n\> min ago", "\<n\>h ago", "\<n\>d ago") as two text nodes (#306); just now |
| used │ `{n}` min ago | usada │ há `{n}` min | Account Pooler: an account's row in the list, after its state: bb writes "used " and the time since the account was last used (\`zn\`: "just now", "\<n\> min ago", "\<n\>h ago", "\<n\>d ago") as two text nodes (#306); under an hour |
| used │ `{n}`h ago | usada │ há `{n}` h | Account Pooler: an account's row in the list, after its state: bb writes "used " and the time since the account was last used (\`zn\`: "just now", "\<n\> min ago", "\<n\>h ago", "\<n\>d ago") as two text nodes (#306); under a day |
| used │ `{n}`d ago | usada │ há `{n}` d | Account Pooler: an account's row in the list, after its state: bb writes "used " and the time since the account was last used (\`zn\`: "just now", "\<n\> min ago", "\<n\>h ago", "\<n\>d ago") as two text nodes (#306); a day or more |
| Included with │ `{name}` plugin. | Incluída com │ o plugin “`{name}`”. | skills plugin: the tooltip of a skill's "Included" badge, "Included with", the plugin's icon, then bb's words for the plugin's id and " plugin." (#245) |
| Included with │ `{name}` plugin, read by `{name2}`. | Incluída com │ o plugin “`{name}`”, lida por `{name2}`. | skills plugin: the tooltip of a shared skill's "Included" badge, "Included with", an icon, then the plugin and the providers that read the skill (#245) |
| This bb stays signed in to your bb account. Turn remote access on to reach it again │ at `{name}` │ . | Este bb continua conectado à sua conta bb. Ative o acesso remoto para acessá-lo de novo │ em `{name}` │ . | Settings → bb connect, remote access off: bb's sentence, the address of this bb, and the period are three text nodes |
| This bb stays signed in to your bb account. Turn remote access on to reach it again │ . | Este bb continua conectado à sua conta bb. Ative o acesso remoto para acessá-lo de novo │ . | Settings → bb connect, remote access off, before this bb has an address: the sentence and the period |
| Remote access uses your bb account. Once you sign in, this bb gets a private URL like │ \[…\] │ \[…\] │ . Your code and data stay on this machine. | O acesso remoto usa sua conta bb. Depois que você entrar, este bb recebe uma URL privada como │ \[…\] │ \[…\] │ . Seu código e seus dados ficam nesta máquina. | Settings → bb connect, signed out: the sentence, then "you." and this server's domain in a code span, then the rest of the sentence; both stay as bb writes them |
| Sign out of │ \[…\] | Sair de │ \[…\] | Settings → Plugins → bb harness: the button that confirms signing out; bb writes "Sign out of " and the provider's or the account's name as two text nodes, and the name stays as written |
| Signed in again to │ \[…\] | Login refeito em │ \[…\] | Account Pooler: the heading after signing in to an account again; the account's label stays as written |
| Couldn't read changes in │ \[…\] │ : │ \[…\] | Não foi possível ler as alterações em │ \[…\] │ : │ \[…\] | Git panel: a repository whose changes bb could not read; the repository's label or path and the error stay as written |
| Connected │ \[…\] | Conta conectada: │ \[…\] | Account Pooler: the heading after signing in to a new account; the account's label stays as written |
| You can revoke your phone’s access from the │ \[…\] │ dashboard. | Você pode revogar o acesso do seu celular no painel do │ \[…\] │ . | Settings → bb connect, a phone's pairing code: after "Each new code works once." (or "This code works once."), bb's sentence, the dashboard's host and "dashboard." are text nodes of one line; the host stays as written (#330) |
| Hub │ accepting │ · │ \[…\] │ in flight · used by │ \[…\] | Hub │ aceita solicitações │ · │ \[…\] │ em andamento · usado por: │ \[…\] | Account Pooler, the pool's hub settings: the hub line "Hub accepting · \<n\> in flight · used by \<machines\>", six text nodes; the count and the machines' names stay as written, bb's " · refreshing…" after them is an exact key (#330) |
| Hub │ not accepting │ · │ \[…\] │ in flight · used by │ \[…\] | Hub │ não aceita solicitações │ · │ \[…\] │ em andamento · usado por: │ \[…\] | Account Pooler: the hub line when the hub does not accept requests; the count and the machines' names stay as written (#330) |
| Hub │ accepting │ · │ \[…\] │ in flight · used by │ no machines | Hub │ aceita solicitações │ · │ \[…\] │ em andamento · │ nenhuma máquina o usa | Account Pooler: the hub line before any machine uses the hub (bb writes "no machines" in the machines' place) (#330) |
| Hub │ not accepting │ · │ \[…\] │ in flight · used by │ no machines | Hub │ não aceita solicitações │ · │ \[…\] │ em andamento · │ nenhuma máquina o usa | Account Pooler: the hub line when the hub does not accept requests and no machine uses it (#330) |
| Open the │ \[…\] │ sign-in page | Entrar em │ \[…\] │ ∅ | Settings → Plugins → bb harness, signing in to a model provider: the link button "Open the \<provider\> sign-in page", three text nodes and an icon; the provider's name stays as written (#324) |
| Sends │ today at `{name}` | Será enviada │ hoje às `{name}` | send time dialog: the time a queued message sends, two text nodes (QueuedMessagesList \`Je\`), the time in the browser's format |
| Sends │ tomorrow at `{name}` | Será enviada │ amanhã às `{name}` | send time dialog: the time a queued message sends, two text nodes (QueuedMessagesList \`Je\`), the time in the browser's format |
| Sends │ `{name}` at `{name2}` | Será enviada │ em `{name}` às `{name2}` | send time dialog: the time a queued message sends, two text nodes (QueuedMessagesList \`Je\`), the time in the browser's format; a later day's date, as the browser writes it |
| Always show │ \[…\] │ with | Sempre mostrar │ \[…\] │ com | a directive's plugin menu (a portal outside the message): the heading over the plugins that can show it, the directive's name between bb's words (thread-detail \`dO\`) |
| `{n}` │ \[…\] │ `{n2}` │ agents | **0, 1:** `{n}` │ \[…\] │ `{n2}` │ agente<br>**1000000, 2, 3, 4:** `{n}` │ \[…\] │ `{n2}` │ agentes | the workflows plugin's card of a run above the composer (\`Mt\`) and in a message (\`Er\`): the count of the run's agents as four text nodes, the finished ones, "/", all of them and " agents" (#366); thread-detail's card writes it as one text, read by the template "{n}/{n2} agents" |
| `{n}`/`{n2}` agents · │ \[…\] │ elapsed | **0, 1:** `{n}`/`{n2}` agente · │ \[…\] │ de execução<br>**1000000, 2, 3, 4:** `{n}`/`{n2}` agentes · │ \[…\] │ de execução | the workflows plugin's panel of a run (\`Or\`), the line under the run's name while it runs: the count of its agents and " · " as one text, the time (a fixed slot, as bb writes it: "1m 34s"), a space and "elapsed" (#366) |
| `{n}`/`{n2}` agents · │ \[…\] │ total | **0, 1:** `{n}`/`{n2}` agente · │ \[…\] │ no total<br>**1000000, 2, 3, 4:** `{n}`/`{n2}` agentes · │ \[…\] │ no total | the workflows plugin's panel of a run (\`Or\`), the line under the run's name once it is over: the count of its agents and " · ", the run's whole time (a fixed slot), a space and "total" (#366) |
| `{n}`/`{n2}` agents · │ Not started | **0, 1:** `{n}`/`{n2}` agente · │ Não iniciado<br>**1000000, 2, 3, 4:** `{n}`/`{n2}` agentes · │ Não iniciado | the workflows plugin's panel of a run (\`Or\`), the line under the run's name before it starts: the count of its agents and " · ", then bb's "Not started" (#366) |
| `{n}` worktree │ found<br>`{n}` worktrees │ found | Worktrees encontrados: `{n}` │ ∅ | Storage \& retention: the summary of a machine's worktrees created outside BB (\`Xi\`): the count with its noun and " found" as two text nodes (#273) |
| `{n}` instance │ selected · │ \[…\]<br>`{n}` instances │ selected · │ \[…\] | Instâncias selecionadas: `{n}` │ · │ \[…\] | Storage \& retention: the BB development storage list's selection (\`nl\`): the count with its noun, " selected ·", a space and the size (a fixed slot, as bb writes it) as text nodes of one paragraph (#273) |
| After │ `{n}` day<br>After │ `{n}` days | **0, 1:** Após │ `{n}` dia<br>**1000000, 2, 3, 4:** Após │ `{n}` dias | Storage \& retention: an option of a retention policy's period (\`ao\`): "After " and the period (\`so\`: "1 day", "30 days") as two text nodes of the option and of the select's value (#273) |
| After │ `{n}` week<br>After │ `{n}` weeks | **0, 1:** Após │ `{n}` semana<br>**1000000, 2, 3, 4:** Após │ `{n}` semanas | Storage \& retention: an option of a retention policy's period (\`ao\`): "After " and the period (\`so\`: "1 week", "30 weeks") as two text nodes of the option and of the select's value (#273) |
| After │ `{n}` year<br>After │ `{n}` years | **0, 1:** Após │ `{n}` ano<br>**1000000, 2, 3, 4:** Após │ `{n}` anos | Storage \& retention: an option of a retention policy's period (\`ao\`): "After " and the period (\`so\`: "1 year", "30 years") as two text nodes of the option and of the select's value (#273) |
| `{n}` checkout │ awaiting removal<br>`{n}` checkouts │ awaiting removal | Cópias locais aguardando remoção: `{n}` │ ∅ | Storage \& retention: the summary of a machine's leftover checkouts: the count with its noun, a space and "awaiting removal" as text nodes of one summary (#273) |
| Also linked to │ `{n}` other thread<br>Also linked to │ `{n}` other threads | Também vinculada a outras conversas: │ `{n}` | Storage \& retention: a BB development instance linked to several threads (\`nl\`): "Also linked to", a space and the count of the others as text nodes of one paragraph (#273) |
| Create it │ inside `{name}` │ . | Ela será criada │ dentro de `{name}` │ . | Docs: the New folder dialog's description, "Create it", a space, "inside \<folder\>" or "at the vault root" and the period as text nodes of one paragraph (#273) |
| Create it │ at the vault root │ . | Ela será criada │ na raiz do cofre │ . | Docs: the New folder dialog's description, "Create it", a space, "inside \<folder\>" or "at the vault root" and the period as text nodes of one paragraph (#273) |
| `{n}` │ PRs | **0, 1:** `{n}` │ PR<br>**1000000, 2, 3, 4:** `{n}` │ PRs | GitHub PR Status: a thread row's count of pull requests (\`Os\`), the count, " PRs", and with failing checks " · ", their count and " failing" as text nodes (#273) |
| `{n}` │ PRs │ · │ `{n2}` │ failing | `{n}` │ PRs │ · │ `{n2}` │ falhando | GitHub PR Status: a thread row's count of pull requests (\`Os\`), the count, " PRs", and with failing checks " · ", their count and " failing" as text nodes (#273) |
| Revoke all ( │ \[…\] │ ) | Revogar todas ( │ \[…\] │ ) | bb connect: the button that revokes every shared port of a machine (\`zn\`), "Revoke all (", the count and ")" as three text nodes after a spinner while it works; the count a fixed slot as bb writes it, its aria-label "Revoke all (3) shared ports on \<machine\>" a template (#413) |
| since │ \[…\] | desde │ \[…\] | bb connect: the line under "Connected" (\`tl\`), "since " and the time or date in the browser's format (\`ja\`: toLocaleTimeString, toLocaleDateString) as two text nodes, the time a fixed slot; a third node " · 2 viewing remotely" after them is the template "· {n} viewing remotely" (#413) |
| Unavailable — │ unknown reason | Indisponível — │ motivo desconhecido | bb connect: a shared port without a URL (\`zn\`), "Unavailable —", a space and bb's fallback "unknown reason" as three text nodes; the reason translated with the row (#413) |
| Unavailable — │ Share URL has not been resolved yet. | Indisponível — │ A URL compartilhada ainda não foi resolvida. | bb connect: a shared port without a URL (\`zn\`), "Unavailable —", a space and the connect server's reason as three text nodes: its reason before the share's URL is known (\`seededListing\`, #421) |
| Unavailable — │ Host `{name}` was removed. Run \`bb connect unexpose `{n}` --host `{name2}`\` to prune this share. | Indisponível — │ O host `{name}` foi removido. Execute \`bb connect unexpose `{n}` --host `{name2}`\` para remover este compartilhamento. | bb connect: … the connect server's reason for a share of a removed machine (\`unavailableReason\`); the command as written (#421) |
| Unavailable — │ Cannot share port `{n}` from host "`{name}`" (`{name2}`): this host has no bb connect machine credential. Enroll it via Connect in Settings \> Machines. | Indisponível — │ Não é possível compartilhar a porta `{n}` do host “`{name}`” (`{name2}`): este host não tem credencial de máquina do bb connect. Registre-o pelo Connect em Ajustes \> Máquinas. | bb connect: … the connect server's reason for a machine without its credential (\`urlFor\`, #421) |
| Unavailable — │ Cannot share port `{n}` from host "`{name}`" (`{name2}`): this host is not connected right now. Bring the host online and try again. | Indisponível — │ Não é possível compartilhar a porta `{n}` do host “`{name}`” (`{name2}`): este host não está conectado agora. Conecte o host de novo e tente outra vez. | bb connect: … the connect server's reason for a machine that is offline (\`urlFor\`, #421) |
| Unavailable — │ \[…\] | Indisponível — │ \[…\] | bb connect: a shared port without a URL (\`zn\`), "Unavailable —", a space and the server's reason (its \`title\` too) as three text nodes; the reason stays as written (#413) |
| `{n}` │ plugins · | **0, 1:** `{n}` │ plugin ·<br>**1000000, 2, 3, 4:** `{n}` │ plugins · | Settings → Plugin marketplaces: a marketplace's line under its name (SettingsView \`ql\`), its plugin count and " plugins ·" as two text nodes before a space and its state (\`Kl\`: "Never refreshed", "Last refresh failed: …", "Disabled. …", each translated alone) (#375) |
| `{n}` │ plugins · │ Refreshed `{name}` | **0, 1:** `{n}` │ plugin · │ Atualizado em `{name}`<br>**1000000, 2, 3, 4:** `{n}` │ plugins · │ Atualizado em `{name}` | Settings → Plugin marketplaces: a marketplace's line with its last refresh, "Refreshed" and the browser's date and time in one text node after the count; {name} is the date as the browser writes it (#375) |
| Open this │ \[…\] │ link? | Abrir este link do │ \[…\] │ no aplicativo? | the application link dialog (bb 0.52, ApplicationUrlDialogView): the dialog's title "Open this " + the link's scheme + " link?"; the scheme stays as written (#474) |
| Always allow │ \[…\] │ links for this BB site on this device | Sempre permitir links do │ \[…\] │ para este site do BB neste dispositivo | the application link dialog (bb 0.52, ApplicationUrlDialogView): the checkbox's label "Always allow " + the link's scheme + " links for this BB site on this device"; the scheme stays as written (#474) |
| \[…\] │ is controlling this tab | \[…\] │ está no controle | a browser tab an agent controls (bb 0.52, BrowserTabDeck): the controller's label + " is controlling this tab", next to the buttons Stop and Take over, short since bb truncates it on a phone; the label stays as written (#474) |
| Browser Automation │ is controlling this tab | Automação do navegador │ está no controle | a browser tab the Browser Automation plugin controls (bb 0.52, BrowserTabDeck; browser-automation's \`controllerLabel\`): the plugin's name as everywhere else + " is controlling this tab", short since bb truncates it on a phone (#474) |
| Your threads, settings and plugin data move to │ \[…\] │ . Every machine and app switches over when it's done, and the current server machine keeps running as a regular machine. | Suas conversas, ajustes e dados de plugins vão para │ \[…\] │ . Quando terminar, todas as máquinas e apps passam a usá-la, e a máquina servidor atual continua funcionando como uma máquina comum. | Settings → Machines → Move the server: the dialog's description "Your threads, settings and plugin data move to " + the machine's name + ". Every machine and app switches over …" (bb 0.52, MachineRenameDialog \`ee\`); the name stays as written (#474) |
| Machines and apps use this address to reach the server on │ \[…\] │ after the move. | Depois da mudança, máquinas e apps usam este endereço para alcançar o servidor em │ \[…\] │ . | Settings → Machines → Move the server: the hint under the new address, "Machines and apps use this address to reach the server on " + the machine's name + " " + "after the move." (bb 0.52, MachineRenameDialog \`ne\`); the name stays as written (#474) |
| \[…\] │ . bb renames it to a backup folder next to it and never merges it. | \[…\] │ . O bb renomeia a pasta para uma pasta de backup ao lado dela e nunca a mescla. | Settings → Machines → Move the server, a folder of old bb data on the new machine: the option's description, the folder's size + ". bb renames it to a backup folder next to it and never merges it." (bb 0.52, MachineRenameDialog); the size stays as written (#474) |
| On the server machine run │ \[…\] │ , or open Settings → Devices on a device that is already signed in, then enter the code. | Na máquina do servidor, execute │ \[…\] │ , ou abra Ajustes → Dispositivos em um dispositivo que já esteja conectado e digite o código. | the pairing screen (bb 0.52, PairingScreen): "On the server machine run " + the command \`bb access pair\` + ", or open Settings → Devices on a device that is already signed in, then enter the code."; the command stays as written (#474) |
| Forwarded to other machines using │ \[…\] │ . The primary machine uses its local Git authentication. | Encaminhado para outras máquinas usando │ \[…\] │ . A máquina principal usa sua autenticação local do Git. | Settings → Projects, a project's GitHub token: "Forwarded to other machines using" + " " + the command \`gh auth token --hostname \<host\>\` + ". The primary machine uses its local Git authentication." (bb 0.52, ProjectsSettingsSection); the command stays as written (#474) |
| · │ \[…\] │ from bb | · │ \[…\] │ do bb | a thread's queue of messages (bb 0.52, QueuedMessagesList): after "Queue", "· " + the count of bb's own queued messages + " from bb"; the count stays as written (#474) |
| Also from the CLI: │ \[…\] │ and │ \[…\] │ . | Também pela CLI: │ \[…\] │ e │ \[…\] │ . | Settings → Browser: "Also from the CLI: " + \`bb browser import-sources\` + " and" + " " + \`bb browser import-cookies\` + "." (bb 0.52, SettingsView); the commands stay as written (#474) |
| An https manifest URL, │ \[…\] │ , or │ \[…\] │ on the bb server’s machine. | Uma URL https de manifesto, │ \[…\] │ , ou │ \[…\] │ na máquina do servidor do bb. | Settings → Plugin marketplaces → Add: the source field's hint "An https manifest URL, " + \`git:\<url\>\[@\<ref\>\]\` + ", or" + " " + \`path:\<directory\>\` + " on the bb server’s machine." (bb 0.52, SettingsView); the forms stay as written (#474) |
| Listed by │ \[…\] │ , a third-party marketplace that BB does not review. | Listado por │ \[…\] │ , um marketplace de terceiros que o BB não revisa. | a plugin's page, its marketplace: "Listed by" + " " + the marketplace's name + ", a third-party marketplace that BB does not review." (bb 0.52, ToolsView); the name stays as written (#474) |
| Listed by │ \[…\] │ . BB does not review its plugins. | Listado por │ \[…\] │ . O BB não revisa os plugins dele. | a plugin's page, its marketplace when bb marks it official: "Listed by" + " " + the marketplace's name + ". BB does not review its plugins." (bb 0.52, ToolsView); the name stays as written (#474) |
| bb couldn’t activate │ \[…\] │ . It restored │ \[…\] │ and its data. | O bb não conseguiu ativar │ \[…\] │ . Ele restaurou a versão │ \[…\] │ e os dados dela. | a plugin's page after a failed update: "bb couldn’t activate " + the plugin's name + ". It restored" + " " + the version + " and its data." (bb 0.52, ToolsView); the name and the version stay as written (#474) |
| Update │ \[…\] │ to │ \[…\] │ ? | Atualizar │ \[…\] │ para a versão │ \[…\] │ ? | a plugin's page, the update dialog's title: "Update " + the plugin's name + " to " + the version + "?" (bb 0.52, ToolsView); the name and the version stay as written (#474) |
| Keep using │ \[…\] │ and check again when a compatible plugin version is available. | Continue usando a versão │ \[…\] │ e verifique de novo quando houver uma versão compatível do plugin. | a plugin's page, an update that waits for a compatible version: "Keep using " + the version + " and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written (#474) |
| Opens these files in a plugin-provided viewer: │ \[…\] │ and files named │ \[…\] | Abre num visualizador fornecido por um plugin os arquivos │ \[…\] │ e os arquivos chamados │ \[…\] | a plugin's page, the files it opens in its viewer: "Opens these files in a plugin-provided viewer:" + the extensions + "and files named" + the file names, each in a span of its own (bb 0.52, ToolsView); the extensions and the names stay as written (#474) |
| Switched from │ \[…\] │ to │ \[…\] | De │ \[…\] │ para │ \[…\] | a thread's model fallback notice: "Switched from " + the model + " to" + " " + the model, after "Model fallback" (bb 0.52, thread-detail); the models stay as written (#474) |
| \[…\] │ / │ `{n}` │ tokens | **0, 1:** \[…\] │ / │ `{n}` │ token<br>**1000000, 2, 3, 4:** \[…\] │ / │ `{n}` │ tokens | a thread's context window: the tokens used + " " + "/ " + the model's window + " tokens", both in en-US compact notation, lowercased ("12k / 200k", bb 0.52 thread-detail \`XG\`); the counts stay as written, the window picks the noun's form (#474) |
| \[…\] │ / │ `{n}`k │ tokens | \[…\] │ / │ `{n}`k │ tokens | a thread's context window: the tokens used + " " + "/ " + the model's window + " tokens", both in en-US compact notation, lowercased ("12k / 200k", bb 0.52 thread-detail \`XG\`); the counts stay as written, the window picks the noun's form (#474) |
| \[…\] │ / │ `{n}`m │ tokens | \[…\] │ / │ `{n}`m │ tokens | a thread's context window: the tokens used + " " + "/ " + the model's window + " tokens", both in en-US compact notation, lowercased ("12k / 200k", bb 0.52 thread-detail \`XG\`); the counts stay as written, the window picks the noun's form (#474) |
| \[…\] │ / │ `{n}`b │ tokens | \[…\] │ / │ `{n}`b │ tokens | a thread's context window: the tokens used + " " + "/ " + the model's window + " tokens", both in en-US compact notation, lowercased ("12k / 200k", bb 0.52 thread-detail \`XG\`); the counts stay as written, the window picks the noun's form (#474) |
| The plugin form crashed. │ Cancel │ to continue. | O formulário do plugin travou. Clique em │ “Cancelar” para continuar. │ ∅ | a pending interaction whose plugin form crashed: "The plugin form crashed. " + bb's button label "Cancel" + " to continue.", above the button (bb 0.52, thread-detail); the label reads as the button's (#474) |
| The plugin form crashed. │ Stop turn │ to continue. | O formulário do plugin travou. Clique em │ “Parar turno” para continuar. │ ∅ | a pending interaction whose plugin form crashed: "The plugin form crashed. " + bb's button label "Stop turn" + " to continue.", above the button (bb 0.52, thread-detail); the label reads as the button's (#474) |
| The plugin form is unavailable. │ Cancel │ to continue. | O formulário do plugin está indisponível. Clique em │ “Cancelar” para continuar. │ ∅ | a pending interaction whose plugin form is unavailable: "The plugin form is unavailable. " + bb's button label "Cancel" + " to continue.", above the button (bb 0.52, thread-detail); the label reads as the button's (#474) |
| The plugin form is unavailable. │ Stop turn │ to continue. | O formulário do plugin está indisponível. Clique em │ “Parar turno” para continuar. │ ∅ | a pending interaction whose plugin form is unavailable: "The plugin form is unavailable. " + bb's button label "Stop turn" + " to continue.", above the button (bb 0.52, thread-detail); the label reads as the button's (#474) |
| Browse │ \[…\] │ 's files and point at a checkout you already have. | Navegue pelos arquivos de │ \[…\] │ , para apontar uma cópia local que você já tenha. | New project, an existing folder on a machine: "Browse " + the machine's name + "'s files and point at a checkout you already have." (bb 0.52, root-compose); the name stays as written (#474) |
| Cloning onto │ \[…\] │ … This can take a while. | Clonando em │ \[…\] │ … Isso pode levar algum tempo. | New project, cloning the project onto a machine: "Cloning onto " + the machine's name + "… This can take a while." (bb 0.52, root-compose); the name stays as written (#474) |
| Set up │ \[…\] │ on │ \[…\] | Configurar │ \[…\] │ em │ \[…\] | New project, setting up a project on a machine: the dialog's title "Set up " + the project's name + " on " + the machine's name (bb 0.52, root-compose); the names stay as written (#474) |
| last seen │ just now | última conexão │ agora mesmo | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ `{n}`m ago | última conexão │ há `{n}` min | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ `{n}`h ago | última conexão │ há `{n}` h | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ Yesterday | última conexão │ ontem | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ `{n}`d ago | última conexão │ há `{n}` d | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ `{n}`w ago | última conexão │ há `{n}` sem | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ \[…\] | última conexão │ \[…\] | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); a date the browser writes stays as written; worded as the template "last seen {label}" (#474) |
| `{n}` │ s timeout | Tempo limite: `{n}` │ s | Automations, a script's details: the timeout, the seconds + "s timeout" (bb 0.52, automations plugin) (#474) |
| `{n}` │ more │ argument │ not shown | `{n}` │ argumento a mais │ ∅ │ não mostrado | Codex, an approval card's arguments: the count + " more" + " " + "argument" + " " + "not shown" (bb 0.52, provider-codex plugin) (#474) |
| `{n}` │ more │ arguments │ not shown | **0, 1:** `{n}` │ argumento a mais │ ∅ │ não mostrado<br>**1000000, 2, 3, 4:** `{n}` │ argumentos a mais │ ∅ │ não mostrados | Codex, an approval card's arguments: the count + " more" + " " + "arguments" + " " + "not shown" (bb 0.52, provider-codex plugin) (#474) |
| Enable │ web │ notifications above to receive updates. | Ative as │ notificações da web │ acima para receber atualizações. | Push notifications, Settings → Plugins: "Enable " + bb's channel "web" + " notifications above to receive updates." (bb 0.52, push-notifications plugin) (#474) |
| Enable │ desktop │ notifications above to receive updates. | Ative as │ notificações do desktop │ acima para receber atualizações. | Push notifications, Settings → Plugins: "Enable " + bb's channel "desktop" + " notifications above to receive updates." (bb 0.52, push-notifications plugin) (#474) |
| Disk space: │ \[…\] │ free of │ \[…\] | Espaço em disco: │ \[…\] │ livres de │ \[…\] | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes stay as written (#474) |
| Active │ agents working now | Ativos │ agentes trabalhando agora | Tasks, the Agents view's tab: "Active" + "agents working now", two spans (bb 0.52, tasks plugin) (#474) |
| Agent threads │ `{n}` │ working now | Conversas de agentes │ `{n}` │ trabalhando agora | Tasks, a task's agent threads: "Agent threads" + the count + " working now" (bb 0.52, tasks plugin) (#474) |
| Task │ \[…\] │ was not found. | A tarefa │ \[…\] │ não foi encontrada. | Tasks, a task that is not there: "Task " + the task's key + " was not found." (bb 0.52, tasks plugin); the key stays as written (#474) |
| Task │ \[…\] │ was created, but │ `{n}` │ attachment │ failed to upload. | A tarefa │ \[…\] │ foi criada, mas │ `{n}` │ anexo │ não pôde ser enviado. | Tasks, a new task whose attachment did not upload: "Task " + the task's key + " was created, but " + the count + " attachment" + " failed to upload." (bb 0.52, tasks plugin); the key stays as written (#474) |
| Task │ \[…\] │ was created, but │ `{n}` │ attachment │ s │ failed to upload. | **0, 1:** A tarefa │ \[…\] │ foi criada, mas │ `{n}` │ anexo │ ∅ │ não pôde ser enviado.<br>**1000000, 2, 3, 4:** A tarefa │ \[…\] │ foi criada, mas │ `{n}` │ anexos │ ∅ │ não puderam ser enviados. | Tasks, a new task whose attachment did not upload: "Task " + the task's key + " was created, but " + the count + " attachment" + "s" + " failed to upload." (bb 0.52, tasks plugin); the key stays as written (#474) |
| Sign in to │ \[…\] │ in the terminal. | Entre no │ \[…\] │ pelo terminal. | the first run, an agent's sign-in: "Sign in to " + the agent's name + " in the terminal." (bb 0.52, OnboardingFirstRun \`bn\`); the name stays as written (#474) |
| Sign in to │ \[…\] │ in the terminal below. | Entre no │ \[…\] │ pelo terminal abaixo. | the first run, an agent's sign-in: "Sign in to " + the agent's name + " in the terminal below." (bb 0.52, OnboardingFirstRun \`bn\`); the name stays as written (#474) |
| Sign in │ on │ \[…\] │ , then paste the code it shows you. | Entre │ em │ \[…\] │ , depois cole o código que aparecer. | the first run, an agent's sign-in in the browser: "Sign in " + "on " + the link with the sign-in page's host + ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`); the host stays as written (#474) |
| Sign in │ on │ \[…\] │ . | Entre │ em │ \[…\] │ . | the first run, an agent's sign-in in the browser: "Sign in " + "on " + the link with the sign-in page's host + "." (bb 0.52, OnboardingFirstRun \`bn\`); the host stays as written (#474) |
| Enter this code │ on │ \[…\] │ . | Digite este código │ em │ \[…\] │ . | the first run, an agent's sign-in with a code: "Enter this code " + "on " + the link with the sign-in page's host + "." (bb 0.52, OnboardingFirstRun \`bn\`); the host stays as written (#474) |
| Opens these files in a plugin-provided viewer: │ named │ \[…\] | Abre num visualizador fornecido por um plugin │ os arquivos chamados │ \[…\] | a plugin's page, the files it opens in its viewer when it names files only: "Opens these files in a plugin-provided viewer:" + "named" + the file names, each in a span of its own (bb 0.52, ToolsView); the names stay as written (#474) |
| Manage │ labels, presets, folders | Gerenciar │ etiquetas, predefinições, pastas | Tasks, the Agents view's tab: "Manage" + "labels, presets, folders", two spans (bb 0.52, tasks plugin) (#474) |
| MCP in │ this project | MCP neste │ projeto | MCP connections, a project's heading for screen readers without the project's name: "MCP in " + bb's "this project" (bb 0.52, mcp-gateway plugin) (#474) |
| Branch from: │ default | Branch de origem: │ padrão | the composer's worktree chip (bb 0.52, environment-git-worktree plugin): "Branch from:" + bb's own "default" in place of a branch's name, two spans in the chip's button (#474) |
| Reuse: │ default | Reutilizar: │ padrão | the composer's worktree chip (bb 0.52, environment-git-worktree plugin): "Reuse:" + bb's own "default" in place of a branch's name, two spans in the chip's button (#474) |
| `{name}` isn’t compatible with this bb. │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | `{name}` não é compatível com este bb. A versão │ \[…\] │ continua instalada. Continue usando essa versão e verifique de novo quando houver uma versão compatível do plugin. | a plugin's page, an update that bb blocks: bb's reason ("the version bb blocks, when the server gives no reason") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |
| Requires bb `{name}`, running bb is `{name2}`. │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | Requer o bb `{name}`; o bb em execução é `{name2}`. A versão │ \[…\] │ continua instalada. Continue usando essa versão e verifique de novo quando houver uma versão compatível do plugin. | a plugin's page, an update that bb blocks: bb's reason ("the plugin's engines.bb") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |
| Requires bb plugin SDK `{name}`, running SDK is `{name2}`. │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | Requer o SDK de plugins do bb `{name}`; o SDK em execução é `{name2}`. A versão │ \[…\] │ continua instalada. Continue usando essa versão e verifique de novo quando houver uma versão compatível do plugin. | a plugin's page, an update that bb blocks: bb's reason ("the plugin's engines.bbPluginSdk") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |
| Declares invalid engines.bb range "`{name}`". │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | Declara uma faixa de engines.bb inválida: "`{name}`". A versão │ \[…\] │ continua instalada. Continue usando essa versão e verifique de novo quando houver uma versão compatível do plugin. | a plugin's page, an update that bb blocks: bb's reason ("an invalid engines.bb") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |
| Declares invalid engines.bbPluginSdk range "`{name}`". │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | Declara uma faixa de engines.bbPluginSdk inválida: "`{name}`". A versão │ \[…\] │ continua instalada. Continue usando essa versão e verifique de novo quando houver uma versão compatível do plugin. | a plugin's page, an update that bb blocks: bb's reason ("an invalid engines.bbPluginSdk") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |

## Window titles

The title of bb's window or browser tab (`dict/pt-BR/titles.json`). An
entry holds on one screen of bb, named by its address (`:pluginId` stands
for any one part, `*` for anything below; `!shelf` means without the
search parameter `shelf`, `view=installed` with that value). `{name}`
is the name of a plugin, a skill or an automation and stays as bb writes
it. On any other screen the title stays English: the title of a thread's
screen is the thread's title, which is never translated.

| English | Screen | Translation | Note |
|---|---|---|---|
| Settings | `/settings/*` | Ajustes | every settings page up to bb 0.51; bb 0.52 names the section, plugin, project or machine first (the entries below) |
| General · Settings | `/settings` | Geral · Ajustes | bb 0.52: the settings page opens on its General section |
| General · Settings | `/settings/general` | Geral · Ajustes | bb 0.52: the General section of the settings |
| Providers · Settings | `/settings/providers` | Provedores · Ajustes | bb 0.52: the Providers section of the settings |
| AI services · Settings | `/settings/ai-services` | Serviços de IA · Ajustes | bb 0.52: the AI services section of the settings |
| Appearance · Settings | `/settings/appearance` | Aparência · Ajustes | bb 0.52: the Appearance section of the settings |
| Keyboard · Settings | `/settings/keyboard` | Teclado · Ajustes | bb 0.52: the Keyboard section of the settings |
| Browser · Settings | `/settings/browser` | Navegador · Ajustes | bb 0.52: the Browser section of the settings |
| Files · Settings | `/settings/files` | Arquivos · Ajustes | bb 0.52: the Files section of the settings |
| Projects · Settings | `/settings/projects` | Projetos · Ajustes | bb 0.52: the Projects section of the settings |
| Machines · Settings | `/settings/machines` | Máquinas · Ajustes | bb 0.52: the Machines section of the settings |
| Mobile · Settings | `/settings/mobile` | Celular · Ajustes | bb 0.52: the Mobile section of the settings |
| Devices · Settings | `/settings/devices` | Dispositivos · Ajustes | bb 0.52: the Devices section of the settings |
| Environment variables · Settings | `/settings/environment-variables` | Variáveis de ambiente · Ajustes | bb 0.52: the Environment variables section of the settings |
| Updates · Settings | `/settings/updates` | Atualizações · Ajustes | bb 0.52: the Updates section of the settings |
| Installed plugins · Settings | `/settings/plugins` | Plugins instalados · Ajustes | bb 0.52: the Installed plugins section of the settings |
| Plugin marketplaces · Settings | `/settings/marketplaces` | Marketplaces de plugins · Ajustes | bb 0.52: the Plugin marketplaces section of the settings |
| Experiments · Settings | `/settings/experiments` | Experimentos · Ajustes | bb 0.52: the Experiments section of the settings |
| Help \& community · Settings | `/settings/community` | Ajuda e comunidade · Ajustes | bb 0.52: the Help \& community section of the settings |
| Archived threads · Settings | `/settings/archived` | Conversas arquivadas · Ajustes | bb 0.52: the Archived threads section of the settings |
| {label} · Settings | `/settings/plugins/:pluginId` | {label} · Ajustes | bb 0.52: a built-in plugin's settings (also /settings/usage, which bb redirects here): its name as the glossary has it; a third-party plugin's name, or a name that is no label, keeps the entry {name} · Settings |
| `{name}` · Settings | `/settings/plugins/:pluginId` | `{name}` · Ajustes | bb 0.52: a plugin's settings: the plugin's name |
| `{name}` · Settings | `/settings/projects/:projectId` | `{name}` · Ajustes | bb 0.52: a project's settings: the project's name, kept as it is |
| `{name}` · Settings | `/settings/machines/:hostId` | `{name}` · Ajustes | bb 0.52: a machine's settings: the machine's name, kept as it is |
| Browse · Plugins | `/plugins !shelf` | Procurar · Plugins | the plugin catalog; a ?shelf= collection puts its own name first |
| Installed · Plugins | `/plugins !shelf` | Instalados · Plugins | the installed plugins (?view=installed); a ?shelf= collection puts its own name first |
| Create a plugin · Plugins | `/plugins !shelf` | Criar um plugin · Plugins | ?view=create; a ?shelf= collection puts its own name first |
| {label} · Plugins | `/plugins` | *same as English* | a catalog shelf (?shelf=): a category or collection, translated as the page translates it; one that is none of bb's labels (a third-party marketplace's own category) keeps the whole title English |
| {label} · Plugins | `/plugins/:pluginId` | *same as English* | a built-in plugin's page: its name as the glossary has it; a third-party plugin's name, or a name that is no label, keeps the entry {name} · Plugins |
| `{name}` · Plugins | `/plugins/:pluginId` | *same as English* | a plugin's page whose name is no label (a third-party plugin, or a name that reads the same in this language): "Plugins" reads the same in this language, so the entry keeps the title as it is |
| Browse · Skills | `/skills !shelf` | Procurar · Habilidades | the skill catalog; a ?shelf= collection puts its own name first |
| Browse · Skills | `/skills/registry !shelf` | Procurar · Habilidades | the skill catalog; a ?shelf= collection puts its own name first |
| My skills · Skills | `/skills !shelf` | Minhas habilidades · Habilidades | the skill library (?view=library); a ?shelf= collection puts its own name first |
| `{name}` · Skills | `/skills/library/:skillId` | `{name}` · Habilidades | a skill of the library: its name |
| `{name}` · Skills | `/skills/registry/:registrySkillId` | `{name}` · Habilidades | a skill of the catalog: its name |
| Browse · Skills | `/plugins/bb--skills/library` | Procurar · Habilidades | bb 0.52: the skill catalog, the Skills plugin's panel (bb 0.52 sends /skills and /extensions/skills here) |
| Browse · Skills | `/plugins/bb--skills/library/registry` | Procurar · Habilidades | bb 0.52: the skill catalog, the Skills plugin's panel |
| My skills · Skills | `/plugins/bb--skills/library/my-skills` | Minhas habilidades · Habilidades | bb 0.52: the skill library, the Skills plugin's panel |
| `{name}` · Skills | `/plugins/bb--skills/library/skill/:skillId` | `{name}` · Habilidades | bb 0.52: a skill of the library: its name |
| `{name}` · Skills | `/plugins/bb--skills/library/registry/:registrySkillId` | `{name}` · Habilidades | bb 0.52: a skill of the catalog: its name |
| Installed · Automations | `/plugins/automations/automations` | Instaladas · Automações | the Automations panel |
| Browse · Automations | `/plugins/automations/automations/browse` | Procurar · Automações | the Automations panel, catalog |
| `{name}` · Automations | `/plugins/automations/automations/:projectId/:automationId` | `{name}` · Automações | an automation, also in its editor: its name, or its id while it loads |
| `{name}` · Automations | `/plugins/automations/automations/:projectId/:automationId/edit` | `{name}` · Automações | an automation, also in its editor: its name, or its id while it loads |
| Storage \& retention | `/plugins/bb--storage-retention/storage/*` | Armazenamento e retenção | the panel of the experimental Storage \& retention plugin |
