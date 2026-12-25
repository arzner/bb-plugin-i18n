<!-- GENERATED FILE, do not edit by hand. Source: dict/es/, build: npm run dict -->

# es review sheet

Every string of the es dictionary next to its English original, for a
review by a native speaker.

Terms, plugin names and the form of address are fixed in
[GLOSSARY.md](../../dict/es/GLOSSARY.md). A term that is wrong there is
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
- **File**: the dictionary file under `dict/es/` the translation comes
  from. `core.json` overrides the files in `src/`.

  A string that needs another translation in one place of bb has a second
  row right after it, with the file `context.json`: its translation is
  marked *only …* with the place, and the first row is what bb shows
  everywhere else. See [Context-dependent translations](#context-dependent-translations).

## Counts

| Strings | Count |
|---|---|
| translated | 5193 |
| kept in English on purpose | 73 |
| same as English | 38 |
| not used: sentence fragment | 0 |
| no translation of its own, but shown through a related entry or a template | 0 |
| templates | 866 |
| hints with the name their place shows | 361 |
| texts and hints of the sidebar's usage panel | 11 |
| short times of the GitHub plugin's list | 3 |
| context-dependent translations | 60 |
| sentences translated as one unit | 203 |
| window titles | 45 |

## Strings

In alphabetical order of the English text.

| Page | From | To |
|---|---|---|
| [1](strings-01.md) | % left | Copy dev data path |
| [2](strings-02.md) | Copy directory | Headers |
| [3](strings-03.md) | Headers supplied by a command cannot be… | Open in browser |
| [4](strings-04.md) | Open in Docs | Select the next lower supported reasonin… |
| [5](strings-05.md) | Select the next model of the composer's… | Update the bb app |
| [6](strings-06.md) | Update the BB desktop app to open applic… | ⚡ agent |

## Templates

Labels that bb builds with a number or a name (`dict/es/patterns.json`).
`{n}`, `{n2}`, … stand for a number, `{name}`, `{name2}`, … for a name
(a project, a machine, a plugin), `{label}`, `{label2}`, … for bb's own
labels, translated on their own ("Online", "2m ago"), `{message}`,
`{message2}`, … for a server's or a provider's message (an error), kept as
written unless it is one of bb's own messages, `{list}` for counts
bb joins with ", " ("2 files, 1 search"), each translated by its own count
template below. Lines of the English column are spellings
of the same label. Lines of the translation are its plural forms
(one, many, other in es), each led by
examples of the numbers it is used for.

| English | Translation |
|---|---|
| `{n}` project<br>`{n}` projects | **1:** `{n}` proyecto<br>**1000000, 0, 2, 3:** `{n}` proyectos |
| `{n}` machine<br>`{n}` machines | **1:** `{n}` máquina<br>**1000000, 0, 2, 3:** `{n}` máquinas |
| `{n}` thread<br>`{n}` threads | **1:** `{n}` hilo<br>**1000000, 0, 2, 3:** `{n}` hilos |
| On `{name}` | En `{name}` |
| Import `{n}` project<br>Import `{n}` projects | **1:** Importar `{n}` proyecto<br>**1000000, 0, 2, 3:** Importar `{n}` proyectos |
| `{n}` machines need attention | Máquinas que requieren atención: `{n}` |
| `{n}` machines are offline | Máquinas sin conexión: `{n}` |
| Installed on `{n}` machines | Instalado en `{n}` máquinas |
| Installed on `{n}` of `{n2}` machines | **1:** Instalado en `{n}` de `{n2}` máquina<br>**1000000, 0, 2, 3:** Instalado en `{n}` de `{n2}` máquinas |
| Update all `{n}` machines now | Actualizar las `{n}` máquinas ahora |
| Update all `{n}` plugin<br>Update all `{n}` plugins | **1:** Actualizar `{n}` plugin<br>**1000000, 0, 2, 3:** Actualizar los `{n}` plugins |
| `{n}` plugins aren’t running<br>`{n}` plugins are not running | Plugins sin ejecutar: `{n}` |
| `{n}` thread running<br>`{n}` threads running | **1:** `{n}` hilo en curso<br>**1000000, 0, 2, 3:** `{n}` hilos en curso |
| Updates when all threads are idle (`{n}` running) | Se actualiza cuando todos los hilos estén inactivos (`{n}` en curso) |
| Archive `{n}` threads? | ¿Archivar `{n}` hilos? |
| Delete `{n}` threads? | ¿Eliminar `{n}` hilos? |
| Delete `{n}` thread<br>Delete `{n}` threads | **1:** Eliminar `{n}` hilo<br>**1000000, 0, 2, 3:** Eliminar `{n}` hilos |
| Archive `{n}` thread<br>Archive `{n}` threads | **1:** Archivar `{n}` hilo<br>**1000000, 0, 2, 3:** Archivar `{n}` hilos |
| Unarchive `{n}` thread<br>Unarchive `{n}` threads | **1:** Desarchivar `{n}` hilo<br>**1000000, 0, 2, 3:** Desarchivar `{n}` hilos |
| Mention `{n}` threads | Mencionar `{n}` hilos |
| `{n}` threads updated | Hilos actualizados: `{n}` |
| Show `{n}` more | Mostrar `{n}` más |
| `{n}` more | `{n}` más |
| Step `{n}` of `{n2}` | Paso `{n}` de `{n2}` |
| Context window `{n}`% used | Ventana de contexto al `{n}`% |
| Updated bb to `{name}` | bb actualizado a `{name}` |
| `{n}` file<br>`{n}` files | **1:** `{n}` archivo<br>**1000000, 0, 2, 3:** `{n}` archivos |
| `{n}` tool<br>`{n}` tools | **1:** `{n}` herramienta<br>**1000000, 0, 2, 3:** `{n}` herramientas |
| `{n}` command<br>`{n}` commands | **1:** `{n}` comando<br>**1000000, 0, 2, 3:** `{n}` comandos |
| `{n}` search<br>`{n}` searches | **1:** `{n}` búsqueda<br>**1000000, 0, 2, 3:** `{n}` búsquedas |
| `{n}` image<br>`{n}` images | **1:** `{n}` imagen<br>**1000000, 0, 2, 3:** `{n}` imágenes |
| `{n}` subagent<br>`{n}` subagents | **1:** `{n}` subagente<br>**1000000, 0, 2, 3:** `{n}` subagentes |
| `{n}` web page<br>`{n}` web pages | **1:** `{n}` página web<br>**1000000, 0, 2, 3:** `{n}` páginas web |
| `{n}`m ago<br>`{n}` min ago | hace `{n}` min |
| `{n}`h ago | hace `{n}` h |
| `{n}`d ago | hace `{n}` d |
| `{n}`w ago | hace `{n}` sem |
| `{n}` warm worktree<br>`{n}` warm worktrees | **1:** `{n}` worktree listo<br>**1000000, 0, 2, 3:** `{n}` worktrees listos |
| Update `{n}` CLIs and plugins | Actualizar CLI y plugins (`{n}`) |
| Update `{n}` agent CLI<br>Update `{n}` agent CLIs | Actualizar CLI de agentes (`{n}`) |
| Update `{n}` plugin<br>Update `{n}` plugins | **1:** Actualizar `{n}` plugin<br>**1000000, 0, 2, 3:** Actualizar `{n}` plugins |
| Restart into bb `{name}` now | Reiniciar con bb `{name}` ahora |
| ::`{name}` directives | Directivas ::`{name}` |
| Use the repository's default branch. `{n}` warm worktree ready, so the thread starts right away.<br>Use the repository's default branch. `{n}` warm worktrees ready, so the thread starts right away. | **1:** Usar la rama predeterminada del repositorio. `{n}` worktree listo, así que el hilo empieza al instante.<br>**1000000, 0, 2, 3:** Usar la rama predeterminada del repositorio. `{n}` worktrees listos, así que el hilo empieza al instante. |
| Open workspace in `{name}` | Abrir espacio de trabajo en `{name}` |
| Ran `{n}` tool<br>Ran `{n}` tools | Herramientas: `{n}` |
| Collapse `{n}` child thread<br>Collapse `{n}` child threads | **1:** Contraer `{n}` hilo hijo<br>**1000000, 0, 2, 3:** Contraer `{n}` hilos hijo |
| `{n}` active child thread<br>`{n}` active child threads | **1:** `{n}` hilo hijo activo<br>**1000000, 0, 2, 3:** `{n}` hilos hijo activos |
| `{n}` active child thread, needs input: `{name}`<br>`{n}` active child threads, needs input: `{name}` | **1:** `{n}` hilo hijo activo, requiere respuesta: `{name}`<br>**1000000, 0, 2, 3:** `{n}` hilos hijo activos, requiere respuesta: `{name}` |
| Allow network connection to `{name}`? | ¿Permitir la conexión de red a `{name}`? |
| Tool: `{name}` | Herramienta: `{name}` |
| Permission: Read `{n}` path<br>Permission: Read `{n}` paths | **1:** Permiso: leer `{n}` ruta<br>**1000000:** Permiso: leer `{n}` rutas<br>**0, 2, 3:** Permiso: leer `{n}` rutas |
| Permission: Write `{n}` path<br>Permission: Write `{n}` paths | **1:** Permiso: escribir `{n}` ruta<br>**1000000:** Permiso: escribir `{n}` rutas<br>**0, 2, 3:** Permiso: escribir `{n}` rutas |
| Item: `{name}` | Elemento: `{name}` |
| Command: `{name}` | Comando: `{name}` |
| Action: `{name}` | Acción: `{name}` |
| Write root: `{name}` | Raíz de escritura: `{name}` |
| Session grant: Read `{n}` path<br>Session grant: Read `{n}` paths | **1:** Permiso de sesión: leer `{n}` ruta<br>**1000000:** Permiso de sesión: leer `{n}` rutas<br>**0, 2, 3:** Permiso de sesión: leer `{n}` rutas |
| Session grant: Write `{n}` path<br>Session grant: Write `{n}` paths | **1:** Permiso de sesión: escribir `{n}` ruta<br>**1000000:** Permiso de sesión: escribir `{n}` rutas<br>**0, 2, 3:** Permiso de sesión: escribir `{n}` rutas |
| Today, `{n}`:`{n2}` | Hoy, `{n}`:`{n2}` |
| Today, `{n}`:`{n2}` AM | Hoy, `{n}`:`{n2}` AM |
| Today, `{n}`:`{n2}` PM | Hoy, `{n}`:`{n2}` PM |
| Today, `{n}`:`{n2}` a.m. | Hoy, `{n}`:`{n2}` a.m. |
| Today, `{n}`:`{n2}` p.m. | Hoy, `{n}`:`{n2}` p.m. |
| Today, `{n}`:`{n2}` a. m. | Hoy, `{n}`:`{n2}` a. m. |
| Today, `{n}`:`{n2}` p. m. | Hoy, `{n}`:`{n2}` p. m. |
| Explored `{n}` file<br>Explored `{n}` files | **1:** Explorado: `{n}` archivo<br>**1000000, 0, 2, 3:** Explorado: `{n}` archivos |
| Explored `{n}` search<br>Explored `{n}` searches | **1:** Explorado: `{n}` búsqueda<br>**1000000, 0, 2, 3:** Explorado: `{n}` búsquedas |
| Explored `{n}` list<br>Explored `{n}` lists | **1:** Explorado: `{n}` lista<br>**1000000, 0, 2, 3:** Explorado: `{n}` listas |
| Exploring `{n}` file<br>Exploring `{n}` files | **1:** Explorando `{n}` archivo<br>**1000000, 0, 2, 3:** Explorando `{n}` archivos |
| Exploring `{n}` search<br>Exploring `{n}` searches | **1:** Explorando `{n}` búsqueda<br>**1000000, 0, 2, 3:** Explorando `{n}` búsquedas |
| Exploring `{n}` list<br>Exploring `{n}` lists | **1:** Explorando `{n}` lista<br>**1000000, 0, 2, 3:** Explorando `{n}` listas |
| Reply to `{n}` thread<br>Reply to `{n}` threads | **1:** Responder a `{n}` hilo<br>**1000000, 0, 2, 3:** Responder a `{n}` hilos |
| Sent to `{n}` thread<br>Sent to `{n}` threads | **1:** Enviado a `{n}` hilo<br>**1000000, 0, 2, 3:** Enviado a `{n}` hilos |
| Couldn't send to `{n}` thread<br>Couldn't send to `{n}` threads | **1:** No se pudo enviar a `{n}` hilo<br>**1000000, 0, 2, 3:** No se pudo enviar a `{n}` hilos |
| Write a follow-up for all `{n}` threads | Escribe un seguimiento para los `{n}` hilos |
| Running `{n}` background script<br>Running `{n}` background scripts | **1:** `{n}` script en segundo plano en curso<br>**1000000, 0, 2, 3:** `{n}` scripts en segundo plano en curso |
| Running `{n}` background agent<br>Running `{n}` background agents | **1:** `{n}` agente en segundo plano en curso<br>**1000000, 0, 2, 3:** `{n}` agentes en segundo plano en curso |
| Running `{n}` background command<br>Running `{n}` background commands | **1:** `{n}` comando en segundo plano en curso<br>**1000000, 0, 2, 3:** `{n}` comandos en segundo plano en curso |
| Running `{n}` background activities | `{n}` actividades en segundo plano en curso |
| Running `{n}` background script: `{name}`<br>Running `{n}` background scripts: `{name}` | **1:** `{n}` script en segundo plano en curso: `{name}`<br>**1000000, 0, 2, 3:** `{n}` scripts en segundo plano en curso: `{name}` |
| Running `{n}` background agent: `{name}`<br>Running `{n}` background agents: `{name}` | **1:** `{n}` agente en segundo plano en curso: `{name}`<br>**1000000, 0, 2, 3:** `{n}` agentes en segundo plano en curso: `{name}` |
| Running `{n}` background command: `{name}`<br>Running `{n}` background commands: `{name}` | **1:** `{n}` comando en segundo plano en curso: `{name}`<br>**1000000, 0, 2, 3:** `{n}` comandos en segundo plano en curso: `{name}` |
| Running `{n}` background activities: `{name}` | `{n}` actividades en segundo plano en curso: `{name}` |
| Send to `{n}` thread (Enter)<br>Send to `{n}` threads (Enter) | **1:** Enviar a `{n}` hilo (Intro)<br>**1000000, 0, 2, 3:** Enviar a `{n}` hilos (Intro) |
| Sign in to `{name}` | Iniciar sesión en `{name}` |
| Sign in as `{name}`. | Inicia sesión como `{name}`. |
| Connections in `{name}` | Conexiones en `{name}` |
| Who can use `{name}` | Quién puede usar `{name}` |
| Signed in · until `{name}` | Sesión iniciada · hasta `{name}` |
| Collapse `{name}` section | Contraer la sección «`{name}`» |
| Expand `{name}` section | Expandir la sección «`{name}`» |
| New thread in `{name}` section | Nuevo hilo en la sección «`{name}`» |
| `{name}` section actions | Acciones de la sección «`{name}`» |
| Collapse `{name}` threads | Contraer los hilos de «`{name}`» |
| Expand `{name}` threads | Expandir los hilos de «`{name}`» |
| Project: `{name}` | Proyecto: `{name}` |
| Section: `{name}` | Sección: `{name}` |
| Attachment: `{name}` | Adjunto: `{name}` |
| Folder: `{name}` | Carpeta: `{name}` |
| Thread storage: `{name}` | Almacenamiento del hilo: `{name}` |
| Tasks: `{name}` | Tareas: `{name}` |
| Docs: `{name}` | Documentos: `{name}` |
| GitHub issues: `{name}` | Incidencias de GitHub: `{name}` |
| GitHub pull requests: `{name}` | Pull requests de GitHub: `{name}` |
| Environment: `{name}` | Entorno: `{name}` |
| Nothing to update on `{name}`. | No hay nada que actualizar en `{name}`. |
| Copy branch name: `{name}` | Copiar nombre de rama: `{name}` |
| Detached HEAD: `{name}` | HEAD separado: `{name}` |
| Empty branch: `{name}` | Rama vacía: `{name}` |
| Current: `{name}` | Actual: `{name}` |
| Checkout branch: `{name}` | Cambiar a la rama `{name}` |
| Create a new branch from `{name}` | Crear una nueva rama desde `{name}` |
| Even with `{name}` | Al día con `{name}` |
| `{n}` ahead of `{name}` | `{n}` por delante de `{name}` |
| `{n}` behind `{name}` | `{n}` por detrás de `{name}` |
| `{n}` ahead, `{n2}` behind `{name}` | `{n}` por delante, `{n2}` por detrás de `{name}` |
| `{n}` ahead, `{n2}` behind relative to `{name}` | `{n}` por delante, `{n2}` por detrás de `{name}` |
| `{n}` ahead | `{n}` por delante |
| `{n}` behind | `{n}` por detrás |
| `{n}` ahead, `{n2}` behind | `{n}` por delante, `{n2}` por detrás |
| `{name}` is offline | La máquina «`{name}`» está sin conexión |
| `{name}` cleanup failed | Error al limpiar la máquina «`{name}`» |
| `{name}` is offline. | `{name}` está sin conexión. |
| The skills go in \~/.agents/skills and \~/.claude/skills on `{name}`, replacing any copy already there. | Las habilidades van a \~/.agents/skills y \~/.claude/skills en `{name}`, y sustituyen cualquier copia existente. |
| Nothing to update on all `{n}` machines. | No hay nada que actualizar en las `{n}` máquinas. |
| `{name}` thread limit | Límite de hilos en `{name}` |
| Create a worktree from `{name}` | Crear un worktree desde `{name}` |
| Ran `{name}` | Ejecutado: `{name}` |
| Ran `{n}` command<br>Ran `{n}` commands | Comandos: `{n}` |
| Ran `{n}` plugin step<br>Ran `{n}` plugin steps | Pasos de plugin: `{n}` |
| Nothing to update on `{n}` machine. `{n2}` offline.<br>Nothing to update on `{n}` machines. `{n2}` offline. | No hay nada que actualizar en las máquinas conectadas (`{n}`). Sin conexión: `{n2}`. |
| Create a worktree from `{name}`, and worktrees of `{name2}` from their default branches | Crear un worktree desde `{name}`, y worktrees de `{name2}` desde sus ramas predeterminadas |
| Steer current run (Enter), `{name}` to queue | Guiar la ejecución actual (Intro), `{name}` para poner en cola |
| Steer when ready (Enter), `{name}` to queue | Guiar cuando esté listo (Intro), `{name}` para poner en cola |
| Queue follow-up (Enter), `{name}` to steer | Poner el seguimiento en cola (Intro), `{name}` para guiar |
| When enabled, localhost URLs are rewritten to use the same host or IP address you use to open BB. For example: `{name}` → `{name2}` | Si está activado, las URL de localhost se reescriben para usar el mismo host o dirección IP con que abres BB. Por ejemplo: `{name}` → `{name2}` |
| Archived `{n}` thread<br>Archived `{n}` threads | **1:** `{n}` hilo archivado<br>**1000000, 0, 2, 3:** `{n}` hilos archivados |
| Plugin: `{name}` | Plugin: `{name}` |
| Signed in with an API key, `{n}` model<br>Signed in with an API key, `{n}` models | **1:** Sesión iniciada con una clave de API, `{n}` modelo<br>**1000000, 0, 2, 3:** Sesión iniciada con una clave de API, `{n}` modelos |
| Signed in with a subscription, `{n}` model<br>Signed in with a subscription, `{n}` models | **1:** Sesión iniciada con una suscripción, `{n}` modelo<br>**1000000, 0, 2, 3:** Sesión iniciada con una suscripción, `{n}` modelos |
| Signed in, `{n}` model<br>Signed in, `{n}` models | **1:** Sesión iniciada, `{n}` modelo<br>**1000000, 0, 2, 3:** Sesión iniciada, `{n}` modelos |
| Uploading `{name}` | Subiendo `{name}` |
| bb puts this in front of every branch it creates for a worktree, such as `{name}`. Leave it empty for no prefix. | bb lo antepone a cada rama que crea para un worktree, por ejemplo `{name}`. Déjalo vacío para no usar prefijo. |
| {label} (skipped) | {label} (paso omitido) |
| {label} · paired {label2} | {label} · vinculada {label2} |
| {label} · paired Yesterday | {label} · vinculada ayer |
| last seen {label} | última conexión {label} |
| `{n}` question<br>`{n}` questions | **1:** `{n}` pregunta<br>**1000000, 0, 2, 3:** `{n}` preguntas |
| Question `{n}` | Pregunta `{n}` |
| Question `{n}` of `{n2}` | Pregunta `{n}` de `{n2}` |
| `{n}` of `{n2}` | `{n}` de `{n2}` |
| `{n}`% used | `{n}`% usado |
| Resets in `{n}` min | Reinicio en `{n}` min |
| Resets in `{n}` hr | Reinicio en `{n}` h |
| Resets in `{n}` hr `{n2}` min | Reinicio en `{n}` h `{n2}` min |
| Resets `{name}` | Reinicio: `{name}` |
| Weekly · `{name}` | Semanal · `{name}` |
| Five-hour limit · `{name}` | Límite de cinco horas · `{name}` |
| Daily limit · `{name}` | Límite diario · `{name}` |
| `{n}` day limit | **1:** Límite de `{n}` día<br>**1000000, 0, 2, 3:** Límite de `{n}` días |
| `{n}` hour limit | **1:** Límite de `{n}` hora<br>**1000000, 0, 2, 3:** Límite de `{n}` horas |
| Exhausted · resets in `{n}`h `{n2}`m | Límite agotado · reinicio en `{n}` h `{n2}` min |
| Exhausted · resets in `{n}`m | Límite agotado · reinicio en `{n}` min |
| Exhausted · resets `{name}` | Límite agotado · reinicio: `{name}` |
| Held · retry at `{name}` | En pausa · reintento: `{name}` |
| `{n}` hour | **1:** `{n}` hora<br>**1000000, 0, 2, 3:** `{n}` horas |
| `{n}` minute | **1:** `{n}` minuto<br>**1000000, 0, 2, 3:** `{n}` minutos |
| `{n}` day | **1:** `{n}` día<br>**1000000, 0, 2, 3:** `{n}` días |
| issued `{n}` min ago | emitido hace `{n}` min |
| issued `{n}`h ago | emitido hace `{n}` h |
| issued `{n}`d ago | emitido hace `{n}` d |
| used `{n}` min ago | usado hace `{n}` min |
| used `{n}`h ago | usado hace `{n}` h |
| used `{n}`d ago | usado hace `{n}` d |
| Column `{n}` | Columna `{n}` |
| Showing the first `{n}` rows. | Mostrando las primeras `{n}` filas. |
| Showing the first `{n}` columns. | Mostrando las primeras `{n}` columnas. |
| Showing the first `{n}` rows and `{n2}` columns. | Mostrando las primeras `{n}` filas y `{n2}` columnas. |
| Mentions with `{name}` | Menciones con `{name}` |
| Show `{name}` panel | Mostrar panel «`{name}`» |
| `{n}` processor<br>`{n}` processors | **1:** `{n}` procesador<br>**1000000, 0, 2, 3:** `{n}` procesadores |
| Auto (`{n}`) | Auto (`{n}`) |
| `{n}` ready | **1:** `{n}` listo<br>**1000000, 0, 2, 3:** `{n}` listos |
| `{n}` setting up | `{n}` en configuración |
| Project (`{n}`) | Proyecto (`{n}`) |
| Not found on `{name}`. Pick another machine above. | No se encontró en la máquina «`{name}`». Elige otra máquina arriba. |
| `{n}` changed lines. | `{n}` líneas cambiadas. |
| Showing the first `{n}` changed file; shown slice: `{n2}` insertion, `{n3}` deletion<br>Showing the first `{n}` changed file; shown slice: `{n2}` insertion, `{n3}` deletions<br>Showing the first `{n}` changed file; shown slice: `{n2}` insertions, `{n3}` deletion<br>Showing the first `{n}` changed file; shown slice: `{n2}` insertions, `{n3}` deletions<br>Showing the first `{n}` changed files; shown slice: `{n2}` insertion, `{n3}` deletion<br>Showing the first `{n}` changed files; shown slice: `{n2}` insertion, `{n3}` deletions<br>Showing the first `{n}` changed files; shown slice: `{n2}` insertions, `{n3}` deletion<br>Showing the first `{n}` changed files; shown slice: `{n2}` insertions, `{n3}` deletions | Mostrando los primeros archivos cambiados: `{n}`; en la parte mostrada, inserciones: `{n2}`, eliminaciones: `{n3}` |
| Fork `{name}` into a new bb skill | Hacer fork de «`{name}`» en una nueva habilidad de bb |
| `{n}` install<br>`{n}` installs | **1:** `{n}` instalación<br>**1000000, 0, 2, 3:** `{n}` instalaciones |
| Record shortcut for {label}, current shortcut `{name}` | Grabar atajo para «{label}», atajo actual: `{name}` |
| Record shortcut for {label}, current shortcut unassigned | Grabar atajo para «{label}», sin atajo asignado |
| Recording shortcut for {label}. Press keys or Escape to cancel. | Grabando atajo para «{label}». Pulsa las teclas o Escape para cancelar. |
| Clear shortcut for {label} | Quitar el atajo de «{label}» |
| Reset shortcut for {label} | Restablecer el atajo de «{label}» |
| Sort: {label} | Orden: {label} |
| Sort: {label}, ascending | Orden: {label}, ascendente |
| Sort: {label}, descending | Orden: {label}, descendente |
| `{name}` update available | Actualización disponible de `{name}` |
| `{name}` CLI not installed | CLI de `{name}` no instalada |
| `{name}` update needed | `{name}` requiere actualización |
| Install `{name}` so bb can start `{name}` sessions. | Instala `{name}` para que bb pueda iniciar sesiones de `{name}`. |
| `{name}`; required `{name2}`+ | `{name}`; se requiere `{name2}`+ |
| Installed version unknown; required `{name}`+ | Versión instalada desconocida; se requiere `{name}`+ |
| `{name}`; requires a newer version | `{name}`; se requiere una versión más reciente |
| `{name}`; newer release available | `{name}`; hay una versión más reciente |
| Installed version unknown -\> `{name}` | Versión instalada desconocida -\> `{name}` |
| Install `{name}` before starting a thread. | Instala `{name}` antes de iniciar un hilo. |
| Update `{name}` before starting a thread. | Actualiza `{name}` antes de iniciar un hilo. |
| Installed `{name}`; version `{name2}` or newer is required. | Versión instalada: `{name}`; se requiere la versión `{name2}` o posterior. |
| Installed `{name}`; a newer version is required. | Versión instalada: `{name}`; se requiere una versión más reciente. |
| Version `{name}` or newer is required. | Se requiere la versión `{name}` o posterior. |
| Change issue #`{n}` state, currently open | Cambiar estado de la incidencia #`{n}`, actualmente abierta |
| Change issue #`{n}` state, currently closed | Cambiar estado de la incidencia #`{n}`, actualmente cerrada |
| #`{n}` closed | Incidencia #`{n}` cerrada |
| #`{n}` reopened | Incidencia #`{n}` reabierta |
| `{n}` repo · synced {label}<br>`{n}` repos · synced {label} | **1:** `{n}` repositorio · sincronizado {label}<br>**1000000, 0, 2, 3:** `{n}` repositorios · sincronizados {label} |
| `{n}` repo · synced never<br>`{n}` repos · synced never | **1:** `{n}` repositorio · nunca sincronizado<br>**1000000, 0, 2, 3:** `{n}` repositorios · nunca sincronizados |
| Assigned to #`{n}` | Incidencia #`{n}` asignada a ti |
| Unassigned from #`{n}` | Incidencia #`{n}` ya no está asignada a ti |
| `{n}` list<br>`{n}` lists | **1:** `{n}` lista<br>**1000000, 0, 2, 3:** `{n}` listas |
| Explored {list} | Explorado: {list} |
| Exploring {list} | Explorando {list} |
| Created `{n}` file<br>Created `{n}` files | **1:** `{n}` archivo creado<br>**1000000, 0, 2, 3:** `{n}` archivos creados |
| Deleted `{n}` file<br>Deleted `{n}` files | **1:** `{n}` archivo eliminado<br>**1000000, 0, 2, 3:** `{n}` archivos eliminados |
| Edited `{n}` file<br>Edited `{n}` files | **1:** `{n}` archivo editado<br>**1000000, 0, 2, 3:** `{n}` archivos editados |
| Renamed `{n}` file<br>Renamed `{n}` files | **1:** `{n}` archivo renombrado<br>**1000000, 0, 2, 3:** `{n}` archivos renombrados |
| Creating `{n}` file<br>Creating `{n}` files | **1:** Creando `{n}` archivo<br>**1000000, 0, 2, 3:** Creando `{n}` archivos |
| Deleting `{n}` file<br>Deleting `{n}` files | **1:** Eliminando `{n}` archivo<br>**1000000, 0, 2, 3:** Eliminando `{n}` archivos |
| Editing `{n}` file<br>Editing `{n}` files | **1:** Editando `{n}` archivo<br>**1000000, 0, 2, 3:** Editando `{n}` archivos |
| Renaming `{n}` file<br>Renaming `{n}` files | **1:** Renombrando `{n}` archivo<br>**1000000, 0, 2, 3:** Renombrando `{n}` archivos |
| Running `{n}` command<br>Running `{n}` commands | **1:** Ejecutando `{n}` comando<br>**1000000, 0, 2, 3:** Ejecutando `{n}` comandos |
| Ran `{n}` subagent<br>Ran `{n}` subagents | Subagentes: `{n}` |
| Running `{n}` subagent<br>Running `{n}` subagents | **1:** Ejecutando `{n}` subagente<br>**1000000, 0, 2, 3:** Ejecutando `{n}` subagentes |
| Running `{n}` tool<br>Running `{n}` tools | **1:** Ejecutando `{n}` herramienta<br>**1000000, 0, 2, 3:** Ejecutando `{n}` herramientas |
| Running `{n}` plugin step<br>Running `{n}` plugin steps | **1:** Ejecutando `{n}` paso de plugin<br>**1000000, 0, 2, 3:** Ejecutando `{n}` pasos de plugin |
| Viewed `{n}` image<br>Viewed `{n}` images | **1:** `{n}` imagen vista<br>**1000000, 0, 2, 3:** `{n}` imágenes vistas |
| Viewing `{n}` image<br>Viewing `{n}` images | **1:** Viendo `{n}` imagen<br>**1000000, 0, 2, 3:** Viendo `{n}` imágenes |
| Generated `{n}` image<br>Generated `{n}` images | **1:** `{n}` imagen generada<br>**1000000, 0, 2, 3:** `{n}` imágenes generadas |
| Generating `{n}` image<br>Generating `{n}` images | **1:** Generando `{n}` imagen<br>**1000000, 0, 2, 3:** Generando `{n}` imágenes |
| Updated plan `{n}` time<br>Updated plan `{n}` times | **1:** Plan actualizado `{n}` vez<br>**1000000, 0, 2, 3:** Plan actualizado `{n}` veces |
| `{n}` search query<br>`{n}` search queries | **1:** `{n}` consulta<br>**1000000, 0, 2, 3:** `{n}` consultas |
| `{n}` plugin step<br>`{n}` plugin steps | **1:** `{n}` paso de plugin<br>**1000000, 0, 2, 3:** `{n}` pasos de plugin |
| Researched {list} | Investigado: {list} |
| Researching {list} | Investigando {list} |
| `{n}` file change<br>`{n}` file changes | **1:** `{n}` cambio de archivo<br>**1000000, 0, 2, 3:** `{n}` cambios de archivos |
| Waiting for approval on {list} | Esperando aprobación para {list} |
| Denied {list} | Denegado: {list} |
| `{n}` error<br>`{n}` errors | **1:** `{n}` error<br>**1000000, 0, 2, 3:** `{n}` errores |
| `{n}` interrupted | **1:** `{n}` interrumpido<br>**1000000, 0, 2, 3:** `{n}` interrumpidos |
| {list} | {list} |
| Open folder in `{name}` | Abrir carpeta en `{name}` |
| Open folder in `{name}` (`{name2}`) | Abrir carpeta en `{name}` (`{name2}`) |
| Cleanup failed: {message} | Error al limpiar: {message} |
| Machine resume failed: {message} | No se pudo reanudar la máquina: {message} |
| Machine suspension failed: {message} | No se pudo pausar la máquina: {message} |
| Needs recovery: {message} | Necesita recuperación: {message} |
| Needs recovery: {message} Inspect its folder, then run bb environment cleanup `{name}` --recover. | Necesita recuperación: {message} Revisa la carpeta del entorno y luego ejecuta bb environment cleanup `{name}` --recover. |
| The "`{name}`" machine provider (plugin "`{name2}`") failed: {message} | Falló el proveedor de máquinas «`{name}`» (plugin «`{name2}`»): {message} |
| Creating `{name}`… | Creando `{name}`… |
| `{n}`+ file<br>`{n}`+ files | **1:** `{n}`+ archivo<br>**1000000, 0, 2, 3:** `{n}`+ archivos |
| `{n}` of `{n2}` files | **1:** `{n}` de `{n2}` archivo<br>**1000000, 0, 2, 3:** `{n}` de `{n2}` archivos |
| `{n}` of `{n2}`+ files | **1:** `{n}` de `{n2}`+ archivo<br>**1000000, 0, 2, 3:** `{n}` de `{n2}`+ archivos |
| `{n}` of `{n2}` changed files match the filter | Archivos cambiados que coinciden con el filtro: `{n}` de `{n2}` |
| `{n}` of `{n2}`+ changed files match the filter | Archivos cambiados que coinciden con el filtro: `{n}` de `{n2}`+ |
| No files match “`{name}`” | Ningún archivo coincide con «`{name}`» |
| `{n}` star<br>`{n}` stars | **1:** `{n}` estrella<br>**1000000, 0, 2, 3:** `{n}` estrellas |
| `{n}`K stars | `{n}`K estrellas |
| `{n}`M stars | `{n}`M de estrellas |
| `{n}`K installs | `{n}`K instalaciones |
| `{n}`M installs | `{n}`M de instalaciones |
| No skills match "`{name}`" | Ninguna habilidad coincide con «`{name}`» |
| No skills match "`{name}`" with these filters. | Ninguna habilidad coincide con «`{name}`» con estos filtros. |
| No skills.sh resources match "`{name}`" | Ningún recurso de skills.sh coincide con «`{name}`» |
| No plugins match "`{name}`" | Ningún plugin coincide con «`{name}`» |
| No plugins match "`{name}`" with these filters. | Ningún plugin coincide con «`{name}`» con estos filtros. |
| Delete "`{name}`" from its current location? This cannot be undone. | ¿Eliminar «`{name}`» de su ubicación actual? Esta acción no se puede deshacer. |
| `{n}` plugins listed. Adding a marketplace installs nothing. | **1:** `{n}` plugin en el catálogo. Añadir un marketplace no instala nada.<br>**1000000, 0, 2, 3:** `{n}` plugins en el catálogo. Añadir un marketplace no instala nada. |
| Change when queued message `{n}` sends | Cambiar la hora de envío del mensaje en cola `{n}` |
| Delete queued message `{n}` | Eliminar el mensaje en cola `{n}` |
| Edit queued message `{n}` | Editar el mensaje en cola `{n}` |
| Editing queued message `{n}` | Editando el mensaje en cola `{n}` |
| Reorder queued message `{n}` | Reordenar el mensaje en cola `{n}` |
| Send queued message `{n}` now | Enviar ahora el mensaje en cola `{n}` |
| Steer queued message `{n}` when ready | Guiar con el mensaje en cola `{n}` cuando esté listo |
| Queued message `{n}` actions | Acciones del mensaje en cola `{n}` |
| `{n}` attachment<br>`{n}` attachments | **1:** `{n}` adjunto<br>**1000000, 0, 2, 3:** `{n}` adjuntos |
| Sending today at `{name}` | Se enviará hoy a las `{name}` |
| Sending tomorrow at `{name}` | Se enviará mañana a las `{name}` |
| Sending `{name}` at `{name2}` | Se enviará el `{name}` a las `{name2}` |
| Local time · `{name}` | Hora local · `{name}` |
| Local time · `{name}` (`{name2}`) | Hora local · `{name}` (`{name2}`) |
| Compact `{n}` tokens before sending | **1:** Compactar `{n}` token antes de enviar<br>**1000000, 0, 2, 3:** Compactar `{n}` tokens antes de enviar |
| Compact `{n}`k tokens before sending | Compactar `{n}`k tokens antes de enviar |
| Compact `{n}`m tokens before sending | Compactar `{n}`m tokens antes de enviar |
| Keep all `{n}` tokens of history | **1:** Conservar todo el historial (`{n}` token)<br>**1000000, 0, 2, 3:** Conservar todo el historial (`{n}` tokens) |
| Keep all `{n}`k tokens of history | Conservar todo el historial (`{n}`k tokens) |
| Keep all `{n}`m tokens of history | Conservar todo el historial (`{n}`m tokens) |
| Compact `{n}` | Compactar `{n}` |
| Compact `{n}`k | Compactar `{n}`k |
| Compact `{n}`m | Compactar `{n}`m |
| Compact `{n}` tokens, then send (Enter) | **1:** Compactar `{n}` token y luego enviar (Intro)<br>**1000000, 0, 2, 3:** Compactar `{n}` tokens y luego enviar (Intro) |
| Compact `{n}`k tokens, then send (Enter) | Compactar `{n}`k tokens y luego enviar (Intro) |
| Compact `{n}`m tokens, then send (Enter) | Compactar `{n}`m tokens y luego enviar (Intro) |
| Send with all `{n}` tokens. | **1:** Envía con `{n}` token.<br>**1000000, 0, 2, 3:** Envía con los `{n}` tokens. |
| Send with all `{n}`k tokens. | Envía con los `{n}`k tokens. |
| Send with all `{n}`m tokens. | Envía con los `{n}`m tokens. |
| Prompt cache expired: compacting `{n}` tokens before sending | **1:** La caché del prompt caducó: se compactará `{n}` token antes de enviar<br>**1000000, 0, 2, 3:** La caché del prompt caducó: se compactarán `{n}` tokens antes de enviar |
| Prompt cache expired: compacting `{n}`k tokens before sending | La caché del prompt caducó: se compactarán `{n}`k tokens antes de enviar |
| Prompt cache expired: compacting `{n}`m tokens before sending | La caché del prompt caducó: se compactarán `{n}`m tokens antes de enviar |
| Prompt cache expired: keeping all `{n}` tokens | **1:** La caché del prompt caducó: se conserva `{n}` token<br>**1000000, 0, 2, 3:** La caché del prompt caducó: se conservan los `{n}` tokens |
| Prompt cache expired: keeping all `{n}`k tokens | La caché del prompt caducó: se conservan los `{n}`k tokens |
| Prompt cache expired: keeping all `{n}`m tokens | La caché del prompt caducó: se conservan los `{n}`m tokens |
| The next send keeps all `{n}` tokens. Click to compact first | **1:** El próximo envío conserva `{n}` token. Clic para compactar primero<br>**1000000, 0, 2, 3:** El próximo envío conserva los `{n}` tokens. Clic para compactar primero |
| The next send keeps all `{n}`k tokens. Click to compact first | El próximo envío conserva los `{n}`k tokens. Clic para compactar primero |
| The next send keeps all `{n}`m tokens. Click to compact first | El próximo envío conserva los `{n}`m tokens. Clic para compactar primero |
| The prompt cache expired. The next send compacts `{n}` tokens first. Click to keep full history | **1:** La caché del prompt caducó. El próximo envío compacta primero `{n}` token. Clic para conservar todo el historial<br>**1000000, 0, 2, 3:** La caché del prompt caducó. El próximo envío compacta primero `{n}` tokens. Clic para conservar todo el historial |
| The prompt cache expired. The next send compacts `{n}`k tokens first. Click to keep full history | La caché del prompt caducó. El próximo envío compacta primero `{n}`k tokens. Clic para conservar todo el historial |
| The prompt cache expired. The next send compacts `{n}`m tokens first. Click to keep full history | La caché del prompt caducó. El próximo envío compacta primero `{n}`m tokens. Clic para conservar todo el historial |
| This thread sat idle past its prompt cache, so your next message re-processes all `{n}` tokens, which is slower and costs more. | **1:** Este hilo estuvo en reposo más tiempo que su caché del prompt, así que tu próximo mensaje vuelve a procesar `{n}` token, lo que es más lento y cuesta más.<br>**1000000, 0, 2, 3:** Este hilo estuvo en reposo más tiempo que su caché del prompt, así que tu próximo mensaje vuelve a procesar los `{n}` tokens, lo que es más lento y cuesta más. |
| This thread sat idle past its prompt cache, so your next message re-processes all `{n}`k tokens, which is slower and costs more. | Este hilo estuvo en reposo más tiempo que su caché del prompt, así que tu próximo mensaje vuelve a procesar los `{n}`k tokens, lo que es más lento y cuesta más. |
| This thread sat idle past its prompt cache, so your next message re-processes all `{n}`m tokens, which is slower and costs more. | Este hilo estuvo en reposo más tiempo que su caché del prompt, así que tu próximo mensaje vuelve a procesar los `{n}`m tokens, lo que es más lento y cuesta más. |
| Asked by the agent through `{name}` | Pregunta del agente a través de `{name}` |
| Requested by `{name}` | Solicitado por `{name}` |
| Loading the `{name}` form | Cargando el formulario de `{name}` |
| Waiting for `{name}` to load. | Esperando a que cargue `{name}`. |
| `{name}` didn't load. | `{name}` no se cargó. |
| Show `{name}` with | Mostrar `{name}` con |
| Collapse workflow `{name}` | Contraer el flujo de trabajo «`{name}`» |
| Workflow: `{name}` | Flujo de trabajo: `{name}` |
| Workflow controls: `{name}` | Controles del flujo de trabajo «`{name}`» |
| Open workflow `{name}` in side panel | Abrir el flujo de trabajo «`{name}`» en el panel lateral |
| Collapse `{n}` workflow<br>Collapse `{n}` workflows | **1:** Contraer `{n}` flujo de trabajo<br>**1000000, 0, 2, 3:** Contraer `{n}` flujos de trabajo |
| `{n}` workflow running. Show all<br>`{n}` workflows running. Show all | **1:** `{n}` flujo de trabajo en curso. Mostrar todos<br>**1000000, 0, 2, 3:** `{n}` flujos de trabajo en curso. Mostrar todos |
| `{n}`/`{n2}` agents | **1:** `{n}`/`{n2}` agente<br>**1000000, 0, 2, 3:** `{n}`/`{n2}` agentes |
| Background agent: `{name}` | Agente en segundo plano: `{name}` |
| Background agent: `{name}` · Model `{name2}` | Agente en segundo plano: `{name}` · Modelo `{name2}` |
| Background command: `{name}` | Comando en segundo plano: `{name}` |
| Background script: `{name}` | Script en segundo plano: `{name}` |
| Stop background agent: `{name}` | Detener el agente en segundo plano: `{name}` |
| Stop background command: `{name}` | Detener el comando en segundo plano: `{name}` |
| Stop background script: `{name}` | Detener el script en segundo plano: `{name}` |
| What `{name}` is doing | Qué está haciendo `{name}` |
| Model: `{name}` | Modelo: `{name}` |
| To-do list: `{n}` of `{n2}` item complete<br>To-do list: `{n}` of `{n2}` items complete | **1:** Lista de tareas: `{n}` de `{n2}` elemento completado<br>**1000000, 0, 2, 3:** Lista de tareas: `{n}` de `{n2}` elementos completados |
| `{n}`/`{n2}` complete | **1:** `{n}`/`{n2}` completado<br>**1000000, 0, 2, 3:** `{n}`/`{n2}` completados |
| `{n}`/`{n2}` steps done | **1:** `{n}`/`{n2}` paso hecho<br>**1000000, 0, 2, 3:** `{n}`/`{n2}` pasos hechos |
| Retry failed turn from {label} | Reintentar turno fallido de {label} |
| Scheduled for {label} | Envío: {label} |
| Scheduled for Tomorrow `{name}` | Envío: mañana, `{name}` |
| Held by `{name}` · {message} | Retenido por `{name}` · {message} |
| Waiting for `{name}` to be ready | Esperando a que `{name}` esté listo |
| Ownership changed for `{n}` thread<br>Ownership changed for `{n}` threads | **1:** Cambió la propiedad de `{n}` hilo<br>**1000000, 0, 2, 3:** Cambió la propiedad de `{n}` hilos |
| Show `{n}` more line<br>Show `{n}` more lines | **1:** Mostrar `{n}` línea más<br>**1000000, 0, 2, 3:** Mostrar `{n}` líneas más |
| Preview of `{n}` character. The full output loads when this finishes.<br>Preview of `{n}` characters. The full output loads when this finishes. | **1:** Vista previa de `{n}` carácter. La salida completa se cargará cuando esto termine.<br>**1000000, 0, 2, 3:** Vista previa de `{n}` caracteres. La salida completa se cargará cuando esto termine. |
| Preview of `{n}` character. The full output exceeds the detail response limit.<br>Preview of `{n}` characters. The full output exceeds the detail response limit. | **1:** Vista previa de `{n}` carácter. La salida completa supera el límite de la respuesta de detalle.<br>**1000000, 0, 2, 3:** Vista previa de `{n}` caracteres. La salida completa supera el límite de la respuesta de detalle. |
| Preview of `{n}` character. The full output is no longer available because its retention period ended.<br>Preview of `{n}` characters. The full output is no longer available because its retention period ended. | **1:** Vista previa de `{n}` carácter. La salida completa ya no está disponible porque terminó su período de retención.<br>**1000000, 0, 2, 3:** Vista previa de `{n}` caracteres. La salida completa ya no está disponible porque terminó su período de retención. |
| Loading the full output (`{n}` character)…<br>Loading the full output (`{n}` characters)… | **1:** Cargando la salida completa (`{n}` carácter)…<br>**1000000, 0, 2, 3:** Cargando la salida completa (`{n}` caracteres)… |
| Failed to load the full output (`{n}` character).<br>Failed to load the full output (`{n}` characters). | **1:** No se pudo cargar la salida completa (`{n}` carácter).<br>**1000000, 0, 2, 3:** No se pudo cargar la salida completa (`{n}` caracteres). |
| `{n}` character<br>`{n}` characters | **1:** `{n}` carácter<br>**1000000, 0, 2, 3:** `{n}` caracteres |
| Generated image: `{name}` | Imagen generada: `{name}` |
| Viewed image: `{name}` | Imagen vista: `{name}` |
| Open image preview: `{name}` | Abrir la vista previa de la imagen: `{name}` |
| Open `{name}` in full screen preview | Abrir `{name}` en vista previa a pantalla completa |
| Copy path for `{name}` | Copiar la ruta de `{name}` |
| Open `{name}` in editor | Abrir `{name}` en el editor |
| `{name}` has no changes to expand | `{name}` no tiene cambios que expandir |
| `{name}` image preview | Vista previa de la imagen `{name}` |
| Open in editor (`{name}`) | Abrir en el editor (`{name}`) |
| detached `{name}` | `{name}` separado |
| `{name}` (empty) | `{name}` (vacía) |
| Unknown checkout: {message} | Copia de trabajo desconocida: {message} |
| Could not load models for `{name}`. | No se pudieron cargar los modelos de `{name}`. |
| `{name}` (current thread) | `{name}` (hilo actual) |
| Provider, model and reasoning (`{name}`) | Proveedor, modelo y razonamiento (`{name}`) |
| Turn on {label} to use this model | Activa «{label}» para usar este modelo |
| Turn off {label} to use this model | Desactiva «{label}» para usar este modelo |
| Not available with {label} set to {label2} | No disponible con «{label}» en {label2} |
| Microphone `{n}` | Micrófono `{n}` |
| Attachment only (`{n}` file)<br>Attachment only (`{n}` files) | **1:** Solo adjunto (`{n}` archivo)<br>**1000000, 0, 2, 3:** Solo adjuntos (`{n}` archivos) |
| Attachment only (`{name}`) | Solo adjunto (`{name}`) |
| Failed to attach: `{name}` | No se pudo adjuntar: `{name}` |
| Failed to attach `{name}`: {message} | No se pudo adjuntar `{name}`: {message} |
| Question `{n}` answer | Respuesta a la pregunta `{n}` |
| Filter and sort: {label}, {label2} | Filtro y orden: {label}, {label2} |
| Filter and sort: {label}, {label2}, ascending | Filtro y orden: {label}, {label2}, ascendente |
| Filter and sort: {label}, {label2}, descending | Filtro y orden: {label}, {label2}, descendente |
| {label}, ascending. Sort descending | {label}, ascendente. Ordenar de forma descendente |
| {label}, descending. Sort ascending | {label}, descendente. Ordenar de forma ascendente |
| Use `{name}`+Enter to open in split. Use Escape to return to commands. | Usa `{name}`+Intro para abrir en división. Usa Escape para volver a los comandos. |
| {label} (Esc) | {label} (Esc) |
| Thread details: `{name}` | Detalles del hilo: `{name}` |
| Thread: `{name}` | Hilo: `{name}` |
| `{n}`+ results | `{n}`+ resultados |
| A compatible update to `{name}` is still available. Retry when you’re ready. | Sigue disponible una actualización compatible a `{name}`. Vuelve a intentarlo cuando quieras. |
| Abandon only if `{name}` isn't running the server. If it already took over, two servers will run with the same data. | Abandona el traslado solo si el servidor no se está ejecutando en `{name}`. Si el traslado ya terminó allí, dos servidores se ejecutarán con los mismos datos. |
| Actions for `{n}` threads | Acciones de `{n}` hilos |
| All `{n}` machines are offline. | Las `{n}` máquinas están sin conexión. |
| Allow Full Disk Access for `{name}` | Permitir acceso total al disco para `{name}` |
| Already installed for use outside bb at `{name}`, by npm. | Ya instalada con npm para usarla fuera de bb en `{name}`. |
| Also listed in `{name}` | También aparece en `{name}` |
| Also published in `{name}` | También publicado en `{name}` |
| Another bb at `{name}` comes first on your PATH. Remove it to install this one. | Otro bb en `{name}` va antes en tu PATH. Quítalo para instalar este. |
| Another plugin with the ID “`{name}`” is installed from `{name2}`. Remove it to install this one. | Otro plugin con el ID «`{name}`» está instalado desde `{name2}`. Quítalo para instalar este. |
| Browse {label} plugins | Ver plugins de la categoría «{label}» |
| Browse to the project folder on `{name}`, or edit the path directly. | Busca la carpeta del proyecto en `{name}` o edita la ruta directamente. |
| Can't import from `{name}` | No se puede importar desde `{name}` |
| Can't reach `{name}`. Make sure bb is running there, then retry. | No se puede conectar con `{name}`. Asegúrate de que bb se esté ejecutando allí y vuelve a intentarlo. |
| Cancel signing in to `{name}` | Cancelar el inicio de sesión en `{name}` |
| Category: {label} | Categoría: {label} |
| Changelog for bb `{name}` | Novedades de bb `{name}` |
| Check `{name}`'s CLIs again | Volver a comprobar las CLI de `{name}` |
| Chooses `{name}` (from bb). | Elige `{name}` (de bb). |
| Chooses `{name}` (`{name2}`). | Elige `{name}` (`{name2}`). |
| Chooses `{name}`. | Elige `{name}`. |
| Cleanup retried for `{name}` | Limpieza reintentada en `{name}` |
| Collapse finished `{name}` turns | Contraer turnos terminados de `{name}` |
| Copy plugin path: `{name}` | Copiar ruta del plugin: `{name}` |
| Could not read `{name}`'s cookies. | No se pudieron leer las cookies de `{name}`. |
| Couldn't change the permission limit for `{name}`. | No se pudo cambiar el límite de permisos de `{name}`. |
| Couldn't change the settings for `{name}`. | No se pudieron cambiar los ajustes de `{name}`. |
| Couldn't check `{name}`. | No se pudo comprobar `{name}`. |
| Couldn't confirm the switch to `{name}` | No se pudo confirmar el cambio a `{name}` |
| Couldn't delete the old server copy on `{name}`. | No se pudo eliminar la copia antigua del servidor en `{name}`. |
| Couldn't move the server to `{name}` | No se pudo trasladar el servidor a `{name}` |
| Couldn't remove `{name}`. | No se pudo quitar `{name}`. |
| Default shortcut for {label} | Atajo por defecto de «{label}» |
| Default shortcuts for {label} | Atajos por defecto de «{label}» |
| Deleted the old server copy on `{name}` | Copia antigua del servidor eliminada en `{name}` |
| Deleting `{name}` removes the project and every thread in it, including archived ones. Checkouts stay on disk. | Eliminar «`{name}`» quita el proyecto y todos sus hilos, también los archivados. Las copias de trabajo se quedan en el disco. |
| Disabling `{name}` failed | No se pudo desactivar `{name}` |
| Enabling `{name}` failed | No se pudo activar `{name}` |
| Enter an absolute WSL path on `{name}` to the project folder, such as /home/me/repo or /mnt/c/... | Introduce una ruta absoluta de WSL a la carpeta del proyecto en `{name}`, como /home/me/repo o /mnt/c/... |
| Enter an absolute Windows path on `{name}` to the project folder, such as C:\\Users\\me\\repo. | Introduce una ruta absoluta de Windows a la carpeta del proyecto en `{name}`, como C:\\Users\\me\\repo. |
| Enter an absolute path on `{name}` to the project folder. | Introduce una ruta absoluta a la carpeta del proyecto en `{name}`. |
| Every machine and app is switching over to `{name}`. The move can't be cancelled now. | Todas las máquinas y apps están cambiando a `{name}`. Ya no se puede cancelar el traslado. |
| Every thread in `{name}` on `{name2}` can read and write this folder. Pick a folder outside the project's checkout. | Todos los hilos de «`{name}`» en `{name2}` pueden leer y escribir en esta carpeta. Elige una carpeta fuera de la copia de trabajo del proyecto. |
| Failed to update `{name}`. | No se pudo actualizar `{name}`. |
| Files named `{name}` | Archivos llamados `{name}` |
| Filter plugins by category: {label} | Filtrar plugins por categoría: {label} |
| From the `{name}` plugin. | Del plugin `{name}`. |
| Global value for `{name}` | Valor global de `{name}` |
| Global variable `{name}` | Variable global `{name}` |
| If `{name}` isn't running the server, abandon the move to keep the server here. If this server stops, run bb server unlock on this computer. | Si el servidor no se está ejecutando en `{name}`, abandona el traslado para mantener el servidor aquí. Si este servidor se detiene, ejecuta bb server unlock en este equipo. |
| Import `{n}` cookie<br>Import `{n}` cookies | **1:** Importar `{n}` cookie<br>**1000000, 0, 2, 3:** Importar `{n}` cookies |
| Imported `{n}` cookie from `{name}`<br>Imported `{n}` cookies from `{name}` | **1:** `{n}` cookie importada desde `{name}`<br>**1000000, 0, 2, 3:** `{n}` cookies importadas desde `{name}` |
| Install this `{name}` plugin from its listed npm package. | Instalar este plugin de `{name}` desde su paquete de npm publicado. |
| Install this `{name}` plugin from its listed source repository. | Instalar este plugin de `{name}` desde su repositorio de código publicado. |
| Installed at `{name}`, but its folder is not on your PATH. Add the folder to your PATH to use bb outside bb. | Instalada en `{name}`, pero su carpeta no está en tu PATH. Añade la carpeta a tu PATH para usar bb fuera de bb. |
| Installed at `{name}`. You can control bb from any terminal, and so can agents outside bb, such as Claude Code or Codex. | Instalada en `{name}`. Puedes controlar bb desde cualquier terminal, y también los agentes de fuera de bb, como Claude Code o Codex. |
| Installed the bb CLI skills on `{name}` | Habilidades de la CLI de bb instaladas en `{name}` |
| It isn’t compatible with this bb. `{name}` remains installed. | No es compatible con este bb. Se mantiene instalada la versión `{name}`. |
| Requires bb `{name}`, running bb is `{name2}`. `{name3}` remains installed. | Requiere bb `{name}`; el bb en ejecución es `{name2}`. Se mantiene instalada la versión `{name3}`. |
| Requires bb plugin SDK `{name}`, running SDK is `{name2}`. `{name3}` remains installed. | Requiere el SDK de plugins de bb `{name}`; el SDK en ejecución es `{name2}`. Se mantiene instalada la versión `{name3}`. |
| Declares invalid engines.bb range "`{name}`". `{name2}` remains installed. | Declara un rango de engines.bb no válido: "`{name}`". Se mantiene instalada la versión `{name2}`. |
| Declares invalid engines.bbPluginSdk range "`{name}`". `{name2}` remains installed. | Declara un rango de engines.bbPluginSdk no válido: "`{name}`". Se mantiene instalada la versión `{name2}`. |
| Kept as direct installs: `{name}` | Se mantienen como instalaciones directas: `{name}` |
| Last refresh failed: {message} | Falló la última actualización: {message} |
| Line `{n}`: expected NAME=value. | Línea `{n}`: se esperaba NAME=value. |
| Line `{n}`: unexpected text after closing quote. | Línea `{n}`: texto inesperado tras la comilla de cierre. |
| Line `{n}`: unterminated " quote. | Línea `{n}`: comilla " sin cerrar. |
| Line `{n}`: unterminated ' quote. | Línea `{n}`: comilla ' sin cerrar. |
| Marketplace to install `{name}` from | Marketplace desde el que instalar `{name}` |
| Moving server to `{name}` | Trasladando el servidor a `{name}` |
| Needs version `{name}` or newer | Necesita la versión `{name}` o posterior |
| No cookies were imported from `{name}` | No se importó ninguna cookie desde `{name}` |
| No old server copy was left on `{name}` | No quedaba ninguna copia antigua del servidor en `{name}` |
| Nothing to update across `{n}` plugins. | Nada que actualizar en los `{n}` plugins. |
| Plugin for {label} | Plugin para «{label}» |
| Remove "`{name}`" and all of its threads? This cannot be undone. | ¿Quitar «`{name}`» y todos sus hilos? No se puede deshacer. |
| Remove "`{name}`" from bb and delete its settings, secrets, stored files, and schedules? Its source files stay on disk. To move it to another directory, install the new path instead; that keeps its settings. | ¿Quitar «`{name}`» de bb y eliminar sus ajustes, secretos, archivos guardados y programaciones? Sus archivos de código se quedan en el disco. Para moverlo a otra carpeta, instala la nueva ruta; así se conservan sus ajustes. |
| Remove "`{name}`" from this project? This cannot be undone. | ¿Quitar «`{name}`» de este proyecto? No se puede deshacer. |
| Remove `{name}` approval | Quitar la aprobación de `{name}` |
| Retry failed updates on `{name}` | Reintentar las actualizaciones fallidas en `{name}` |
| Retry on `{name}` now | Reintentar ahora en `{name}` |
| Retry update to `{name}` | Reintentar la actualización a `{name}` |
| Retry `{name}` update to `{name2}` | Reintentar la actualización de `{name}` a `{name2}` |
| Retrying the update on `{name}` | Reintentando la actualización en `{name}` |
| Retrying the update on `{n}` machines | Reintentando la actualización en `{n}` máquinas |
| Review the update of `{name}` to `{name2}` | Revisar la actualización de `{name}` a `{name2}` |
| Revokes `{name}`'s access to this server. {label} | Revoca el acceso de `{name}` a este servidor. {label} |
| Run this command on `{name}` to bring it back online. It keeps the machine's projects, environments and history. | Ejecuta este comando en `{name}` para que vuelva a estar en línea. Conserva los proyectos, entornos e historial de la máquina. |
| Screenshot `{n}` of `{n2}` | Captura de pantalla `{n}` de `{n2}` |
| Server moved to `{name}` | Servidor trasladado a `{name}` |
| The bb machine on this computer added a bb at `{name}` that can run an older bb. Install replaces it with this one. | La máquina bb de este equipo añadió un bb en `{name}` que puede ejecutar un bb más antiguo. Instalar lo reemplaza por este. |
| The marketplace now lists `{name}`. It may include breaking changes, so bb won’t install it until you review it. | El marketplace ahora indica `{name}`. Puede incluir cambios incompatibles, así que bb no lo instalará hasta que lo revises. |
| The marketplace now lists `{name}`. Review it to change the range and update. | El marketplace ahora indica `{name}`. Revísalo para cambiar el rango y actualizar. |
| The new machine will connect to the bb server on `{name}`. Keep that computer on so the new machine can keep working. | La nueva máquina se conectará al servidor de bb en `{name}`. Mantén ese equipo encendido para que la nueva máquina pueda seguir trabajando. |
| The server keeps running here. If `{name}` took over anyway, stop the server there. | El servidor sigue funcionando aquí. Si el servidor se inició de todos modos en `{name}`, detenlo allí. |
| The server moved from `{name}` to `{name2}`. The old server data is still on `{name}`, locked so bb won't start a server from it. Keep it as a backup, or delete it once the new server works. | El servidor se trasladó de `{name}` a `{name2}`. Los datos antiguos del servidor siguen en `{name}`, bloqueados para que bb no inicie un servidor desde ellos. Consérvalos como copia de seguridad o elimínalos cuando el nuevo servidor funcione. |
| The server on `{name}` is starting. This page opens `{name2}` as soon as it answers. | El servidor en `{name}` se está iniciando. Esta página abrirá `{name2}` en cuanto responda. |
| The server on `{name}` is starting. This page reconnects as soon as it answers. | El servidor en `{name}` se está iniciando. Esta página se reconectará en cuanto responda. |
| The server restarted before the move to `{name}` finished, so nothing switched over. | El servidor se reinició antes de que terminara el traslado a `{name}`, así que no se cambió nada. |
| This computer, `{name}`, is your bb server. Add laptops or cloud machines that connect to it and run agents. Manage machines anytime in Settings \> Machines. | Este equipo, `{name}`, es tu servidor de bb. Añade portátiles o máquinas en la nube que se conecten a él y ejecuten agentes. Gestiona las máquinas cuando quieras en Ajustes \> Máquinas. |
| Uninstall "`{name}`" and delete its managed files, settings, secrets, stored files, and schedules? | ¿Desinstalar «`{name}`» y eliminar sus archivos gestionados, ajustes, secretos, archivos guardados y programaciones? |
| Update all `{n}` CLI tool<br>Update all `{n}` CLI tools | **1:** Actualizar `{n}` herramienta CLI<br>**1000000, 0, 2, 3:** Actualizar las `{n}` herramientas CLI |
| Update retry requested for `{name}` | Reintento de actualización solicitado para `{name}` |
| Update to `{name}` failed and was rolled back. | La actualización a `{name}` falló y se revirtió. |
| Updating bb on `{name}` | Actualizando bb en `{name}` |
| Updating `{n}` of `{n2}` | Actualizando `{n}` de `{n2}` |
| Value for variable `{n}` | Valor de la variable `{n}` |
| Variable name `{n}` | Nombre de la variable `{n}` |
| View `{name}` update log | Ver el registro de actualización de `{name}` |
| You, from `{name}` | Tú, desde `{name}` |
| bb couldn’t activate `{name}` and restored `{name2}`. | bb no pudo activar `{name}` y restauró `{name2}`. |
| bb `{name}` has no changelog in the app. | bb `{name}` no tiene novedades en la app. |
| {label} Nothing is ready, so bb falls back. | {label} No hay nada listo, así que bb usa la alternativa. |
| {label} Test failed: {message} | {label} Falló la prueba: {message} |
| {label} The `{name}` plugin is not loaded. | {label} El plugin `{name}` no está cargado. |
| {label} Using `{name}`. | {label} Se usa `{name}`. |
| {label} Using `{name}`. Test failed: {message} | {label} Se usa `{name}`. Falló la prueba: {message} |
| {message}. The last catalog bb validated is still in use. | {message}. Se sigue usando el último catálogo que validó bb. |
| `{n}` minutes | **1:** `{n}` minuto<br>**1000000, 0, 2, 3:** `{n}` minutos |
| `{n}` new commit on main<br>`{n}` new commits on main | **1:** `{n}` commit nuevo en main<br>**1000000, 0, 2, 3:** `{n}` commits nuevos en main |
| `{n}` of `{n2}` machines | **1:** `{n}` de `{n2}` máquina<br>**1000000, 0, 2, 3:** `{n}` de `{n2}` máquinas |
| `{n}` other machines have nothing to update | Otras `{n}` máquinas no tienen nada que actualizar |
| `{n}` skipped | **1:** `{n}` omitida<br>**1000000, 0, 2, 3:** `{n}` omitidas |
| `{n}` skipped (`{name}`) | **1:** `{n}` omitida (`{name}`)<br>**1000000, 0, 2, 3:** `{n}` omitidas (`{name}`) |
| `{n}` skipped (`{name}` and `{name2}`) | `{n}` omitidas (`{name}` y `{name2}`) |
| `{n}` skipped (`{name}` and `{n2}` more) | `{n}` omitidas (`{name}` y `{n2}` más) |
| `{n}` unarchived threads on this machine: | `{n}` hilos no archivados en esta máquina: |
| `{n}` variable found.<br>`{n}` variables found. | **1:** `{n}` variable encontrada.<br>**1000000, 0, 2, 3:** `{n}` variables encontradas. |
| `{name}` (from bb) | `{name}` (de bb) |
| `{name}` (listed by the marketplace) | `{name}` (según el marketplace) |
| `{name}` (tags `{name2}`vX.Y.Z) | `{name}` (etiquetas `{name2}`vX.Y.Z) |
| `{name}` authorization code | Código de autorización de `{name}` |
| `{name}` didn't confirm that it took over, so this server stays up but read-only. bb keeps checking and finishes the move as soon as `{name}` answers. | `{name}` no confirmó que tomara el control, así que este servidor sigue activo pero en solo lectura. bb sigue comprobando y terminará el traslado en cuanto `{name}` responda. |
| `{name}` is available outside the version range `{name2}` this plugin follows. | `{name}` está disponible fuera del rango de versiones `{name2}` que sigue este plugin. |
| `{name}` is switching over to the new server. This page opens it as soon as it's ready. | `{name}` está cambiando al nuevo servidor. Esta página lo abrirá en cuanto esté listo. |
| `{name}` isn’t compatible with this bb | `{name}` no es compatible con este bb |
| `{name}` isn’t compatible with this bb. | `{name}` no es compatible con este bb. |
| `{name}` screenshot `{n}` | `{name}`: captura de pantalla `{n}` |
| `{name}` setup log copied | Registro de instalación de `{name}` copiado |
| `{name}` · `{n}` cookie imported<br>`{name}` · `{n}` cookies imported | **1:** `{name}` · `{n}` cookie importada<br>**1000000, 0, 2, 3:** `{name}` · `{n}` cookies importadas |
| `{name}` — Previous version and data restored. | `{name}`: se restauraron la versión anterior y los datos. |
| `{name}` — already installed | `{name}`: ya instalada |
| `{name}`'s GitHub avatar | Avatar de GitHub de `{name}` |
| `{name}`'s avatar | Avatar de `{name}` |
| `{name}`, automatically | `{name}`, automáticamente |
| · subdirectory `{name}` | · subdirectorio `{name}` |
| {label} Test: “`{name}`” from `{name2}` in `{n}` ms. | {label} Prueba: «`{name}`» de `{name2}` en `{n}` ms. |
| {label} Using `{name}`. Test: “`{name2}`” from `{name3}` in `{n}` ms. | {label} Se usa `{name}`. Prueba: «`{name2}`» de `{name3}` en `{n}` ms. |
| {label} Nothing is ready, so bb falls back. Test failed: {message} | {label} No hay nada listo, así que bb usa la alternativa. Falló la prueba: {message} |
| {label} The `{name}` plugin is not loaded. Test failed: {message} | {label} El plugin `{name}` no está cargado. Falló la prueba: {message} |
| The server moved from `{name}` to `{name2}`. The old server data is still on `{name}`, locked so bb won't start a server from it. Keep it as a backup, or delete it once the new server works. `{name}` has to be online to delete it. | El servidor se trasladó de `{name}` a `{name2}`. Los datos antiguos del servidor siguen en `{name}`, bloqueados para que bb no inicie un servidor desde ellos. Consérvalos como copia de seguridad o elimínalos cuando el nuevo servidor funcione. Para eliminarlos, `{name}` tiene que estar en línea. |
| Plugin for `{name}` code blocks | Plugin para bloques de código `{name}` |
| Plugin for .`{name}` files | Plugin para archivos .`{name}` |
| Address and search bar (`{name}`) | Barra de direcciones y búsqueda (`{name}`) |
| Find in page (`{name}`) | Buscar en la página (`{name}`) |
| The browser could not reach `{name}`. Start the server, then reload. | El navegador no pudo acceder a `{name}`. Inicia el servidor y vuelve a cargar. |
| Toggle sidebar (`{name}`) | Mostrar/ocultar barra lateral (`{name}`) |
| BB request timed out after `{n}` seconds. | **1:** La solicitud a bb agotó el tiempo de espera tras `{n}` segundo.<br>**1000000, 0, 2, 3:** La solicitud a bb agotó el tiempo de espera tras `{n}` segundos. |
| BB request timed out after `{n}` ms. | La solicitud a bb agotó el tiempo de espera tras `{n}` ms. |
| Blocked by the "`{name}`" plugin: {message} | Bloqueado por el plugin «`{name}`»: {message} |
| {message} Disable that plugin to continue. | {message} Desactiva ese plugin para continuar. |
| Deleted `{n}` unused cached plugin version.<br>Deleted `{n}` unused cached plugin versions. | **1:** Se eliminó `{n}` versión de plugin en caché sin usar.<br>**1000000, 0, 2, 3:** Se eliminaron `{n}` versiones de plugins en caché sin usar. |
| Freed `{n}` B | **1:** `{n}` B liberado<br>**1000000, 0, 2, 3:** `{n}` B liberados |
| Freed `{n}` KB | **1:** `{n}` KB liberado<br>**1000000, 0, 2, 3:** `{n}` KB liberados |
| Freed `{n}` MB | **1:** `{n}` MB liberado<br>**1000000, 0, 2, 3:** `{n}` MB liberados |
| Freed `{n}` GB | **1:** `{n}` GB liberado<br>**1000000, 0, 2, 3:** `{n}` GB liberados |
| Failed to open target: HTTP `{n}` | No se pudo abrir la aplicación: HTTP `{n}` |
| Request failed with status `{n}` | La solicitud falló con el estado `{n}` |
| The clipboard image request failed with `{n}` | La solicitud de la imagen del portapapeles falló con `{n}` |
| Name must be `{n}` characters or fewer. | **1:** El nombre debe tener `{n}` carácter o menos.<br>**1000000, 0, 2, 3:** El nombre debe tener `{n}` caracteres o menos. |
| `{name}` (`{n}`MB) is too large to upload over this connection | `{name}` (`{n}` MB) es demasiado grande para subirlo con esta conexión |
| `{name}` is `{n}`MB, over the `{n2}`MB attachment limit | `{name}` ocupa `{n}` MB y supera el límite de adjuntos de `{n2}` MB |
| Applies to `{n}` thread with a parent<br>Applies to `{n}` threads with a parent | **1:** Se aplica a `{n}` hilo con padre<br>**1000000, 0, 2, 3:** Se aplica a `{n}` hilos con padre |
| Updates once no thread has run for `{n}` minute<br>Updates once no thread has run for `{n}` minutes | **1:** Se actualiza cuando ningún hilo se haya ejecutado durante `{n}` minuto<br>**1000000, 0, 2, 3:** Se actualiza cuando ningún hilo se haya ejecutado durante `{n}` minutos |
| Updates once no thread has run for `{n}` minute (`{n2}` running)<br>Updates once no thread has run for `{n}` minutes (`{n2}` running) | Se actualiza cuando ningún hilo se haya ejecutado durante `{n}` min (`{n2}` en curso) |
| `{n}` threads are running. Updating restarts bb and interrupts them. | **1:** Hay `{n}` hilo en curso. La actualización reinicia bb y lo interrumpe.<br>**1000000, 0, 2, 3:** Hay `{n}` hilos en curso. La actualización reinicia bb y los interrumpe. |
| `{n}` threads are running. Updating restarts bb, and they resume after the update. | **1:** Hay `{n}` hilo en curso. La actualización reinicia bb y el hilo se reanuda después.<br>**1000000, 0, 2, 3:** Hay `{n}` hilos en curso. La actualización reinicia bb y los hilos se reanudan después. |
| `{name}` (`{name2}`) stopped working, so bb drew the {label} header instead. | `{name}` (`{name2}`) dejó de funcionar, así que bb mostró en su lugar la cabecera «{label}». |
| `{name}` (`{name2}`) stopped working, so bb drew {label} instead. | `{name}` (`{name2}`) dejó de funcionar, así que bb mostró «{label}» en su lugar. |
| The `{name}` plugin's thread list stopped working. | La lista de hilos del plugin `{name}` dejó de funcionar. |
| The `{name}` plugin's thread list stopped working; showing {label} until you reload it. | La lista de hilos del plugin `{name}` dejó de funcionar; se muestra «{label}» hasta que la recargues. |
| The `{name}` plugin's composer stopped working. | El cuadro de mensaje del plugin `{name}` dejó de funcionar. |
| The `{name}` plugin's composer stopped working; showing {label} until you reload it. | El cuadro de mensaje del plugin `{name}` dejó de funcionar; se muestra «{label}» hasta que lo recargues. |
| Command exited with code `{n}` | El comando terminó con el código `{n}` |
| Command exited after signal `{name}` | El comando terminó por la señal `{name}` |
| Couldn't set up `{name}` on `{name2}`. | No se pudo configurar `{name}` en `{name2}`. |
| That folder no longer exists on `{name}`. | Esa carpeta ya no existe en `{name}`. |
| Use an existing folder on `{name}` | Usar una carpeta existente en `{name}` |
| `{name}` doesn't have this project yet. Pick how to get it there — this happens once. | `{name}` aún no tiene este proyecto. Elige cómo llevarlo allí; solo se hace una vez. |
| `{name}` doesn't have this project yet. Point at the project folder on `{name}` — this happens once. | `{name}` aún no tiene este proyecto. Indica la carpeta del proyecto en `{name}`; solo se hace una vez. |
| Show threads under `{name}` | Mostrar los hilos de «`{name}`» |
| Hide threads under `{name}` | Ocultar los hilos de «`{name}`» |
| Needs update · daemon protocol `{n}` · server protocol 297 | Requiere actualización · protocolo del daemon `{n}` · protocolo del servidor 297 |
| `{name}` has no model to use yet | `{name}` aún no tiene ningún modelo que usar |
| `{name}` input control crashed. | Falló el control de entrada de `{name}`. |
| `{name}` needs its plugin's control | `{name}` necesita el control de su plugin |
| `{name}` needs its plugin's control. | `{name}` necesita el control de su plugin. |
| Choose at least `{n}` options. | **1:** Elige al menos `{n}` opción.<br>**1000000, 0, 2, 3:** Elige al menos `{n}` opciones. |
| Choose at most `{n}` options. | **1:** Elige como máximo `{n}` opción.<br>**1000000, 0, 2, 3:** Elige como máximo `{n}` opciones. |
| Enter at least `{n}` characters. | **1:** Escribe al menos `{n}` carácter.<br>**1000000, 0, 2, 3:** Escribe al menos `{n}` caracteres. |
| Enter at most `{n}` characters. | **1:** Escribe como máximo `{n}` carácter.<br>**1000000, 0, 2, 3:** Escribe como máximo `{n}` caracteres. |
| Enter a value of at least `{n}`. | Escribe un valor de al menos `{n}`. |
| Enter a value of at most `{n}`. | Escribe un valor de como máximo `{n}`. |
| Source: `{n}` selected | **1:** Origen: `{n}` seleccionado<br>**1000000, 0, 2, 3:** Origen: `{n}` seleccionados |
| `{n}` updates available | **1:** `{n}` actualización disponible<br>**1000000, 0, 2, 3:** `{n}` actualizaciones disponibles |
| Enter a value of at least -`{n}`. | Escribe un valor de al menos -`{n}`. |
| Enter a value of at most -`{n}`. | Escribe un valor de como máximo -`{n}`. |
| Last used `{n}`m ago | Último uso: hace `{n}` min |
| Last used `{n}`h ago | Último uso: hace `{n}` h |
| Last used `{n}`d ago | Último uso: hace `{n}` d |
| Last moved `{n}`m ago | Último movimiento: hace `{n}` min |
| Last moved `{n}`h ago | Último movimiento: hace `{n}` h |
| Last moved `{n}`d ago | Último movimiento: hace `{n}` d |
| Last moved `{n}`m ago · `{n2}` moving | Último movimiento: hace `{n}` min · en curso: `{n2}` |
| Last moved `{n}`h ago · `{n2}` moving | Último movimiento: hace `{n}` h · en curso: `{n2}` |
| Last moved `{n}`d ago · `{n2}` moving | Último movimiento: hace `{n}` d · en curso: `{n2}` |
| scanned `{n}`m ago | analizado hace `{n}` min |
| scanned `{n}`h ago | analizado hace `{n}` h |
| scanned `{n}`d ago | analizado hace `{n}` d |
| Offline · last seen `{n}`m ago | Sin conexión · última conexión hace `{n}` min |
| Offline · last seen `{n}`h ago | Sin conexión · última conexión hace `{n}` h |
| Offline · last seen `{n}`d ago | Sin conexión · última conexión hace `{n}` d |
| Last moved just now · `{n}` moving | Último movimiento: hace un momento · en curso: `{n}` |
| `{n}` KB | `{n}` KB |
| `{n}` MB | `{n}` MB |
| `{n}` GB | `{n}` GB |
| `{n}` TB | `{n}` TB |
| `{n}` B free | **1:** `{n}` B libre<br>**1000000, 0, 2, 3:** `{n}` B libres |
| `{n}` KB free | **1:** `{n}` KB libre<br>**1000000, 0, 2, 3:** `{n}` KB libres |
| `{n}` MB free | **1:** `{n}` MB libre<br>**1000000, 0, 2, 3:** `{n}` MB libres |
| `{n}` GB free | **1:** `{n}` GB libre<br>**1000000, 0, 2, 3:** `{n}` GB libres |
| `{n}` TB free | **1:** `{n}` TB libre<br>**1000000, 0, 2, 3:** `{n}` TB libres |
| `{n}` B freed | **1:** `{n}` B liberado<br>**1000000, 0, 2, 3:** `{n}` B liberados |
| `{n}` KB freed | **1:** `{n}` KB liberado<br>**1000000, 0, 2, 3:** `{n}` KB liberados |
| `{n}` MB freed | **1:** `{n}` MB liberado<br>**1000000, 0, 2, 3:** `{n}` MB liberados |
| `{n}` GB freed | **1:** `{n}` GB liberado<br>**1000000, 0, 2, 3:** `{n}` GB liberados |
| `{n}` TB freed | **1:** `{n}` TB liberado<br>**1000000, 0, 2, 3:** `{n}` TB liberados |
| `{n}` B in `{n2}` thread<br>`{n}` B in `{n2}` threads | **1:** `{n}` B en `{n2}` hilo<br>**1000000, 0, 2, 3:** `{n}` B en `{n2}` hilos |
| `{n}` KB in `{n2}` thread<br>`{n}` KB in `{n2}` threads | **1:** `{n}` KB en `{n2}` hilo<br>**1000000, 0, 2, 3:** `{n}` KB en `{n2}` hilos |
| `{n}` MB in `{n2}` thread<br>`{n}` MB in `{n2}` threads | **1:** `{n}` MB en `{n2}` hilo<br>**1000000, 0, 2, 3:** `{n}` MB en `{n2}` hilos |
| `{n}` GB in `{n2}` thread<br>`{n}` GB in `{n2}` threads | **1:** `{n}` GB en `{n2}` hilo<br>**1000000, 0, 2, 3:** `{n}` GB en `{n2}` hilos |
| `{n}` TB in `{n2}` thread<br>`{n}` TB in `{n2}` threads | **1:** `{n}` TB en `{n2}` hilo<br>**1000000, 0, 2, 3:** `{n}` TB en `{n2}` hilos |
| `{n}` B in `{n2}` dev instance<br>`{n}` B in `{n2}` dev instances | **1:** `{n}` B en `{n2}` instancia de dev<br>**1000000, 0, 2, 3:** `{n}` B en `{n2}` instancias de dev |
| `{n}` KB in `{n2}` dev instance<br>`{n}` KB in `{n2}` dev instances | **1:** `{n}` KB en `{n2}` instancia de dev<br>**1000000, 0, 2, 3:** `{n}` KB en `{n2}` instancias de dev |
| `{n}` MB in `{n2}` dev instance<br>`{n}` MB in `{n2}` dev instances | **1:** `{n}` MB en `{n2}` instancia de dev<br>**1000000, 0, 2, 3:** `{n}` MB en `{n2}` instancias de dev |
| `{n}` GB in `{n2}` dev instance<br>`{n}` GB in `{n2}` dev instances | **1:** `{n}` GB en `{n2}` instancia de dev<br>**1000000, 0, 2, 3:** `{n}` GB en `{n2}` instancias de dev |
| `{n}` TB in `{n2}` dev instance<br>`{n}` TB in `{n2}` dev instances | **1:** `{n}` TB en `{n2}` instancia de dev<br>**1000000, 0, 2, 3:** `{n}` TB en `{n2}` instancias de dev |
| Moved `{n}`m ago · `{n2}` B | Movido hace `{n}` min · `{n2}` B |
| Moved `{n}`h ago · `{n2}` B | Movido hace `{n}` h · `{n2}` B |
| Moved `{n}`d ago · `{n2}` B | Movido hace `{n}` d · `{n2}` B |
| Moved just now · `{n}` B | Movido hace un momento · `{n}` B |
| `{n}` thread · `{n2}` B<br>`{n}` threads · `{n2}` B | Hilos: `{n}` · `{n2}` B |
| `{n}` match · `{n2}` B<br>`{n}` matches · `{n2}` B | Coincidencias: `{n}` · `{n2}` B |
| Moved `{n}`m ago · `{n2}` KB | Movido hace `{n}` min · `{n2}` KB |
| Moved `{n}`h ago · `{n2}` KB | Movido hace `{n}` h · `{n2}` KB |
| Moved `{n}`d ago · `{n2}` KB | Movido hace `{n}` d · `{n2}` KB |
| Moved just now · `{n}` KB | Movido hace un momento · `{n}` KB |
| `{n}` thread · `{n2}` KB<br>`{n}` threads · `{n2}` KB | Hilos: `{n}` · `{n2}` KB |
| `{n}` match · `{n2}` KB<br>`{n}` matches · `{n2}` KB | Coincidencias: `{n}` · `{n2}` KB |
| Moved `{n}`m ago · `{n2}` MB | Movido hace `{n}` min · `{n2}` MB |
| Moved `{n}`h ago · `{n2}` MB | Movido hace `{n}` h · `{n2}` MB |
| Moved `{n}`d ago · `{n2}` MB | Movido hace `{n}` d · `{n2}` MB |
| Moved just now · `{n}` MB | Movido hace un momento · `{n}` MB |
| `{n}` thread · `{n2}` MB<br>`{n}` threads · `{n2}` MB | Hilos: `{n}` · `{n2}` MB |
| `{n}` match · `{n2}` MB<br>`{n}` matches · `{n2}` MB | Coincidencias: `{n}` · `{n2}` MB |
| Moved `{n}`m ago · `{n2}` GB | Movido hace `{n}` min · `{n2}` GB |
| Moved `{n}`h ago · `{n2}` GB | Movido hace `{n}` h · `{n2}` GB |
| Moved `{n}`d ago · `{n2}` GB | Movido hace `{n}` d · `{n2}` GB |
| Moved just now · `{n}` GB | Movido hace un momento · `{n}` GB |
| `{n}` thread · `{n2}` GB<br>`{n}` threads · `{n2}` GB | Hilos: `{n}` · `{n2}` GB |
| `{n}` match · `{n2}` GB<br>`{n}` matches · `{n2}` GB | Coincidencias: `{n}` · `{n2}` GB |
| Moved `{n}`m ago · `{n2}` TB | Movido hace `{n}` min · `{n2}` TB |
| Moved `{n}`h ago · `{n2}` TB | Movido hace `{n}` h · `{n2}` TB |
| Moved `{n}`d ago · `{n2}` TB | Movido hace `{n}` d · `{n2}` TB |
| Moved just now · `{n}` TB | Movido hace un momento · `{n}` TB |
| `{n}` thread · `{n2}` TB<br>`{n}` threads · `{n2}` TB | Hilos: `{n}` · `{n2}` TB |
| `{n}` match · `{n2}` TB<br>`{n}` matches · `{n2}` TB | Coincidencias: `{n}` · `{n2}` TB |
| `{n}` day<br>`{n}` days | **1:** `{n}` día<br>**1000000, 0, 2, 3:** `{n}` días |
| `{n}` week<br>`{n}` weeks | **1:** `{n}` semana<br>**1000000, 0, 2, 3:** `{n}` semanas |
| `{n}` year<br>`{n}` years | **1:** `{n}` año<br>**1000000, 0, 2, 3:** `{n}` años |
| `{n}` worktree<br>`{n}` worktrees | **1:** `{n}` worktree<br>**1000000, 0, 2, 3:** `{n}` worktrees |
| `{n}` instance<br>`{n}` instances | **1:** `{n}` instancia<br>**1000000, 0, 2, 3:** `{n}` instancias |
| `{n}` development instance<br>`{n}` development instances | **1:** `{n}` instancia de desarrollo<br>**1000000, 0, 2, 3:** `{n}` instancias de desarrollo |
| `{n}` uncommitted change<br>`{n}` uncommitted changes | **1:** `{n}` cambio sin commit<br>**1000000, 0, 2, 3:** `{n}` cambios sin commit |
| `{n}` commit on no branch<br>`{n}` commits on no branch | **1:** `{n}` commit fuera de toda rama<br>**1000000, 0, 2, 3:** `{n}` commits fuera de toda rama |
| `{n}` uncommitted change · `{n2}` commit on no branch<br>`{n}` uncommitted change · `{n2}` commits on no branch<br>`{n}` uncommitted changes · `{n2}` commit on no branch<br>`{n}` uncommitted changes · `{n2}` commits on no branch | Cambios sin commit: `{n}` · commits fuera de toda rama: `{n2}` |
| Remove `{n}` checkout<br>Remove `{n}` checkouts | **1:** Quitar `{n}` copia de trabajo<br>**1000000, 0, 2, 3:** Quitar `{n}` copias de trabajo |
| Remove `{n}` worktree<br>Remove `{n}` worktrees | **1:** Quitar `{n}` worktree<br>**1000000, 0, 2, 3:** Quitar `{n}` worktrees |
| Remove all `{n}` | Quitar todo (`{n}`) |
| Keep the `{n}` with changes | Mantener con cambios (`{n}`) |
| `{n}` storage action completed<br>`{n}` storage actions completed | **1:** `{n}` acción de almacenamiento completada<br>**1000000, 0, 2, 3:** `{n}` acciones de almacenamiento completadas |
| `{n}` instance deleted<br>`{n}` instances deleted | **1:** `{n}` instancia eliminada<br>**1000000, 0, 2, 3:** `{n}` instancias eliminadas |
| `{n}` instance removed · {label} freed<br>`{n}` instances removed · {label} freed | **1:** `{n}` instancia quitada · espacio liberado: {label}<br>**1000000, 0, 2, 3:** `{n}` instancias quitadas · espacio liberado: {label} |
| Last checked {label} · `{n}` archived · `{n2}` moved to cold storage · `{n3}` deleted | Última revisión: {label} · archivados: `{n}` · movidos al almacenamiento en frío: `{n2}` · eliminados: `{n3}` |
| Last checked {label} · `{n}` archived · `{n2}` moved to cold storage · `{n3}` deleted · `{n4}` failed | Última revisión: {label} · archivados: `{n}` · movidos al almacenamiento en frío: `{n2}` · eliminados: `{n3}` · con error: `{n4}` |
| Nothing moved yet · `{n}` moving | Aún no se ha movido nada · en curso: `{n}` |
| Can’t be cleared: its `{name}` checkout belongs to an environment that is being kept open. Delete that environment first. | No se puede borrar: su copia de trabajo `{name}` pertenece a un entorno que se mantiene abierto. Elimina primero ese entorno. |
| Can’t be cleared: its `{name}` checkout is still used by “`{name2}`”. Archive or move that work first. | No se puede borrar: «`{name2}`» aún usa su copia de trabajo `{name}`. Archiva o mueve primero ese trabajo. |
| Can’t be cleared: its `{name}` checkout is still used by “`{name2}`” and `{n}` other thread. Archive or move that work first.<br>Can’t be cleared: its `{name}` checkout is still used by “`{name2}`” and `{n}` other threads. Archive or move that work first. | **1:** No se puede borrar: «`{name2}`» y `{n}` hilo más aún usan su copia de trabajo `{name}`. Archiva o mueve primero ese trabajo.<br>**1000000, 0, 2, 3:** No se puede borrar: «`{name2}`» y `{n}` hilos más aún usan su copia de trabajo `{name}`. Archiva o mueve primero ese trabajo. |
| Clear stored files of any size from `{n}` archived thread. Pinned and running threads are skipped. Conversations and uploaded attachments are kept.<br>Clear stored files of any size from `{n}` archived threads. Pinned and running threads are skipped. Conversations and uploaded attachments are kept. | **1:** Borra los archivos guardados de cualquier tamaño de `{n}` hilo archivado. Se omiten los hilos fijados y en ejecución. Se conservan las conversaciones y los adjuntos subidos.<br>**1000000, 0, 2, 3:** Borra los archivos guardados de cualquier tamaño de `{n}` hilos archivados. Se omiten los hilos fijados y en ejecución. Se conservan las conversaciones y los adjuntos subidos. |
| Delete files of 10 MB or more from `{n}` archived thread. Smaller files and conversation history will be kept. Pinned threads are skipped. This can’t be undone.<br>Delete files of 10 MB or more from `{n}` archived threads. Smaller files and conversation history will be kept. Pinned threads are skipped. This can’t be undone. | **1:** Elimina los archivos de 10 MB o más de `{n}` hilo archivado. Se conservarán los archivos más pequeños y el historial de la conversación. Se omiten los hilos fijados. No se puede deshacer.<br>**1000000, 0, 2, 3:** Elimina los archivos de 10 MB o más de `{n}` hilos archivados. Se conservarán los archivos más pequeños y el historial de la conversación. Se omiten los hilos fijados. No se puede deshacer. |
| Delete their databases, logs, and thread files. Source checkouts are kept. `{n}` dev server running at the last scan is stopped first. This can’t be undone.<br>Delete their databases, logs, and thread files. Source checkouts are kept. `{n}` dev servers running at the last scan are stopped first. This can’t be undone. | **1:** Elimina sus bases de datos, registros y archivos de hilos. Se conservan las copias del código fuente. Primero se detiene `{n}` servidor de desarrollo que estaba en ejecución en el último análisis. No se puede deshacer.<br>**1000000, 0, 2, 3:** Elimina sus bases de datos, registros y archivos de hilos. Se conservan las copias del código fuente. Primero se detienen `{n}` servidores de desarrollo que estaban en ejecución en el último análisis. No se puede deshacer. |
| Delete `{name}` from cold storage permanently | Eliminar «`{name}`» del almacenamiento en frío de forma permanente |
| Delete `{n}` large file ({label})?<br>Delete `{n}` large files ({label})? | **1:** ¿Eliminar `{n}` archivo grande ({label})?<br>**1000000, 0, 2, 3:** ¿Eliminar `{n}` archivos grandes ({label})? |
| Delete {label} of stored files from `{n}` archived thread on this machine. Conversations and uploaded attachments are kept. Pinned and running threads are skipped. This can’t be undone.<br>Delete {label} of stored files from `{n}` archived threads on this machine. Conversations and uploaded attachments are kept. Pinned and running threads are skipped. This can’t be undone. | **1:** Elimina {label} de archivos guardados de `{n}` hilo archivado en esta máquina. Se conservan las conversaciones y los adjuntos subidos. Se omiten los hilos fijados y en ejecución. No se puede deshacer.<br>**1000000, 0, 2, 3:** Elimina {label} de archivos guardados de `{n}` hilos archivados en esta máquina. Se conservan las conversaciones y los adjuntos subidos. Se omiten los hilos fijados y en ejecución. No se puede deshacer. |
| Free up {label} from archived threads | Libera {label} de hilos archivados |
| Kept because it has `{n}` uncommitted change<br>Kept because it has `{n}` uncommitted changes | **1:** Se conserva porque tiene `{n}` cambio sin commit<br>**1000000, 0, 2, 3:** Se conserva porque tiene `{n}` cambios sin commit |
| No threads in cold storage match “`{name}`”. | Ningún hilo del almacenamiento en frío coincide con «`{name}`». |
| Remove `{n}` leftover checkout ({label})?<br>Remove `{n}` leftover checkouts ({label})? | **1:** ¿Quitar `{n}` copia de trabajo sobrante ({label})?<br>**1000000, 0, 2, 3:** ¿Quitar `{n}` copias de trabajo sobrantes ({label})? |
| Remove `{n}` development instance ({label})?<br>Remove `{n}` development instances ({label})? | **1:** ¿Quitar `{n}` instancia de desarrollo ({label})?<br>**1000000, 0, 2, 3:** ¿Quitar `{n}` instancias de desarrollo ({label})? |
| Remove {label} of orphaned storage? | ¿Quitar {label} de almacenamiento huérfano? |
| Remove `{n}` worktree ({label})?<br>Remove `{n}` worktrees ({label})? | **1:** ¿Quitar `{n}` worktree ({label})?<br>**1000000, 0, 2, 3:** ¿Quitar `{n}` worktrees ({label})? |
| Remove `{n}` worktree not used in {label} ({label2})?<br>Remove `{n}` worktrees not used in {label} ({label2})? | **1:** ¿Quitar `{n}` worktree sin usar en {label} ({label2})?<br>**1000000, 0, 2, 3:** ¿Quitar `{n}` worktrees sin usar en {label} ({label2})? |
| Remove “`{name}`” anyway ({label})? | ¿Quitar «`{name}`» de todos modos ({label})? |
| Stop and remove “`{name}`” ({label})? | ¿Detener y quitar «`{name}`» ({label})? |
| `{n}` development instance in \~/.bb-dev whose source checkout no longer exists. Servers still running from them are stopped before removal.<br>`{n}` development instances in \~/.bb-dev whose source checkout no longer exists. Servers still running from them are stopped before removal. | **1:** `{n}` instancia de desarrollo en \~/.bb-dev cuya copia del código fuente ya no existe. Los servidores que aún se ejecutan desde ella se detienen antes de quitarla.<br>**1000000, 0, 2, 3:** `{n}` instancias de desarrollo en \~/.bb-dev cuya copia del código fuente ya no existe. Los servidores que aún se ejecutan desde ellas se detienen antes de quitarlas. |
| `{n}` file of 10 MB or more across `{n2}` archived thread. Smaller files and conversation history are kept.<br>`{n}` file of 10 MB or more across `{n2}` archived threads. Smaller files and conversation history are kept.<br>`{n}` files of 10 MB or more across `{n2}` archived thread. Smaller files and conversation history are kept.<br>`{n}` files of 10 MB or more across `{n2}` archived threads. Smaller files and conversation history are kept. | Archivos de 10 MB o más: `{n}`, en hilos archivados: `{n2}`. Se conservan los archivos más pequeños y el historial de la conversación. |
| `{n}` file of 10 MB or more sit in the thread storage of `{n2}` archived thread. Deleting them keeps smaller files like reports, and conversation history isn’t affected.<br>`{n}` file of 10 MB or more sit in the thread storage of `{n2}` archived threads. Deleting them keeps smaller files like reports, and conversation history isn’t affected.<br>`{n}` files of 10 MB or more sit in the thread storage of `{n2}` archived thread. Deleting them keeps smaller files like reports, and conversation history isn’t affected.<br>`{n}` files of 10 MB or more sit in the thread storage of `{n2}` archived threads. Deleting them keeps smaller files like reports, and conversation history isn’t affected. | Archivos de 10 MB o más en el almacenamiento de hilos archivados: `{n}` (hilos: `{n2}`). Al eliminarlos se conservan los archivos más pequeños, como los informes, y el historial de la conversación no se ve afectado. |
| `{n}` of them has uncommitted changes, which are lost if removed. Their branches are kept. This can’t be undone.<br>`{n}` of them have uncommitted changes, which are lost if removed. Their branches are kept. This can’t be undone. | **1:** `{n}` de ellas tiene cambios sin commit, que se pierden al quitarlas. Sus ramas se conservan. No se puede deshacer.<br>**1000000, 0, 2, 3:** `{n}` de ellas tienen cambios sin commit, que se pierden al quitarlas. Sus ramas se conservan. No se puede deshacer. |
| · `{n}` with uncommitted changes | · con cambios sin commit: `{n}` |
| "`{name}`" will be permanently removed. Any references in the task description will be removed too. This cannot be undone. | «`{name}`» se eliminará de forma permanente. Sus referencias en la descripción de la tarea también se eliminarán. Esto no se puede deshacer. |
| "`{name}`" will no longer be listed on this task. The thread itself is not deleted; re-attach it with bb tasks attach. | «`{name}`» dejará de aparecer en esta tarea. El hilo en sí no se elimina; vuelve a vincularlo con bb tasks attach. |
| Delete folder “`{name}`”? | ¿Eliminar la carpeta «`{name}`»? |
| Delete label “`{name}`”? | ¿Eliminar la etiqueta «`{name}`»? |
| Folder “`{name}`” was already deleted. | La carpeta «`{name}`» ya se había eliminado. |
| Could not load the folder's contents: {message} | No se pudo cargar el contenido de la carpeta: {message} |
| Sub-task of `{name}`-`{n}`… | Subtarea de `{name}`-`{n}`… |
| `{n}` agents | **1:** `{n}` agente<br>**1000000, 0, 2, 3:** `{n}` agentes |
| `{n}` agents working | **1:** `{n}` agente trabajando<br>**1000000, 0, 2, 3:** `{n}` agentes trabajando |
| `{n}` labels | **1:** `{n}` etiqueta<br>**1000000, 0, 2, 3:** `{n}` etiquetas |
| `{n}` open tasks | **1:** `{n}` tarea abierta<br>**1000000, 0, 2, 3:** `{n}` tareas abiertas |
| Worktree · `{name}` · `{name2}` | Worktree · `{name}` · `{name2}` |
| Worktree · `{name}` · default | Worktree · `{name}` · predeterminada |
| Worktree · default · `{name}` | Worktree · predeterminada · `{name}` |
| Pull request #`{n}`: `{name}` (Open) | Pull request #`{n}`: `{name}` (abierta) |
| Pull request #`{n}`: `{name}` (Draft) | Pull request #`{n}`: `{name}` (borrador) |
| Pull request #`{n}`: `{name}` (Merged) | Pull request #`{n}`: `{name}` (fusionada) |
| Pull request #`{n}`: `{name}` (Closed) | Pull request #`{n}`: `{name}` (cerrada) |
| Over the 25 MB attachment limit (`{n}` MB) | Supera el límite de 25 MB por adjunto (`{n}` MB) |
| The comment posted, but `{n}` attachment failed to upload — retry below.<br>The comment posted, but `{n}` attachments failed to upload — retry below. | **1:** El comentario se publicó, pero `{n}` adjunto no se pudo subir; vuelve a intentarlo abajo.<br>**1000000, 0, 2, 3:** El comentario se publicó, pero `{n}` adjuntos no se pudieron subir; vuelve a intentarlo abajo. |
| Used by `{n}` task — removing it detaches them.<br>Used by `{n}` tasks — removing it detaches them. | **1:** La usa `{n}` tarea; al eliminarla, se quita de ella.<br>**1000000, 0, 2, 3:** La usan `{n}` tareas; al eliminarla, se quita de ellas. |
| `{n}` project move to the top level. No tasks are deleted.<br>`{n}` projects move to the top level. No tasks are deleted. | **1:** `{n}` proyecto pasará al nivel superior. No se elimina ninguna tarea.<br>**1000000, 0, 2, 3:** `{n}` proyectos pasarán al nivel superior. No se elimina ninguna tarea. |
| `{n}` subfolder move to the top level. No tasks are deleted.<br>`{n}` subfolders move to the top level. No tasks are deleted. | **1:** `{n}` subcarpeta pasará al nivel superior. No se elimina ninguna tarea.<br>**1000000, 0, 2, 3:** `{n}` subcarpetas pasarán al nivel superior. No se elimina ninguna tarea. |
| `{n}` project and `{n2}` subfolder move to the top level. No tasks are deleted.<br>`{n}` project and `{n2}` subfolders move to the top level. No tasks are deleted.<br>`{n}` projects and `{n2}` subfolder move to the top level. No tasks are deleted.<br>`{n}` projects and `{n2}` subfolders move to the top level. No tasks are deleted. | Proyectos (`{n}`) y subcarpetas (`{n2}`) pasarán al nivel superior. No se elimina ninguna tarea. |
| Could not create a note: {message} | No se pudo crear la nota: {message} |
| Could not delete `{name}`: {message} | No se pudo eliminar `{name}`: {message} |
| Could not move `{name}`: {message} | No se pudo mover `{name}`: {message} |
| Could not reorder files: {message} | No se pudieron reordenar los archivos: {message} |
| Could not save a copy: {message} | No se pudo guardar una copia: {message} |
| Moved `{name}`, but could not preserve its drop position: {message} | Se movió `{name}`, pero no se pudo conservar la posición donde se soltó: {message} |
| Invalid vault path: `{name}` | Ruta de bóveda no válida: `{name}` |
| Changes · `{n}` worktrees | Cambios · `{n}` worktrees |
| All changes: `{n}` file<br>All changes: `{n}` files | **1:** Todos los cambios: `{n}` archivo<br>**1000000, 0, 2, 3:** Todos los cambios: `{n}` archivos |
| All changes: `{n}` file, +`{n2}` -`{n3}`<br>All changes: `{n}` files, +`{n2}` -`{n3}` | Todos los cambios — archivos: `{n}`, +`{n2}` -`{n3}` |
| All changes in `{n}` worktrees: `{n2}` file<br>All changes in `{n}` worktrees: `{n2}` files | **1:** Todos los cambios en `{n}` worktrees: `{n2}` archivo<br>**1000000, 0, 2, 3:** Todos los cambios en `{n}` worktrees: `{n2}` archivos |
| All changes in `{n}` worktrees: `{n2}` file, +`{n3}` -`{n4}`<br>All changes in `{n}` worktrees: `{n2}` files, +`{n3}` -`{n4}` | Todos los cambios en `{n}` worktrees — archivos: `{n2}`, +`{n3}` -`{n4}` |
| Changed files: {label}, `{n}` file<br>Changed files: {label}, `{n}` files | Archivos cambiados ({label}): `{n}` |
| Changed files: {label}, `{n}` file, +`{n2}` -`{n3}`<br>Changed files: {label}, `{n}` files, +`{n2}` -`{n3}` | Archivos cambiados ({label}): `{n}`, +`{n2}` -`{n3}` |
| Changed files: {label}, `{n}` file, `{n2}` paused<br>Changed files: {label}, `{n}` files, `{n2}` paused | Archivos cambiados ({label}): `{n}`, en pausa: `{n2}` |
| Changed files: {label}, `{n}` file, +`{n2}` -`{n3}`, `{n4}` paused<br>Changed files: {label}, `{n}` files, +`{n2}` -`{n3}`, `{n4}` paused | Archivos cambiados ({label}): `{n}`, +`{n2}` -`{n3}`, en pausa: `{n4}` |
| Couldn't refresh: {message}. Showing the last known status. | No se pudo actualizar: {message}. Se muestra el último estado conocido. |
| No local changes relative to `{name}`. | No hay cambios locales respecto a `{name}`. |
| Show image preview for `{name}` | Mostrar la vista previa de la imagen de `{name}` |
| Show raw SVG diff for `{name}` | Mostrar el diff SVG sin procesar de `{name}` |
| `{n}` more file not shown<br>`{n}` more files not shown | **1:** `{n}` archivo más sin mostrar<br>**1000000, 0, 2, 3:** `{n}` archivos más sin mostrar |
| Open BB thread `{name}` | Abrir el hilo de BB `{name}` |
| No open pull requests in `{name}`. | No hay pull requests abiertas en `{name}`. |
| GitHub CLI could not reach GitHub. Check your network or keychain; the plugin retries by itself. ({message}) | La CLI de GitHub no pudo conectar con GitHub. Revisa la red o el llavero; el plugin lo reintenta por sí solo. ({message}) |
| GitHub CLI is not available or not authenticated. Install it from cli.github.com, run \`gh auth login\`, then reload the plugin. ({message}) | La CLI de GitHub no está disponible o no está autenticada. Instálala desde cli.github.com, ejecuta \`gh auth login\` y vuelve a cargar el plugin. ({message}) |
| `{n}` pull request<br>`{n}` pull requests | **1:** `{n}` pull request<br>**1000000, 0, 2, 3:** `{n}` pull requests |
| `{n}` failing | `{n}` con fallos |
| `{n}` running | `{n}` en curso |
| `{n}` uploading | `{n}` subiéndose |
| · `{n}` passed | · superadas: `{n}` |
| · `{n}` passed, `{n2}` failed | · superadas: `{n}`, fallidas: `{n2}` |
| · `{n}` passed, `{n2}` pending | · superadas: `{n}`, pendientes: `{n2}` |
| · `{n}` passed, `{n2}` failed, `{n3}` pending | · superadas: `{n}`, fallidas: `{n2}`, pendientes: `{n3}` |
| · `{n}` paused | · en pausa: `{n}` |
| Couldn't load automation: {message} | No se pudo cargar la automatización: {message} |
| Failed to delete automation: {message} | No se pudo eliminar la automatización: {message} |
| Failed to run automation: {message} | No se pudo ejecutar la automatización: {message} |
| Failed to update automation: {message} | No se pudo actualizar la automatización: {message} |
| Failed to pause automation: {message} | No se pudo pausar la automatización: {message} |
| Failed to resume automation: {message} | No se pudo reanudar la automatización: {message} |
| No automations match "`{name}`" | Ninguna automatización coincide con «`{name}`» |
| No automations match "`{name}`" with these filters. | Ninguna automatización coincide con «`{name}`» con estos filtros. |
| Working directory: \~`{name}` | Directorio de trabajo: \~`{name}` |
| Working directory: /`{name}` | Directorio de trabajo: /`{name}` |
| `{n}` env var<br>`{n}` env vars | **1:** `{n}` variable de entorno<br>**1000000:** `{n}` variables de entorno<br>**0, 2, 3:** `{n}` variables de entorno |
| `{n}` environment variable: `{name}`<br>`{n}` environment variables: `{name}` | **1:** `{n}` variable de entorno: `{name}`<br>**1000000:** `{n}` variables de entorno: `{name}`<br>**0, 2, 3:** `{n}` variables de entorno: `{name}` |
| `{n}`–`{n2}` of `{n3}` | `{n}`–`{n2}` de `{n3}` |
| Agents in `{name}`, and nowhere else. | Agentes en `{name}` y en ningún otro sitio. |
| Imported `{n}`. | Importados: `{n}`. |
| `{n}` of `{n2}` tools. | **1:** `{n}` de `{n2}` herramienta.<br>**1000000:** `{n}` de `{n2}` herramientas.<br>**0, 2, 3:** `{n}` de `{n2}` herramientas. |
| The sign-ins could not be read: {message} | No se pudieron leer los inicios de sesión: {message} |
| Threads that use this account switch to `{name}`. | Los hilos que usan esta cuenta pasan a `{name}`. |
| This server was started from a thread on `{name}`. Turn this on to send Claude and Codex requests to its pool instead of using the accounts below. | Este servidor se inició desde un hilo en `{name}`. Actívalo para enviar las solicitudes de Claude y Codex a su pool en lugar de usar las cuentas de abajo. |
| `{name}` has no accounts available right now, so nothing is being sent there. Requests fall back to each provider's own credentials. | `{name}` no tiene cuentas disponibles ahora mismo, así que no se envía nada allí. Las solicitudes recurren a las credenciales propias de cada proveedor. |
| Claude and Codex requests are sent to the pool on `{name}`. Accounts on this server are not used while this is on. | Las solicitudes de Claude y Codex se envían al pool de `{name}`. Mientras esté activado, no se usan las cuentas de este servidor. |
| Claude requests are sent to the pool on `{name}`. Codex has no accounts there, so those requests fall back to their own credentials. | Las solicitudes de Claude se envían al pool de `{name}`. Codex no tiene cuentas allí, así que esas solicitudes recurren a sus propias credenciales. |
| Codex requests are sent to the pool on `{name}`. Claude has no accounts there, so those requests fall back to their own credentials. | Las solicitudes de Codex se envían al pool de `{name}`. Claude no tiene cuentas allí, así que esas solicitudes recurren a sus propias credenciales. |
| Image `{n}` | Imagen `{n}` |
| Image `{n}` name | Nombre de la imagen `{n}` |
| Preset `{n}` name | Nombre del preajuste `{n}` |
| Preset `{n}` CPU | CPU del preajuste `{n}` |
| Preset `{n}` memory MiB | Memoria del preajuste `{n}` (MiB) |
| Image `{n}` Dockerfile | Dockerfile de la imagen `{n}` |
| Image `{n}` Modal image ID | ID de imagen de Modal de la imagen `{n}` |
| Image `{n}` source | Origen de la imagen `{n}` |
| Copy share URL for port `{n}` | Copiar la URL del puerto compartido `{n}` |
| Revoke all (`{n}`) shared ports on `{name}` | Revocar todos los puertos compartidos en `{name}` (`{n}`) |
| Your `{name}` account has reached its device limit. Revoke a device you no longer use in the dashboard to pair this phone. | Tu cuenta de `{name}` alcanzó su límite de dispositivos. Revoca en el panel un dispositivo que ya no uses para vincular este teléfono. |
| · `{n}` viewing remotely | · `{n}` viendo en remoto |
| Host `{name}` was removed. Run \`bb connect unexpose `{n}` --host `{name}`\` to prune this share. | El host `{name}` se eliminó. Ejecuta \`bb connect unexpose `{n}` --host `{name}`\` para quitar este puerto compartido. |
| Cannot share port `{n}` from host "`{name}`" (`{name2}`): this host has no bb connect machine credential. Enroll it via Connect in Settings \> Machines. | No se puede compartir el puerto `{n}` desde el host «`{name}`» (`{name2}`): este host no tiene credencial de máquina de bb connect. Regístralo con Connect en Ajustes \> Máquinas. |
| Cannot share port `{n}` from host "`{name}`" (`{name2}`): this host is not connected right now. Bring the host online and try again. | No se puede compartir el puerto `{n}` desde el host «`{name}`» (`{name2}`): este host no está conectado ahora. Conecta el host y vuelve a intentarlo. |
| Failed to send to main thread: {message} | No se pudo enviar al hilo principal: {message} |
| Failed to start side chat: {message} | No se pudo iniciar el chat lateral: {message} |
| Gives bb a private HTTPS address at `{name}`. Only devices on your tailnet can open it. | Da a bb una dirección HTTPS privada en `{name}`. Solo los dispositivos de tu tailnet pueden abrirla. |
| Give this thread its own worktree of `{name}`, started from that repository's default branch and named like the thread's branch, instead of the shared folder | Dar a este hilo su propio worktree de `{name}`, creado desde la rama predeterminada de ese repositorio y con el nombre de la rama del hilo, en lugar de la carpeta compartida |
| History unavailable: {message} | Historial no disponible: {message} |
| Starred `{n}`m ago | Destacado hace `{n}` min |
| Starred `{n}`h ago | Destacado hace `{n}` h |
| Starred `{n}`d ago | Destacado hace `{n}` d |
| Used `{n}`m ago | Usado hace `{n}` min |
| Used `{n}`h ago | Usado hace `{n}` h |
| Used `{n}`d ago | Usado hace `{n}` d |
| PDF request failed with status `{n}`. | La solicitud del PDF falló con el estado `{n}`. |
| The registry could not be reached: {message} | No se pudo contactar con el registro: {message} |
| Showing a saved copy. The registry could not be reached: {message} | Se muestra una copia guardada. No se pudo contactar con el registro: {message} |
| `{n}` tokens | **1:** `{n}` token<br>**1000000, 0, 2, 3:** `{n}` tokens |
| `{n}` / `{n2}` tokens | **1:** `{n}` / `{n2}` token<br>**1000000, 0, 2, 3:** `{n}` / `{n2}` tokens |
| More, Tasks: `{n}` open task<br>More, Tasks: `{n}` open tasks | **1:** Más, Tareas: `{n}` tarea abierta<br>**1000000, 0, 2, 3:** Más, Tareas: `{n}` tareas abiertas |
| Building the `{name}` Modal image (first launch)… | Construyendo la imagen de Modal `{name}` (primer inicio)… |
| Preparing the `{name}` Modal image… | Preparando la imagen de Modal `{name}`… |
| Using the `{name}` Modal image… | Usando la imagen de Modal `{name}`… |
| Codex authorization failed (HTTP `{n}`). Start again. | La autorización de Codex falló (HTTP `{n}`). Empieza de nuevo. |
| Codex token exchange failed (HTTP `{n}`). Start again. | El intercambio de tokens de Codex falló (HTTP `{n}`). Empieza de nuevo. |
| Listening for OpenRouter OAuth callback on `{name}` | Esperando el callback de OAuth de OpenRouter en `{name}` |
| An agent in this thread wants to use `{name}`. | Un agente de este hilo quiere usar `{name}`. |
| It goes to `{name}` only; the agent never sees it. | Solo se envía a `{name}`; el agente nunca lo ve. |
| This directory belongs to environment `{name}`; reuse that environment instead. | Esta carpeta pertenece al entorno `{name}`; reutiliza ese entorno. |
| Tailscale Funnel is on for this address, so anyone on the internet can reach bb. Turn it off with \`tailscale funnel --https=`{n}` off\`. | Tailscale Funnel está activado para esta dirección, así que cualquiera en internet puede acceder a bb. Desactívalo con \`tailscale funnel --https=`{n}` off\`. |
| `{n}` checkouts couldn’t be removed. First error: {message} | No se pudieron quitar `{n}` copias de trabajo. Primer error: {message} |
| Use "owner/repo" for every entry. Invalid: `{name}` | Usa «owner/repo» en cada entrada. No válidas: `{name}` |
| bb cloud answered HTTP `{n}` | bb cloud respondió HTTP `{n}` |
| Path does not exist: `{name}` | La ruta no existe: `{name}` |
| Path is not a git repository: `{name}` | La ruta no es un repositorio git: `{name}` |
| Environment not found: `{name}` | No se encontró el entorno: `{name}` |
| Folder path no longer exists: `{name}` | La ruta de la carpeta ya no existe: `{name}` |
| GitHub rate limit: retry after `{name}` | Límite de solicitudes de GitHub: reintenta después de `{name}` |
| gh pr view timed out after `{n}`ms | gh pr view agotó el tiempo de espera tras `{n}` ms |
| gh api graphql timed out after `{n}`ms | gh api graphql agotó el tiempo de espera tras `{n}` ms |
| idleMinutes must be a whole number between 0 and `{n}`, not `{name}`. | idleMinutes debe ser un número entero entre 0 y `{n}`, no `{name}`. |
| Kimi Code device token request failed with status `{n}` | La solicitud del token de dispositivo de Kimi Code falló con el estado `{n}` |
| Kimi Code device token request failed (status `{n}`) | La solicitud del token de dispositivo de Kimi Code falló (estado `{n}`) |
| Meta device token request failed with status `{n}` | La solicitud del token de dispositivo de Meta falló con el estado `{n}` |
| OpenAI Codex device auth failed with status `{n}` | La autorización del dispositivo de OpenAI Codex falló con el estado `{n}` |
| Its tools are named `{name}`\_\_\<tool\>. | Sus herramientas se llaman `{name}`\_\_\<tool\>. |
| Now `{name}`. Its sign-in is forgotten. | Ahora `{name}`. Se olvida su inicio de sesión. |
| Project `{name}`. Only the definitions are copied: no keys, and nothing runs. | Proyecto `{name}`. Solo se copian las definiciones: sin claves, y no se ejecuta nada. |
| its stored header (`{name}`), its sign-in, its switches | su encabezado guardado (`{name}`), su inicio de sesión y sus interruptores |
| its stored headers (`{name}`), its sign-in, its switches | sus encabezados guardados (`{name}`), su inicio de sesión y sus interruptores |
| its stored header (`{name}`), its switches | su encabezado guardado (`{name}`) y sus interruptores |
| its stored headers (`{name}`), its switches | sus encabezados guardados (`{name}`) y sus interruptores |
| The address has "`{name}`" in its path, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter. | La dirección tiene «`{name}`» en su ruta, que parece una credencial. Se guardaría y se mostraría como parte de la dirección; una clave va en un encabezado que introduces tú. |
| The address has "`{name}`" in it, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter. | La dirección tiene «`{name}`», que parece una credencial. Se guardaría y se mostraría como parte de la dirección; una clave va en un encabezado que introduces tú. |
| `{name}`: The address has "`{name2}`" in its path, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter. | `{name}`: La dirección tiene «`{name2}`» en su ruta, que parece una credencial. Se guardaría y se mostraría como parte de la dirección; una clave va en un encabezado que introduces tú. |
| `{name}`: The address has "`{name2}`" in it, which looks like a credential. It would be stored and shown as part of the address; a key belongs in a header that you enter. | `{name}`: La dirección tiene «`{name2}`», que parece una credencial. Se guardaría y se mostraría como parte de la dirección; una clave va en un encabezado que introduces tú. |
| `{n}` keys, which you enter next | **1:** `{n}` clave, que introduces a continuación<br>**1000000, 0, 2, 3:** `{n}` claves, que introduces a continuación |
| `{n}` new keys, which you enter next | **1:** `{n}` clave nueva, que introduces a continuación<br>**1000000, 0, 2, 3:** `{n}` claves nuevas, que introduces a continuación |

## Hints with the name their place shows

Hints for screen readers (and a tooltip, a touch sheet's title) of one
place in bb that hold the name the place shows
(`dict/es/patterns.json`, the entries with `place`): a thread's
title in its sidebar row, a project's or a machine's name in its group, its
settings row or page, a folder's path, a plugin's name on its page.
`{name}` is that name, exactly as the place shows it; an entry holds only
in its place, never for another label of the same shape.

| English | Place | Translation |
|---|---|---|
| `{name}` CSV preview | the table of a CSV file's preview (the file's name) | Vista previa CSV de «`{name}`» |
| `{name}` is offline. Showing last update. | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | `{name}` está sin conexión. Se muestra la última actualización. |
| `{name}` is offline. Usage will refresh when it reconnects. | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | `{name}` está sin conexión. El uso se actualizará cuando se vuelva a conectar. |
| Open `{name}` | the link over a thread's row in the sidebar | Abrir el hilo «`{name}`» |
| Open `{name}` (unsubmitted draft) | the link over a thread's row in the sidebar | Abrir el hilo «`{name}`» (borrador sin enviar) |
| New thread in `{name}` | the header of a project's or a machine's group in the sidebar, the tooltip of its new-thread button and a project group's touch sheet | Nuevo hilo en la sección «`{name}`» |
| `{name}` actions | the header of a project's or a machine's group in the sidebar, the tooltip of its new-thread button and a project group's touch sheet | Acciones de la sección «`{name}`» |
| Open `{name}` | a machine's row in Settings → Machines, and its settings page | Abrir la máquina «`{name}`» |
| `{name}` actions | a machine's row in Settings → Machines, and its settings page | Acciones de la máquina «`{name}`» |
| Rotate the token for `{name}` | the Rotate button of a machine's row in the Account Pooler's "Machine tokens" list (the machine's name) | Rotar el token de la máquina «`{name}`» |
| Open `{name}` settings | a project's row in Settings → Projects with the handle that reorders it, and its settings page | Abrir los ajustes del proyecto «`{name}`» |
| `{name}` actions | a project's row in Settings → Projects with the handle that reorders it, and its settings page | Acciones del proyecto «`{name}`» |
| Reorder `{name}` | a project's row in Settings → Projects with the handle that reorders it, and its settings page | Reordenar el proyecto «`{name}`» |
| `{name}` actions | a folder's row on a project's settings page | Acciones de la carpeta «`{name}`» |
| `{name}` checkout actions | the menu of a machine's checkout on a project's settings page (the machine's name) | Acciones de la copia de trabajo en la máquina «`{name}`» |
| `{name}` actions | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Acciones del plugin «`{name}`» |
| Enable `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Activar el plugin «`{name}`» |
| Disable `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Desactivar el plugin «`{name}`» |
| `{name}` settings | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Ajustes del plugin «`{name}`» |
| Open `{name}` details | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Ver detalles del plugin «`{name}`» |
| Machine: `{name}` | the machine a terminal starts on: a new tab's "Start terminal" and a file preview's header | Máquina: `{name}` |
| `{name}` warm worktrees | a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) | Worktrees listos del proyecto «`{name}`» |
| `{name}` warm worktrees on `{name2}` | a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) | Worktrees listos del proyecto «`{name}`» en la máquina «`{name2}`» |
| `{name}` warm worktrees: worktree of `{name2}` | a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) | Worktrees listos del proyecto «`{name}`»: worktree de la carpeta «`{name2}`» |
| `{name}` warm worktrees on `{name2}`: worktree of `{name3}` | a project's warm worktrees in Settings → Plugins → Worktree, its count menus and folder checkboxes (the project's name first, then the machine's, the folder's last) | Worktrees listos del proyecto «`{name}`» en la máquina «`{name2}`»: worktree de la carpeta «`{name3}`» |
| Usage machine: `{name}` | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | Máquina del uso: `{name}` |
| `{name}` usage for all accounts | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | Uso de `{name}` en todas las cuentas |
| `{name}` `{name2}` usage | the sidebar's usage panel, its machine picker's button and its tab panel (the machine or the usage source first, then the provider), and the usage notices of a machine's state | Uso de `{name2}` en `{name}` |
| Reorder `{name}` | an account's row in the Account Pooler and the titles of its dialogs (its label) | Reordenar la cuenta «`{name}`» |
| Open `{name}` | an account's row in the Account Pooler and the titles of its dialogs (its label) | Abrir la cuenta «`{name}`» |
| `{name}` actions | an account's row in the Account Pooler and the titles of its dialogs (its label) | Acciones de la cuenta «`{name}`» |
| Open `{name}` details | an account's row in the Account Pooler and the titles of its dialogs (its label) | Ver detalles de la cuenta «`{name}`» |
| Remove `{name}`? | an account's row in the Account Pooler and the titles of its dialogs (its label) | ¿Quitar la cuenta «`{name}`»? |
| Sign in again to `{name}` | an account's row in the Account Pooler and the titles of its dialogs (its label) | Volver a iniciar sesión en la cuenta «`{name}`» |
| Open `{name}` | an MCP connection's row | Abrir la conexión MCP «`{name}`» |
| `{name}` actions | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Acciones de la habilidad «`{name}`» |
| Enable `{name}` | an automation's row and the header of its page | Activar la automatización «`{name}`» |
| Disable `{name}` | an automation's row and the header of its page | Desactivar la automatización «`{name}`» |
| Enable `{name}`. {label} | an automation's row and the header of its page | Activar la automatización «`{name}`». {label} |
| Disable `{name}`. {label} | an automation's row and the header of its page | Desactivar la automatización «`{name}`». {label} |
| `{name}` actions | an automation's row and the header of its page | Acciones de la automatización «`{name}`» |
| `{name}` plugin details | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Ver detalles del plugin «`{name}`» |
| View details for `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Ver detalles del plugin «`{name}`» |
| Install `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Instalar el plugin «`{name}`» |
| Install `{name}` — {label} | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Instalar el plugin «`{name}`» — {label} |
| `{name}` installed | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Plugin «`{name}`» instalado |
| `{name}` installed — {label} | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Plugin «`{name}`» instalado — {label} |
| Cancel installing `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Cancelar la instalación del plugin «`{name}`» |
| Cancelling `{name}` install | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Cancelando la instalación del plugin «`{name}`» |
| Installing `{name}`. Click to cancel. | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Instalando el plugin «`{name}`». Haz clic para cancelar. |
| Cancelling the `{name}` install | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Cancelando la instalación del plugin «`{name}`» |
| View details for `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Ver detalles de la habilidad «`{name}`» |
| Fork `{name}` into a new bb skill | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Hacer fork de «`{name}`» en una nueva habilidad de bb |
| Fork `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Hacer fork de «`{name}`» |
| Reorder `{name}` | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | Reordenar «`{name}`» |
| Show `{name}` in sidebar | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | Mostrar «`{name}`» en la barra lateral |
| Show `{name}` in footer | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | Mostrar «`{name}`» en el pie |
| Add `{name}` to footer | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | Añadir «`{name}`» al pie |
| Remove `{name}` from footer | the handle of a row in a list sorted by dragging and the row's checkbox, switch or button beside it: the sidebar's and the footer's customize lists, the new tab page's actions, Settings → Sidebar footer, the providers (the row's label as it shows it) | Quitar «`{name}`» del pie |
| `{name}` not installed | the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name) | `{name}` no instalado |
| `{name}` update required | the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name) | `{name}` requiere actualización |
| Install `{name}` | the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name) | Instalar `{name}` |
| Update `{name}` | the compose area's notice for the chosen provider when its CLI is missing or too old: its title and its button (the provider's name) | Actualizar `{name}` |
| Enable `{name}` | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | Activar el marketplace «`{name}`» |
| Refresh `{name}` | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | Actualizar el marketplace «`{name}`» |
| Remove `{name}` | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | Quitar el marketplace «`{name}`» |
| Copy skill path: `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Copiar la ruta de la habilidad: `{name}` |
| Open `{name}` in a new tab | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Abrir `{name}` en una pestaña nueva |
| Read by `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Leída por `{name}` |
| Bundled with `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Incluida con `{name}` |
| by `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | de `{name}` |
| Failed to load `{name}`. | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | No se pudo cargar `{name}`. |
| Loading `{name}` | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | Cargando la habilidad «`{name}`» |
| `{name}` is BB Official | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | La habilidad «`{name}`» es BB Official |
| `{name}` is shared by {label} | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | La habilidad «`{name}`» la comparten {label} |
| `{name}` is imported from {label} | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | La habilidad «`{name}`» se importó de {label} |
| `{name}` is included with `{name2}` plugin, read by {label} | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | La habilidad «`{name}`» viene incluida con el plugin «`{name2}`», la leen {label} |
| `{name}` is included with `{name2}` ({label} plugin) | the header of a skill's page, its card in the skills registry and its badge (the skill's name; the plugin it comes with), the registry card's byline, its placeholder and a file's load error | La habilidad «`{name}`» viene incluida con el plugin «`{name2}`» (plugin de {label}) |
| Disable `{name}` (error, not running) | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Desactivar el plugin «`{name}`» (error, no está en ejecución) |
| Disable `{name}` (incompatible, not running) | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Desactivar el plugin «`{name}`» (incompatible, no está en ejecución) |
| Disable `{name}` (missing, not running) | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Desactivar el plugin «`{name}`» (no encontrado, no está en ejecución) |
| Turn on `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Activar el plugin «`{name}`» |
| Turn off `{name}` | the header of a plugin's page and of its settings, its card in the catalog (its install button too; an installed plugin's switch by its id) and in the first-run guide, its row among an author's plugins and in the banner of plugins that are not running | Desactivar el plugin «`{name}`» |
| Added `{name}` | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | Marketplace «`{name}`» añadido |
| Remove `{name}`? | a plugin marketplace's row in Settings → Plugin marketplaces, the toast after one is added and the dialog that removes one (its display name) | ¿Quitar el marketplace «`{name}`»? |
| `{name}` tab actions | the close button of a tab in a thread's panel and the tab's context menu (the tab's label as the tab shows it) | Acciones de la pestaña «`{name}`» |
| Close `{name}` | the close button of a tab in a thread's panel and the tab's context menu (the tab's label as the tab shows it) | Cerrar la pestaña «`{name}`» |
| Collapse `{name}` | the button that folds a card's body (the card's title as its toggle shows it) | Contraer «`{name}`» |
| From `{name}` | the sender of a queued message, its hint (the thread that sent it, or bb's "Agent") | De `{name}` |
| `{name}` finished | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` terminó |
| `{name}` failed | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` falló |
| `{name}` was interrupted | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` se interrumpió |
| `{name}` needs attention | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` necesita atención |
| `{name}` assigned to you | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` se te asignó |
| `{name}` unassigned | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | `{name}` se quitó la asignación |
| Delivered `{name}` result | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | Resultado de `{name}` entregado |
| Continued in `{name}` | a system notice in a queued message's row, its text and its hint (the thread's title, the tool's name or the path, read from the notice by its icon's kind) | Continuado en `{name}` |
| in `{name}`s | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | en `{name}` s |
| in `{name}`m | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | en `{name}` min |
| in `{name}`h | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | en `{name}` h |
| in `{name}`d | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | en `{name}` d |
| attempt `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | intento `{name}` |
| retrying at `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | reintento: `{name}` |
| retrying at Tomorrow `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | reintento: mañana, `{name}` |
| resuming at `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | reanudación: `{name}` |
| resuming at Tomorrow `{name}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | reanudación: mañana, `{name}` |
| held by `{name}` · `{name2}` | a queued message's wait, in its row and above the queue: the countdown after a scheduled send (the number) and bb's words of a retry's status (the plugin, its reason, the time), the failed turn's reason as written | retenido por `{name}` · `{name2}` |
| `{name}` answer | the answer field of an agent's question (the question's short label, the agent's) | Respuesta a la pregunta «`{name}`» |
| Open in `{name}` | the label of a menu's item or a palette's option that names an app, a viewer or a server | Abrir en `{name}` |
| Open in `{name}` | a thread's header, the tooltip of the button that opens its folder in an app (the app's name) | Abrir en `{name}` |
| Open with `{name}` | the label of a menu's item or a palette's option that names an app, a viewer or a server | Abrir con `{name}` |
| Switch to `{name}` | the label of a menu's item or a palette's option that names an app, a viewer or a server | Cambiar a `{name}` |
| `{name}` disconnected | the notice at the end of a thread's timeline while its machine is disconnected (the machine's name) | `{name}` desconectado |
| Running `{name}` | the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's "Read on \<machine\>") | En curso: `{name}` |
| Ran `{name}` | the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's "Read on \<machine\>") | Ejecutado: `{name}` |
| Model fallback: `{name}` → `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Modelo alternativo: `{name}` → `{name2}` |
| Reconnecting... `{name}`/`{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Reconectando... `{name}`/`{name2}` |
| `{name}` was denied automatically | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` se denegó automáticamente |
| MCP server "`{name}`" needs you to sign in again | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | El servidor MCP «`{name}`» requiere volver a iniciar sesión |
| The agent did not apply `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | El agente no aplicó `{name}` |
| `{name}` could not restore the previous session; continuing in a fresh session without in-agent history. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` no pudo restaurar la sesión anterior; se continúa en una sesión nueva sin el historial del agente. |
| `{name}` was not shown to the model | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` no se mostró al modelo |
| Prompt blocked by a UserPromptSubmit hook: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Prompt bloqueado por un hook UserPromptSubmit: `{name}` |
| Failed to leave Plan mode: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | No se pudo salir del modo plan: `{name}` |
| Unhandled `{name}` event | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Evento de `{name}` no gestionado |
| Provider "`{name}`" exited unexpectedly with code `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | El proveedor «`{name}`» terminó inesperadamente con el código `{name2}` |
| Provider "`{name}`" exited unexpectedly with signal `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | El proveedor «`{name}`» terminó inesperadamente con la señal `{name2}` |
| Provider "`{name}`" exited unexpectedly with unknown status | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | El proveedor «`{name}`» terminó inesperadamente con un estado desconocido |
| The provider failed to start the turn after its request timed out: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | El proveedor no inició el turno tras agotarse el tiempo de la solicitud: `{name}` |
| The provider accepted a turn but did not start it within `{name}`s. The request may be stalled; stopping the thread interrupts it. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | El proveedor aceptó un turno, pero no lo inició en `{name}` s. La solicitud puede estar bloqueada; detener el hilo la interrumpe. |
| ACP agent "`{name}`" exited unexpectedly | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | El agente ACP «`{name}`» terminó inesperadamente |
| ACP agent "`{name}`" exited unexpectedly (code `{name2}`) | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | El agente ACP «`{name}`» terminó inesperadamente (código `{name2}`) |
| ACP agent "`{name}`" exited unexpectedly: `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | El agente ACP «`{name}`» terminó inesperadamente: `{name2}` |
| ACP agent "`{name}`" exited unexpectedly (code `{name2}`): `{name3}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | El agente ACP «`{name}`» terminó inesperadamente (código `{name2}`): `{name3}` |
| Model "`{name}`" has no `{name2}` reasoning variant; launching it at its default effort. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | El modelo «`{name}`» no tiene una variante de razonamiento `{name2}`; se inicia con su esfuerzo predeterminado. |
| Reasoning level "`{name}`" is not supported by this ACP agent's launch flag; launching it at its default effort. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | El nivel de razonamiento «`{name}`» no es compatible con el indicador de inicio de este agente ACP; se inicia con su esfuerzo predeterminado. |
| Cannot read `{name}`.mcp.json: `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | No se puede leer `{name}`.mcp.json: `{name2}` |
| Ignored `{name}`.mcp.json: `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Se ignoró `{name}`.mcp.json: `{name2}` |
| Skipped MCP server "`{name}`" from `{name2}`: name is reserved by bb | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Se omitió el servidor MCP «`{name}`» de `{name2}`: bb reserva ese nombre |
| Skipped MCP server "`{name}`" from `{name2}`: unsupported configuration | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Se omitió el servidor MCP «`{name}`» de `{name2}`: configuración no compatible |
| Skipped MCP server "`{name}`" from `{name2}`: the agent does not advertise http MCP support | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Se omitió el servidor MCP «`{name}`» de `{name2}`: el agente no anuncia compatibilidad con MCP por http |
| Skipped MCP server "`{name}`" from `{name2}`: the agent does not advertise sse MCP support | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Se omitió el servidor MCP «`{name}`» de `{name2}`: el agente no anuncia compatibilidad con MCP por sse |
| Skipped MCP server "`{name}`" from `{name2}`: environment variable `{name3}` is not set | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Se omitió el servidor MCP «`{name}`» de `{name2}`: la variable de entorno `{name3}` no está definida |
| The provider did not start the turn within `{name}` minutes, so bb stopped it. Send a message to try again. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | El proveedor no inició el turno en `{name}` minutos, así que bb lo detuvo. Envía un mensaje para volver a intentarlo. |
| The server is moving to `{name}`, so this turn was stopped. Continue with a new turn after the move. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | El servidor se está trasladando a `{name}`, así que este turno se detuvo. Continúa con un turno nuevo después del traslado. |
| Model `{name}` is not available | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | El modelo `{name}` no está disponible |
| The run ended without an answer (`{name}`) | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | La ejecución terminó sin respuesta (`{name}`) |
| The agent's storage failed and could not be reopened: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | El almacenamiento del agente falló y no se pudo volver a abrir: `{name}` |
| The host stopped while the model was answering, on attempt `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | El host se detuvo mientras el modelo respondía, en el intento `{name}` |
| The host stopped while the deferred answer was fetched, on attempt `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | El host se detuvo mientras se obtenía la respuesta diferida, en el intento `{name}` |
| The generation was interrupted once in its `{name}` phase | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | La generación se interrumpió una vez en su fase `{name}` |
| The generation was interrupted `{name}` times in a row in its `{name2}` phase | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | La generación se interrumpió `{name}` veces seguidas en su fase `{name2}` |
| Model response ended with stop reason `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | La respuesta del modelo terminó con el motivo de parada `{name}` |
| Claude Code result failed: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | El resultado de Claude Code falló: `{name}` |
| Claude Code API retry `{name}`/`{name2}` after `{name3}`ms: `{name4}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Reintento de la API de Claude Code `{name}`/`{name2}` tras `{name3}` ms: `{name4}` |
| Stop reason: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Motivo de la detención: `{name}` |
| Run codex mcp login `{name}` on the machine running this thread, then send a message. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Ejecuta codex mcp login `{name}` en la máquina donde se ejecuta este hilo y luego envía un mensaje. |
| Switched from `{name}` to `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Se cambió de `{name}` a `{name2}`. |
| bb answered the agent with `{name}` because it could not show the question: `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb respondió al agente con `{name}` porque no pudo mostrar la pregunta: `{name2}`. |
| bb answered the agent with an error because it could not show the question: `{name}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb respondió al agente con un error porque no pudo mostrar la pregunta: `{name}`. |
| bb answered the agent with `{name}` because it stopped waiting for your answer: `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb respondió al agente con `{name}` porque dejó de esperar tu respuesta: `{name2}`. |
| bb answered the agent with an error because it stopped waiting for your answer: `{name}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb respondió al agente con un error porque dejó de esperar tu respuesta: `{name}`. |
| bb answered the agent with `{name}` because it could not read the answer it received. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb respondió al agente con `{name}` porque no pudo leer la respuesta que recibió. |
| bb answered the agent with `{name}` because your answer did not fit the question: `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb respondió al agente con `{name}` porque tu respuesta no encajaba con la pregunta: `{name2}`. |
| bb answered the agent with an error because your answer did not fit the question: `{name}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb respondió al agente con un error porque tu respuesta no encajaba con la pregunta: `{name}`. |
| the agent asked while bb was compacting the conversation | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | el agente preguntó mientras bb compactaba la conversación |
| the request was malformed | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | la solicitud estaba mal formada |
| bb does not offer the "`{name}`" elicitation mode | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb no ofrece el modo de solicitud «`{name}`» |
| bb cannot show the field "`{name}`" | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb no puede mostrar el campo «`{name}`» |
| bb shows at most `{name}` questions and this form has `{name2}` | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb muestra como máximo `{name}` preguntas y este formulario tiene `{name2}` |
| the form could not be shown | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | no se pudo mostrar el formulario |
| bb could not read the agent's `{name}` request | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb no pudo leer la solicitud `{name}` del agente |
| the AskUserQuestion input is invalid | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | la entrada de AskUserQuestion no es válida |
| the ExitPlanMode input is invalid | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | la entrada de ExitPlanMode no es válida |
| Codex secret user input is not supported by the BB question form | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | el formulario de preguntas de bb no admite entradas de secretos de Codex |
| bb could not read the `{name}` request | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | bb no pudo leer la solicitud `{name}` |
| the answer was neither Accept nor Decline | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | la respuesta no fue ni Accept ni Decline |
| the answer to "`{name}`" does not fit that field | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | la respuesta a «`{name}`» no encaja con ese campo |
| the agent offered no option for allow once | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | el agente no ofreció ninguna opción para «Permitir una vez» |
| the agent offered no option for allow for session | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | el agente no ofreció ninguna opción para «Permitir en esta sesión» |
| the agent offered no option for deny | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | el agente no ofreció ninguna opción para «Denegar» |
| a confirm dialog needs yes or no | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | un diálogo de confirmación necesita «Sí» o «No» |
| a select dialog needs text | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | un diálogo de selección necesita texto |
| a input dialog needs text | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | un diálogo de entrada necesita texto |
| a editor dialog needs text | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | un diálogo de editor necesita texto |
| the answer is not one of the dialog's options | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because your answer did not fit the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | la respuesta no es una de las opciones del diálogo |
| Command approval request did not include a command subject | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | la solicitud de aprobación del comando no incluía el comando |
| Command approval requests must include at least one available decision | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | las solicitudes de aprobación de comandos deben incluir al menos una decisión disponible |
| Command approval request did not include provider-neutral decisions | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | la solicitud de aprobación del comando no incluía decisiones independientes del proveedor |
| Approval request did not include decisions compatible with the requested permissions | bb's own cause at the end of a warning's detail "bb answered the agent with an error because it could not show the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | la solicitud de aprobación no incluía decisiones compatibles con los permisos solicitados |
| select requests require a non-empty options list | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because it could not show the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | las solicitudes de selección necesitan una lista de opciones no vacía |
| title: Extension UI title cannot be blank | bb's own cause at the end of a warning's detail "bb answered the agent with {name} because it could not show the question: {name2}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | title: el título de la interfaz de la extensión no puede estar vacío |
| Form acceptance requires the requested form values | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | aceptar un formulario requiere los valores solicitados |
| URL acceptance does not include form values | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | aceptar una URL no incluye valores de formulario |
| Unsupported elicitations can only be declined or cancelled | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | las solicitudes no admitidas solo se pueden rechazar o cancelar |
| The response contains fields that were not requested | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | la respuesta contiene campos que no se pidieron |
| Session approval resolution must include granted permissions | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | la aprobación para la sesión debe incluir los permisos concedidos |
| Permission grant approval must include granted permissions | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | la aprobación de permisos debe incluir los permisos concedidos |
| Missing answer for user question '`{name}`' | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | falta la respuesta a la pregunta «`{name}`» |
| Unknown selected option '`{name}`' for user question '`{name2}`' | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | opción desconocida «`{name}`» elegida para la pregunta «`{name2}`» |
| Answer for user question '`{name}`' is empty | bb's own cause at the end of a warning's detail "bb answered the agent with an error because your answer did not fit the question: {name}.", in the place of its last slot (after the colon, or in the brackets where the language's sentence puts the cause) | la respuesta a la pregunta «`{name}`» está vacía |
| A message shows the model at most `{name}` pictures. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Un mensaje muestra al modelo `{name}` imágenes como máximo. |
| `{name}` cannot see pictures. It was told a picture was attached. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}` no puede ver imágenes. Se le dijo al modelo que había una imagen adjunta. |
| It is `{name}`; the most a picture can be is `{name2}`. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Ocupa `{name}`; una imagen puede ocupar como máximo `{name2}`. |
| It is `{name}`; the most a picture can be is `{name2}`. The model was told of it as a file. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Ocupa `{name}`; una imagen puede ocupar como máximo `{name2}`. Se le indicó al modelo como un archivo. |
| bb could not read it: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | bb no pudo leerlo: `{name}` |
| Updated environment directory to `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Directorio del entorno actualizado a `{name}` |
| `{name}`. The agent can't use this until it exists. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}`. El agente no podrá usar esta carpeta hasta que exista. |
| `{name}`. The agent can't use this until they exist. | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | `{name}`. El agente no podrá usar estas carpetas hasta que existan. |
| No provider activity for `{name}`s after `{name2}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Sin actividad del proveedor durante `{name}` s después de `{name2}` |
| Using folder: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Usando la carpeta: `{name}` |
| Using branch: `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Usando la rama: `{name}` |
| Using branch: `{name}` (`{name2}`) | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Usando la rama: `{name}` (`{name2}`) |
| Using a warm worktree at `{name}` (`{name2}`) | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Usando un worktree listo en `{name}` (`{name2}`) |
| Using a warm worktree at the last fetched `{name}` (`{name2}`); it may be out of date | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Usando un worktree listo en la última versión obtenida de `{name}` (`{name2}`); puede estar desactualizado |
| Moved the warm worktree from `{name}` to `{name2}`; setup runs again | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Se movió el worktree listo de `{name}` a `{name2}`; la configuración vuelve a ejecutarse |
| Moved the warm worktree of `{name}` from `{name2}` to `{name3}`; its setup runs again | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Se movió el worktree listo de `{name}` de `{name2}` a `{name3}`; su configuración vuelve a ejecutarse |
| Skipped `{name}`: it is no longer one of this project's folders | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Se omitió `{name}`: ya no es una de las carpetas de este proyecto |
| Fetching `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Obteniendo `{name}` |
| Fetched `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Se obtuvo `{name}` |
| Using the last fetched `{name}` (`{name2}`); it may be out of date | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Usando la última versión obtenida de `{name}` (`{name2}`); puede estar desactualizada |
| Copied `{name}` file(s) from .worktreeinclude | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Archivos copiados de .worktreeinclude: `{name}` |
| Worktree at `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Worktree en `{name}` |
| Created branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Se creó la rama `{name}` |
| Building the `{name}` Modal image (first launch)… | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Construyendo la imagen de Modal `{name}` (primer inicio)… |
| Preparing the `{name}` Modal image… | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Preparando la imagen de Modal `{name}`… |
| Using the `{name}` Modal image… | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Usando la imagen de Modal `{name}`… |
| Waiting to create branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Esperando para crear la rama `{name}` |
| Ready to create branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Listo para crear la rama `{name}` |
| Creating branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Creando la rama `{name}` |
| Waiting to switch to branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Esperando para cambiar a la rama `{name}` |
| Ready to switch to branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Listo para cambiar a la rama `{name}` |
| Switching to branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Cambiando a la rama `{name}` |
| Switched to branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Se cambió a la rama `{name}` |
| Already on branch `{name}` | the title of a warning's, an error's or a diagnostic event's row in a thread's timeline, and the detail of an error's, a warning's or an operation's row, a sentence around a provider's values (the values, read from the message) | Ya en la rama `{name}` |
| `{name}` — open in split | the link over a thread's row in the sidebar | `{name}` — abierto en división |
| `{name}` — open in split; {label} | the link over a thread's row in the sidebar | `{name}` — abierto en división; {label} |
| `{name}` — contains a thread open in split | the header of a project's or a machine's group in the sidebar, the tooltip of its new-thread button and a project group's touch sheet | `{name}` — contiene un hilo abierto en división |
| `{name}`: an account usage window is at least 80% used. | the title of a provider's tab in the sidebar's usage panel while an account's usage window is nearly used up (the provider's name, its tab's aria-label) | `{name}`: una ventana de uso de una cuenta está al 80% o más. |
| `{name}`: an account usage window is at least 95% used. | the title of a provider's tab in the sidebar's usage panel while an account's usage window is nearly used up (the provider's name, its tab's aria-label) | `{name}`: una ventana de uso de una cuenta está al 95% o más. |
| Reading on `{name}` | the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's "Read on \<machine\>") | Leyendo en `{name}` |
| Read on `{name}` | the label a provider builds from a tool's name in the tool's row of a thread's timeline, and the title of the approval card of the tool's call (the tool's name; the machine's in bb harness's "Read on \<machine\>") | Leído en `{name}` |
| Install `{name}`? | the Plugins page, the title of the dialog that installs a plugin (the plugin's name); the Plugins page, the button of the dialog that installs a plugin (the plugin's name) | ¿Instalar el plugin «`{name}`»? |
| Install `{name}`? | the Plugins page, the title of the dialog that installs a plugin bb bundles (the plugin's name); the Plugins page, the button of the dialog that installs a plugin bb bundles (the plugin's name) | ¿Instalar el plugin «`{name}`»? |
| Install `{name}` | the Plugins page, the title of the dialog that installs a plugin bb bundles (the plugin's name); the Plugins page, the button of the dialog that installs a plugin bb bundles (the plugin's name) | Instalar «`{name}`» |
| Install `{name}` | the Plugins page, the title of the dialog that installs a plugin (the plugin's name); the Plugins page, the button of the dialog that installs a plugin (the plugin's name) | Instalar `{name}` |
| Currently `{name}` | the Plugins page, the dialog that updates a plugin: the version it runs, the day an update failed; the Plugins page, a plugin's update badge (the version) | Versión actual: `{name}` |
| Failed on `{name}`. | the Plugins page, the dialog that updates a plugin: the version it runs, the day an update failed; the Plugins page, a plugin's update badge (the version) | Falló el `{name}`. |
| Update to `{name}` | the Plugins page, the dialog that updates a plugin: the version it runs, the day an update failed; the Plugins page, a plugin's update badge (the version) | Actualizar a `{name}` |
| Currently using `{name}`. | Settings → AI services, the description of the choice "Automatic" (the service bb picks) | Ahora se usa `{name}`. |
| `{name}` needs configuration | the composer's notice of a machine provider that needs configuration (the provider's name) | `{name}` necesita configuración |
| `{name}` needs setting up. | the composer's notice of a machine provider that needs configuration (the provider's name) | `{name}` necesita configurarse. |
| Set up on `{name}`… | the composer's machine picker, the option that sets the project up on a machine (the machine's name) | Configurar en `{name}`… |
| `{name}` is paused | the Git plugin's Diff tab of a worktree whose machine is paused (the machine's name) | La máquina «`{name}`» está en pausa |
| Behind `{name}` | GitHub PR Status, a pull request's status and its next step (the base branch) | Por detrás de `{name}` |
| Conflicts with `{name}` | GitHub PR Status, a pull request's status and its next step (the base branch) | Conflictos con `{name}` |
| Next `{name}` | a plugin's page, a schedule's next run (the date) | Próxima ejecución: `{name}` |
| Checking `{name}`… | the dialog that imports a browser's cookies into the BB browser: its title (the browser's name) | Comprobando `{name}`… |
| Importing from `{name}`… | the dialog that imports a browser's cookies into the BB browser: its title (the browser's name) | Importando desde `{name}`… |
| Import from `{name}` | the dialog that imports a browser's cookies into the BB browser: its title (the browser's name) | Importar desde `{name}` |
| Sending data to `{name}` | the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address) | Enviando datos a `{name}` |
| Starting the server on `{name}`… | the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address) | Iniciando el servidor en `{name}`… |
| Reconnecting to `{name}`… | the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address) | Reconectando con `{name}`… |
| Opening the server at `{name}`… | the server's move to another machine: its steps, the overlay's title and its sentence (the machine's name, the new address) | Abriendo el servidor en `{name}`… |
| Already used by `{name}`. | Tasks, the dialog that creates a project: the prefix field's hint (the other project's name) | Ya lo usa el proyecto «`{name}`». |
| `{name}` code blocks | Settings, the plugins that draw code blocks: a choice's label (the languages) and a plugin's description in its menu (the plugin's id, its own description); Settings, the plugins that open files: a choice's label (the extensions) | Bloques de código `{name}` |
| `{name}` plugin. `{name2}` | Settings, the plugins that draw code blocks: a choice's label (the languages) and a plugin's description in its menu (the plugin's id, its own description); Settings, the plugins that open files: a choice's label (the extensions) | Plugin `{name}`. `{name2}` |
| `{name}` crashed | a plugin's composer or thread list that crashed: the toast's title and the placeholder (the plugin's title); a sidebar slot's plugin that crashed: the toast's description (the slot's title, the plugin's id) | Falló `{name}` |
| `{name}` stopped working. | a plugin's composer or thread list that crashed: the toast's title and the placeholder (the plugin's title); a sidebar slot's plugin that crashed: the toast's description (the slot's title, the plugin's id) | `{name}` dejó de funcionar. |
| `{name}` install failed | a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name) | No se pudo instalar `{name}` |
| `{name}` update failed | a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name) | No se pudo actualizar `{name}` |
| `{name}` install log | a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name) | Registro de instalación de `{name}` |
| `{name}` update log | a provider CLI's install or update that failed: the toast's title and the log's dialog (the provider's name) | Registro de actualización de `{name}` |
| Remove `{name}` | the composer's attachment chips, the button that removes an image or a file (the attachment's name) | Quitar el adjunto «`{name}`» |
| Pull request #`{name}`, {label} | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | Pull request #`{name}`, {label} |
| Pull request `{name}`: {label} | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | Pull request `{name}`: {label} |
| Worktree `{name}` | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | Worktree `{name}` |
| conflicts with `{name}` | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | conflictos con `{name}` |
| behind `{name}` | GitHub PR Status's labels that join a pull request's number, title or branches with bb's words of its state (its status icon's and badge's screen-reader labels, its rows' tooltips): the number, the worktree and the base branch as written, read from the label | por detrás de `{name}` |
| Parent of `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Carpeta superior de «`{name}`» |
| Rename folder `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Renombrar la carpeta «`{name}`» |
| Delete folder `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Eliminar la carpeta «`{name}`» |
| Edit label `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Editar la etiqueta «`{name}`» |
| Delete label `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Eliminar la etiqueta «`{name}`» |
| Edit preset `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Editar el preajuste «`{name}`» |
| Delete preset `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Eliminar el preajuste «`{name}`» |
| Detach `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Desvincular el hilo «`{name}`» |
| Notify `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Notificar al hilo «`{name}`» |
| View `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Ver «`{name}`» |
| Retry upload of `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Reintentar la subida de «`{name}`» |
| Remove `{name}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Quitar el adjunto «`{name}`» |
| `{name}` · `{name2}` KB | Tasks: the hint of a comment's file and of a task's image (the file's name and bb's size) | `{name}` · `{name2}` KB |
| `{name}` · `{name2}` MB | Tasks: the hint of a comment's file and of a task's image (the file's name and bb's size) | `{name}` · `{name2}` MB |
| Open `{name}`: `{name2}` | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Abrir la tarea `{name}`: `{name2}` |
| Open `{name}` in Tasks | Tasks: a folder's, a label's, a preset's, a task's, a thread's or an attachment's buttons that name it | Abrir `{name}` en «Tareas» |
| Actions for `{name}` | Settings → Providers, a provider's menu (the provider's name) | Acciones del proveedor «`{name}`» |
| Override `{name}` | Settings → Projects, a variable's override button and its value field (the variable's name) | Sustituir `{name}` |
| Value for `{name}` | Settings → Projects, a variable's override button and its value field (the variable's name) | Valor de `{name}` |
| Value for variable `{name}` | Settings → Projects, a variable's override button and its value field (the variable's name) | Valor de la variable `{name}` |
| Set up on `{name}` | a project's settings page, the button that sets the project up on a machine (the machine's name) | Configurar en `{name}` |
| Add `{name}` | the dialog that adds a machine: a route's Add button (the route's name) and an address's copy button (the address) | Añadir `{name}` |
| Copy `{name}` | the dialog that adds a machine: a route's Add button (the route's name) and an address's copy button (the address) | Copiar `{name}` |
| Settings (`{name}`) | the sidebar's settings button, with its shortcut | Ajustes (`{name}`) |
| View all `{name}` | the Plugins page: a catalog shelf's link (the shelf), a plugin's screenshots and its update button (the plugin, the version) | Ver todo: `{name}` |
| `{name}` screenshots | the Plugins page: a catalog shelf's link (the shelf), a plugin's screenshots and its update button (the plugin, the version) | `{name}`: capturas de pantalla |
| Update `{name}` to `{name2}` | the Plugins page: a catalog shelf's link (the shelf), a plugin's screenshots and its update button (the plugin, the version) | Actualizar `{name}` a `{name2}` |
| `{name}` failed | Settings → Updates, a machine's status while its provider CLIs failed to update (the provider's name, or their count) | Error de actualización: `{name}` |
| Next `{name}` | a thread's info panel, the automations section: an automation's next run (the time) | Próxima: `{name}` |
| `{name}` (`{name2}`) stopped working. | a plugin's composer or thread list that crashed: the toast's title and the placeholder (the plugin's title); a sidebar slot's plugin that crashed: the toast's description (the slot's title, the plugin's id) | `{name}` (`{name2}`) dejó de funcionar. |
| Update to `{name}` failed | the toast of bb's update that failed (the version) | Error al actualizar a `{name}` |
| Configure `{name}` | the composer's send button while a send is blocked: its hint and its tooltip (the environment provider's name) | Configura `{name}` |
| Configure `{name}`. | the composer's send button while a send is blocked: its hint and its tooltip (the environment provider's name) | Configura `{name}`. |
| Viewed `{name}` | a file's header in a diff: the Git plugin's Viewed checkbox and the GitHub plugin's toggle (the file) | Visto: `{name}` |
| Expand `{name}` diff | a file's header in a diff: the Git plugin's Viewed checkbox and the GitHub plugin's toggle (the file) | Expandir el diff de `{name}` |
| Collapse `{name}` diff | a file's header in a diff: the Git plugin's Viewed checkbox and the GitHub plugin's toggle (the file) | Contraer el diff de `{name}` |
| Modified · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | Modificado · `{name}` |
| Added · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | Añadido · `{name}` |
| Deleted · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | Eliminado · `{name}` |
| Renamed · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | Renombrado · `{name}` |
| Copied · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | Copiado · `{name}` |
| Conflict · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | Conflicto · `{name}` |
| Unknown · `{name}` | a thread's changed files (Git), the title of a file's button (the file's path) | Desconocido · `{name}` |
| `{name}` is not running | the sidebar's warning of a plugin that is not running (the plugin's name, its detail) | El plugin «`{name}`» no se está ejecutando |
| `{name}` is incompatible | the sidebar's warning of a plugin that is not running (the plugin's name, its detail) | El plugin «`{name}`» es incompatible |
| `{name}` is not running: `{name2}` | the sidebar's warning of a plugin that is not running (the plugin's name, its detail) | El plugin «`{name}`» no se está ejecutando: `{name2}` |
| `{name}` is incompatible: `{name2}` | the sidebar's warning of a plugin that is not running (the plugin's name, its detail) | El plugin «`{name}`» es incompatible: `{name2}` |
| In project `{name}` | the thread list, the icon of a thread from another project (the project's name) | En el proyecto «`{name}`» |
| Search: `{name}` | a list's folded search button, its tooltip (the query typed) | Buscar: `{name}` |
| Open `{name}` — {label} | a recent thread's link on a phone's home screen, its title and the row's status (bb's own in the language's words, a plugin's as written) | Abrir el hilo «`{name}`» — {label} |
| Clear `{name}` | a plugin's form field, its clear button (the field's title) | Borrar «`{name}`» |
| `{name}` in this thread | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | `{name}` en este hilo |
| `{name}` on for agents | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | `{name}` activado para agentes |
| `{name}` needs more access | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | `{name}` necesita más acceso |
| Add `{name}`? | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | ¿Añadir `{name}`? |
| Change `{name}`? | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | ¿Cambiar `{name}`? |
| This project (`{name}`) | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | Este proyecto (`{name}`) |
| Project `{name}` | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | Proyecto `{name}` |
| Sent as the `{name}` header. | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | Se envía en el encabezado `{name}`. |
| Sent as the `{name}` headers. | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | Se envían en los encabezados `{name}`. |
| Keys for `{name}` | the MCP gateway: a connection's switch, a tool's switch, a sign-in's heading, an approval card's title and rows (the connection, the tool, the project, the headers) | Claves de `{name}` |
| Sign in to another `{name}` account | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | Iniciar sesión en otra cuenta de `{name}` |
| Sign in to `{name}` again | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | Volver a iniciar sesión en `{name}` |
| Add an API key for `{name}` | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | Añadir una clave de API para `{name}` |
| Use an API key for `{name}` | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | Usar una clave de API para `{name}` |
| Actions for `{name}` | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | Acciones de la cuenta «`{name}`» |
| New `{name}` account | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | Nueva cuenta de `{name}` |
| `{name}` API key | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | Clave de API de `{name}` |
| Name of `{name}` | bb harness's sign-ins: the buttons of a provider and an account, a new account's heading, the API key's and the name's fields (the provider, the account) | Nombre de «`{name}`» |
| Use `{name}` | the checkout picker, the row that uses the branch typed (the branch) | Usar `{name}` |
| Rendering `{name}` | the PDF viewer, its status while it renders the file (the file) | Renderizando `{name}` |
| Runs `{name}` | the ACP agent registry, an agent's command (the command) | Ejecuta `{name}` |
| Select `{name}` | storage retention, a BB development instance's checkbox and menu (the thread's title or the folder) | Seleccionar «`{name}`» |
| Actions for `{name}` | storage retention, a BB development instance's checkbox and menu (the thread's title or the folder) | Acciones de «`{name}`» |
| `{name}`, `{name2}` shared ports | bb connect, a machine's group of shared ports (the machine's name, the count) | `{name}`, puertos compartidos: `{name2}` |
| .`{name}` files | Settings, the plugins that draw code blocks: a choice's label (the languages) and a plugin's description in its menu (the plugin's id, its own description); Settings, the plugins that open files: a choice's label (the extensions) | Archivos .`{name}` |
| Retry `{name}` on `{name2}` | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | Reintentar la actualización de `{name}` en `{name2}` |
| Update `{name}` to `{name2}` | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | Actualizar `{name}` a `{name2}` |
| Retry on `{name}` now | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | Reintentar ahora en `{name}` |
| Check `{name}`'s CLIs again | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | Volver a comprobar las CLI de `{name}` |
| Retry failed updates on `{name}` | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | Reintentar las actualizaciones fallidas en `{name}` |
| Retry `{name}` update to `{name2}` | Settings → Updates, the screen-reader label of an action's button after bb's state and " · ": a machine's actions, a provider's update on it, a plugin's update (the machine, the provider, the plugin and its version, read from the label) | Reintentar la actualización de `{name}` a `{name2}` |

## The sidebar's usage panel

A usage window in the panel at the bottom of the sidebar
(`dict/es/patterns.json`, the entries with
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
| now | ahora |
| `{n}`h · `{name}` | `{n}` h · `{name}` |
| `{n}`d · `{name}` | `{n}` d · `{name}` |
| `{n}`d usage | Uso de `{n}` d |
| `{label}` · `{label2}` | `{label}` · `{label2}` |
| `{label}`: `{label2}`. `{label3}` | `{label}`: `{label2}`. `{label3}` |

## The GitHub plugin's list: column "Updated"

The time in the column "Updated" of the GitHub plugin's list of issues and
pull requests (`dict/es/patterns.json`, the entries with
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
(`dict/es/context.json`). The place is what bb shows around the
string, always its English: an element's aria-label (a name screen readers
announce), the text next to it, or the settings section it is in. Everywhere
else the string's own row applies.

| English | Where | Translation | Note |
|---|---|---|---|
| New | inside an element with aria-label "New messages" | Nuevos | the divider above unread messages in a thread; elsewhere "New" is a file or a plugin |
| open | next to the icon "ArrowUpRight" | abrir | the hover hint of a recent file in a new tab's file search and of a recent page in a browser tab: bb's arrow icon ArrowUpRight and the word, in place of the time (#212); the GitHub plugin's state badges have entries of their own (markup, #221), and its search suggestion is:open stays as bb wrote it |
| open | as the word of bb's markup "github-pr-state" | abierta | the GitHub plugin: a pull request's state badge (a dot and the word) in its header and in the list of pull requests (#221); the same word in the plugin's search suggestions, a value of is: and state: inserted into the query, stays as bb wrote it |
| draft | as the word of bb's markup "github-pr-state" | borrador | the GitHub plugin: a pull request's state badge, a draft (#221) |
| merged | as the word of bb's markup "github-pr-state" | fusionada | the GitHub plugin: a pull request's state badge (#221); the search suggestion is:merged stays as bb wrote it |
| closed | as the word of bb's markup "github-pr-state" | cerrada | the GitHub plugin: a pull request's state badge (#221); the search suggestion is:closed stays as bb wrote it |
| open | as the word of bb's markup "github-issue-state" | abierta | the GitHub plugin: an issue's state in the list of issues, on the button that opens the menu to change it (#221) |
| closed | as the word of bb's markup "github-issue-state" | cerrada | the GitHub plugin: an issue's state in the list of issues, on the button that opens the menu to change it (#221) |
| approved | as the word of bb's markup "github-review-decision" | aprobada | the GitHub plugin: a pull request's review decision badge after its state badge, next to "changes requested" and "review required" (#221) |
| approved | as the word of bb's markup "github-review-state" | aprobó | the GitHub plugin: a review's state after the reviewer's login, in a pull request's activity ("alice approved · 2d ago") and in its list of reviewers, like "requested changes" (#221) |
| commented | as the word of bb's markup "github-review-state" | comentó | the GitHub plugin: a review's state after the reviewer's login, in a pull request's activity and in its list of reviewers (#221) |
| dismissed | as the word of bb's markup "github-review-state" | revisión descartada | the GitHub plugin: a review's state after the reviewer's login whose review was dismissed, in a pull request's activity and in its list of reviewers, like "review requested" (#221) |
| state — open, closed, merged | as the word of bb's markup "github-suggestion-hint" | estado — open, closed, merged | the GitHub plugin: the hint beside the search qualifier is: under the filter (the values it lists stay as one types them) (#235) |
| assigned user, or @me | as the word of bb's markup "github-suggestion-hint" | responsable o @me | the GitHub plugin: the hint beside the search qualifier assignee: under the filter (the values it lists stay as one types them) (#235) |
| opened by | as the word of bb's markup "github-suggestion-hint" | abierta por | the GitHub plugin: the hint beside the search qualifier author: under the filter (#235) |
| has label | as the word of bb's markup "github-suggestion-hint" | con etiqueta | the GitHub plugin: the hint beside the search qualifier label: under the filter (#235) |
| in repository | as the word of bb's markup "github-suggestion-hint" | en el repositorio | the GitHub plugin: the hint beside the search qualifier repo: under the filter (#235) |
| missing — assignee, label | as the word of bb's markup "github-suggestion-hint" | falta — assignee, label | the GitHub plugin: the hint beside the search qualifier no: under the filter (the values it lists stay as one types them) (#235) |
| Open | as the word of bb's markup "github-issue-state-choice" | Abierta | the GitHub plugin: the choice "Open" of an issue's state (a dot and the word) in the menu of the list's state button and in the select on an issue's page, the issue's state like the button's "open" (github-issue-state); the general "Open" is the action (#235) |
| Closed | as the word of bb's markup "github-issue-state-choice" | Cerrada | the GitHub plugin: the choice "Closed" of an issue's state in the menu of the list's state button and in the select on an issue's page, the issue's state like the button's "closed" (github-issue-state) (#235) |
| Assignee | as the word of bb's markup "github-list-header" | Asignado | the GitHub plugin: the uppercase column header of the list of issues and pull requests, a column 80 px wide at 11 px; the general «Responsable» is wider than the column and runs into the next header, "Status" (#240) |
| error | as the word of bb's markup "timeline-row-status" | *kept in English on purpose* | bb's status after a single row of an agent's work that failed, in a thread's timeline ("Ran command npm test 3s error", #271); the same word elsewhere (a plugin's state or value) stays as written |
| interrupted | as the word of bb's markup "timeline-row-status" | interrumpido | bb's status after a single row of an agent's work that was interrupted, in a thread's timeline ("Read file src/app.ts interrupted", #271); the same word elsewhere stays as written |
| parent | as the word of bb's markup "mention-relation" | hilo padre | a thread's relation badge in the composer's mention menu (\`@\`), the thread being the parent of the one being written, like "child thread", "same parent" (#302); the row's hint "\<title\> · parent" reads it so too. A timeline row's lone "parent" is no badge (rows.json) |
| Active | as the word of bb's markup "account-active" | Activa | the Account Pooler's badge on each account selected for new conversations (one badge per account), after the plan's badge in the account's row and in its details dialog (#315), so one account, agreeing with the account («cuenta», as «usada» in its row); bb's general "Active" («Activos») names several things in bb's lists and filters (threads, automations, tasks) |
| Refresh usage | next to "Disable" | Actualizar | Account Pooler: the details dialog of an account, its footer of buttons (Disable or Enable, Refresh usage, Sign in again, Remove) in one row that does not wrap; the short word keeps the row on a 390 px phone (#161) |
| Refresh usage | next to "Enable" | Actualizar | Account Pooler: the details dialog of an account, its footer of buttons (Disable or Enable, Refresh usage, Sign in again, Remove) in one row that does not wrap; the short word keeps the row on a 390 px phone (#161) |
| Sign in again | next to "Refresh usage" | Entrar | Account Pooler: the details dialog of an account, its footer of buttons (Disable or Enable, Refresh usage, Sign in again, Remove) in one row that does not wrap; the short word keeps the row on a 390 px phone (#161); «Entrar», the glossary's short sign-in |
| API key | inside an element with aria-label "Model providers" | Clave | bb harness: the placeholder of a model provider's API key form (one row with Save and Cancel that does not wrap), in its list "Model providers"; the general entry does not fit the field on a 390 px phone (#336). Elsewhere "API key" (the Account Pooler's account kind, the plugin API docs) keeps the general entry |
| API key | inside an element with aria-label "Signed in" | Clave | bb harness: the placeholder of a model provider's API key form (one row with Save and Cancel that does not wrap), in its list "Signed in"; the general entry does not fit the field on a 390 px phone (#336). Elsewhere "API key" (the Account Pooler's account kind, the plugin API docs) keeps the general entry |
| elapsed | as the word of bb's markup "workflow-run-time" | de ejecución | the workflows plugin's panel of a run (\`Or\`), the line under the run's name of a run without agents: bb's time ("12s"), a space and "elapsed" while it runs (#366); with agents the count comes first and rows.json reads the line. The same word elsewhere stays as written: a row would also read a GitHub login "@elapsed" |
| total | as the word of bb's markup "workflow-run-time" | en total | the workflows plugin's panel of a run (\`Or\`), the line under the run's name of a run without agents, once it is over: bb's time, a space and "total" (#366); with agents rows.json reads the line. The same word elsewhere stays as written |
| From | as the word of bb's markup "queued-sender" | De | bb's "From" before the sender of a queued message in its row (QueuedMessagesList \`Ut\`, #389), in the words of the line's hint "From {name}" (patterns.json, place queued-sender); the general "From" is another place's word |
| Open | in the plugin "bb--github-pr-status" | Abierta | GitHub PR Status: a pull request's state, the only "Open" the plugin writes (\`Y.open.label\`): the state pill of a thread's info row (\`Ds\`), the icon's title and tooltip line alone (\`xo\`, \`Gs\`), and the first piece of its joined labels (#404); the general "Open" is the action |
| open | in the plugin "bb--github-pr-status" | abierta | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, "Pull request #12, open, checks failing", #404) |
| draft | in the plugin "bb--github-pr-status" | borrador | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, #404) |
| merged | in the plugin "bb--github-pr-status" | fusionada | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, #404) |
| closed | in the plugin "bb--github-pr-status" | cerrada | GitHub PR Status: a pull request's state, lowercased, in the status icon's screen-reader label (\`Gs\`, #404) |
| and try again. | next to "getbb.app rejected the new pairing." | y volver a intentarlo. | bb connect, a rejected pairing: "getbb.app rejected the new pairing.", the link "Get a new code" and " and try again." (#330). A row cannot cross the link (#164); the tail goes on from the link's infinitive, so the line reads whole. Alone the fragment stays English (an empty exact value) |
| . Install one and every agent you use in bb can run it. | next to "Trending agent skills from" | . Instala una y cualquier agente que uses en bb podrá ejecutarla. | the skills page's intro (bb 0.52, skills plugin \`Ec\`): "Trending agent skills from", the link "skills.sh" and ". Install one and every agent you use in bb can run it." (#469). A row cannot translate the link's text (#164); the tail goes on after the link, so the intro reads whole. Alone the tail stays English (an empty exact value) |
| to see available devices. | next to "Check microphone access" | para ver los dispositivos disponibles. | Settings → Voice input, no microphone listed (bb 0.52, SettingsView \`va\`): the button "Check microphone access", " " and "to see available devices." (#469). A row cannot translate the button's text (#164); the tail goes on from the button's verb, so the line reads whole. Alone the tail stays English (an empty exact value) |
| Install | next to ", then join the bb beta to install the app on your iPhone." | Instala | Settings → Mobile, iOS (bb 0.52, SettingsView \`Si\`): "Install", the link "TestFlight" and ", then join the bb beta to install the app on your iPhone." (#469). A row cannot translate the link's text (#164); the lead and the tail read whole around the app's name. Alone the tail stays English (an empty exact value) |
| , then join the bb beta to install the app on your iPhone. | next to "Install" | , luego únete a la beta de bb para instalar la app en tu iPhone. | Settings → Mobile, iOS (bb 0.52, SettingsView \`Si\`): "Install", the link "TestFlight" and ", then join the bb beta to install the app on your iPhone." (#469). A row cannot translate the link's text (#164); the lead and the tail read whole around the app's name. Alone the tail stays English (an empty exact value) |
| Get the latest app | next to "and it signs in for you, or enter a code below." | Descarga la última app | the pairing screen of an outdated bb app (bb 0.52, PairingScreen): bb's reason "This version of the bb app can't sign in to bb on its own.", the link "Get the latest app" and "and it signs in for you, or enter a code below." (#469). A row cannot translate the link's text (#164); the link and the tail read as one sentence. Alone the tail stays English (an empty exact value) |
| and it signs in for you, or enter a code below. | next to "Get the latest app" | e iniciará sesión por ti, o introduce un código abajo. | the pairing screen of an outdated bb app (bb 0.52, PairingScreen): bb's reason "This version of the bb app can't sign in to bb on its own.", the link "Get the latest app" and "and it signs in for you, or enter a code below." (#469). A row cannot translate the link's text (#164); the link and the tail read as one sentence. Alone the tail stays English (an empty exact value) |
| global settings | next to "Managed in" | los ajustes globales | Settings → Projects, a project's environment variables (bb 0.52, ProjectsSettingsSection \`Se\`/\`Ce\`): "Managed in" + the link "global settings" + "." (#469). A row cannot translate a piece inside the link (#164); the link's words go on from the lead here, so the line reads whole. Alone the link stays English (an empty exact value) |
| global settings | next to "Inherited from" | los ajustes globales | Settings → Projects, a project's environment variables (bb 0.52, ProjectsSettingsSection \`Se\`/\`Ce\`): "Inherited from" + the link "global settings" + "." (#469). A row cannot translate a piece inside the link (#164); the link's words go on from the lead here, so the line reads whole. Alone the link stays English (an empty exact value) |
| Sign in | next to "your browser" | Inicia sesión | the first run, an agent's sign-in in the browser when bb knows no host: "Sign in " or "Enter this code " + "in " + the link "your browser" + "." or ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`, #474). A row cannot translate the link's text (#164); the pieces read whole around it here. Alone "in", the link and the tail stay English (an empty exact value) |
| in | next to "your browser" | en | the first run, an agent's sign-in in the browser when bb knows no host: "Sign in " or "Enter this code " + "in " + the link "your browser" + "." or ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`, #474). A row cannot translate the link's text (#164); the pieces read whole around it here. Alone "in", the link and the tail stay English (an empty exact value) |
| your browser | next to "in" | tu navegador | the first run, an agent's sign-in in the browser when bb knows no host: "Sign in " or "Enter this code " + "in " + the link "your browser" + "." or ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`, #474). A row cannot translate the link's text (#164); the pieces read whole around it here. Alone "in", the link and the tail stay English (an empty exact value) |
| , then paste the code it shows you. | next to "your browser" | . Luego, pega el código que te muestre. | the first run, an agent's sign-in in the browser when bb knows no host: "Sign in " or "Enter this code " + "in " + the link "your browser" + "." or ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`, #474). A row cannot translate the link's text (#164); the pieces read whole around it here. Alone "in", the link and the tail stay English (an empty exact value) |
| Also used by | next to ". Context determines which command runs." | También lo usa: | Settings → Keyboard shortcuts, a shortcut that other commands use too: "Also used by " + the commands' titles + ". Context determines which command runs." (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the lead and the tail read whole around them here. Alone the tail stays English (an empty exact value) |
| . Context determines which command runs. | next to "Also used by" | . El contexto determina qué comando se ejecuta. | Settings → Keyboard shortcuts, a shortcut that other commands use too: "Also used by " + the commands' titles + ". Context determines which command runs." (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the lead and the tail read whole around them here. Alone the tail stays English (an empty exact value) |
| Shortcut already used by | next to ". Replace it with" | El atajo ya lo usa: | Settings → Keyboard shortcuts, a new shortcut that another command has: "Shortcut already used by" + " " + the commands' titles + ". Replace it with" + " " + the command's title + "?" (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the pieces read whole around them here. Alone ". Replace it with" stays English (an empty exact value) |
| . Replace it with | next to "Shortcut already used by" | . ¿Reemplazarlo por | Settings → Keyboard shortcuts, a new shortcut that another command has: "Shortcut already used by" + " " + the commands' titles + ". Replace it with" + " " + the command's title + "?" (bb 0.52, SettingsView, #474). The titles are bb's labels, translated alone, which a row would keep English; the pieces read whole around them here. Alone ". Replace it with" stays English (an empty exact value) |
| No route is ready yet. Set one up in | next to "Settings → Machines" | Todavía no hay ninguna ruta lista. Configura una en | Settings → Mobile, Connect your phone with no route (bb 0.52, AddMachineDialog): "No route is ready yet. Set one up in" + " " + the link "Settings → Machines" + "." (#475). A row cannot translate the link's text (#164); the link's words go on from the lead here, so the line reads whole. Alone the lead and the link stay English (an empty exact value) |
| Settings → Machines | next to "No route is ready yet. Set one up in" | Ajustes → Máquinas | Settings → Mobile, Connect your phone with no route (bb 0.52, AddMachineDialog): "No route is ready yet. Set one up in" + " " + the link "Settings → Machines" + "." (#475). A row cannot translate the link's text (#164); the link's words go on from the lead here, so the line reads whole. Alone the lead and the link stay English (an empty exact value) |
| Signed out here, but getbb.app didn't confirm it revoked this server ( | next to "). Remove it from" | Se cerró la sesión aquí, pero getbb.app no confirmó que revocó este servidor ( | bb account, a sign-out whose revocation failed (bb 0.52, bb-account plugin \`Ko\`): "Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + " " + the link "your dashboard" + "." (#475). The message stays as bb wrote it and a row cannot translate the link's text (#164); the pieces read whole around them here. Alone each piece stays English (an empty exact value) |
| ). Remove it from | next to "Signed out here, but getbb.app didn't confirm it revoked this server (" | ). Quítalo desde | bb account, a sign-out whose revocation failed (bb 0.52, bb-account plugin \`Ko\`): "Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + " " + the link "your dashboard" + "." (#475). The message stays as bb wrote it and a row cannot translate the link's text (#164); the pieces read whole around them here. Alone each piece stays English (an empty exact value) |
| your dashboard | next to "). Remove it from" | tu panel | bb account, a sign-out whose revocation failed (bb 0.52, bb-account plugin \`Ko\`): "Signed out here, but getbb.app didn't confirm it revoked this server (" + bb's message + "). Remove it from" + " " + the link "your dashboard" + "." (#475). The message stays as bb wrote it and a row cannot translate the link's text (#164); the pieces read whole around them here. Alone each piece stays English (an empty exact value) |

## Sentences translated as one unit

Sentences bb builds from several pieces (`dict/es/rows.json`): a
timeline row such as "Waiting for approval │ to run │ ls -la", or a dialog
sentence around a number. The pieces are separated by │ and keep their
order; `[…]` is a value bb fills in (a command, a tool name) and that stays
as it is, ∅ a piece left empty. Words may move from one piece to another.
Lines of the English column are spellings of the same sentence.

| English | Translation | Note |
|---|---|---|
| Waiting for approval │ to run │ \[…\] | Esperando aprobación │ para ejecutar │ \[…\] | timeline: a command waiting for approval; the command follows and stays as it is |
| Waiting for approval │ to use │ \[…\] | Esperando aprobación │ para usar │ \[…\] | timeline: a tool call waiting for approval; the tool or its summary follows |
| Waiting for permission │ to use │ \[…\] | Esperando permiso │ para usar │ \[…\] | timeline: a permission request; the tool name follows |
| Delivering permission │ to use │ \[…\] | Entregando permiso │ para usar │ \[…\] | timeline: an answered permission request on its way to the agent |
| Waiting for approval to edit │ files | Esperando aprobación para editar │ archivos | timeline: file changes waiting for approval |
| Listed │ files in `{name}` | Se listaron │ los archivos de `{name}` | timeline: a finished file listing; {name} is the folder |
| Listing │ files in `{name}` | Listando │ archivos de `{name}` | timeline: a file listing in progress; {name} is the folder |
| Its │ `{n}` child thread │ will be deleted too.<br>Its │ `{n}` child threads │ will be deleted too. | **1:** Su │ `{n}` hilo hijo │ también se eliminará.<br>**1000000:** Sus │ `{n}` hilos hijo │ también se eliminarán.<br>**0, 2, 3:** Sus │ `{n}` hilos hijo │ también se eliminarán. | Delete thread? dialog, a thread with child threads |
| Their │ `{n}` child thread │ will be deleted too.<br>Their │ `{n}` child threads │ will be deleted too. | **1:** Su │ `{n}` hilo hijo │ también se eliminará.<br>**1000000:** Sus │ `{n}` hilos hijo │ también se eliminarán.<br>**0, 2, 3:** Sus │ `{n}` hilos hijo │ también se eliminarán. | Delete N threads? dialog, threads with child threads |
| Its │ `{n}` child thread │ will be archived too. Archived threads stay available and can be unarchived.<br>Its │ `{n}` child threads │ will be archived too. Archived threads stay available and can be unarchived. | **1:** Su │ `{n}` hilo hijo │ también se archivará. Los hilos archivados siguen disponibles y se pueden desarchivar.<br>**1000000:** Sus │ `{n}` hilos hijo │ también se archivarán. Los hilos archivados siguen disponibles y se pueden desarchivar.<br>**0, 2, 3:** Sus │ `{n}` hilos hijo │ también se archivarán. Los hilos archivados siguen disponibles y se pueden desarchivar. | Archive thread? dialog, a thread with child threads |
| Their │ `{n}` child thread │ will be archived too. Archived threads stay available and can be unarchived.<br>Their │ `{n}` child threads │ will be archived too. Archived threads stay available and can be unarchived. | **1:** Su │ `{n}` hilo hijo │ también se archivará. Los hilos archivados siguen disponibles y se pueden desarchivar.<br>**1000000:** Sus │ `{n}` hilos hijo │ también se archivarán. Los hilos archivados siguen disponibles y se pueden desarchivar.<br>**0, 2, 3:** Sus │ `{n}` hilos hijo │ también se archivarán. Los hilos archivados siguen disponibles y se pueden desarchivar. | Archive N threads? dialog, threads with child threads |
| Waiting │ for approval on `{n}` command<br>Waiting │ for approval on `{n}` commands | **1:** Esperando │ aprobación para `{n}` comando<br>**1000000, 0, 2, 3:** Esperando │ aprobación para `{n}` comandos | timeline: header of a group of commands waiting for approval |
| Waiting │ for approval on `{n}` file change<br>Waiting │ for approval on `{n}` file changes | **1:** Esperando │ aprobación para `{n}` cambio de archivo<br>**1000000, 0, 2, 3:** Esperando │ aprobación para `{n}` cambios de archivos | timeline: header of a group of file changes waiting for approval |
| Waiting │ for approval on `{n}` tool<br>Waiting │ for approval on `{n}` tools | **1:** Esperando │ aprobación para `{n}` herramienta<br>**1000000, 0, 2, 3:** Esperando │ aprobación para `{n}` herramientas | timeline: header of a group of tool calls waiting for approval |
| Searched │ for `{name}` in `{name2}` | Se buscó │ «`{name}`» en `{name2}` | timeline: a finished search; {name} is the query, {name2} the folder or file |
| Searched │ for `{name}` | Se buscó │ «`{name}`» | timeline: a finished search; {name} is the query |
| Searched │ in `{name}` | Se buscó │ en `{name}` | timeline: a finished search; {name} is the folder or file |
| Searched │ files | Se buscó │ en los archivos | timeline: a finished search; no query and no folder |
| Searching │ for `{name}` in `{name2}` | Buscando │ «`{name}`» en `{name2}` | timeline: a search in progress; {name} is the query, {name2} the folder or file |
| Searching │ for `{name}` | Buscando │ «`{name}`» | timeline: a search in progress; {name} is the query |
| Searching │ in `{name}` | Buscando │ en `{name}` | timeline: a search in progress; {name} is the folder or file |
| Searching │ files | Buscando │ en los archivos | timeline: a search in progress; no query and no folder |
| Explored │ `{n}` file<br>Explored │ `{n}` files | **1:** Explorado: │ `{n}` archivo<br>**1000000, 0, 2, 3:** Explorado: │ `{n}` archivos | timeline: header of a finished group of files read |
| Explored │ `{n}` search<br>Explored │ `{n}` searches | **1:** Explorado: │ `{n}` búsqueda<br>**1000000, 0, 2, 3:** Explorado: │ `{n}` búsquedas | timeline: header of a finished group of searches |
| Explored │ `{n}` list<br>Explored │ `{n}` lists | **1:** Explorado: │ `{n}` lista<br>**1000000, 0, 2, 3:** Explorado: │ `{n}` listas | timeline: header of a finished group of file listings |
| Explored │ {list} | Explorado: │ {list} | timeline: header of a finished group that counts several kinds (files read, searches, file listings) |
| Exploring │ `{n}` file<br>Exploring │ `{n}` files | **1:** Explorando │ `{n}` archivo<br>**1000000, 0, 2, 3:** Explorando │ `{n}` archivos | timeline: header of a running group of files read |
| Exploring │ `{n}` search<br>Exploring │ `{n}` searches | **1:** Explorando │ `{n}` búsqueda<br>**1000000, 0, 2, 3:** Explorando │ `{n}` búsquedas | timeline: header of a running group of searches |
| Exploring │ `{n}` list<br>Exploring │ `{n}` lists | **1:** Explorando │ `{n}` lista<br>**1000000, 0, 2, 3:** Explorando │ `{n}` listas | timeline: header of a running group of file listings |
| Exploring │ {list} | Explorando │ {list} | timeline: header of a running group that counts several kinds (files read, searches, file listings) |
| Updated │ plan `{n}` time<br>Updated │ plan `{n}` times | **1:** Plan actualizado │ `{n}` vez<br>**1000000, 0, 2, 3:** Plan actualizado │ `{n}` veces | timeline: header of a finished group of plan updates (bb splits "Updated plan 2 times" at its first space); more concepts of the summary may follow the count (#263) |
| Updating │ plan | Actualizando │ plan | timeline: header of a running group of plan updates ("Updating plan" split at its first space); more concepts of the summary may follow (#263) |
| Researched │ {list} | Investigado: │ {list} | timeline: header of a finished group of web research (search queries, web pages); more concepts of the summary may follow (#263) |
| Researching │ {list} | Investigando │ {list} | timeline: header of a running group of web research (search queries, web pages); more concepts of the summary may follow (#263) |
| Waiting │ for approval on {list} | Esperando │ aprobación para {list} | timeline: header of a group of approvals of several kinds (commands, file changes, tools) waiting (#263) |
| Denied │ {list} | Denegado: │ {list} | timeline: header of a group of approvals the person denied, one kind or several (commands, file changes, tools) (#263) |
| Ran │ `{n}` command<br>Ran │ `{n}` commands | Comandos: │ `{n}` | timeline: header of a group of commands run (bb splits "Ran 2 commands" at its first space); more concepts of the summary may follow the count (#263). The noun carries the concept, as the one-node template (#471). |
| Running │ `{n}` command<br>Running │ `{n}` commands | **1:** Ejecutando │ `{n}` comando<br>**1000000, 0, 2, 3:** Ejecutando │ `{n}` comandos | timeline: header of a group of running commands (bb splits "Running 2 commands" at its first space); more concepts of the summary may follow the count (#263). As the one-node template; the bare «En curso» takes no count. |
| Ran │ `{n}` subagent<br>Ran │ `{n}` subagents | Subagentes: │ `{n}` | timeline: header of a group of subagents run (bb splits "Ran 2 subagents" at its first space); more concepts of the summary may follow the count (#263). The noun carries the concept, as the one-node template (#471). |
| Running │ `{n}` subagent<br>Running │ `{n}` subagents | **1:** Ejecutando │ `{n}` subagente<br>**1000000, 0, 2, 3:** Ejecutando │ `{n}` subagentes | timeline: header of a group of running subagents (bb splits "Running 2 subagents" at its first space); more concepts of the summary may follow the count (#263). As the one-node template; the bare «En curso» takes no count. |
| Ran │ `{n}` tool<br>Ran │ `{n}` tools | Herramientas: │ `{n}` | timeline: header of a group of tools run (bb splits "Ran 2 tools" at its first space); more concepts of the summary may follow the count (#263). The noun carries the concept, as the one-node template (#471). |
| Running │ `{n}` tool<br>Running │ `{n}` tools | **1:** Ejecutando │ `{n}` herramienta<br>**1000000, 0, 2, 3:** Ejecutando │ `{n}` herramientas | timeline: header of a group of running tools (bb splits "Running 2 tools" at its first space); more concepts of the summary may follow the count (#263). As the one-node template; the bare «En curso» takes no count. |
| Ran │ `{n}` plugin step<br>Ran │ `{n}` plugin steps | Pasos de plugin: │ `{n}` | timeline: header of a group of plugin steps run (bb splits "Ran 2 plugin steps" at its first space); more concepts of the summary may follow the count (#263). The noun carries the concept, as the one-node template (#471). |
| Running │ `{n}` plugin step<br>Running │ `{n}` plugin steps | **1:** Ejecutando │ `{n}` paso de plugin<br>**1000000, 0, 2, 3:** Ejecutando │ `{n}` pasos de plugin | timeline: header of a group of running plugin steps (bb splits "Running 2 plugin steps" at its first space); more concepts of the summary may follow the count (#263). As the one-node template; the bare «En curso» takes no count. |
| Created │ `{n}` file<br>Created │ `{n}` files | **1:** Creado: │ `{n}` archivo<br>**1000000, 0, 2, 3:** Creado: │ `{n}` archivos | timeline: header of a group of created files (bb splits "Created 2 files" at its first space); more concepts of the summary may follow the count (#263). The colon keeps the participle from agreeing with the count, as «Explorado:». |
| Deleted │ `{n}` file<br>Deleted │ `{n}` files | **1:** Eliminado: │ `{n}` archivo<br>**1000000, 0, 2, 3:** Eliminado: │ `{n}` archivos | timeline: header of a group of deleted files (bb splits "Deleted 2 files" at its first space); more concepts of the summary may follow the count (#263). The colon keeps the participle from agreeing with the count, as «Explorado:». |
| Edited │ `{n}` file<br>Edited │ `{n}` files | **1:** Editado: │ `{n}` archivo<br>**1000000, 0, 2, 3:** Editado: │ `{n}` archivos | timeline: header of a group of edited files (bb splits "Edited 2 files" at its first space); more concepts of the summary may follow the count (#263). The colon keeps the participle from agreeing with the count, as «Explorado:». |
| Renamed │ `{n}` file<br>Renamed │ `{n}` files | **1:** Renombrado: │ `{n}` archivo<br>**1000000, 0, 2, 3:** Renombrado: │ `{n}` archivos | timeline: header of a group of renamed files (bb splits "Renamed 2 files" at its first space); more concepts of the summary may follow the count (#263). The colon keeps the participle from agreeing with the count, as «Explorado:». |
| Viewed │ `{n}` image<br>Viewed │ `{n}` images | **1:** Visto: │ `{n}` imagen<br>**1000000, 0, 2, 3:** Visto: │ `{n}` imágenes | timeline: header of a group of viewed images (bb splits "Viewed 2 images" at its first space); more concepts of the summary may follow the count (#263). The colon keeps the participle from agreeing with the count, as «Explorado:». |
| Generated │ `{n}` image<br>Generated │ `{n}` images | **1:** Generado: │ `{n}` imagen<br>**1000000, 0, 2, 3:** Generado: │ `{n}` imágenes | timeline: header of a group of generated images (bb splits "Generated 2 images" at its first space); more concepts of the summary may follow the count (#263). The colon keeps the participle from agreeing with the count, as «Explorado:». |
| Searched files │ for `{name}` in `{name2}` | Se buscó │ «`{name}`» en `{name2}` | timeline: a search by a tool with its own label (Claude Code's Grep), finished; {name} is the query, {name2} the folder or file |
| Searched files │ for `{name}` | Se buscó │ «`{name}`» | timeline: a search by a tool with its own label (Claude Code's Grep), finished; {name} is the query |
| Searching files │ for `{name}` in `{name2}` | Buscando │ «`{name}`» en `{name2}` | timeline: a search by a tool with its own label (Claude Code's Grep), in progress; {name} is the query, {name2} the folder or file |
| Searching files │ for `{name}` | Buscando │ «`{name}`» | timeline: a search by a tool with its own label (Claude Code's Grep), in progress; {name} is the query |
| Found files │ matching `{name}` in `{name2}` | Archivos encontrados │ con el patrón «`{name}`» en `{name2}` | timeline: a file search by pattern (Claude Code's Glob), finished; {name} is the pattern, {name2} the folder or file |
| Found files │ matching `{name}` | Archivos encontrados │ con el patrón «`{name}`» | timeline: a file search by pattern (Claude Code's Glob), finished; {name} is the pattern |
| Finding files │ matching `{name}` in `{name2}` | Buscando archivos │ con el patrón «`{name}`» en `{name2}` | timeline: a file search by pattern (Claude Code's Glob), in progress; {name} is the pattern, {name2} the folder or file |
| Finding files │ matching `{name}` | Buscando archivos │ con el patrón «`{name}`» | timeline: a file search by pattern (Claude Code's Glob), in progress; {name} is the pattern |
| New │ branch | Nueva │ rama | branch picker (project checkout), the item under "Start from:": bb renders "New" and a muted "branch" as two spans |
| This bb stays signed in to your bb account. Turn remote access on to reach it again │ at `{name}` │ . | Este bb mantiene la sesión iniciada en tu cuenta de bb. Activa el acceso remoto para volver a acceder a él │ en `{name}` │ . | Settings → bb connect, remote access off: bb's sentence, the address of this bb, and the period are three text nodes |
| This bb stays signed in to your bb account. Turn remote access on to reach it again │ . | Este bb mantiene la sesión iniciada en tu cuenta de bb. Activa el acceso remoto para volver a acceder a él │ . | Settings → bb connect, remote access off, before this bb has an address: the sentence and the period |
| Remote access uses your bb account. Once you sign in, this bb gets a private URL like │ \[…\] │ \[…\] │ . Your code and data stay on this machine. | El acceso remoto usa tu cuenta de bb. Al iniciar sesión, este bb obtiene una URL privada como │ \[…\] │ \[…\] │ . Tu código y tus datos se quedan en esta máquina. | Settings → bb connect, signed out: the sentence, then "you." and this server's domain in a code span, then the rest of the sentence; both stay as bb writes them |
| Sign out of │ \[…\] | Cerrar sesión en │ \[…\] | Settings → Plugins → bb harness: the button that confirms signing out; bb writes "Sign out of " and the provider's or the account's name as two text nodes, and the name stays as written |
| Signed in again to │ \[…\] | Sesión iniciada de nuevo en │ \[…\] | Account Pooler: the heading after signing in to an account again; the account's label stays as written |
| Connected │ \[…\] | Conectado │ \[…\] | Account Pooler: the heading after signing in to a new account; the account's label stays as written |
| Couldn't read changes in │ \[…\] │ : │ \[…\] | No se pudieron leer los cambios de │ \[…\] │ : │ \[…\] | Git panel: a repository whose changes bb could not read; the repository's label or path and the error stay as written |
| `{n}` thread │ selected<br>`{n}` threads │ selected | **1:** `{n}` hilo │ seleccionado<br>**1000000, 0, 2, 3:** `{n}` hilos │ seleccionados | bulk thread menu (several sidebar threads selected, right-click): bb renders the count and " selected" as two text nodes of one header |
| Open │ \[…\] │ and discard your unsaved changes? | ¿Abrir │ \[…\] │ y descartar los cambios sin guardar? | Monaco editor: another file opened over unsaved edits; the file name stays as it is |
| `{n}` │ to fix | `{n}` │ por corregir | Settings → Machines → a machine → Provider CLIs: the badge that links to the updates; bb renders the count and " to fix" as two text nodes |
| `{n}` │ thread<br>`{n}` │ threads | **1:** `{n}` │ hilo<br>**1000000, 0, 2, 3:** `{n}` │ hilos | Settings → Archived threads: the count in the header of a project's group; bb renders the count, a space and "thread" or "threads" as three text nodes of one span (#289) |
| This permanently deletes the database, settings and plugin data │ \[…\] │ kept when the server moved to │ \[…\] │ . The server on │ \[…\] │ is not affected. | Esto elimina para siempre la base de datos, los ajustes y los datos de plugins que │ \[…\] │ conservó al trasladar el servidor a │ \[…\] │ . El servidor en │ \[…\] │ no se ve afectado. | Settings → Machines → the machine the server moved away from → Delete old copy: the confirmation; bb renders the sentence as text nodes around the machine's name and the new server's name (twice), which stay as they are (#153) |
| `{n}` │ of │ `{n2}` | `{n}` │ de │ `{n2}` | question card with several questions: the counter next to the tabs ("1 of 3"); bb renders the position, " of " and the count as three text nodes |
| Sent to │ \[…\] | Enviado a │ \[…\] | thread timeline: a message this thread's agent sent to another thread (bb thread tell); bb renders "Sent to" in its own span and the recipient's link right after it, outside that span, so the entry takes that one element as its last slot (trailingSibling, #189); the recipient's title stays as it is |
| Delivered │ \[…\] │ result | Resultado de │ \[…\] │ entregado | thread timeline: the title of bb's system message after it delivered a tool's result to the agent (thread-detail \`zL\`, \`tool-result-delivered\`, rendered by \`bL\`): "Delivered", the tool's name and "result" as three spans of one row, the words as the queue's notice "Delivered {name} result" reads them (\`queued-notice\`); the tool's name stays as written (#403) |
| Waiting for approval │ to edit │ \[…\] | Esperando aprobación │ para editar │ \[…\] | timeline: a file change waiting for approval; the path follows and stays as it is |
| \[…\] │ assigned to │ parent | \[…\] │ asignado │ al hilo padre | timeline: a parent change that names no parent thread; bb writes its own "parent" (no link) in the parent's place, and the form depends on the verb (#213); the child thread's link stays as it is |
| \[…\] │ released from │ parent | \[…\] │ liberado │ del hilo padre | timeline: a parent change that names no parent thread; bb writes its own "parent" (no link) in the parent's place, and the form depends on the verb (#213); the child thread's link stays as it is |
| \[…\] │ transferred to │ parent | \[…\] │ transferido │ al hilo padre | timeline: a parent change that names no parent thread; bb writes its own "parent" (no link) in the parent's place, and the form depends on the verb (#213); the child thread's link stays as it is |
| Showing the first │ \[…\] │ of │ \[…\] │ lines. | Mostrando las primeras líneas: │ \[…\] │ de │ \[…\] │ en total. | file preview: the note under a long text file (BbSourceCode, more than 5,000 lines or 512 KB); bb writes "Showing the first ", the shown count, " of", " ", the total and " lines." as six text nodes of one span, the counts in the browser's number format (toLocaleString: 5,000, 5.000, 5 000), so they are fixed slots and the sentence needs no agreement with them: either may be 1, a file of one line longer than 512 KB shows "1 of 1" (#218) |
| Too large to display ( │ \[…\] │ changed lines). | Diff demasiado grande para mostrarlo ( │ \[…\] │ líneas cambiadas). | Diff tab: a file with more than 20,000 changed lines; bb writes "Too large to display (", the count and " changed lines)." as three text nodes of one span, the count in the browser's number format (toLocaleString: 20,001, 20.001, 20 001), so it is a fixed slot right after the parenthesis and the words after it need no agreement with it; the link "Open file" follows outside the span (#222) |
| Showing the first │ \[…\] │ changed files. Additional changes are omitted. | Mostrando los primeros archivos cambiados: │ \[…\] │ — se omiten los demás cambios. | Diff tab: a diff with more files than bb lists; bb writes "Showing the first ", the number of files it shows and " changed files. Additional changes are omitted." as three text nodes of one status box, so the count is a fixed slot and no word agrees with it (bb's budget of bytes may cut the list at any length) (#230) |
| Showing the first │ \[…\] │ entries; this project is larger. | Mostrando las primeras entradas: │ \[…\] │ — el proyecto es más grande. | Monaco editor: the note under the file list of a project with more files and folders than bb lists; bb writes "Showing the first ", the count in the browser's number format (toLocaleString: 1,000, 1.000, 1 000) and " entries; this project is larger." as three text nodes of one paragraph, so the count is a fixed slot and no word agrees with it (#230) |
| `{n}`+ file │ · shown<br>`{n}`+ files │ · shown | **1:** `{n}`+ archivo │ · mostrado:<br>**1000000, 0, 2, 3:** `{n}`+ archivos │ · mostrado: | Diff tab: the toolbar summary of a diff bb cut off with insertions or deletions; bb writes "\<n\>+ file(s)" (the number of files it shows, raw, the plural s by English rules) and " · shown " as two text nodes of the summary span, then its own element with "+\<i\> -\<d\>", which stays as written; alone (no insertions or deletions) the count is the template "{n}+ file\|{n}+ files" (#236) |
| opened this issue · updated │ `{n}`m ago | abrió esta incidencia · actualizada │ hace `{n}` min | GitHub plugin: the first line of an issue's body, after the author's login (kept as written): bb writes "opened this issue · updated " and the time in minutes ("{n}m ago") as two text nodes (#253) |
| opened this issue · updated │ `{n}`h ago | abrió esta incidencia · actualizada │ hace `{n}` h | GitHub plugin: the first line of an issue's body, after the author's login (kept as written): bb writes "opened this issue · updated " and the time in hours ("{n}h ago") as two text nodes (#253) |
| opened this issue · updated │ `{n}`d ago | abrió esta incidencia · actualizada │ hace `{n}` d | GitHub plugin: the first line of an issue's body, after the author's login (kept as written): bb writes "opened this issue · updated " and the time in days ("{n}d ago") as two text nodes (#253) |
| opened this pull request · updated │ `{n}`m ago | abrió esta pull request · actualizada │ hace `{n}` min | GitHub plugin: the first line of a pull request's body, after the author's login (kept as written): bb writes "opened this pull request · updated " and the time in minutes ("{n}m ago") as two text nodes (#253) |
| opened this pull request · updated │ `{n}`h ago | abrió esta pull request · actualizada │ hace `{n}` h | GitHub plugin: the first line of a pull request's body, after the author's login (kept as written): bb writes "opened this pull request · updated " and the time in hours ("{n}h ago") as two text nodes (#253) |
| opened this pull request · updated │ `{n}`d ago | abrió esta pull request · actualizada │ hace `{n}` d | GitHub plugin: the first line of a pull request's body, after the author's login (kept as written): bb writes "opened this pull request · updated " and the time in days ("{n}d ago") as two text nodes (#253) |
| `{n}` │ / │ `{n2}` │ passing | `{n}` │ / │ `{n2}` │ con éxito | GitHub plugin: the summary of a pull request's checks, all passing or pending: bb writes the passing count, "/", the count of checks and " passing" as four text nodes (#253) |
| `{n}` │ / │ `{n2}` │ passing │ · `{n3}` failing | **1:** `{n}` │ / │ `{n2}` │ con éxito │ · `{n3}` fallida<br>**1000000, 0, 2, 3:** `{n}` │ / │ `{n2}` │ con éxito │ · `{n3}` fallidas | GitHub plugin: the summary of a pull request's checks with failing ones: the passing count, "/", the count of checks, " passing" and " · \<n\> failing" as five text nodes (#253) |
| Activity · │ `{n}` | Actividad · │ `{n}` | GitHub plugin: the heading over an issue's comments and a pull request's activity: bb writes "Activity · " and the count as two text nodes (#290) |
| Files changed · │ `{n}` | Archivos cambiados · │ `{n}` | GitHub plugin: the heading over a pull request's changed files: bb writes "Files changed · " and the count as two text nodes, then the additions and deletions (#290) |
| · │ `{n}` │ file | · │ `{n}` │ archivo | GitHub plugin: a pull request's header, the change summary "+12 −3 · 1 file" after the additions and deletions: bb writes "· ", the count and " file" as three text nodes (#290) |
| · │ `{n}` │ file │ s | **1:** · │ `{n}` │ archivo │ ∅<br>**1000000, 0, 2, 3:** · │ `{n}` │ archivos │ ∅ | GitHub plugin: a pull request's header, the change summary "+12 −3 · 5 files" after the additions and deletions: bb writes "· ", the count, " file" and "s" as four text nodes (#290) |
| \[…\] │ · other accounts preferred from │ `{n}` │ % | \[…\] │ · a partir del │ `{n}` │ % se prefieren otras cuentas | Account Pooler: a usage window's line in an account's details dialog, under the window's bar: bb writes the usage ("42%" or "—", kept as written), then " ", "· other accounts preferred from ", the threshold and "%" as text nodes (#241); a window without a reset time |
| \[…\] │ · resets in `{n}`h `{n2}`m │ · other accounts preferred from │ `{n3}` │ % | \[…\] │ · reinicio en `{n}` h `{n2}` min │ · a partir del │ `{n3}` │ % se prefieren otras cuentas | Account Pooler: a usage window's line in an account's details dialog, under the window's bar: bb writes the usage ("42%" or "—", kept as written), then " · resets in \<h\>h \<m\>m", " ", "· other accounts preferred from ", the threshold and "%" as text nodes (#241) |
| \[…\] │ · resets in `{n}`m │ · other accounts preferred from │ `{n2}` │ % | \[…\] │ · reinicio en `{n}` min │ · a partir del │ `{n2}` │ % se prefieren otras cuentas | Account Pooler: a usage window's line in an account's details dialog, under the window's bar: bb writes the usage ("42%" or "—", kept as written), then " · resets in \<m\>m" (under an hour), " ", "· other accounts preferred from ", the threshold and "%" as text nodes (#241) |
| \[…\] │ · resets `{name}` │ · other accounts preferred from │ `{n}` │ % | \[…\] │ · reinicio: `{name}` │ · a partir del │ `{n}` │ % se prefieren otras cuentas | Account Pooler: a usage window's line in an account's details dialog, under the window's bar: bb writes the usage ("42%" or "—", kept as written), then " · resets \<date\>" (a day or more away; the date in the browser's format, kept as written), " ", "· other accounts preferred from ", the threshold and "%" as text nodes (#241) |
| used │ just now | usada │ hace un momento | Account Pooler: an account's row in the list, after its state: bb writes "used " and the time since the account was last used (\`zn\`: "just now", "\<n\> min ago", "\<n\>h ago", "\<n\>d ago") as two text nodes (#306); just now |
| used │ `{n}` min ago | usada │ hace `{n}` min | Account Pooler: an account's row in the list, after its state: bb writes "used " and the time since the account was last used (\`zn\`: "just now", "\<n\> min ago", "\<n\>h ago", "\<n\>d ago") as two text nodes (#306); under an hour |
| used │ `{n}`h ago | usada │ hace `{n}` h | Account Pooler: an account's row in the list, after its state: bb writes "used " and the time since the account was last used (\`zn\`: "just now", "\<n\> min ago", "\<n\>h ago", "\<n\>d ago") as two text nodes (#306); under a day |
| used │ `{n}`d ago | usada │ hace `{n}` d | Account Pooler: an account's row in the list, after its state: bb writes "used " and the time since the account was last used (\`zn\`: "just now", "\<n\> min ago", "\<n\>h ago", "\<n\>d ago") as two text nodes (#306); a day or more |
| Included with │ `{name}` plugin. | Incluida con │ el plugin «`{name}`». | skills plugin: the tooltip of a skill's "Included" badge, "Included with", the plugin's icon, then bb's words for the plugin's id and " plugin." (#245) |
| Included with │ `{name}` plugin, read by `{name2}`. | Incluida con │ el plugin «`{name}`», la leen `{name2}`. | skills plugin: the tooltip of a shared skill's "Included" badge, "Included with", an icon, then the plugin and the providers that read the skill (#245) |
| You can revoke your phone’s access from the │ \[…\] │ dashboard. | Puedes revocar el acceso de tu teléfono desde el panel de │ \[…\] │ . | Settings → bb connect, a phone's pairing code: after "Each new code works once." (or "This code works once."), bb's sentence, the dashboard's host and "dashboard." are text nodes of one line; the host stays as written (#330) |
| Hub │ accepting │ · │ \[…\] │ in flight · used by │ \[…\] | Hub │ acepta solicitudes │ · │ \[…\] │ en curso · lo usan: │ \[…\] | Account Pooler, the pool's hub settings: the hub line "Hub accepting · \<n\> in flight · used by \<machines\>", six text nodes; the count and the machines' names stay as written, bb's " · refreshing…" after them is an exact key (#330) |
| Hub │ not accepting │ · │ \[…\] │ in flight · used by │ \[…\] | Hub │ no acepta solicitudes │ · │ \[…\] │ en curso · lo usan: │ \[…\] | Account Pooler: the hub line when the hub does not accept requests; the count and the machines' names stay as written (#330) |
| Hub │ accepting │ · │ \[…\] │ in flight · used by │ no machines | Hub │ acepta solicitudes │ · │ \[…\] │ en curso · │ ninguna máquina lo usa | Account Pooler: the hub line before any machine uses the hub (bb writes "no machines" in the machines' place) (#330) |
| Hub │ not accepting │ · │ \[…\] │ in flight · used by │ no machines | Hub │ no acepta solicitudes │ · │ \[…\] │ en curso · │ ninguna máquina lo usa | Account Pooler: the hub line when the hub does not accept requests and no machine uses it (#330) |
| Open the │ \[…\] │ sign-in page | Iniciar sesión en │ \[…\] │ ∅ | Settings → Plugins → bb harness, signing in to a model provider: the link button "Open the \<provider\> sign-in page", three text nodes and an icon; the provider's name stays as written (#324) |
| Sends │ today at `{name}` | Se enviará │ hoy a las `{name}` | send time dialog: the time a queued message sends, two text nodes (QueuedMessagesList \`Je\`), the time in the browser's format |
| Sends │ tomorrow at `{name}` | Se enviará │ mañana a las `{name}` | send time dialog: the time a queued message sends, two text nodes (QueuedMessagesList \`Je\`), the time in the browser's format |
| Sends │ `{name}` at `{name2}` | Se enviará │ el `{name}` a las `{name2}` | send time dialog: the time a queued message sends, two text nodes (QueuedMessagesList \`Je\`), the time in the browser's format; a later day's date, as the browser writes it |
| Always show │ \[…\] │ with | Mostrar siempre │ \[…\] │ con | a directive's plugin menu (a portal outside the message): the heading over the plugins that can show it, the directive's name between bb's words (thread-detail \`dO\`) |
| `{n}` │ \[…\] │ `{n2}` │ agents | **1:** `{n}` │ \[…\] │ `{n2}` │ agente<br>**1000000, 0, 2, 3:** `{n}` │ \[…\] │ `{n2}` │ agentes | the workflows plugin's card of a run above the composer (\`Mt\`) and in a message (\`Er\`): the count of the run's agents as four text nodes, the finished ones, "/", all of them and " agents" (#366); thread-detail's card writes it as one text, read by the template "{n}/{n2} agents" |
| `{n}`/`{n2}` agents · │ \[…\] │ elapsed | **1:** `{n}`/`{n2}` agente · │ \[…\] │ de ejecución<br>**1000000, 0, 2, 3:** `{n}`/`{n2}` agentes · │ \[…\] │ de ejecución | the workflows plugin's panel of a run (\`Or\`), the line under the run's name while it runs: the count of its agents and " · " as one text, the time (a fixed slot, as bb writes it: "1m 34s"), a space and "elapsed" (#366) |
| `{n}`/`{n2}` agents · │ \[…\] │ total | **1:** `{n}`/`{n2}` agente · │ \[…\] │ en total<br>**1000000, 0, 2, 3:** `{n}`/`{n2}` agentes · │ \[…\] │ en total | the workflows plugin's panel of a run (\`Or\`), the line under the run's name once it is over: the count of its agents and " · ", the run's whole time (a fixed slot), a space and "total" (#366) |
| `{n}`/`{n2}` agents · │ Not started | **1:** `{n}`/`{n2}` agente · │ Sin empezar<br>**1000000, 0, 2, 3:** `{n}`/`{n2}` agentes · │ Sin empezar | the workflows plugin's panel of a run (\`Or\`), the line under the run's name before it starts: the count of its agents and " · ", then bb's "Not started" (#366) |
| `{n}` worktree │ found<br>`{n}` worktrees │ found | Worktrees encontrados: `{n}` │ ∅ | Storage \& retention: the summary of a machine's worktrees created outside BB (\`Xi\`): the count with its noun and " found" as two text nodes (#273) |
| `{n}` instance │ selected · │ \[…\]<br>`{n}` instances │ selected · │ \[…\] | Instancias seleccionadas: `{n}` │ · │ \[…\] | Storage \& retention: the BB development storage list's selection (\`nl\`): the count with its noun, " selected ·", a space and the size (a fixed slot, as bb writes it) as text nodes of one paragraph (#273) |
| After │ `{n}` day<br>After │ `{n}` days | **1:** Tras │ `{n}` día<br>**1000000, 0, 2, 3:** Tras │ `{n}` días | Storage \& retention: an option of a retention policy's period (\`ao\`): "After " and the period (\`so\`: "1 day", "30 days") as two text nodes of the option and of the select's value (#273) |
| After │ `{n}` week<br>After │ `{n}` weeks | **1:** Tras │ `{n}` semana<br>**1000000, 0, 2, 3:** Tras │ `{n}` semanas | Storage \& retention: an option of a retention policy's period (\`ao\`): "After " and the period (\`so\`: "1 week", "30 weeks") as two text nodes of the option and of the select's value (#273) |
| After │ `{n}` year<br>After │ `{n}` years | **1:** Tras │ `{n}` año<br>**1000000, 0, 2, 3:** Tras │ `{n}` años | Storage \& retention: an option of a retention policy's period (\`ao\`): "After " and the period (\`so\`: "1 year", "30 years") as two text nodes of the option and of the select's value (#273) |
| `{n}` checkout │ awaiting removal<br>`{n}` checkouts │ awaiting removal | Copias de trabajo pendientes de quitar: `{n}` │ ∅ | Storage \& retention: the summary of a machine's leftover checkouts: the count with its noun, a space and "awaiting removal" as text nodes of one summary (#273) |
| Also linked to │ `{n}` other thread<br>Also linked to │ `{n}` other threads | También vinculada a otros hilos: │ `{n}` | Storage \& retention: a BB development instance linked to several threads (\`nl\`): "Also linked to", a space and the count of the others as text nodes of one paragraph (#273) |
| Create it │ inside `{name}` │ . | Se creará │ dentro de `{name}` │ . | Docs: the New folder dialog's description, "Create it", a space, "inside \<folder\>" or "at the vault root" and the period as text nodes of one paragraph (#273) |
| Create it │ at the vault root │ . | Se creará │ en la raíz de la bóveda │ . | Docs: the New folder dialog's description, "Create it", a space, "inside \<folder\>" or "at the vault root" and the period as text nodes of one paragraph (#273) |
| `{n}` │ PRs | `{n}` │ PR | GitHub PR Status: a thread row's count of pull requests (\`Os\`), the count, " PRs", and with failing checks " · ", their count and " failing" as text nodes (#273) |
| `{n}` │ PRs │ · │ `{n2}` │ failing | `{n}` │ PR │ · │ `{n2}` │ con fallos | GitHub PR Status: a thread row's count of pull requests (\`Os\`), the count, " PRs", and with failing checks " · ", their count and " failing" as text nodes (#273) |
| Revoke all ( │ \[…\] │ ) | Revocar todos ( │ \[…\] │ ) | bb connect: the button that revokes every shared port of a machine (\`zn\`), "Revoke all (", the count and ")" as three text nodes after a spinner while it works; the count a fixed slot as bb writes it, its aria-label "Revoke all (3) shared ports on \<machine\>" a template (#413) |
| since │ \[…\] | desde │ \[…\] | bb connect: the line under "Connected" (\`tl\`), "since " and the time or date in the browser's format (\`ja\`: toLocaleTimeString, toLocaleDateString) as two text nodes, the time a fixed slot; a third node " · 2 viewing remotely" after them is the template "· {n} viewing remotely" (#413) |
| Unavailable — │ unknown reason | No disponible — │ motivo desconocido | bb connect: a shared port without a URL (\`zn\`), "Unavailable —", a space and bb's fallback "unknown reason" as three text nodes; the reason translated with the row (#413) |
| Unavailable — │ Share URL has not been resolved yet. | No disponible — │ La URL compartida aún no se ha resuelto. | bb connect: a shared port without a URL (\`zn\`), "Unavailable —", a space and the connect server's reason as three text nodes: its reason before the share's URL is known (\`seededListing\`, #421) |
| Unavailable — │ Host `{name}` was removed. Run \`bb connect unexpose `{n}` --host `{name2}`\` to prune this share. | No disponible — │ El host `{name}` se eliminó. Ejecuta \`bb connect unexpose `{n}` --host `{name2}`\` para quitar este puerto compartido. | bb connect: … the connect server's reason for a share of a removed machine (\`unavailableReason\`); the command as written (#421) |
| Unavailable — │ Cannot share port `{n}` from host "`{name}`" (`{name2}`): this host has no bb connect machine credential. Enroll it via Connect in Settings \> Machines. | No disponible — │ No se puede compartir el puerto `{n}` desde el host «`{name}`» (`{name2}`): este host no tiene credencial de máquina de bb connect. Regístralo con Connect en Ajustes \> Máquinas. | bb connect: … the connect server's reason for a machine without its credential (\`urlFor\`, #421) |
| Unavailable — │ Cannot share port `{n}` from host "`{name}`" (`{name2}`): this host is not connected right now. Bring the host online and try again. | No disponible — │ No se puede compartir el puerto `{n}` desde el host «`{name}`» (`{name2}`): este host no está conectado ahora. Conecta el host y vuelve a intentarlo. | bb connect: … the connect server's reason for a machine that is offline (\`urlFor\`, #421) |
| Unavailable — │ \[…\] | No disponible — │ \[…\] | bb connect: a shared port without a URL (\`zn\`), "Unavailable —", a space and the server's reason (its \`title\` too) as three text nodes; the reason stays as written (#413) |
| `{n}` │ plugins · | **1:** `{n}` │ plugin ·<br>**1000000, 0, 2, 3:** `{n}` │ plugins · | Settings → Plugin marketplaces: a marketplace's line under its name (SettingsView \`ql\`), its plugin count and " plugins ·" as two text nodes before a space and its state (\`Kl\`: "Never refreshed", "Last refresh failed: …", "Disabled. …", each translated alone) (#375) |
| `{n}` │ plugins · │ Refreshed `{name}` | **1:** `{n}` │ plugin · │ Actualizado el `{name}`<br>**1000000, 0, 2, 3:** `{n}` │ plugins · │ Actualizado el `{name}` | Settings → Plugin marketplaces: a marketplace's line with its last refresh, "Refreshed" and the browser's date and time in one text node after the count; {name} is the date as the browser writes it (#375) |
| Open this │ \[…\] │ link? | ¿Abrir este enlace de │ \[…\] │ en la aplicación? | the application link dialog (bb 0.52, ApplicationUrlDialogView): the dialog's title "Open this " + the link's scheme + " link?"; the scheme stays as written (#474) |
| Always allow │ \[…\] │ links for this BB site on this device | Permitir siempre los enlaces de │ \[…\] │ para este sitio de BB en este dispositivo | the application link dialog (bb 0.52, ApplicationUrlDialogView): the checkbox's label "Always allow " + the link's scheme + " links for this BB site on this device"; the scheme stays as written (#474) |
| \[…\] │ is controlling this tab | \[…\] │ tiene el control | a browser tab an agent controls (bb 0.52, BrowserTabDeck): the controller's label + " is controlling this tab", next to the buttons Stop and Take over, short since bb truncates it on a phone; the label stays as written (#474) |
| Browser Automation │ is controlling this tab | Automatización del navegador │ tiene el control | a browser tab the Browser Automation plugin controls (bb 0.52, BrowserTabDeck; browser-automation's \`controllerLabel\`): the plugin's name as everywhere else + " is controlling this tab", short since bb truncates it on a phone (#474) |
| Your threads, settings and plugin data move to │ \[…\] │ . Every machine and app switches over when it's done, and the current server machine keeps running as a regular machine. | Tus hilos, ajustes y datos de plugins se trasladan a │ \[…\] │ . Cuando termine, todas las máquinas y apps cambiarán, y la máquina servidor actual seguirá funcionando como una máquina normal. | Settings → Machines → Move the server: the dialog's description "Your threads, settings and plugin data move to " + the machine's name + ". Every machine and app switches over …" (bb 0.52, MachineRenameDialog \`ee\`); the name stays as written (#474) |
| Machines and apps use this address to reach the server on │ \[…\] │ after the move. | Tras el traslado, las máquinas y apps usan esta dirección para llegar al servidor en │ \[…\] │ . | Settings → Machines → Move the server: the hint under the new address, "Machines and apps use this address to reach the server on " + the machine's name + " " + "after the move." (bb 0.52, MachineRenameDialog \`ne\`); the name stays as written (#474) |
| \[…\] │ . bb renames it to a backup folder next to it and never merges it. | \[…\] │ . bb cambia el nombre de la carpeta a una copia de seguridad junto a ella y nunca la combina. | Settings → Machines → Move the server, a folder of old bb data on the new machine: the option's description, the folder's size + ". bb renames it to a backup folder next to it and never merges it." (bb 0.52, MachineRenameDialog); the size stays as written (#474) |
| On the server machine run │ \[…\] │ , or open Settings → Devices on a device that is already signed in, then enter the code. | En la máquina servidor, ejecuta │ \[…\] │ , o abre Ajustes → Dispositivos en un dispositivo que ya haya iniciado sesión y luego introduce el código. | the pairing screen (bb 0.52, PairingScreen): "On the server machine run " + the command \`bb access pair\` + ", or open Settings → Devices on a device that is already signed in, then enter the code."; the command stays as written (#474) |
| Forwarded to other machines using │ \[…\] │ . The primary machine uses its local Git authentication. | Se reenvía a otras máquinas con │ \[…\] │ . La máquina principal usa su autenticación local de Git. | Settings → Projects, a project's GitHub token: "Forwarded to other machines using" + " " + the command \`gh auth token --hostname \<host\>\` + ". The primary machine uses its local Git authentication." (bb 0.52, ProjectsSettingsSection); the command stays as written (#474) |
| · │ \[…\] │ from bb | · │ \[…\] │ de bb | a thread's queue of messages (bb 0.52, QueuedMessagesList): after "Queue", "· " + the count of bb's own queued messages + " from bb"; the count stays as written (#474) |
| Also from the CLI: │ \[…\] │ and │ \[…\] │ . | También desde la CLI: │ \[…\] │ y │ \[…\] │ . | Settings → Browser: "Also from the CLI: " + \`bb browser import-sources\` + " and" + " " + \`bb browser import-cookies\` + "." (bb 0.52, SettingsView); the commands stay as written (#474) |
| An https manifest URL, │ \[…\] │ , or │ \[…\] │ on the bb server’s machine. | Una URL https de manifiesto, │ \[…\] │ , o bien │ \[…\] │ en la máquina del servidor de bb. | Settings → Plugin marketplaces → Add: the source field's hint "An https manifest URL, " + \`git:\<url\>\[@\<ref\>\]\` + ", or" + " " + \`path:\<directory\>\` + " on the bb server’s machine." (bb 0.52, SettingsView); the forms stay as written (#474) |
| Listed by │ \[…\] │ , a third-party marketplace that BB does not review. | Publicado por │ \[…\] │ , un marketplace de terceros que BB no revisa. | a plugin's page, its marketplace: "Listed by" + " " + the marketplace's name + ", a third-party marketplace that BB does not review." (bb 0.52, ToolsView); the name stays as written (#474) |
| Listed by │ \[…\] │ . BB does not review its plugins. | Publicado por │ \[…\] │ . BB no revisa sus plugins. | a plugin's page, its marketplace when bb marks it official: "Listed by" + " " + the marketplace's name + ". BB does not review its plugins." (bb 0.52, ToolsView); the name stays as written (#474) |
| bb couldn’t activate │ \[…\] │ . It restored │ \[…\] │ and its data. | bb no pudo activar │ \[…\] │ . Restauró la versión │ \[…\] │ y sus datos. | a plugin's page after a failed update: "bb couldn’t activate " + the plugin's name + ". It restored" + " " + the version + " and its data." (bb 0.52, ToolsView); the name and the version stay as written (#474) |
| Update │ \[…\] │ to │ \[…\] │ ? | ¿Actualizar │ \[…\] │ a la versión │ \[…\] │ ? | a plugin's page, the update dialog's title: "Update " + the plugin's name + " to " + the version + "?" (bb 0.52, ToolsView); the name and the version stay as written (#474) |
| Keep using │ \[…\] │ and check again when a compatible plugin version is available. | Sigue usando │ \[…\] │ y vuelve a comprobarlo cuando haya una versión compatible del plugin. | a plugin's page, an update that waits for a compatible version: "Keep using " + the version + " and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written (#474) |
| Opens these files in a plugin-provided viewer: │ \[…\] │ and files named │ \[…\] | Abre en un visor propio del plugin los archivos │ \[…\] │ y los archivos llamados │ \[…\] | a plugin's page, the files it opens in its viewer: "Opens these files in a plugin-provided viewer:" + the extensions + "and files named" + the file names, each in a span of its own (bb 0.52, ToolsView); the extensions and the names stay as written (#474) |
| Switched from │ \[…\] │ to │ \[…\] | De │ \[…\] │ a │ \[…\] | a thread's model fallback notice: "Switched from " + the model + " to" + " " + the model, after "Model fallback" (bb 0.52, thread-detail); the models stay as written (#474) |
| \[…\] │ / │ `{n}` │ tokens | **1:** \[…\] │ / │ `{n}` │ token<br>**1000000, 0, 2, 3:** \[…\] │ / │ `{n}` │ tokens | a thread's context window: the tokens used + " " + "/ " + the model's window + " tokens", both in en-US compact notation, lowercased ("12k / 200k", bb 0.52 thread-detail \`XG\`); the counts stay as written, the window picks the noun's form (#474) |
| \[…\] │ / │ `{n}`k │ tokens | \[…\] │ / │ `{n}`k │ tokens | a thread's context window: the tokens used + " " + "/ " + the model's window + " tokens", both in en-US compact notation, lowercased ("12k / 200k", bb 0.52 thread-detail \`XG\`); the counts stay as written, the window picks the noun's form (#474) |
| \[…\] │ / │ `{n}`m │ tokens | \[…\] │ / │ `{n}`m │ tokens | a thread's context window: the tokens used + " " + "/ " + the model's window + " tokens", both in en-US compact notation, lowercased ("12k / 200k", bb 0.52 thread-detail \`XG\`); the counts stay as written, the window picks the noun's form (#474) |
| \[…\] │ / │ `{n}`b │ tokens | \[…\] │ / │ `{n}`b │ tokens | a thread's context window: the tokens used + " " + "/ " + the model's window + " tokens", both in en-US compact notation, lowercased ("12k / 200k", bb 0.52 thread-detail \`XG\`); the counts stay as written, the window picks the noun's form (#474) |
| The plugin form crashed. │ Cancel │ to continue. | El formulario del plugin falló. Pulsa │ «Cancelar» para continuar. │ ∅ | a pending interaction whose plugin form crashed: "The plugin form crashed. " + bb's button label "Cancel" + " to continue.", above the button (bb 0.52, thread-detail); the label reads as the button's (#474) |
| The plugin form crashed. │ Stop turn │ to continue. | El formulario del plugin falló. Pulsa │ «Detener turno» para continuar. │ ∅ | a pending interaction whose plugin form crashed: "The plugin form crashed. " + bb's button label "Stop turn" + " to continue.", above the button (bb 0.52, thread-detail); the label reads as the button's (#474) |
| The plugin form is unavailable. │ Cancel │ to continue. | El formulario del plugin no está disponible. Pulsa │ «Cancelar» para continuar. │ ∅ | a pending interaction whose plugin form is unavailable: "The plugin form is unavailable. " + bb's button label "Cancel" + " to continue.", above the button (bb 0.52, thread-detail); the label reads as the button's (#474) |
| The plugin form is unavailable. │ Stop turn │ to continue. | El formulario del plugin no está disponible. Pulsa │ «Detener turno» para continuar. │ ∅ | a pending interaction whose plugin form is unavailable: "The plugin form is unavailable. " + bb's button label "Stop turn" + " to continue.", above the button (bb 0.52, thread-detail); the label reads as the button's (#474) |
| Browse │ \[…\] │ 's files and point at a checkout you already have. | Explora los archivos de │ \[…\] │ , para elegir una copia de trabajo que ya tengas. | New project, an existing folder on a machine: "Browse " + the machine's name + "'s files and point at a checkout you already have." (bb 0.52, root-compose); the name stays as written (#474) |
| Cloning onto │ \[…\] │ … This can take a while. | Clonando en │ \[…\] │ … Esto puede tardar un poco. | New project, cloning the project onto a machine: "Cloning onto " + the machine's name + "… This can take a while." (bb 0.52, root-compose); the name stays as written (#474) |
| Set up │ \[…\] │ on │ \[…\] | Configurar │ \[…\] │ en │ \[…\] | New project, setting up a project on a machine: the dialog's title "Set up " + the project's name + " on " + the machine's name (bb 0.52, root-compose); the names stay as written (#474) |
| last seen │ just now | última conexión │ hace un momento | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ `{n}`m ago | última conexión │ hace `{n}` min | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ `{n}`h ago | última conexión │ hace `{n}` h | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ Yesterday | última conexión │ ayer | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ `{n}`d ago | última conexión │ hace `{n}` d | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ `{n}`w ago | última conexión │ hace `{n}` sem | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); worded as the template "last seen {label}" (#474) |
| last seen │ \[…\] | última conexión │ \[…\] | New project, the machine picker: a machine's "last seen" + " " + the time (bb 0.52, root-compose); a date the browser writes stays as written; worded as the template "last seen {label}" (#474) |
| `{n}` │ s timeout | Tiempo de espera: `{n}` │ s | Automations, a script's details: the timeout, the seconds + "s timeout" (bb 0.52, automations plugin) (#474) |
| `{n}` │ more │ argument │ not shown | `{n}` │ argumento más │ ∅ │ no se muestra | Codex, an approval card's arguments: the count + " more" + " " + "argument" + " " + "not shown" (bb 0.52, provider-codex plugin) (#474) |
| `{n}` │ more │ arguments │ not shown | **1:** `{n}` │ argumento más │ ∅ │ no se muestra<br>**1000000, 0, 2, 3:** `{n}` │ argumentos más │ ∅ │ no se muestran | Codex, an approval card's arguments: the count + " more" + " " + "arguments" + " " + "not shown" (bb 0.52, provider-codex plugin) (#474) |
| Enable │ web │ notifications above to receive updates. | Activa las │ notificaciones web │ de arriba para recibir actualizaciones. | Push notifications, Settings → Plugins: "Enable " + bb's channel "web" + " notifications above to receive updates." (bb 0.52, push-notifications plugin) (#474) |
| Enable │ desktop │ notifications above to receive updates. | Activa las │ notificaciones de escritorio │ de arriba para recibir actualizaciones. | Push notifications, Settings → Plugins: "Enable " + bb's channel "desktop" + " notifications above to receive updates." (bb 0.52, push-notifications plugin) (#474) |
| Disk space: │ \[…\] │ free of │ \[…\] | Espacio en disco: │ \[…\] │ libres de │ \[…\] | Storage \& retention: "Disk space: " + the free space + " free of" + " " + the disk's size (bb 0.52, storage-retention plugin); the sizes stay as written (#474) |
| Active │ agents working now | Activos │ agentes trabajando ahora | Tasks, the Agents view's tab: "Active" + "agents working now", two spans (bb 0.52, tasks plugin) (#474) |
| Agent threads │ `{n}` │ working now | Hilos de agentes │ `{n}` │ trabajando ahora | Tasks, a task's agent threads: "Agent threads" + the count + " working now" (bb 0.52, tasks plugin) (#474) |
| Task │ \[…\] │ was not found. | La tarea │ \[…\] │ no se encontró. | Tasks, a task that is not there: "Task " + the task's key + " was not found." (bb 0.52, tasks plugin); the key stays as written (#474) |
| Task │ \[…\] │ was created, but │ `{n}` │ attachment │ failed to upload. | La tarea │ \[…\] │ se creó, pero │ `{n}` │ archivo adjunto │ no se pudo subir. | Tasks, a new task whose attachment did not upload: "Task " + the task's key + " was created, but " + the count + " attachment" + " failed to upload." (bb 0.52, tasks plugin); the key stays as written (#474) |
| Task │ \[…\] │ was created, but │ `{n}` │ attachment │ s │ failed to upload. | **1:** La tarea │ \[…\] │ se creó, pero │ `{n}` │ archivo adjunto │ ∅ │ no se pudo subir.<br>**1000000, 0, 2, 3:** La tarea │ \[…\] │ se creó, pero │ `{n}` │ archivos adjuntos │ ∅ │ no se pudieron subir. | Tasks, a new task whose attachment did not upload: "Task " + the task's key + " was created, but " + the count + " attachment" + "s" + " failed to upload." (bb 0.52, tasks plugin); the key stays as written (#474) |
| Sign in to │ \[…\] │ in the terminal. | Inicia sesión en │ \[…\] │ en la terminal. | the first run, an agent's sign-in: "Sign in to " + the agent's name + " in the terminal." (bb 0.52, OnboardingFirstRun \`bn\`); the name stays as written (#474) |
| Sign in to │ \[…\] │ in the terminal below. | Inicia sesión en │ \[…\] │ en la terminal de abajo. | the first run, an agent's sign-in: "Sign in to " + the agent's name + " in the terminal below." (bb 0.52, OnboardingFirstRun \`bn\`); the name stays as written (#474) |
| Sign in │ on │ \[…\] │ , then paste the code it shows you. | Inicia sesión │ en │ \[…\] │ . Luego, pega el código que te muestre. | the first run, an agent's sign-in in the browser: "Sign in " + "on " + the link with the sign-in page's host + ", then paste the code it shows you." (bb 0.52, OnboardingFirstRun \`bn\`); the host stays as written (#474) |
| Sign in │ on │ \[…\] │ . | Inicia sesión │ en │ \[…\] │ . | the first run, an agent's sign-in in the browser: "Sign in " + "on " + the link with the sign-in page's host + "." (bb 0.52, OnboardingFirstRun \`bn\`); the host stays as written (#474) |
| Enter this code │ on │ \[…\] │ . | Introduce este código │ en │ \[…\] │ . | the first run, an agent's sign-in with a code: "Enter this code " + "on " + the link with the sign-in page's host + "." (bb 0.52, OnboardingFirstRun \`bn\`); the host stays as written (#474) |
| Opens these files in a plugin-provided viewer: │ named │ \[…\] | Abre en un visor propio del plugin │ los archivos llamados │ \[…\] | a plugin's page, the files it opens in its viewer when it names files only: "Opens these files in a plugin-provided viewer:" + "named" + the file names, each in a span of its own (bb 0.52, ToolsView); the names stay as written (#474) |
| Manage │ labels, presets, folders | Gestionar │ etiquetas, preajustes, carpetas | Tasks, the Agents view's tab: "Manage" + "labels, presets, folders", two spans (bb 0.52, tasks plugin) (#474) |
| MCP in │ this project | MCP en │ este proyecto | MCP connections, a project's heading for screen readers without the project's name: "MCP in " + bb's "this project" (bb 0.52, mcp-gateway plugin) (#474) |
| Branch from: │ default | Rama desde: │ predeterminada | the composer's worktree chip (bb 0.52, environment-git-worktree plugin): "Branch from:" + bb's own "default" in place of a branch's name, two spans in the chip's button (#474) |
| Reuse: │ default | Reutilizar: │ predeterminada | the composer's worktree chip (bb 0.52, environment-git-worktree plugin): "Reuse:" + bb's own "default" in place of a branch's name, two spans in the chip's button (#474) |
| `{name}` isn’t compatible with this bb. │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | `{name}` no es compatible con este bb. La versión │ \[…\] │ se mantiene instalada. Sigue usándola y vuelve a comprobarlo cuando haya una versión compatible del plugin. | a plugin's page, an update that bb blocks: bb's reason ("the version bb blocks, when the server gives no reason") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |
| Requires bb `{name}`, running bb is `{name2}`. │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | Requiere bb `{name}`; el bb en ejecución es `{name2}`. La versión │ \[…\] │ se mantiene instalada. Sigue usándola y vuelve a comprobarlo cuando haya una versión compatible del plugin. | a plugin's page, an update that bb blocks: bb's reason ("the plugin's engines.bb") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |
| Requires bb plugin SDK `{name}`, running SDK is `{name2}`. │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | Requiere el SDK de plugins de bb `{name}`; el SDK en ejecución es `{name2}`. La versión │ \[…\] │ se mantiene instalada. Sigue usándola y vuelve a comprobarlo cuando haya una versión compatible del plugin. | a plugin's page, an update that bb blocks: bb's reason ("the plugin's engines.bbPluginSdk") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |
| Declares invalid engines.bb range "`{name}`". │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | Declara un rango de engines.bb no válido: "`{name}`". La versión │ \[…\] │ se mantiene instalada. Sigue usándola y vuelve a comprobarlo cuando haya una versión compatible del plugin. | a plugin's page, an update that bb blocks: bb's reason ("an invalid engines.bb") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |
| Declares invalid engines.bbPluginSdk range "`{name}`". │ \[…\] │ remains installed. Keep using it and check again when a compatible plugin version is available. | Declara un rango de engines.bbPluginSdk no válido: "`{name}`". La versión │ \[…\] │ se mantiene instalada. Sigue usándola y vuelve a comprobarlo cuando haya una versión compatible del plugin. | a plugin's page, an update that bb blocks: bb's reason ("an invalid engines.bbPluginSdk") + " " + the installed version + " remains installed. Keep using it and check again when a compatible plugin version is available." (bb 0.52, ToolsView); the version stays as written, a reason no row knows leaves the paragraph English whole (#479) |

## Window titles

The title of bb's window or browser tab (`dict/es/titles.json`). An
entry holds on one screen of bb, named by its address (`:pluginId` stands
for any one part, `*` for anything below; `!shelf` means without the
search parameter `shelf`, `view=installed` with that value). `{name}`
is the name of a plugin, a skill or an automation and stays as bb writes
it. On any other screen the title stays English: the title of a thread's
screen is the thread's title, which is never translated.

| English | Screen | Translation | Note |
|---|---|---|---|
| Settings | `/settings/*` | Ajustes | every settings page up to bb 0.51; bb 0.52 names the section, plugin, project or machine first (the entries below) |
| General · Settings | `/settings` | General · Ajustes | bb 0.52: the settings page opens on its General section |
| General · Settings | `/settings/general` | General · Ajustes | bb 0.52: the General section of the settings |
| Providers · Settings | `/settings/providers` | Proveedores · Ajustes | bb 0.52: the Providers section of the settings |
| AI services · Settings | `/settings/ai-services` | Servicios de IA · Ajustes | bb 0.52: the AI services section of the settings |
| Appearance · Settings | `/settings/appearance` | Apariencia · Ajustes | bb 0.52: the Appearance section of the settings |
| Keyboard · Settings | `/settings/keyboard` | Teclado · Ajustes | bb 0.52: the Keyboard section of the settings |
| Browser · Settings | `/settings/browser` | Navegador · Ajustes | bb 0.52: the Browser section of the settings |
| Files · Settings | `/settings/files` | Archivos · Ajustes | bb 0.52: the Files section of the settings |
| Projects · Settings | `/settings/projects` | Proyectos · Ajustes | bb 0.52: the Projects section of the settings |
| Machines · Settings | `/settings/machines` | Máquinas · Ajustes | bb 0.52: the Machines section of the settings |
| Mobile · Settings | `/settings/mobile` | Móvil · Ajustes | bb 0.52: the Mobile section of the settings |
| Devices · Settings | `/settings/devices` | Dispositivos · Ajustes | bb 0.52: the Devices section of the settings |
| Environment variables · Settings | `/settings/environment-variables` | Variables de entorno · Ajustes | bb 0.52: the Environment variables section of the settings |
| Updates · Settings | `/settings/updates` | Actualizaciones · Ajustes | bb 0.52: the Updates section of the settings |
| Installed plugins · Settings | `/settings/plugins` | Plugins instalados · Ajustes | bb 0.52: the Installed plugins section of the settings |
| Plugin marketplaces · Settings | `/settings/marketplaces` | Marketplaces de plugins · Ajustes | bb 0.52: the Plugin marketplaces section of the settings |
| Experiments · Settings | `/settings/experiments` | Experimentos · Ajustes | bb 0.52: the Experiments section of the settings |
| Help \& community · Settings | `/settings/community` | Ayuda y comunidad · Ajustes | bb 0.52: the Help \& community section of the settings |
| Archived threads · Settings | `/settings/archived` | Hilos archivados · Ajustes | bb 0.52: the Archived threads section of the settings |
| {label} · Settings | `/settings/plugins/:pluginId` | {label} · Ajustes | bb 0.52: a built-in plugin's settings (also /settings/usage, which bb redirects here): its name as the glossary has it; a third-party plugin's name, or a name that is no label, keeps the entry {name} · Settings |
| `{name}` · Settings | `/settings/plugins/:pluginId` | `{name}` · Ajustes | bb 0.52: a plugin's settings: the plugin's name |
| `{name}` · Settings | `/settings/projects/:projectId` | `{name}` · Ajustes | bb 0.52: a project's settings: the project's name, kept as it is |
| `{name}` · Settings | `/settings/machines/:hostId` | `{name}` · Ajustes | bb 0.52: a machine's settings: the machine's name, kept as it is |
| Browse · Plugins | `/plugins !shelf` | Explorar · Plugins | the plugin catalog; a ?shelf= collection puts its own name first |
| Installed · Plugins | `/plugins !shelf` | Instalados · Plugins | the installed plugins (?view=installed); a ?shelf= collection puts its own name first |
| Create a plugin · Plugins | `/plugins !shelf` | Crear un plugin · Plugins | ?view=create; a ?shelf= collection puts its own name first |
| {label} · Plugins | `/plugins` | *same as English* | a catalog shelf (?shelf=): a category or collection, translated as the page translates it; one that is none of bb's labels (a third-party marketplace's own category) keeps the whole title English |
| {label} · Plugins | `/plugins/:pluginId` | *same as English* | a built-in plugin's page: its name as the glossary has it; a third-party plugin's name, or a name that is no label, keeps the entry {name} · Plugins |
| `{name}` · Plugins | `/plugins/:pluginId` | *same as English* | a plugin's page whose name is no label (a third-party plugin, or a name that reads the same in this language): "Plugins" reads the same in this language, so the entry keeps the title as it is |
| Browse · Skills | `/skills !shelf` | Explorar · Habilidades | the skill catalog; a ?shelf= collection puts its own name first |
| Browse · Skills | `/skills/registry !shelf` | Explorar · Habilidades | the skill catalog; a ?shelf= collection puts its own name first |
| My skills · Skills | `/skills !shelf` | Mis habilidades · Habilidades | the skill library (?view=library); a ?shelf= collection puts its own name first |
| `{name}` · Skills | `/skills/library/:skillId` | `{name}` · Habilidades | a skill of the library: its name |
| `{name}` · Skills | `/skills/registry/:registrySkillId` | `{name}` · Habilidades | a skill of the catalog: its name |
| Browse · Skills | `/plugins/bb--skills/library` | Explorar · Habilidades | bb 0.52: the skill catalog, the Skills plugin's panel (bb 0.52 sends /skills and /extensions/skills here) |
| Browse · Skills | `/plugins/bb--skills/library/registry` | Explorar · Habilidades | bb 0.52: the skill catalog, the Skills plugin's panel |
| My skills · Skills | `/plugins/bb--skills/library/my-skills` | Mis habilidades · Habilidades | bb 0.52: the skill library, the Skills plugin's panel |
| `{name}` · Skills | `/plugins/bb--skills/library/skill/:skillId` | `{name}` · Habilidades | bb 0.52: a skill of the library: its name |
| `{name}` · Skills | `/plugins/bb--skills/library/registry/:registrySkillId` | `{name}` · Habilidades | bb 0.52: a skill of the catalog: its name |
| Installed · Automations | `/plugins/automations/automations` | Instaladas · Automatizaciones | the Automations panel |
| Browse · Automations | `/plugins/automations/automations/browse` | Explorar · Automatizaciones | the Automations panel, catalog |
| `{name}` · Automations | `/plugins/automations/automations/:projectId/:automationId` | `{name}` · Automatizaciones | an automation, also in its editor: its name, or its id while it loads |
| `{name}` · Automations | `/plugins/automations/automations/:projectId/:automationId/edit` | `{name}` · Automatizaciones | an automation, also in its editor: its name, or its id while it loads |
| Storage \& retention | `/plugins/bb--storage-retention/storage/*` | Almacenamiento y retención | the panel of the experimental Storage \& retention plugin |
