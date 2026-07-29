# CLI help: separate local options from global options

## Status: COMPLETE

Decision: **Option A** (two groups). Implemented across all commands, verified,
and guarded by a regression test.


Make `--help` output distinguish a command's **own** options from the **global**
options every command inherits (`--profile`, `--help`, `--version`), so users can
tell at a glance which flags belong to the command they're running.

---

## Problem Statement

yargs lumps every option under a single `Options:` heading, and it renders them
in definition order — globals defined at the root land *interleaved* with the
command's own options. For `config profiles add`:

```
Options:
      --profile     Use credentials from a specific configured profile ...   ← global
      --api-url     API base URL (origin only)                               ← local
      --api-key     API key                                                  ← local
      --api-secret  API secret                                               ← local
  -h, --help        Show help                                                ← global
  -v, --version     Show version number                                      ← global
```

Two things read badly:
1. Global options (`--profile` … `--help`/`--version`) sandwich the local ones.
2. Nothing is alphabetised, so there's no secondary logic to fall back on.

**Desired outcome:** the command's own options come first, clearly ahead of the
global ones.

## Proposed Solution

Two candidate layouts — either is acceptable to Alex:

### Option A — two headings (local group first) ✅ preferred, mostly built

```
Positionals:
  name  Profile name                                         [string] [required]

Options:
      --api-url     API base URL (origin only)                          [string]
      --api-key     API key                                  [string] [required]
      --api-secret  API secret                               [string] [required]

Global Options:
      --profile  Use credentials from a specific configured profile ...  [string]
  -h, --help     Show help                                             [boolean]
  -v, --version  Show version number                                   [boolean]
```

### Option B — one flat list, locals first (then globals)

```
Options:
      --api-key     API key                                  [string] [required]
      --api-secret  API secret                               [string] [required]
      --api-url     API base URL (origin only)                          [string]
      --profile     Use credentials from a specific configured profile ... [string]
  -h, --help        Show help                                          [boolean]
  -v, --version     Show version number                                [boolean]
```

Alex is fine with a single group as long as locals sit ahead of globals; sorting
locals alphabetically is a nice-to-have, not required.

## yargs mechanics (learned while building)

- `getGroups()` returns `{...instanceGroups, ...preservedGroups}` — a command's
  own (instance) groups always render **before** inherited (preserved global)
  groups. This is the lever for Option A.
- The default `Options:` group is materialised **last**, at render time, for any
  ungrouped keys — which is why globals-then-locals ordering happens by default.
- To force a command's options above the global group, pre-register the
  `Options:` group **on the command instance** via `.group([], 'Options:')`
  (helper: `localOptions()` in `src/cli/_helpers.js`). Ungrouped local options
  then fall into that already-first group.
- Ordering caveat: `.positional()` registers the `Positionals:` group when
  called, so `localOptions()` must run **after** positionals or `Options:`
  renders above `Positionals:`. Hence the `localOptions(y.positional(...))`
  pattern in the builders.
- Empty groups aren't preserved into subcommands (yargs drops zero-key groups),
  so registering the group at the **root** does nothing — it must be per-command.
- No native alphabetical option sort in yargs; Option B's sorting would need a
  custom comparator (revisit only if we pick B).

## Implementation Phases

### Phase 1: Global-options group at root ✅
- [x] `.group(['profile', 'help', 'version'], 'Global Options:')` in `src/cli/index.js`

### Phase 2: `localOptions()` helper + per-command wiring (Option A) ✅
- [x] Add `localOptions()` to `src/cli/_helpers.js`; route `paginationOptions()` through it
- [x] `config profiles`: `add`, `list`, `current`, `refresh` (positional-first ordering)
- [x] `reviews`: `list`, `get`, `create`, `update`, `delete`, `upvote`, `bookmark`
- [x] `users`: `list`, `get`, `reviews`
- [x] `whoami`
- [x] Confirm heading order (Positionals → Options → Global Options) on every command
- [x] Decision: **Option A** (two groups)

### Phase 3: Lock it in ✅
- [x] Add a test asserting help output ordering — `tests/help-ordering.test.js`
- [x] `npm test` (10 pass) + `npm run typecheck` clean + manual `--help` spot check
- [ ] Update CLI docs/screenshots if any show the old single-group layout (none found)

## Related Files

- `src/cli/index.js` — root: global-options group + `whoami` builder
- `src/cli/_helpers.js` — `localOptions()`, `paginationOptions()`
- `src/cli/config/index.js` — profiles subcommands
- `src/cli/reviews/index.js` — reviews subcommands
- `src/cli/users/index.js` — users subcommands
