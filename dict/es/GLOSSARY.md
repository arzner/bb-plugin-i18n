# Spanish glossary for bb

Fixed terminology: one English term = one Spanish equivalent across the whole
interface. Language code `es` (directory `dict/es/`, dictionary field `"es"`).
Browsers sending `es` or any regional tag (`es-ES`, `es-MX`, `es-419`, `es-AR`,
…) get this dictionary on Automatic.

Translated from the English source strings. The other dictionaries were read
only to see where and how a string is used; Spanish terms and word order are
this glossary's own. Terminology decisions are listed under "Decisions" at the
end. The dictionary awaits a review by a native speaker.

## Variant

**Neutral international Spanish**, readable in Spain and Latin America alike:

- no «vosotros» and no «ustedes» forms: bb talks to one person (see the form
  of address below);
- no regional words: «archivo» (not «fichero»), «máquina» or «equipo» (not
  «ordenador» or «computadora»), «teléfono» (not «móvil» or «celular»),
  «app» (not «aplicación» where space is short; both are correct);
- «Añadir» for "Add" (shorter than «Agregar» and understood everywhere).

## Core terms

| English | Spanish | Note |
|---|---|---|
| thread | hilo | el hilo, los hilos; see Decisions |
| new thread | nuevo hilo | the button "New thread" → «Nuevo hilo» |
| child thread / parent thread | hilo hijo / hilo padre | the bare key "Parent" is «Padre» |
| parent, same env (a thread's relation badge in the composer's mention menu, beside "child thread", "same parent", "same environment"; "same env" its short word in a narrow menu, #302) | hilo padre; mismo entorno | lowercase like «hilo hijo»; «mismo entorno» is short already |
| Tasks: <item>, Docs: <item>, GitHub issues: <item>, GitHub pull requests: <item> (the hint of a built-in plugin's item in the composer's mention menu, its provider's label as the group's heading reads it; a third-party provider's label and hint stay as written; bb's Tasks item's subtitle "<tracker project> · <status>" reads the status, #312) | Tareas: …, Documentos: …, Incidencias de GitHub: …, Pull requests de GitHub: … | the heading's words and the colon of «Proyecto: …»; the item and the tracker project as written, the status by its entry |
| conversation | conversación | |
| side chat | chat lateral | also the plugin name |
| turn | turno | «este turno», «turno del agente» |
| session (a provider session) | sesión | |
| project | proyecto | |
| environment | entorno | |
| worktree | worktree | masculine: «el worktree», «los worktrees»; see Decisions |
| workspace | espacio de trabajo | |
| checkout (noun: a project's copy on a machine) | copia de trabajo | the Git verb is «cambiar a»; the branch picker's "Checkout:" is the action; the bare "Checkout" stays English (see Git) |
| machine | máquina | |
| host | host | |
| server | servidor | |
| provider | proveedor | Claude Code, Codex, Pi |
| model | modelo | |
| reasoning | razonamiento | |
| effort (reasoning effort) | esfuerzo | «nivel de esfuerzo» where there is room |
| thinking (indicator) | Pensando | |
| plugin | plugin | el plugin, los plugins |
| marketplace | marketplace | el marketplace |
| skill | habilidad | as in Claude's Spanish UI |
| prompt | prompt | el prompt |
| tool | herramienta | |
| agent | agente | |
| subagent | subagente | |
| proxy | proxy | |
| settings | Ajustes | as on phones and macOS; shorter than «Configuración» |
| automation | automatización | a scheduled agent or script run |
| workflow | flujo de trabajo | plugin name «Flujos de trabajo»; «flujos» alone in a tight label |
| memory (agent memory) | memoria | RAM is also «memoria» |
| terminal | terminal | la terminal |
| filesystem | sistema de archivos | |
| fold / unfold (the Monaco editor's commands, as in VS Code; "Monaco: " stays) | plegar / desplegar | |
| snapshot (of a sandbox or a filesystem) | instantánea | |
| compute (a cloud machine's running resource) | recursos de cómputo | plural: «detener los recursos de cómputo» |
| panel / pane | panel | |
| sidebar | barra lateral | |
| footer (sidebar footer) | pie | |
| composer | cuadro de mensaje | the message box |
| timeline | historial | |
| attachment | adjunto | |
| goal | objetivo | |
| plan | plan | the permission mode and a plan the agent writes |
| permission mode | modo de permisos | |
| usage | uso | "usage limits" → «límites de uso» |
| limit | límite | |
| steer (a running turn) | guiar | the button "Steer" → «Guiar» |
| follow-up | seguimiento | |
| handoff | traspaso | |
| queue / queued message | cola / mensaje en cola | |
| toast / notification | notificación | |
| archive / unarchive | archivar / desarchivar | |
| pin / unpin | fijar / desfijar | |
| server move | traslado del servidor | |
| desktop app | app de escritorio | |
| Desktop (bare label: the desktop-app badge and Web/Desktop labels in Settings → Keyboard, the Updates card title, the machine type in machine settings) | Escritorio | one value for both meanings; awaiting a native speaker's look |
| Laptop, Cloud (machine types in Settings → Machines → a machine → Machine type, next to Desktop and Server) | Portátil, Nube | |
| safe mode (plugins) | modo seguro | |
| Default (an option) | Por defecto | the adjective is «predeterminado/a»: «rama predeterminada» |
| New (the divider above unread messages in a thread; `context.json`) | Nuevos | as in «Mensajes nuevos»; «New» elsewhere stays «Nuevo» |
| System default | Del sistema | |
| Automatic (…) (a file viewer option) | Auto (…) | |
| preset | preajuste | |
| remote access | acceso remoto | |
| pairing / pair | vinculación / vincular | |
| "paired <time>", "last seen <time>" in a machine's status line | «vinculada hace 2 min», «última conexión hace 3 h» | máquina is feminine; "Yesterday" reads «ayer» inside the line |
| "<n> to fix" (Provider CLIs badge of a machine) | «2 por corregir» | |
| approve / approval | aprobar / aprobación | |
| compact (context) | compactar | |
| sandbox | sandbox | el sandbox |
| secret | secreto | |
| vault (Docs plugin) | bóveda | |
| route (how machines reach the server) | ruta | |
| warm worktrees (set up ahead of time) | worktrees listos | the separate badge suffix "warm" after a number → «en reserva», the same for one and many |
| cold storage (archived threads moved to files) | almacenamiento en frío | |
| thread outline | índice del hilo | |
| section (a group in the sidebar, "Collapse … section") | sección | |
| Home (the start page, first button of the navigation rail) | Inicio | |
| needs attention (a child thread's status after its title, coordinator's timeline) | necesita atención; also «terminó», «falló», «se interrumpió», «se te asignó», «se quitó la asignación» | |
| rail (strip beside the conversation) | franja | |
| directive (Markdown) | directiva | |
| instructions | instrucciones | "Custom instructions" → «Instrucciones propias» |
| tailnet | tailnet | |
| account | cuenta | |
| sign in / sign out | iniciar sesión / cerrar sesión | «Entrar» / «Salir» only where space is short |
| repository | repositorio | |
| phone | teléfono | |
| folder / directory | carpeta / directorio | |
| browser | navegador | |
| editor | editor | |
| file | archivo | |
| app | app | la app, las apps |
| device (a browser, phone or computer signed in to this bb) | dispositivo | |
| sign-in (noun; device sign-in) | inicio de sesión; «Dispositivos con sesión iniciada» | |
| Require sign-in (the switch in Settings → Devices) | Exigir inicio de sesión | |
| revoke (a signed-in device) | revocar | |
| MCP connection (an MCP server connected to bb) | conexión MCP | |
| header (HTTP request header) | encabezado | |
| switches (an MCP connection's on/off switches for projects and threads; the remove card's "Also deleted", #427) | sus interruptores | |
| script (bb harness, background script) | script; «Script en segundo plano» | |
| gateway (MCP gateway) | pasarela | |
| Early access (tag after a plugin name) | Acceso previo | short: the tag shares the settings sidebar row with the plugin name; the full «Acceso anticipado» stays in the plugin name |

## Permission and session modes

The composer's mode button. A narrow composer shows a mode's compact label
(`data-promptbox-compact-label`), which keeps the word of the full one.

| English | Spanish |
|---|---|
| Default | Por defecto |
| Plan | Plan |
| Accept Edits; Edits (its compact label) | Aceptar ediciones; «Ediciones» |
| Approve for me | Aprueba por mí |
| Full Access | Acceso total |
| Bypass Permissions | Omitir permisos |
| Build (a provider's session mode next to Plan, OpenCode's default agent; "Session Mode: Build") | Build, like Plan and as OpenCode's Spanish docs name the agent («Agente Build»); not «Compilación», a build's output; «Modo de sesión: Build», «Modo de sesión: Plan» |
| Session Mode (the mode button's hint) | Modo de sesión; a mode bb shows lowercase as the provider wrote it ("Session Mode: build") and one without a word of ours ("Code") stay as written |

## Git and VCS

Git's own nouns stay English, as Spanish-speaking developers say them; the
everyday words are Spanish.

| English | Spanish |
|---|---|
| commit (noun) | commit (el commit, los commits) |
| commit (verb) | hacer commit |
| branch | rama |
| merge (noun) | fusión |
| merge (verb) | fusionar |
| merge base | base de fusión |
| Merge base (the label) | Rama base: one key names the composer's chip and the thread-details row with the branch a checkout is compared against; «Base de fusión» is clipped in the thread-details label column (#156). Sentences keep «base de fusión» |
| diff | diff (in running text often «cambios») |
| pull request | pull request (la pull request; short: PR) |
| fork (verb) | hacer fork |
| stash | stash |
| rebase | rebase |
| checkout (verb) | cambiar a; the branch picker's "Checkout:" is «Cambiar a:»; the action as a noun: «cambio de rama» |
| Checkout (the bare label) | Checkout: a Git noun (rule 4); one key names the branch picker's branch-switch item and the HEAD row of the Git panel and the thread details ("Checkout · detached HEAD"), so it must not be a command |
| staged / unstaged | preparados / sin preparar |
| remote | remoto |
| upstream | upstream |
| push / pull | push / pull (hacer push, hacer pull) |
| uncommitted | sin commit |

## Actions (buttons: infinitive, no period)

Buttons and menu items use the infinitive, as Windows, macOS and the Spanish
editions of Office and VS Code do: «Eliminar», «Crear hilo».

| English | Spanish |
|---|---|
| Send | Enviar |
| Stop | Detener |
| Retry | Reintentar |
| Cancel | Cancelar |
| Discard (changes) | Descartar; never «Cancelar», which is Cancel in the same dialog |
| Close | Cerrar |
| Delete | Eliminar |
| Remove | Quitar (from a list) |
| Rename | Renombrar |
| Edit | Editar |
| Copy | Copiar |
| Save | Guardar |
| Open | Abrir |
| Create | Crear |
| Add | Añadir |
| Update | Actualizar |
| Install | Instalar |
| Uninstall | Desinstalar |
| Enable | Activar |
| Disable | Desactivar |
| Archive | Archivar |
| Unarchive | Desarchivar |
| Pin | Fijar |
| Unpin | Desfijar |
| Search | Buscar |
| Loading… | Cargando… |
| Done | Listo |
| Failed | Error |
| Running | En curso |
| Idle | Inactivo |
| Unread | No leídos |

## Plugin names

Built-in plugins named after what they do are translated, like any other
label. Product names stay English. Inside a sentence a translated plugin name
goes in «» quotes, so it is not read as a common noun: «Eliminar «Memoria»».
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

| English | Spanish |
|---|---|
| ACP providers | Proveedores ACP |
| Agent Annotations | Anotaciones del agente |
| Ask User Question | Preguntar al usuario |
| Automations | Automatizaciones |
| Browser Automation | Automatización del navegador |
| Claude Code provider | Proveedor Claude Code |
| Codex provider | Proveedor Codex |
| Concurrency limit | Límite de concurrencia |
| Custom instructions | Instrucciones propias |
| Docs | Documentos |
| Drafts | Borradores |
| File Editor | Editor de archivos |
| GitHub PR Status | Estado de PR en GitHub |
| GitHub Star | Estrella de GitHub |
| Inline visualizations | Visualizaciones integradas |
| Keep Awake | Mantener despierto |
| Memory | Memoria |
| PDF preview | Vista previa de PDF |
| Personal workspace | Espacio personal |
| Pi provider | Proveedor Pi |
| Plugin API Tester | Probador de la API de plugins |
| Project checkout | Copia del proyecto |
| Prompt Library | Biblioteca de prompts |
| Provider retry | Reintento del proveedor |
| Provider usage | Uso de proveedores |
| Remote access | Acceso remoto |
| Secrets | Secretos |
| Server switcher | Selector de servidor |
| Side chat | Chat lateral |
| Storage & retention | Almacenamiento y retención |
| Tasks | Tareas |
| Theme Preview | Vista previa del tema |
| Workflows | Flujos de trabajo |
| Worktree | Worktree |
| Bulk reply | Respuesta masiva |
| MCP connections | Conexiones MCP |
| Personal folder (formerly Personal workspace) | Carpeta personal |

Kept in English (product names): bb account, bb cloud AI, bb connect, bb harness,
Account Pooler, BB guide, Plugin Guide, Modal Sandbox, BB Official, Tailscale
(and Tailscale Serve, Funnel, MagicDNS). Only a tag next to a product name is
translated: «Modal Sandbox [Experimental]». Third-party plugin names stay as
they are.

The settings section of this plugin keeps the English word so a lost user
finds it: «Idioma · Language» (`languageWord` in `src/messages.ts`).

## Status lines

Tool activity in the timeline ("Loaded skill", "Viewed image") reports what
happened, so it is a short participle phrase: «Habilidad cargada», «Imagen
vista», «Agentes esperados».

## Typography

1. **Inverted marks** open every question and exclamation: «¿Eliminar
   hilo?», «¡Listo!». A template keeps them too: «¿Eliminar {n} hilos?».
2. **Quotes** are «», nested “”: «Eliminar «Memoria»».
3. **Accents** are always written, on capitals too: «Él», «Área».
4. **Numbers:** the plugin never formats numbers itself; a decimal comma or a
   thousands separator is bb's business.
5. **Ellipsis:** keep the single `…` of the original («Cargando…»).
6. **Keys, shortcuts, file names, commands and code** in backticks stay as
   they are: «Ejecuta `codex login` en la máquina.»

## Rules

1. **Do not translate proper names:** BB, bb, Codex, Claude Code, Claude,
   Cursor, Amp, Pi, GitHub, GitLab, Linear, Jira, Git, npm, ntfy, Ghostty,
   Mermaid, Tailwind, Markdown, JSON, SQLite, macOS, Linux, Windows, MCP,
   ACP, API, CLI, SSH, URL.
2. **Sentence case:** capitalize the first word only («Nuevo hilo», not
   «Nuevo Hilo»), as Spanish writes titles.
3. **Buttons and menu items use the infinitive** («Eliminar»), not a noun
   («Eliminación»). Headings and section names are nouns.
4. **Keep the original's trailing characters:** `…`, `:`, `?`, `!`, arrows;
   add the opening `¿` or `¡`.
5. **Headings have no trailing period.** Full-sentence hints keep the period
   if the original has one.
6. **Shorter than the original or about the same.** Spanish runs about 20–30 %
   longer than English, and a string lives in a narrow button, sidebar row or
   the 390px phone layout. Drop words the context makes obvious («Crear»
   rather than «Crear nuevo hilo» inside the thread menu), drop articles in
   labels («Eliminar hilo», not «Eliminar el hilo») and prefer the shorter
   synonym («Ajustes», «app», «Renombrar»).
7. **aria-label and tooltip** are translated the same way as the visible
   label of the same action.
8. **Do not guess:** if a string is a code fragment, an icon name, a file
   path, a technical identifier, or its meaning is unclear without context,
   leave `es` empty. An empty value is safe: the string stays English. A
   word that is the same in Spanish (Plan, Terminal, Error, Total) is written
   as is; the build leaves it out of the dictionary and the review sheet
   marks it *same as English*.
9. **Informal «tú», or impersonal.** Prefer impersonal phrasing («No se pudo
   eliminar», «Hay que iniciar sesión») and the reflexive passive («Se
   actualizará al reiniciar»). When the original is an imperative addressed
   to the user, use the informal singular: «Elige un proyecto», «Ejecuta
   `claude` en la máquina». Never «usted», never «vosotros».
10. **Plugin names:** descriptive names of built-in plugins are translated,
    product names are not (see "Plugin names").
11. **Gender agreement** follows the noun: «Hilo archivado», «Máquina sin
    conexión», «Plugin desactivado». Loanwords are masculine (el plugin, el
    worktree, el commit, el prompt) except «la pull request» and «la app».

## Templates (patterns.json)

Labels with a number or a name filled in go to `dict/es/patterns.json`; the
format is described in the README ("Templates with numbers and names").

1. **Plural forms in the CLDR order one|many|other:** `{n} hilo|{n} hilos`.
   `many` is the category of round millions («1 000 000 de hilos»); with two
   forms it takes the second one, like `other`, which reads well for every
   count bb shows. No template needs a third form.
2. **Avoid agreement where it gets awkward.** A label with a colon or
   parentheses needs one form: «Máquinas sin conexión: {n}», «Contraer hilos
   ({n})».
3. **With two numbers** the form agrees with the last one, as in English
   («Instalado en {n} de {n2} máquina|…máquinas»).
4. **Relative times:** "5m ago" → «hace {n} min», "11h ago" → «hace {n} h»,
   "1d ago" → «hace {n} d», "2w ago" → «hace {n} sem».
5. **`{name}` is someone's data** (a machine, a version): never inflect it,
   build the phrase around it («En {name}», «bb actualizado a {name}»).
6. **A name in a sidebar hint** goes in «» quotes: «Contraer la sección
   «{name}»», «Contraer los hilos de «{name}»». bb's own groups are named as
   the sidebar shows them: «Contraer la sección «Hilos»».
7. **Hints with the name of their place** (entries with `"place"` in
   patterns.json, #145, #146, #187) hold only in their place, around the name
   that place shows, quoted as in rule 6: the link over a thread's row «Abrir
   el hilo «{name}»», with a draft «Abrir el hilo «{name}» (borrador sin
   enviar)»; the new-thread button and the menu of a project's or a machine's
   group «Nuevo hilo en la sección «{name}»», «Acciones de la sección
   «{name}»», worded like the same header's «Contraer la sección «{name}»» and
   like bb's own Personal project. The name is never changed, so the phrase is
   built around it. Outside the sidebar: «Abrir la máquina «{name}»», «Acciones
   de la máquina «{name}»» (a machine's row in Settings → Machines and its
   page); «Abrir los ajustes del proyecto «{name}»», «Acciones del proyecto
   «{name}»» (a project's row and page); «Acciones de la carpeta «{name}»» (a
   folder's row, `{name}` is its path); «Acciones del plugin «{name}»» (a
   plugin's page). The tooltip of a group's new-thread button reads as the
   button, a project group's touch sheet on a phone as the group's menu. Names
   stay as written; a built-in plugin's name is the glossary's, as its page
   shows it.
8. **Hints with several names** (`warm-worktrees`, #183): the count menus and
   folder checkboxes of a project's warm worktrees (Settings → Plugins →
   Worktree) hold `{name}` the project, `{name2}` the machine or the folder,
   `{name3}` the folder after a machine, in the order bb writes them; the
   translation keeps each once, in the order the language needs:
   «Worktrees listos del proyecto «{name}» en la máquina «{name2}»: worktree de la carpeta «{name3}»». The `title` of the machine a terminal
   starts on (`terminal`) is «Máquina: {name}», like bb's own "Machine: Loading…".
9. **More places with a name** (#195): the menu of a machine's checkout on a
   project's page «Acciones de la copia de trabajo en la máquina «{name}»»
   (`{name}` is the machine); the switch and the settings of a plugin's page
   and its card in the catalog «Activar el plugin «{name}»», «Desactivar el
   plugin «{name}»», «Ajustes del plugin «{name}»», «Ver detalles del plugin
   «{name}»»; the drag handle of a project in Settings → Projects «Reordenar el
   proyecto «{name}»»; an account's row in the Account Pooler «Abrir la cuenta
   «{name}»», «Acciones de la cuenta «{name}»», «Reordenar la cuenta «{name}»»,
   «Ver detalles de la cuenta «{name}»» (`{name}` is the account's label); an
   MCP connection's row «Abrir la conexión MCP «{name}»»; a skill's page
   «Acciones de la habilidad «{name}»»; an automation's row and page «Activar
   la automatización «{name}»», «Desactivar la automatización «{name}»»,
   «Acciones de la automatización «{name}»». A machine group's touch sheet on a
   phone reads as the group's menu. The file preview's "Not found on <machine>.
   Pick another machine above." (#197) is a template that keeps the machine's
   name as written: «No se encontró en la máquina «{name}». Elige otra máquina
   arriba.»; bb's own "this machine" in its place is an exact entry, «No se
   encontró en esta máquina. Elige otra máquina arriba.».

10. **The usage panel's machine and the Account Pooler's dialogs** (#217, #209):
   the usage panel's picker «Máquina del uso: {name}», its tab panel «Uso de
   {name} en todas las cuentas» and «Uso de {name2} en {name}» (`{name}` is the
   machine or the usage source the picker shows, `{name2}` the provider; both
   kept as written); the titles of the Account Pooler's dialogs «¿Quitar la
   cuenta «{name}»?» and «Volver a iniciar sesión en la cuenta «{name}»»
   (`{name}` is the account's label). The details dialog's title is the label
   alone and stays as written.

11. **Install buttons, banners, skill cards, marketplaces, drag handles and
    shortcuts** (#208, #162): a plugin's card in the catalog «Instalar el plugin
    «{name}»», «Instalar el plugin «{name}» — {label}», «Plugin «{name}»
    instalado — {label}», «Cancelar la instalación del plugin «{name}»», its
    tooltip «Instalando el plugin «{name}». Haz clic para cancelar.»; an
    installed plugin's card «Ver detalles del plugin «{name}»»; the banner of
    plugins that are not running «Ver detalles del plugin «{name}»». `{name}` is
    a built-in plugin's name as this glossary words it, a third-party plugin's
    as written; `{label}` is bb's count or state after the name («{n}
    instalación|{n} instalaciones|{n} instalaciones», New, Built in), translated
    as that label is elsewhere. A skill's card «Ver detalles de la habilidad
    «{name}»», «Hacer fork de «{name}» en una nueva habilidad de bb», its
    tooltip «Hacer fork de «{name}»» (the skill's name as written). The handle
    of a row in a list sorted by dragging «Reordenar «{name}»» (`{name}` is the
    row's label as the row shows it). Templates around bb's labels: the shortcut
    recorder «Grabar atajo para «{label}», atajo actual: {name}» (`{label}` is
    bb's action in this language's words, `{name}` the person's keys as
    written), «Grabar atajo para «{label}», sin atajo asignado», «Grabando atajo
    para «{label}». Pulsa las teclas o Escape para cancelar.», «Quitar el atajo
    de «{label}»», «Restablecer el atajo de «{label}»»; the sort menus «Orden:
    {label}», «Orden: {label}, ascendente», «Orden: {label}, descendente»; a
    provider's notice «Actualización disponible de {name}». A plugin
    marketplace's row in Settings → Plugin marketplaces «Activar el marketplace
    «{name}»», «Actualizar el marketplace «{name}»», «Quitar el marketplace
    «{name}»» (`{name}` is the marketplace's display name as written).
    The controls of those rows name the same label (#243): «Mostrar «{name}» en
    la barra lateral» (the checkbox of the sidebar's customize lists), «Mostrar
    «{name}» en el pie» (Settings → Sidebar footer), «Añadir «{name}» al pie»
    and «Quitar «{name}» del pie» (the footer's customize list); `{name}` is the
    row's label as the row shows it, like the handle's. A provider's CLI notices
    (#244): «CLI de {name} no instalada», its description «Instala {name} para
    que bb pueda iniciar sesiones de {name}.» (the same provider's name twice),
    and «{name} requiere actualización»; the provider's name as written.
    The update notices' descriptions (#293), the versions as written: «{name};
    se requiere {name2}+», «{name}; se requiere una versión más reciente»,
    «{name}; hay una versión más reciente»; with bb's "Installed version
    unknown" for the version «Versión instalada desconocida; se requiere
    {name}+», «Versión instalada desconocida; se requiere una versión más
    reciente», «Versión instalada desconocida; hay una versión más reciente»,
    «Versión instalada desconocida -> {name}» ("0.30.1 -> 0.41.0" has no words
    and stays as it is). The composer's notice of a provider whose CLI is
    missing or too old (#294): its title «{name} no instalado», «{name} requiere
    actualización» and its button «Instalar {name}», «Actualizar {name}» (shown
    when bb has an install action; name hints of the place `provider-notice`),
    its description «Instala {name} antes de iniciar un hilo.», «Actualiza
    {name} antes de iniciar un hilo.», and bb's version sentence after it
    «Versión instalada: {name}; se requiere la versión {name2} o posterior.»,
    «Versión instalada: {name}; se requiere una versión más reciente.», «Se
    requiere la versión {name} o posterior.»; the provider's name as written.

12. **The skills plugin's texts and the plugin switches** (#245, #246):
    a skill's badge «La habilidad «{name}» es BB Official», «La habilidad «{name}» la comparten {label}», «La habilidad «{name}» se importó de {label}», «La habilidad «{name}» viene incluida con el plugin «{name2}», la leen {label}», «La habilidad «{name}» viene incluida con el plugin «{name2}» (plugin de {label})»
    (`{name}` is the skill, `{name2}` bb's words for the plugin it comes
    with, `{label}` the providers, all as written); the badge's tooltip
    «Incluida con el plugin «{name}».», «Incluida con el plugin «{name}», la leen {name2}.» (rows), «Leída por {name}», and a
    provider's skill's menu «Incluida con {name}»; the registry card's byline «de {name}»
    (the source as written), its counts «{n} estrella|{n} estrellas», «{n}K instalaciones» and bb's short
    forms «{n}K estrellas», «{n}M de instalaciones» (one form: a thousand of anything), the
    placeholder «Cargando la habilidad «{name}»», a file's note «No se pudo cargar {name}.», the path's hints
    «Copiar la ruta de la habilidad: {name}», «Abrir {name} en una pestaña nueva», the delete dialog «¿Eliminar «{name}» de su ubicación actual? Esta acción no se puede deshacer.», and a person's
    search «Ninguna habilidad coincide con «{name}»», «Ninguna habilidad coincide con «{name}» con estos filtros.», «Ningún recurso de skills.sh coincide con «{name}»», «Ningún plugin coincide con «{name}»». A plugin's switch that
    bb words with its id says the plugin's name as its card or heading shows
    it: «Desactivar el plugin «{name}» (error, no está en ejecución)» (also with «incompatible» and «missing»); the
    first-run guide's cards «Activar el plugin «{name}»», «Desactivar el plugin «{name}»». A marketplace's toast
    «Marketplace «{name}» añadido» with «{n} plugin en el catálogo. Añadir un marketplace no instala nada.|{n} plugins en el catálogo. Añadir un marketplace no instala nada.», and its remove dialog «¿Quitar el marketplace «{name}»?» (the
    marketplace's name as written).

## Sentences split into pieces (rows.json)

Sentences that bb renders as several text nodes go to `dict/es/rows.json`;
the format and the safety rules are in the README ("Sentences split into
pieces"). The translation fills the pieces bb renders; a value (command,
tool, folder) stays where bb puts it, so the sentence is built around it.

1. **Connector words:** "to run" → «para ejecutar», "to use" → «para usar»:
   «Esperando aprobación para ejecutar ls -la».
2. **Listing:** «Se listaron los archivos de {name}» (done), «Listando
   archivos de {name}» (in progress).
3. **Child threads:** «Su / Sus {n} hilo(s) hijo también se eliminará(n)»;
   "Its" and "Their" are both «Su / Sus», agreeing with the child threads.
4. **Group headers:** «Esperando aprobación para {n} comando(s)», also
   «cambio(s) de archivo(s)» and «herramienta(s)».
5. **Search:** «Se buscó «{name}» en {name2}» (done), «Buscando «{name}» en
   {name2}» (in progress); without a folder «Se buscó «{name}»», without a
   query «Se buscó en {name}», with neither «Se buscó en los archivos». The
   query is the user's text and goes in «».
6. **Exploration headers:** «Explorado: {n} archivo(s) / búsqueda(s) /
   lista(s)» (done), «Explorando {n} archivo(s)» (in progress); the colon
   keeps «Explorado» from agreeing with the count. The same text serves the
   header as one text node (`patterns.json`). A header that counts several
   kinds ("Explored 2 files, 1 search") gives every count its own form:
   «Explorado: 2 archivos, 1 búsqueda» (`{list}`, #122).
   A summary that also names other work ("…, edited 2 files, ran 1
   command"): item 10.
   The status of a summary's steps after it ("1 error", "2 errors, 1
   interrupted", #264): «{n} error(es)», «{n} interrumpido(s)», the generic
   masculine for steps of any kind (commands, reads, searches), both joined
   with a comma: «2 errores, 1 interrumpido».
7. **Tools with their own label:** Claude Code's Grep ("Searched files" +
   "for …") reads as item 5; Glob: «Archivos encontrados con el patrón
   «{name}» en {name2}» (done), «Buscando archivos con el patrón «{name}»»
   (in progress).
8. **Bulk thread menu header** ("2 threads" + "selected"): «{n} hilos
   seleccionados»; the participle agrees with «hilo(s)».
9. **A message an agent sent to another thread** ("Sent to" + the thread,
   #189): «Enviado a » + the recipient's thread link, the counterpart of
   «Mensaje de» ("Message from"); the title is a fixed slot and stays as
   written.
10. **Work summaries** (#263). Done, the participle after the count as in
    «{n} archivos editados»: «{n} archivo(s) creado(s) / eliminado(s) /
    editado(s) / renombrado(s)», «{n} imagen vista / imágenes vistas», «{n}
    imagen generada / imágenes generadas»; what bb ran named by its noun
    alone, as a tally: «Comandos: {n}», «Subagentes: {n}», «Herramientas:
    {n}», «Pasos de plugin: {n}» (#471; the noun says the work was run:
    «Explorado: 2 archivos; ejecutado: 2 comandos» took 328 px of a
    phone's row of 326 px, «Explorado: 2 archivos; comandos: 2» 254 px;
    before, «Ejecutado: {n} comando(s)» of #470 and «{n} herramienta(s)
    usada(s)» of #396). «Plan actualizado {n} vez / veces»; web research as exploration:
    «Investigado: 2 consultas, 1 página web» («consulta» alone, #396). In progress, the
    gerund first: «Creando / Eliminando / Editando / Renombrando {n}
    archivo(s)», «Viendo / Generando {n} imagen(es)», «Ejecutando {n}
    comando(s) / subagente(s) / herramienta(s) / paso(s) de plugin»,
    «Investigando …», «Actualizando plan». A summary of several concepts
    joins them with «; » (a concept may hold its own list with commas),
    every one after the first lowercased: «Explorado: 3 archivos, 1
    búsqueda; 2 archivos editados; comandos: 1», «Comandos: 2;
    subagentes: 1». Neighbouring concepts whose translations start with
    the same words before the count name them once, the later counts going
    on as items of the first one's list (#470): «Ejecutando 2 comandos, 1
    herramienta» (with the gerund twice, 359 px; now 275 px).
    A group's header
    keeps the pieces of its first concept and adds the rest after the
    second piece; its verb takes the colon of «Explorado:» where it is a
    participle («Creado:», «Eliminado:», «Editado:», «Renombrado:»,
    «Visto:», «Generado:» + «2 archivos»), what bb ran puts its noun there
    («Comandos:» + «2»), and running work
    reads «Ejecutando» + «2 comandos» (not «En curso»). Approval groups of several kinds: «Esperando aprobación
    para 1 comando, 2 cambios de archivos», «Denegado: 1 comando, 1
    herramienta».

## Decisions

1. thread: **hilo**, the word Spanish chat and mail apps use for a thread of
   messages («hilo de conversación»). It is short, and «conversación» stays
   free for "conversation".
2. Form of address: **informal «tú», impersonal by default**, matching the
   Russian, German and Ukrainian dictionaries. bb's English voice is casual;
   «usted» would sound stiff next to it, and impersonal phrasing covers most
   strings without choosing.
3. worktree: **worktree**, kept English like in the German dictionary. It is
   a Git command name (`git worktree`), Spanish-speaking developers use it
   as is, and «árbol de trabajo» is the different, older Git notion of a
   working tree and would not fit a sidebar row.
4. Git nouns (commit, diff, stash, rebase, push, pull, pull request) stay
   English; branch and merge are Spanish («rama», «fusionar»), as in most
   Spanish Git writing.
5. settings: **Ajustes**, not «Configuración»: shorter, and the word on
   phones and macOS.
6. Default (an option): **Por defecto**. «Predeterminado» is the adjective
   («rama predeterminada»); as a lone option label it is twice the English
   length.
7. skill: **habilidad**, as in Claude's Spanish interface.
8. plugin, prompt, marketplace, sandbox and proxy stay as loanwords: they are
   what Spanish developer tools say, and the Spanish alternatives
   («complemento», «instrucción», «entorno aislado») are longer or ambiguous.
9. composer: **cuadro de mensaje**.
10. timeline: **historial**, short and clear; «línea de tiempo» does not fit.
11. Variant: neutral international Spanish (see "Variant").

## Approval card and editor prompt (#135, #136)

| English | Spanish |
|---|---|
| Item: {name} (approval card: the provider's item id) | Elemento: {name} |
| Command: {name} (approval card) | Comando: {name} |
| Action: {name} (approval card: what a command does) | Acción: {name} |
| Write root: {name} (approval card: the folder the agent may write under) | Raíz de escritura: {name} |
| Session grant: … (approval card: what "Allow for session" grants) | Permiso de sesión: …; «escribir / leer {n} ruta / rutas», «acceso a la red» |
| Open {file} and discard your unsaved changes? (Monaco editor, `rows.json`; {file} is a fixed slot) | ¿Abrir {file} y descartar los cambios sin guardar? |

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

| English | Spanish |
|---|---|
| System prompt | Prompt del sistema |
| System tools | Herramientas del sistema |
| MCP tools | Herramientas MCP |
| Memory files | Archivos de memoria |
| Custom agents | Agentes personalizados |
| Skills | Habilidades |
| Messages | Mensajes |
| Free space | Espacio libre |
| Autocompact buffer | Búfer de compactación automática |
| Manual compact buffer | Búfer de compactación manual |
| Tool results (under Messages, bb's own) | Resultados de herramientas |
| Tool calls (under Messages, bb's own) | Llamadas a herramientas |
| Assistant messages (under Messages, bb's own) | Mensajes del asistente |
| User messages (under Messages, bb's own) | Mensajes del usuario |
| Attachments (under Messages, bb's own) | Adjuntos |
| Redirected context (under Messages, bb's own) | Contexto redirigido |
| Unattributed (under Messages, bb's own) | Sin atribuir |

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

| English | Spanish |
|---|---|
| Five-hour limit | Límite de cinco horas |
| Daily limit | Límite diario |
| Weekly limit | Límite semanal |
| Weekly · &lt;model&gt; (a window of one model family) | Semanal · Opus |
| Five-hour limit · &lt;model&gt;, Daily limit · &lt;model&gt; (bb names any window with a model so) | Límite de cinco horas · Gemini, Límite diario · Gemini |
| Current session (a provider's label of a window of another kind) | Sesión actual |
| Daily usage, Weekly usage, Monthly usage (an ACP agent's windows by period, bb's `provider-acp`) | Uso diario, Uso semanal, Uso mensual |
| {n}% used | 10% usado |
| Resets in {n} min, in {n} hr, in {n} hr {n2} min | Reinicio en 5 min, en 2 h, en 2 h 33 min |
| Resets &lt;date&gt; | Reinicio: vie, 22:00 |
| Resetting now | Reiniciándose ahora |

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

| English | Spanish |
|---|---|
| 5h, 1d, 7d (a window's short name; the time left too) | 5 h, 1 d, 7 d |
| 7d · &lt;model&gt;, 5h · &lt;model&gt; | 7 d · Opus, 5 h · Gemini |
| 7d usage (an ACP agent's weekly window, from "Weekly usage") | Uso de 7 d |
| 33m, 2h 33m, 3d 4h (the time left) | 33 min, 2 h 33 min, 3 d 4 h |
| now (the time left of a window resetting now) | ahora |
| {n} day limit, {n} hour limit (the Account Pooler's windows by length; everywhere, the number as bb writes it) | Límite de 2 días, Límite de 3 horas |
| &lt;window&gt; · &lt;reset&gt; (a window's tooltip) | the frame as in English |
| &lt;window&gt;: &lt;usage&gt;. &lt;reset&gt; (its aria-label) | the frame as in English |

The notes of the usage panel and Settings → Usage (#219) are bb's sentences: the
plugin's own messages; the same and bb's other messages with "Showing last
update." after them, each an exact entry of the whole note in `core.json` (a
provider's own message keeps the whole note English); and the offline notices,
name hints of the usage panel's machine read only in the status line of the
usage views, the machine's name kept as written (a provider's message that
reads the same in an account's note stays English).

| English | Spanish |
|---|---|
| Usage could not be refreshed. | No se pudo actualizar el uso. |
| Usage resources could not be listed. | No se pudieron listar los recursos de uso. |
| Usage could not be refreshed. Showing last update. (an exact entry per message) | No se pudo actualizar el uso. Se muestra la última actualización. |
| &lt;machine&gt; is offline. Showing last update. | Server está sin conexión. Se muestra la última actualización. |
| &lt;machine&gt; is offline. Usage will refresh when it reconnects. | Server está sin conexión. El uso se actualizará cuando se vuelva a conectar. |
| Usage could not be collected for this account. Try refreshing usage. (the Account Pooler's messages, #229) | No se pudo recoger el uso de esta cuenta. Prueba a actualizar el uso. |
| &lt;provider&gt; is rate-limiting usage checks for this account. (an exact entry per provider: Anthropic, OpenAI) | Anthropic está limitando la frecuencia de las comprobaciones de uso de esta cuenta. |
| Couldn’t check usage for this account. | No se pudo comprobar el uso de esta cuenta. |
| Usage has not been observed for this account. | Aún no se ha observado el uso de esta cuenta. |
| Couldn’t check usage for this account. Showing last update. (each of the Account Pooler's messages after a failed refresh, an exact entry per message) | No se pudo comprobar el uso de esta cuenta. Se muestra la última actualización. |
| Usage could not be collected for this account. Try refreshing usage. Showing last update. | No se pudo recoger el uso de esta cuenta. Prueba a actualizar el uso. Se muestra la última actualización. |
| Loading provider usage… (bb 0.43's panel without a machine, #234) | Cargando uso de proveedores… |
| No machines are enrolled. (bb 0.43) | No hay máquinas registradas. |

The Account Pooler's details dialog writes "Last used" as the relative time and,
when it knows it, " · " and the machine the account was last used on (#231). The
time is translated by its own entries ("{n}h ago", "just now"); the " · " and the
machine's name stay as bb wrote them: "hace 3 h · Server".

The same dialog's line under each usage window (#241) is a row entry: bb's usage
("42%" or "—") stays as written, then the reset if the window has one, then
"· other accounts preferred from <n>%" as "a partir del {n}% se prefieren otras cuentas". The reset in the words of the usage views' «Reinicio en …» in lower case:
"— · a partir del 98% se prefieren otras cuentas", "42% · reinicio en 2 h 5 min · a partir del 90% se prefieren otras cuentas"; the other forms «reinicio en 45 min», «reinicio: Dec 22» (the date in the
browser's format, kept as written).

An account's state (#300), in its row and as the dialog's last badge: "Exhausted" as
«Límite agotado», "Held" as «En pausa»; with the reset worded as in the window's line above
(«Límite agotado · reinicio en 2 h 5 min», «Límite agotado · reinicio: Dec 22») or the time of the next try, kept as the browser
writes it («En pausa · reintento: 14:05»). A Codex window named by its length, "3 hour",
"30 minute", "2 day": «3 horas, 30 minutos, 2 días».

The row's "used" and the time since the account was last used (#306) is a row entry
per form of the time: «usada hace 3 h», «usada hace un momento».

The account's plan (#307), the first badge after the label in the row and in the
dialog ("Max", "Ultra", "Pro", "Team"), is the provider's name and stays as
written, as on Settings → Usage. bb's own "API key" and "OAuth" in its place, for an
account without a plan, are labels.

The "Machine tokens" list of the pool's hub (#309): a machine's token "issued <time>" and
"used <time>" or "never used", the time as bb's relative times read on their own, the
participle agreeing with «token» (masculine; the account's row of #306 reads «usada», the
cuenta): «emitido hace 3 h», «emitido hace un momento», «usado hace 5 min», «nunca usado».

An account's badge "Active", on each account selected for new conversations (#315), after the plan in the
row and in the dialog, is one account: «Activa», agreeing with «cuenta» as «usada» does (a
context entry of its markup; bb's general "Active" of lists and filters stays «Activos»).

## Question card with several questions (#180)

| English | Spanish |
|---|---|
| {n} questions (the card's label; the timeline's "Waiting for answers to …") | 2 preguntas |
| Question {n} (bb's label of a question's tab when the agent gave none; the agent's own short label stays as written) | Pregunta 2 |
| {n} of {n} (the counter beside the tabs, a row entry) | 1 de 3 |
| {n} of {n} and Question {n} of {n} (a parent thread with several child threads waiting: the counter between "Previous question" and "Next question", one text there, and the screen readers' announcement) | 1 de 3, Pregunta 2 de 3 |
| {n} active child thread(s), and while a child waits for an answer ", needs input: &lt;title&gt;: &lt;question&gt;" (the child threads card's toggle, its hint for screen readers, #270; the child's title and question stay as written) | 1 hilo hijo activo, 3 hilos hijo activos; 3 hilos hijo activos, requiere respuesta: &lt;title&gt;: &lt;question&gt; |

## The timeline's leads and parent changes (#201)

| English | Spanish |
|---|---|
| Running &lt;tool&gt; / Ran &lt;tool&gt; (a provider's label built from a tool's name, in the tool's row of the timeline, and "Running &lt;tool&gt;" as the title of the approval card of the tool's call without a reason, #379: the name hints of `tool-row`, #358; bb's own "Running tool", "Ran command" keep their entries) | «En curso: mcp__notes», «Ejecutado: mcp__notes», as «Ejecutado: {name}» before; the tool's name as written |
| Model fallback: &lt;model&gt; → &lt;model&gt; / Reconnecting... 2/5 / Warning (the title of a warning's or an error's row in the timeline: bb's sentences around a provider's values, the name hints of `notice-row`, #380; the provider's own message there stays as written) | «Modelo alternativo: a → b», like «Modelo alternativo»; «Reconectando... 2/5»; «Advertencia»; the values as written, a server's name in «» |
| Unhandled &lt;provider&gt; event / Provider "&lt;id&gt;" exited unexpectedly with code 1 / ACP agent "&lt;command&gt;" exited unexpectedly / Skipped MCP server "&lt;name&gt;" from &lt;file&gt;: … (a diagnostic event's row, the host daemon's and ACP's errors, ACP's warnings about an agent's launch and the workspace's MCP servers: the name hints of `notice-row`, #385; an error's body reads the same way) | «Evento de Codex no gestionado»; «El proveedor «codex» terminó inesperadamente con el código 1»; «El agente ACP «…» terminó inesperadamente», like «El agente ACP terminó»; «Se omitió el servidor MCP «notes» de …: …»; «se inicia con su esfuerzo predeterminado» for "launching it at its default effort"; the values as written, a reasoning level («xhigh»), a signal and a transport («http») too; «{name}.mcp.json» keeps the file's name |
| Permission granted for this turn: / …for this session: | Permiso concedido para este turno: / para esta sesión: |
| Failed to create / delete / rename / edit (the path after it) | No se pudo crear / eliminar / renombrar / editar |
| Interrupted while creating / deleting / renaming / editing | Interrumpido al crear / eliminar / renombrar / editar |
| Waiting for approval to edit &lt;path&gt; (a row entry, the path kept) | Esperando aprobación para editar &lt;path&gt; |
| file changes, web search | cambios de archivos, búsqueda web |
| &lt;thread&gt; assigned to / released from / transferred to &lt;parent&gt; (a parent change; both threads stay as written) | asignado a, liberado de, transferido a |
| &lt;thread&gt; assigned to / released from / transferred to parent (bb's fallback when a change names no parent; a row entry per verb, the thread kept) | asignado al hilo padre, liberado del hilo padre, transferido al hilo padre |
| error / interrupted (bb's status after a single row of an agent's work that failed or was interrupted, "Ran command npm test 3s error"; a context entry, `markup: timeline-row-status`, no general entry: a plugin's lowercase "error" stays as written; #271) | error, interrumpido (as the summary's «{n} error», «{n} interrumpido»; «error» reads as bb's); the hint «Archivo leído (3s, error)» |

The verbs of a parent change agree with «hilo» (masculine). bb's fallback "parent" (a change that names no parent) is a row entry per verb (#213); the preposition contracts with the article, so it moves to the parent's piece: «asignado» + «al hilo padre», «liberado» + «del hilo padre», «transferido» + «al hilo padre».

## bb's small labels (#212, #215)

| English | Spanish |
|---|---|
| open (bb's hover hint beside the arrow icon of a recent file or page, in place of the time; a context entry, `siblingIcon: ArrowUpRight`; a lowercase "open" elsewhere stays English, #212; the GitHub plugin's badges have entries of their own, #221) | abrir |
| Open file / Show full diff (the Diff tab's links after its notices, #215) | Abrir archivo / Mostrar diff completo |
| Open folder in {name} / Open folder in {name} ({name2}) (the workspace's open button and its command, #261; `{name}` is the app, `{name2}` its shortcut, both as bb writes them) | Abrir carpeta en {name} / Abrir carpeta en {name} ({name2}) |

## File preview, Diff tab and the right panel's tabs (#218, #222, #224)

| English | Spanish |
|---|---|
| row / column (a CSV file's table) | fila / columna |
| line (of a text file, of a diff) | línea |
| Column {n} (bb's header of a column the file leaves unnamed) | Columna {n} |
| Showing the first {n} rows. / … columns. / … rows and … columns. (the note under a CSV file's table) | Mostrando las primeras {n} filas. / Mostrando las primeras {n} columnas. / Mostrando las primeras {n} filas y {n2} columnas. |
| {name} CSV preview (the table's `aria-label`, the file's name) | Vista previa CSV de «{name}» |
| Showing the first &lt;n&gt; of &lt;total&gt; lines. (a long file's note, a row entry) | Mostrando las primeras líneas: 5000 de 12.000 en total. |
| Too large to display (&lt;n&gt; changed lines). (the Diff tab, a row entry) | Diff demasiado grande para mostrarlo (20.001 líneas cambiadas). |
| Show diff panel / Show thread info panel (the right panel's tabs) | Mostrar panel de diff / Mostrar panel de info del hilo |
| Show {name} panel (the tab of a plugin's panel; bb lowercases the title) | Mostrar panel «{name}» |

bb writes these counts with the browser's number format («5000», «12.000»
in a Spanish browser). The CSV notes have one form only, the plural:
bb's caps are 500 rows and 100 columns, and a «1.000» would read as a
decimal one. In the two row entries the counts are fixed slots without a
plural form. The Diff tab's count is always above 20,000, so the plural
fits; a long file's note may read «1 de 1» (a file of one line longer
than 512 KB), so its words agree with neither count: «Mostrando las
primeras líneas: 5000 de 12.000 en total.»

## GitHub plugin's state badges (#221)

| English | Spanish |
|---|---|
| open (a pull request's state, the badge with a dot in its header and in the list; `markup: github-pr-state`) | abierta |
| draft (a pull request's state; `markup: github-pr-state`) | borrador |
| merged (a pull request's state; `markup: github-pr-state`) | fusionada |
| Open (GitHub PR Status: a pull request's state, `plugin: bb--github-pr-status`; the general "Open" is the action, #404) | Abierta |
| closed (a pull request's state; `markup: github-pr-state`) | cerrada |
| open (an issue's state, its menu button in the list; `markup: github-issue-state`) | abierta |
| closed (an issue's state; `markup: github-issue-state`) | cerrada |
| approved (a pull request's review decision, the badge after its state; `markup: github-review-decision`) | aprobada |
| approved (a review's state after the reviewer's name in Activity and Reviewers; `markup: github-review-state`) | aprobó |
| commented (a review's state; `markup: github-review-state`) | comentó |
| dismissed (a review's state; `markup: github-review-state`) | revisión descartada |

A pull request is feminine («la pull request»), so is an issue («la
incidencia»): «abierta», «fusionada», «cerrada»; «borrador» is a noun. The
review decision «aprobada» agrees with the pull request. A review's state
follows the reviewer's name as a preterite, like the existing «pidió
cambios»: «aprobó», «comentó»; a dismissed review is «revisión descartada»
(someone else dismissed it). The plugin's search suggestions ("open" after
`is:`) stay English: they go into the query.

## Count notes of the Diff tab and the Monaco editor (#230)

| English | Spanish |
|---|---|
| {n} changed lines. (a file whose diff loads on demand, 501 to 20,000 lines) | {n} líneas cambiadas. |
| Showing the first {n} changed files; shown slice: {n2} insertions, {n3} deletions (the toolbar's hint of a cut-off diff, all plural spellings) | Mostrando los primeros archivos cambiados: {n}; en la parte mostrada, inserciones: {n2}, eliminaciones: {n3} |
| Showing the first &lt;n&gt; changed files. Additional changes are omitted. (over a cut-off diff, a row entry) | Mostrando los primeros archivos cambiados: 300 — se omiten los demás cambios. |
| Showing the first &lt;n&gt; entries; this project is larger. (under the Monaco editor's cut-off file list, a row entry) | Mostrando las primeras entradas: 10.000 — el proyecto es más grande. |

The count of "{n} changed lines." leads a plural noun phrase («líneas
cambiadas»): bb shows this note only for more than 500 lines. The note
over a cut-off diff and the one under the Monaco editor's cut-off file
list are row entries whose count is a fixed slot: the words never agree
with it (a colon before it, a dash after it). The toolbar's hint of a
cut-off diff has a template for each of bb's eight plural spellings, one
form, the counts after colons.

## GitHub plugin's filter hints, issue state and column header (#235, #240)

| English | Spanish |
|---|---|
| state — open, closed, merged (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | estado — open, closed, merged |
| assigned user, or @me (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | responsable o @me |
| opened by (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | abierta por |
| has label (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | con etiqueta |
| in repository (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | en el repositorio |
| missing — assignee, label (the hint beside a search qualifier under the GitHub plugin's filter; `markup: github-suggestion-hint`) | falta — assignee, label |
| Change issue #{n} state, currently open (the aria-label of an issue's state button in the list) | Cambiar estado de la incidencia #{n}, actualmente abierta |
| Change issue #{n} state, currently closed (the aria-label of an issue's state button in the list) | Cambiar estado de la incidencia #{n}, actualmente cerrada |
| #{n} closed (the toast after an issue's state changed) | Incidencia #{n} cerrada |
| #{n} reopened (the toast after an issue's state changed) | Incidencia #{n} reabierta |
| Open / Closed (a choice of an issue's state, its dot first, in the state button's menu and the select on an issue's page; `markup: github-issue-state-choice`) | Abierta / Cerrada |
| Assignee (the uppercase column header of the list of issues and pull requests; `markup: github-list-header`) | Asignado |

The hints keep what one types in English: the states after `is:`, `@me`,
and `assignee`, `label` after `no:` are the values the query takes, the
same that the suggestions show as written (#238). "opened by" is «abierta
por»: an issue and a pull request are both feminine. The button's hint and
the choices of the menu and of the select on an issue's page agree with
«incidencia» («actualmente abierta», «Abierta», «Cerrada»); the general
"Open" is the action «Abrir». The toasts name the issue: «Incidencia #12
cerrada», «Incidencia #12 reabierta»; the number is the issue's, not a
count, so one form. The list's uppercase column header "Assignee" is 80 px
wide: «RESPONSABLE» (88 px at 11 px) runs into «ESTADO», so the column
reads «Asignado» (the list's header only, `markup: github-list-header`);
"Assignee" elsewhere stays «Responsable». «Actualizado» is wider than its
56 px column too, but the column after it has no header, so nothing
collides.

## GitHub plugin's sync line, a body's first line, checks, assign toasts and the list's times (#253, #254, #257)

| English | Spanish |
|---|---|
| {n} repo · synced {label} / {n} repos · synced {label} (the sync line in the plugin's page header; `{label}` is a time, "5m ago") | {n} repositorio · sincronizado {label} / {n} repositorios · sincronizados {label} |
| {n} repo · synced never (the same line before the first sync) | {n} repositorio · nunca sincronizado / {n} repositorios · nunca sincronizados |
| &lt;login&gt; opened this issue · updated &lt;time&gt; (the first line of an issue's body, a row entry; the login stays as written) | &lt;login&gt; abrió esta incidencia · actualizada hace 5 min |
| &lt;login&gt; opened this pull request · updated &lt;time&gt; (the first line of a pull request's body, a row entry) | &lt;login&gt; abrió esta pull request · actualizada hace 1 d |
| &lt;n&gt;/&lt;all&gt; passing (the summary of a pull request's checks, a row entry) | 12/14 con éxito |
| &lt;n&gt;/&lt;all&gt; passing · &lt;n&gt; failing (the same with failing checks, a row entry) | 12/14 con éxito · 2 fallidas (one: · 1 fallida) |
| Assigned to #{n} (the toast after "Assign to me" in a row's menu) | Incidencia #{n} asignada a ti |
| Unassigned from #{n} (the toast after "Unassign me") | Incidencia #{n} ya no está asignada a ti |
| {n}m ago / {n}h ago / {n}d ago (the time in the column "Updated" of the list of issues and pull requests; `"place": "github-list-time"`) | {n} min / {n} h / {n} d |

The login opens the body's first line and stays as written; «abrió» follows
the review states («aprobó»), «actualizada» agrees with «incidencia» and
with «pull request», feminine like the states («abierta»). The checks'
summary says «con éxito», which agrees with no count (the passing count
and the total stay while a pending check fails), and «fallidas» agrees
with the failing count, singular for one. The sync line's participle
agrees with the repositories («3 repositorios · sincronizados»). The toasts name the issue like «Incidencia #12 cerrada» and say
«ti». The list's column "Updated" («Actualizado», 56 px) holds a short time
(«12 h», «44 min», «3 d», `"place": "github-list-time"`): «hace 44 min»
does not fit and wraps; every other time keeps «hace». Titles, labels,
check names and logins in the plugin stay as their authors wrote them
(#257).

## GitHub plugin's counts, change summary, check link and agent badge (#290)

| English | Spanish |
|---|---|
| Activity · &lt;n&gt; (the heading over an issue's comments and a pull request's activity, a row entry) | Actividad · 3 |
| Files changed · &lt;n&gt; (the heading over a pull request's files, a row entry; bb's "+12 −3" after it stays) | Archivos cambiados · 5 |
| +12 −3 · &lt;n&gt; file(s) (a pull request's change summary in its header, two row entries: one file, several) | +12 −3 · 1 archivo / 5 archivos |
| details ↗ (the link after a check's name in a pull request's checks) | detalles ↗ |
| ⚡ agent (the badge of a thread linked to an issue or a pull request; " 2" after it when several are, a text of its own) | ⚡ agente, ⚡ agente 2 |

The headings keep the words of the general entries («Actividad», «Archivos
cambiados») with bb's count after «·». «detalles ↗» and «⚡ agente» keep bb's
lowercase. Check names and labels beside them stay as their authors wrote
them (#257).

## Account Pooler, bb connect, the Git panel and Automations (#161)

The settings and panels of the built-in plugins that bb 0.52.0 loads from
shared chunks.

| English | Spanish |
|---|---|
| pool (the Account Pooler's accounts) | pool (el pool), a loanword like «plugin»: «No hay cuentas en el pool» |
| quota | cuota: «Umbral de cambio por cuota», «cuota semanal» |
| failover order | orden de conmutación por error |
| metered fallback (an API key in the pool) | respaldo de pago |
| Rotate (a machine's token) | Rotar: «Rota uno si puede haberse filtrado» |
| Account selection: Stay until limit, Back to first, Spread load, Expiring quota first (the select is 160 px wide, about 110 px for the text) | Selección de cuenta: Hasta el límite, Volver al inicio, Repartir la carga, Por caducidad |
| &lt;model&gt; 7 day (a usage window of one model family) | Opus 7 días |
| expose (a port, a dev server) | exponer: «Exponer un puerto»; «Puertos compartidos» |
| run (an automation's run) / Run now | ejecución / Ejecutar ahora |
| schedule (an automation's) | programación: «Programación personalizada», «Sin programar» |
| Ahead / Behind (a branch against its merge base); even with | Por delante / Por detrás; in the Git status row of the thread details «2 por delante de main», «2 por delante, 1 por detrás de main», «Al día con main» |
| Untracked (a file) | Sin seguimiento |
| Committed / committed changes | Con commit / cambios con commit (like «sin commit») |
| Unified / Split (the diff view) | Unificado / Dividido |
| whitespace (in a diff) | espacios en blanco: «Ocultar espacios en blanco» |
| Change status, currently &lt;status&gt; (a task's status button) | Cambiar estado, actualmente: Listo |
| Account dialog footer (Account Pooler; one row that does not wrap): Refresh usage, Sign in again | Actualizar, Entrar (context entries next to "Disable"/"Enable" and "Refresh usage") |
| Signed in with an API key / with a subscription, &lt;n&gt; models (bb harness's sign-in status, one text) | Sesión iniciada con una clave de API, 3 modelos; …, pero este proveedor no ofrece modelos para ese tipo de inicio de sesión |

A sentence bb splits before a link or a value ("Finish signing in on" +
the link, "Sign out of" + the provider, "Waiting for you to authorize…
expires in" + the time) is translated so that the value reads right after
it: «Termina de iniciar sesión en», «Cerrar sesión en», «… caduca en».
bb connect's remote-access-off sentence is two rows (`rows.json`): «… para
volver a acceder a él en me.getbb.app.»

A name bb puts after its own words (the account after "Sign out of",
"Signed in again to" and "Connected", the repository after "Couldn't read changes in") is a
fixed slot of a row, so an account named "Email" stays "Email"; bb harness's
title of an account in its list of signed-in accounts is a name place
(#330). More texts bb builds around a name or a value (#330, #324):

| English | Spanish |
|---|---|
| You can revoke your phone’s access from the &lt;host&gt; dashboard. (bb connect, a phone's pairing code) | Puedes revocar el acceso de tu teléfono desde el panel de getbb.app. |
| Hub accepting · &lt;n&gt; in flight · used by &lt;machines&gt;; Hub not accepting · … · no machines · refreshing… (the Account Pooler's hub line) | Hub acepta solicitudes · 3 en curso · lo usan: Server; Hub no acepta solicitudes · 0 en curso · ninguna máquina lo usa · actualizando… |
| Open the &lt;provider&gt; sign-in page (bb harness, signing in to a model provider, #324) | Iniciar sesión en Anthropic (the words of "Sign in to {name}": shorter than the English, so the button, which does not wrap, fits a 390 px phone) |
| Sign in as &lt;account&gt;. (Account Pooler, signing in to an account again) | Inicia sesión como &lt;account&gt;. |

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
link's infinitive: «getbb.app rechazó la nueva vinculación. Obtener un código nuevo y volver a intentarlo.» Alone the tail
has an empty value (#330).

The lines bb splits with a link or a button (#469): a row cannot translate
the control's text (#164), so a context entry (`siblingText`) translates the
text after it, or the link's own words, where the line reads whole, and alone
each such text has an empty value:

- the skills page's intro ("Trending agent skills from" + the link "skills.sh" + ". Install one and every agent you use in bb can run it."): «Habilidades de agente en tendencia de skills.sh. Instala una y cualquier agente que uses en bb podrá ejecutarla.»
- Settings → Voice input with no microphone listed (the button "Check microphone access" + "to see available devices."): «Comprobar acceso al micrófono para ver los dispositivos disponibles.»
- the iOS card under Settings → Mobile ("Install" + the link "TestFlight" + ", then join the bb beta to install the app on your iPhone."); "Install" is «Instala» there only: «Instala TestFlight, luego únete a la beta de bb para instalar la app en tu iPhone.»
- the pairing screen of an outdated bb app (bb's reason "This version of the bb app can't sign in to bb on its own." + the link "Get the latest app" + "and it signs in for you, or enter a code below."); the link is «Descarga la última app» there only: «Esta versión de la app de bb no puede iniciar sesión en bb por sí sola. Descarga la última app e iniciará sesión por ti, o introduce un código abajo.»
- Settings → Projects, a project's environment variables ("Managed in" / "Inherited from" + the link "global settings" + "."); the link's words go on from each lead: «Gestionado en los ajustes globales.», «Heredado de los ajustes globales.»

The lines bb splits around a value (#474): a row (`rows.json`) takes each
line, the value (a name, a version, a command, a count, a host) as a fixed
slot that stays as written, the words around it in this language's order.
Where the value is one of bb's own labels (a command's title) or bb's
words in a link ("your browser"), context entries (`siblingText`) translate
the pieces around it instead, and alone those pieces have an empty value.
The test `src/split-lines.test.ts` fails on a line of bb's that reads half
translated, `src/split-line-rows.test.ts` reads these on bb's markup:

- a plugin update that waits ("Keep using " + the version + " and check again …"): «Sigue usando 1.2.0 y vuelve a comprobarlo cuando haya una versión compatible del plugin.»
- a failed activation ("bb couldn’t activate " + the name + ". It restored" + the version + " and its data."): «bb no pudo activar Acme Tools. Restauró la versión 1.2.0 y sus datos.»
- a plugin's marketplace ("Listed by" + the name + ", a third-party marketplace that BB does not review."): «Publicado por Acme Plugins, un marketplace de terceros que BB no revisa.»
- Move the server ("Your threads, settings and plugin data move to " + the machine + ". Every machine …"): «Tus hilos, ajustes y datos de plugins se trasladan a studio. Cuando termine, todas las máquinas y apps cambiarán, y la máquina servidor actual seguirá funcionando como una máquina normal.»
- New project, an existing folder ("Browse " + the machine + "'s files and point at a checkout you already have."): «Explora los archivos de studio, para elegir una copia de trabajo que ya tengas.»
- New project, cloning ("Cloning onto " + the machine + "… This can take a while."): «Clonando en studio… Esto puede tardar un poco.»
- New project, the machine picker ("last seen" + the time), worded as the template "last seen {label}": «última conexión hace 3 h»
- Storage & retention ("Disk space: " + the free space + " free of" + the size): «Espacio en disco: 12.3 GB libres de 500 GB»
- a thread's context window (the tokens used + "/ " + the window + " tokens", both compact: "12k / 200k"): «12k / 200k tokens»
- the pairing screen ("On the server machine run " + `bb access pair` + ", or open Settings → Devices …"): «En la máquina servidor, ejecuta bb access pair, o abre Ajustes → Dispositivos en un dispositivo que ya haya iniciado sesión y luego introduce el código.»
- the first run, an agent's sign-in in the terminal ("Sign in to " + the agent + " in the terminal below."): «Inicia sesión en Claude Code en la terminal de abajo.»
- the first run, an agent's sign-in in the browser ("Sign in " + "on " + the link with the host + ", then paste the code it shows you."): «Inicia sesión en github.com. Luego, pega el código que te muestre.»
- the same without a host ("Sign in " + "in " + the link "your browser" + …), by context entries: «Inicia sesión en tu navegador. Luego, pega el código que te muestre.»
- Settings → Keyboard shortcuts ("Also used by " + the commands + ". Context determines which command runs."), by context entries; the commands' titles, one text node, read title by title, each by its own exact entry, joined as a list ("、" after Han or kana), a title without one (a third-party plugin's command) as written (#480): «También lo usa: Abrir ajustes, Nuevo hilo. El contexto determina qué comando se ejecuta.»
- a shortcut another command has ("Shortcut already used by" + the command + ". Replace it with" + the command + "?"), by context entries: «El atajo ya lo usa: Abrir ajustes. ¿Reemplazarlo por Nuevo hilo?»

Two lines bb splits with a link read whole by context entries (#475), as
those of #469, and alone each piece has an empty value:

- Settings → Mobile without a route ("No route is ready yet. Set one up in" + the link "Settings → Machines" + "."): «Todavía no hay ninguna ruta lista. Configura una en Ajustes → Máquinas.»
- bb account, a sign-out whose revocation failed ("Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + the link "your dashboard" + "."), bb's message as written: «… ). Quítalo desde tu panel.»

## First-run steps, a machine's token, bb harness (#318, #320, #335, #338)

| English | es |
|---|---|
| &lt;step&gt; (skipped): the hint of a skipped step of the first-run guide (#318) | «Proyectos (paso omitido)»: «paso» keeps the agreement the same for every step's label |
| Rotate the token for &lt;machine&gt; (the Account Pooler's Machine tokens, #320) | «Rotar el token de la máquina «studio-mac»», the name as written |
| &lt;product&gt; through Account Pooler (bb harness's pooled model providers, #335) | «Claude a través de Account Pooler»: both names kept as written |
| Google AI Ultra plan (a model provider) | «Plan Google AI Ultra» |
| &lt;provider&gt; (&lt;plan&gt; subscription), &lt;product&gt; (subscription) (a model provider's sign-in with a subscription, bb harness, #338) | «OpenAI (suscripción a ChatGPT)», «Kimi Code (suscripción)»: «suscripción» as in «Sesión iniciada con una suscripción», the names as written; a sign-in of product names only (Anthropic (Claude Pro/Max), OpenAI (ChatGPT Plus/Pro), GitHub Copilot) stays as written |
| tool modes: Code mode only, Code mode and direct tools, Direct tools only (a select of 176 px; worded like the setting's description) | «Solo modo código», «Código y directo», «Solo directo» |
| API key (the placeholder of bb harness's API key form, in its lists "Model providers" and "Signed in"; `context.json`, #336) | «Clave»: the general «Clave de API» (96 px) does not fit the field on a 390 px phone, which «Guardar» and «Cancelar» leave 73 px; the form's button «Usar una clave de API» and its note name the key |
| an agent tool's description (a plugin's page → Capabilities, #342) | written for the agent, translated as what the tool does: "you" (the agent) is «el agente», "the person" «el usuario», an instruction to the agent a statement of what the agent does; tool names, parameters (`query`, `names`, `secrets`), commands and placeholders (`<connection>__<tool>`) stay as written, and so do the words the agent writes or reads literally ("(Recommended)", "needs you to sign in") |
| a CLI command's summary and bb's detail of a skill or a mention provider (a plugin's page → Capabilities, #363) | the summary as an action, an infinitive like the other commands' («Ejecutar e inspeccionar flujos de trabajo duraderos de BB»); a summary without a verb stays a noun phrase; the command (`bb workflows`), names and an address with its placeholders (`https://<handle>.getbb.app`) stay as written. A skill's row: «Habilidad que este plugin añade a tus agentes»; a mention provider's: «Menciones con @, #», the triggers as written
| card (what bb shows the person to approve: a connection, a sign-in) | tarjeta; «tarjeta de inicio de sesión», «le muestra una tarjeta» |

## A thread's screen: queue, prompt cache, background work (#273)

| English | es |
|---|---|
| prompt cache | caché del prompt: «La caché del prompt caducó: …» |
| &lt;n&gt; tokens, the count as bb writes it ("950", "12k", "1m") | «950 tokens», «12k tokens» |
| queued message &lt;n&gt; | «el mensaje en cola 2»: «Eliminar el mensaje en cola 2» |
| Sends / Sending today at, tomorrow at, &lt;date&gt; at &lt;time&gt; | «Se enviará hoy a las 17:30», «… el Dec 5 a las …» |
| Split left, right, top, bottom (drop zones, next to "Move left": «Mover a la izquierda») | «Dividir a la izquierda», «… a la derecha», «Dividir arriba», «Dividir abajo» |
| Close &lt;tab&gt;, Collapse &lt;card&gt; (a panel tab's close button, a card's fold button, #353) | «Cerrar la pestaña «README.md»», «Contraer «Plan»» |
| From &lt;sender&gt;, &lt;short label&gt; answer (a queued message's sender; an agent's question's answer field, #353) | «De Fix the login», «Respuesta a la pregunta «Database»» |
| a queued message's row (#389, #390, #399): bb's "From" before the sender (the words of the hint "From {name}"), a system notice ("&lt;thread&gt; finished"), the countdown after a scheduled send ("in 5m") and bb's words of a retry's status ("held by &lt;plugin&gt; · &lt;reason&gt;", "retrying at &lt;time&gt;", "attempt 2"); the thread, the tool, the path, the plugin and the reasons as written | «De Fix the login», «Fix the login terminó» as in the timeline, «Resultado de Bash entregado», «en 5 min», «retenido por Tasks · …», «reintento: 17:30», «reanudación: 17:30», «intento 2»; a status there is no longer than its English where it can be: «Envío: 17:30», «Se enviará al parar el hilo», «Esperando el inicio del turno» |
| &lt;machine&gt; disconnected (the timeline's notice, #353) | «studio-mac desconectado», as bb's own «Host desconectado» |

## A workflow's card and panel: progress, count of agents (#364, #366)

| English | es |
|---|---|
| side panel ("Open workflow &lt;name&gt; in side panel", the workflows plugin's card) | panel lateral: «Abrir el flujo de trabajo «release-checks» en el panel lateral»; «Controles del flujo de trabajo «release-checks»» for its controls |
| &lt;n&gt;/&lt;total&gt; agents (the count of a run's agents; the plugin's card writes it in four texts, its panel with " · " before the time) | «2/5 agentes», «0/1 agente», as thread-detail's card; the panel «2/5 agentes · 1m 34s de ejecución» |
| &lt;time&gt; elapsed / &lt;time&gt; total (a run's time in the plugin's panel, bb's "1m 34s" as written) | «1m 34s de ejecución» while it runs (no agreement with the time), «1m 34s en total» once it is over |
| not started (a phase's count before its first agent) | «sin empezar», lowercase as bb writes it; bb's capitalized «Sin empezar» elsewhere |
| a phase's title, an agent's label and error, a run's error or summary (#364) | stay as the workflow's author and its agents wrote them, also "Settings"; only the plugin's own "Other work" for calls without a phase, its last phase with agents, is «Otro trabajo» |

## Settings, the Plugins page, machines, the server's move (#273)

| English | es |
|---|---|
| cookies (the BB browser's import, with a count) | «{n} cookie|{n} cookies», feminine: «1 cookie importada desde Chrome», «3 omitidas» |
| old server copy | copia antigua del servidor |
| switch over / take over (the server's move) | cambiar a, tomar el control: «Todas las máquinas y apps están cambiando a {name}.» |
| version range | rango de versiones |
| rolled back | se revirtió: «La actualización a 1.2.0 falló y se revirtió.» |
| screenshot, avatar | captura de pantalla, avatar |
| authorization code | código de autorización |
| log (a provider CLI's setup or update log) | registro de instalación, registro de actualización |

## The composer, bb's toasts, the sidebar and plugin forms (#273, part 3)

| English | es |
|---|---|
| crashed / stopped working | falló (as «Falló el plugin de navegación…») / dejó de funcionar |
| input control | control de entrada |
| a plugin form's checks | imperative with tú: «Elige al menos 2 opciones.», «Escribe como máximo 80 caracteres.» |
| threads with a parent | hilos con padre |
| B, KB, MB, GB | as bb writes them, a space after the number: «12 MB liberados» |
| exit code, signal | código, señal |

## Storage & retention (#273, tier 2, part 1)

| English | es |
|---|---|
| B, KB, MB, GB, TB (the plugin's sizes) | as bb writes them: «40 MB libres»; a size in bytes has no template («512 B») |
| a relative time after a label | «Último uso: hace 5 min», «Último movimiento: hace 2 d»; the row's status in lowercase: «analizado hace 3 h» |
| development instance, dev instance | instancia de desarrollo; in a machine's short row of sizes instancia de dev («1.2 GB en 2 instancias de dev») |
| dev server | servidor de desarrollo |
| leftover checkout | copia de trabajo sobrante |
| orphaned storage | almacenamiento huérfano |
| uncommitted change, commit on no branch | cambio sin commit, commit fuera de toda rama |
| storage action | acción de almacenamiento |
| a size freed after a count | «espacio liberado: 1.2 GB», no agreement with the count before it |
| a retention policy's option "After 1 week" | Tras 1 semana (a row; «Después de 2 semanas» does not fit the closed select) |

## Docs, Tasks, Git, GitHub, GitHub PR Status (#273, tier 2, part 2)

| English | es |
|---|---|
| Docs inside a sentence ("Open in Docs", "Add this file to a Docs vault…", "Invalid Docs link…", #388) | the plugin's name in quotes: Abrir en «Documentos», una bóveda de «Documentos», Enlace de «Documentos» no válido (the link is the plugin's `::docs{…}` directive in a message, no `docs:` address to keep) |
| a task's key in a sentence ("Sub-task of QA-4…") | as bb writes it: «Subtarea de QA-4…» |
| bb's fallback "default" (a preset's branch or machine, both feminine: rama, máquina) | predeterminada: «Worktree · main · predeterminada» |
| the checks' counts ("3 passed, 1 failed, 2 pending"; comprobaciones, feminine) | after a colon each: «superadas: 3, fallidas: 1, pendientes: 2»; alone in a badge the count first: «2 con fallos», «1 en curso» |
| the Git plugin's tally ("3 files, +10 -2") after a label | «Archivos cambiados (Sin commit): 3, +10 -2», «Todos los cambios — archivos: 3, +10 -2» |
| paused (worktrees on a paused machine) | en pausa: «· en pausa: 1» |
| pull request (feminine) | «No hay pull requests abiertas en …» |

## Automations, thread list, MCP gateway, Modal, bb harness, Account Pooler (#273, tier 2, part 3)

| English | es |
|---|---|
| image (a Modal sandbox's container image) | imagen: «Imagen 2», «Dockerfile de la imagen 2» |
| a script's environment variables ("3 env vars") | «3 variables de entorno», «1 variable de entorno» |
| a thread open in split (the sidebar's mini-map) | «<title> — abierto en división» (el hilo), as «Abrir en división» |
| a row action's slot ("Row action 1: Archive") | «Acción de la fila 1: …», as «Acciones de la fila» |
| the Account Pooler's parent pool | «se envían al pool de <host>»; a provider's own credentials «credenciales propias» |

## bb connect, side chat, Prompt Library, navigation, checkout picker, Codex's goal (#273, tier 2, part 4)

| English | es |
|---|---|
| a shared port's URL (bb connect) | «la URL del puerto compartido 5173» |
| an account's usage window (the usage panel's warning) | ventana de uso |
| a starred prompt's time (Prompt Library) | «Destacado hace 3 min», «Usado hace 2 d» |
| an in-progress Git operation (the checkout picker) | «una fusión en curso», «un rebase en curso»; cherry-pick and revert stay English |
| a panel open in split (the navigation's mini-map) | «Documentos, abierto en división» (el panel) |
| LLM tokens (Codex's goal) | token, tokens ("800 tokens" reads as English) |
