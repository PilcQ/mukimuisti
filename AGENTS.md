# AGENTS.md

## Common rules (same in every PilcQ repo)

- Do not read the whole repository. Start with the files under "What to read first" and read more only when the task needs it.
- Search large files before reading them, and read only the relevant part.
- For bugs, find the cause first: read the failing code and every caller. For security reviews, read all related code.
- Make the smallest change that solves the task. No unrelated refactoring or new dependencies without asking.
- Run the tests before saying a change works. Say what you could not run.
- The repo is public: never commit secrets, private keys, tokens or personal data.
- Work on a branch and open a pull request. Do not push to `main`, tag or release without permission.
- Update `README.md` when behaviour, setup or files change.

## What to read first

MukiMuisti: a phone web app (PWA) for Moomin mug collectors. Plain HTML and JavaScript, no build step, Supabase sync. The user interface is in Finnish.

- `README.md` (features, files, tests)
- `index.html` (the whole app, about 160 KB: search it, never read it in one go)
- `supabase/migrations/` (sync tables and functions)

## Where things are in `index.html`

Search for the section comment or name:

- Mug catalogue: `MUG_CATALOG_DB`
- Colour suggestions: `VARIT:alku` to `VARIT:loppu`, `rankMugs`
- Search: `function search`, `fuzzyMatches`
- Device and account merge: `SYNC:alku` to `SYNC:loppu`
- Local storage: `Tallennus` · views: `Näkymät` · barcode: `Viivakoodin luku`
- Account and sync calls: `Tili ja synkronointi` · events: `Tapahtumat`

Elsewhere: offline cache `sw.js` · privacy policy `tietosuoja.html` · tests `tests/`. Do not read or edit `vendor/`, `icons/` or `kuvat/`.

## Test

- `node --test`
- `psql -v ON_ERROR_STOP=1 -f tests/mukimuisti_sync.sql` against a database that has the migrations. The test also uses the `penkki` schema from the penkista-nousee repo.

## Do not break

- A change merged to `main` is published to GitHub Pages at once.
- Tests cut code out of `index.html` by the `VARIT` and `SYNC` markers and by `const MUG_CATALOG_DB` ... `const SAMPLES`. Keep them.
- Bump `CACHE` in `sw.js` when the `ASSETS` list changes.
- The Supabase project is shared with Penkistä Nousee. Keep everything in the `mukimuisti` schema and `mukimuisti_*` functions. Add a new migration instead of editing an applied one.
- If stored data changes, update `tietosuoja.html`.
- The Supabase publishable key in `index.html` is meant to be public. No other API keys.
- No official Moomin artwork.
