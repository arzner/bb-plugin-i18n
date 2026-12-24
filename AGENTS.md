# Agent instructions for bb-plugin-i18n

A bb plugin that translates the bb interface (Russian, German) with curated
offline dictionaries. Read `README.md` for how it works.

## Language

- Everything in the repository is English: code, comments, tests, commit
  messages, branch names, pull requests, docs.
- Dictionary values and glossaries are the exception: they are in their
  language.

## Work items

- Open work lives in GitHub issues of `arzner/bb-plugin-i18n`
  (`gh issue list`). A thread takes one issue; start by reading it and the
  issues it links.
- Something found on the way that is out of scope becomes a new issue, not an
  extra change in the current pull request.
- The pull request says `Closes #N`. An issue that needs a person (a native
  speaker, a repository setting) is never closed by an agent.
- New bb releases need no issue: the daily automation starts their thread
  (see `docs/RELEASE.md`).

## Git and pull requests

- One task = one branch = one pull request. Branch names: `feat/…`, `fix/…`,
  `release/bb-X.Y.Z`. Rename the branch before the first commit.
- The maintainer squash-merges. Never merge unless the maintainer says so in
  the thread; never push to `main`.
- No AI attribution anywhere: no `Co-Authored-By` trailers, no "Generated
  with …" lines, no session links in commits, pull requests or comments.
- Never commit `node_modules/`, `dist/`, `livecheck-report*/` or sandbox
  dotfiles that may appear in the worktree (`.bashrc`, `.profile`, `.zshrc`,
  `.zprofile`, `.gitconfig`, `.gitmodules`, `.mcp.json`, `.ripgreprc`,
  `.claude/`, `.idea`, `.vscode`). Stage files by path, not with `git add -A`.

## Dictionaries

- Sources: `dict/<lang>/src/*.json` and `dict/<lang>/core.json` (core wins),
  shared exclusions in `dict/exclude.json`. `npm run dict` generates
  `src/dictionaries/` and the review sheets in `l10n/`; commit the generated
  files too.
- `dict/<lang>/GLOSSARY.md` is binding: terms, plugin names, form of address.
  A new recurring term goes into the glossary in the same pull request.
- `dict/source/bb-app.jsonl` is the snapshot of bb's strings,
  `bb-templates.jsonl` of its label templates, `bb-lines.jsonl` of the lines
  it splits into pieces, `meta.json` their bb version.
  Only `npm run strings -- --write` changes them.
  `dict/source/templates-excluded.json` lists the templates without a
  template on purpose, in groups with the reason; `npm run strings` and
  `npm run dict` warn about a template that has neither.

## Checks

```sh
npm run dict && npm test && npm run typecheck && npm run build
npm run livecheck            # translation on a throwaway bb, see docs/RELEASE.md
npm run livecheck:docker     # the same without threads, in a container
npm run livecheck:smoke      # the live check tool itself, in the container
```

`livecheck` needs the network and Chrome: run it outside the command sandbox.
`livecheck:docker` needs Docker, which the command sandbox cannot reach either;
it is cut off from the host and can run next to a bare-host `livecheck`, but
it does not replace it: only the bare-host run sees the agent-thread screens.
`livecheck:smoke` needs Docker too; run it after changing `tools/livecheck*.mjs`
or `docker/livecheck/`.

CI is the gate: the live check runs without agent threads on every pull
request, one job per language, and the job `livecheck` fails on a screen not checked, a clipped label, or a
coverage drop of more than two points against `main`. Never add the
`coverage-drop-ok` label yourself; explain the drop in the pull request and
leave the label to the maintainer. Run the local live check anyway: it is
faster feedback and the only check of the agent-thread screens (they need
Claude Code and Codex logins that CI does not have).

## Never touch the bb you work in

The bb that runs this agent listens on port 38886. Do not install, reload or
configure the plugin there and do not point tools at it. Test on a throwaway
bb (`npm run livecheck` starts one on port 39886 with its own data directory).

## New bb release

Follow `docs/RELEASE.md` from start to end.
