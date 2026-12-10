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
- **Where in bb**: the parts of bb 0.51.0 that contain the string, from
  the string snapshot `dict/source/bb-app.jsonl`: a part of the app
  (`SettingsView`, `thread-detail`, `index` for the main bundle) or
  `plugin <name>` for a built-in plugin; in parentheses the kind of text
  (`label`, `title`, `placeholder`, `text`, …). Empty when the string
  is not in the snapshot: it was seen in a running bb, or comes from an
  earlier bb release.
- **File**: the dictionary file under `dict/pt-BR/` the translation comes
  from. `core.json` overrides the files in `src/`.

## Counts

| Strings | Count |
|---|---|
| translated | 3834 |
| kept in English on purpose | 53 |
| same as English | 43 |
| not used: sentence fragment | 0 |
| no translation of its own, but shown through a related entry or a template | 0 |
| templates | 47 |
| window titles | 14 |

## Strings

In alphabetical order of the English text.

| Page | From | To |
|---|---|---|
| [1](strings-01.md) | % left | Disable |
| [2](strings-02.md) | Disable 1M context | New branch from: |
| [3](strings-03.md) | New branch prefix | Send voice input |
| [4](strings-04.md) | Sender thread unavailable | → rendering first cut |

## Templates

Labels that bb builds with a number or a name (`dict/pt-BR/patterns.json`).
`{n}`, `{n2}`, … stand for a number, `{name}`, `{name2}`, … for a name
(a project, a machine, a plugin). Lines of the English column are spellings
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
| Expand `{name}` threads | Expandir conversas de `{name}` |
| Collapse `{name}` threads | Recolher conversas de `{name}` |
| Archive `{n}` threads? | Arquivar `{n}` conversas? |
| Delete `{n}` threads? | Excluir `{n}` conversas? |
| Delete `{n}` thread<br>Delete `{n}` threads | **0, 1:** Excluir `{n}` conversa<br>**1000000, 2, 3, 4:** Excluir `{n}` conversas |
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
| Ran `{n}` tool<br>Ran `{n}` tools | **0, 1:** `{n}` ferramenta executada<br>**1000000, 2, 3, 4:** `{n}` ferramentas executadas |
| Collapse `{n}` child thread<br>Collapse `{n}` child threads | **0, 1:** Recolher `{n}` conversa filha<br>**1000000, 2, 3, 4:** Recolher `{n}` conversas filhas |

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
| Settings | `/settings/*` | Ajustes | every settings page, also a plugin's, a project's and a machine's settings |
| Browse · Plugins | `/plugins !shelf` | Procurar · Plugins | the plugin catalog; a ?shelf= collection puts its own name first |
| Installed · Plugins | `/plugins !shelf` | Instalados · Plugins | the installed plugins (?view=installed); a ?shelf= collection puts its own name first |
| Create a plugin · Plugins | `/plugins !shelf` | Criar um plugin · Plugins | ?view=create; a ?shelf= collection puts its own name first |
| Browse · Skills | `/skills !shelf` | Procurar · Habilidades | the skill catalog; a ?shelf= collection puts its own name first |
| Browse · Skills | `/skills/registry !shelf` | Procurar · Habilidades | the skill catalog; a ?shelf= collection puts its own name first |
| My skills · Skills | `/skills !shelf` | Minhas habilidades · Habilidades | the skill library (?view=library); a ?shelf= collection puts its own name first |
| `{name}` · Skills | `/skills/library/:skillId` | `{name}` · Habilidades | a skill of the library: its name |
| `{name}` · Skills | `/skills/registry/:registrySkillId` | `{name}` · Habilidades | a skill of the catalog: its name |
| Installed · Automations | `/plugins/automations/automations` | Instaladas · Automações | the Automations panel |
| Browse · Automations | `/plugins/automations/automations/browse` | Procurar · Automações | the Automations panel, catalog |
| `{name}` · Automations | `/plugins/automations/automations/:projectId/:automationId` | `{name}` · Automações | an automation, also in its editor: its name, or its id while it loads |
| `{name}` · Automations | `/plugins/automations/automations/:projectId/:automationId/edit` | `{name}` · Automações | an automation, also in its editor: its name, or its id while it loads |
| Storage \& retention | `/plugins/bb--storage-retention/storage/*` | Armazenamento e retenção | the panel of the experimental Storage \& retention plugin |
