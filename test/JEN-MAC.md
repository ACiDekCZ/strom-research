# Tests that GitHub's runners skip (JEN-MAC: "only on a Mac")

The whole suite runs on every push in GitHub Actions (`.github/workflows/test.yml`: Ubuntu, Node 24, eight shards).
A test that cannot run there is never removed or turned off quietly: it skips itself with a condition, and a Mac with
the developer's folders still runs it (the whole `npm test` before a release). The workflow's step "Skipped here"
lists what each shard skipped.

On ubuntu-24.04: 48 tests skip (measured 2026-11-22; two more since 1225, one more since spec 151, one more since K067, one more since B091, one more since spec 201 V3, one more since spec 207, one more since B102, two more since 1.49.0's separators; three of the branch `beta` run everywhere since 2026-12-24). They are:

## macOS itself (13)

| Test file | Tests | Why |
|---|---|---|
| `test/cli/terminal.test.ts` | 6 | the terminals of macOS (Terminal, iTerm2, …): found by their apps and bundle IDs, opened with `open -b` |
| `test/cli/widget.test.ts` | 2 | the macOS widget's files under `~/Library` |
| `test/cli/remove.test.ts` | 1 | the trash of a Mac (`~/.Trash`) |
| `test/unit/readable.test.ts` | 1 | `sips` and PDFKit (`osascript`): a HEIC photo, a PDF of text |
| `test/unit/readable-formats.test.ts` | 1 | `sips`: a WebP lying on its side, turned upright by strom |
| `test/cli/links-bridge.test.ts` | 1 | links of another installation set up through the macOS app bundle |
| `test/cli/setup-icloud.test.ts` | 1 | iCloud's Desktop & Documents Folders (`~/Library/Mobile Documents`): the setup's suggestion and doctor's warning (K067) |

## The Strom app's sources beside the repository (35)

Run only where `../strom` and `../strom-beta` (the Strom app, with its `node_modules`) are next to this repository: the
app's own parser and exporter read what strom writes. A runner has only this repository.

`test/gedcom/app-tags.test.ts`, `test/gedcom/gedcom.test.ts`, `test/gedcom/long-lines.test.ts`,
`test/cli/sync-sex-unknown.test.ts`, `test/cli/sync-unknown-surname.test.ts`, `test/cli/sync-titles.test.ts`,
`test/cli/sync-nameless.test.ts`, `test/cli/sync-source-title.test.ts`, `test/cli/verify-app.test.ts`,
`test/cli/story-keep.test.ts`, `test/cli/excerpts-export.test.ts`, `test/cli/excerpts-links.test.ts`,
`test/cli/live-images-ref.test.ts`, `test/cli/edge.test.ts`, `test/cli/sync-one-edit.test.ts` (every kind of fact there and back), `test/cli/sync-separators.test.ts` (words with the app's own join in them, what is written behind the line of a birth's cause), `test/cli/sync-event-words.test.ts`, `test/cli/handed-from-out.test.ts` (whom a value came from), `test/cli/sync-entry-events.test.ts`, `test/cli/lineage-names.test.ts` (the names of lineages), `test/unit/living-privacy.test.ts` (the app's copy of the
table of who is living, `../strom-beta/test/fixtures/living-rule-cases.json`).

## Elsewhere, not on a Mac either (1)

- `test/unit/runsync.test.ts` (1): Windows only.
