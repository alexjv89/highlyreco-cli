# Highlyreco CLI (`@highlyreco/cli`)

## Status: COMPLETE

Published as `@highlyreco/cli@0.1.0` on npm; repo + CI + docs shipped. Per the WIP standard this file can be `git rm`'d — kept as a record.

Standalone command-line client for the highlyreco public API, with multi-profile support. Architecture mirrors `finopsbricks/cli/fob-stm` — yargs command tree, `highlyreco(credentials)` client factory, YAML profile store, `whoami` identity caching — rebranded for highlyreco. Built and verified end-to-end against the live API; remaining work is publishing + a GitHub repo/CI.

---

## Problem Statement

highlyreco exposes `/api/v1` with user-level API keys. This CLI drives it — create and read recommendations, manage the local key, switch between accounts. Blueprinted on `fob-stm` (a proven tool of the same shape), but `fob` and `highlyreco` are unrelated products, so this is a **separate repo/package**, not a `fob` subcommand.

## Decisions (locked)

- **Package** `@highlyreco/cli`, **binary** `highlyreco` (Alex owns the `highlyreco` npm org).
- **Config** `~/.highlyreco/config.yml` (mode 0600, `HIGHLYRECO_CONFIG_DIR` override), user-scoped profiles (`current_profile` / `profiles`).
- **Auth** `api-key` + `api-secret` headers; credentials read only from the profile store, never env.
- **Base URL** `https://highlyreco.com` (per-profile overridable).

## Implementation Phases

### Phase 1: Repo scaffold ✅
- [x] `@highlyreco/cli` package (ESM, `engines.node >=18`), `bin/cli.js`, yargs root with `--profile` middleware.
- [x] Deps: `yargs`, `js-yaml`. Dev: `jest`, `typescript`, `@types/node`, `@types/js-yaml`. `jsconfig.json` (`checkJs`).

### Phase 2: Profiles & config store ✅
- [x] `src/cli/config-store.js` — YAML at `~/.highlyreco/config.yml` (0600); `load/save/add/remove/use/list/get/setIdentity/resolve/describeCurrent/setProfileOverride`.
- [x] `config profiles` subcommands: add, list, current (alias whoami), use, remove, refresh (`--all`).
- [x] `_identity.js` — best-effort `whoami` caching `{ user_id, username, display_name }`; never blocks `add`.
- [x] `tests/config.test.js` — 6 passing (add/resolve, current, secret redaction, override precedence, remove-repoint, no-config error).

### Phase 3: Client & transport ✅
- [x] `src/http.js` — `createTransport(credentials)`, `api-key`/`api-secret` headers, `apiGetAll` auto-pagination, base URL from profile.
- [x] `src/index.js` — `highlyreco(credentials)` → `{ reviews, users, whoami }`.
- [x] `src/resources/reviews.js`, `src/resources/users.js` — endpoint definitions (single source of truth).

### Phase 4: Resource commands ✅
- [x] `reviews`: list (table/json/csv + filters), get, create, update, delete (confirm), upvote (`--remove`), bookmark (`--remove`).
- [x] `users`: list, get, reviews.
- [x] top-level `whoami`.
- [x] `src/cli/utils/format.js` — table/field/csv/date/truncate/pagination-hint. `_helpers.js` — safe, clientFor, requireCreds, paginationOptions, confirm.

### Phase 5: Docs, tests & distribution 🔄
- [x] README (install, profiles, commands, library usage).
- [x] `npm run typecheck` clean; `npm test` green (6/6).
- [x] **Verified end-to-end against the live API**: add profile → whoami → create/list/get/update/upvote/bookmark/delete reviews → users list/get/reviews. All correct.
- [x] GitHub repo: github.com/alexjv89/highlyreco-cli (public) + CI (`.github/workflows/ci.yml` runs typecheck + tests on push/PR — passing).
- [x] CLI docs in the app docs site under `content/docs/cli/` (index/setup/common/reviews/users), linked in `_meta.json` — deployed.
- [x] Published to npm: `@highlyreco/cli@0.1.0` (public). Tarball whitelisted to bin/src/README (13 kB).

## Related Files (blueprint source)

- `finopsbricks/cli/fob-stm/src/cli/config-store.js`, `src/http.js`, `src/index.js`, `src/cli/index.js`, `src/resources/accounts.js`, `src/cli/utils/format.js`, `tests/config.test.js`
