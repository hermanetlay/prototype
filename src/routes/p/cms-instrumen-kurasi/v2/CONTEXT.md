# Instrumen Kurasi — v2

Initiative context: [../CONTEXT.md](../CONTEXT.md). RFC:
`murid-command-center/docs/rfc/cms-instrumen-kurasi-crud.md` (Draft v1.1, 2026-12-04, sections 3.2, 7, 11).

**Question this prototype answers:** Does the `halaman` detail page still work when K2 returns every kategori with all
its indikator in one response (no per-kategori request), including keeping the user's place after each write?

## Scope
Route `/p/cms-instrumen-kurasi/v2`. One layout only (the `halaman` chosen in v1). List page, form, guards, seeds, banner
and 409/404 handling are as in v1. Reordering, moving, audit: out of scope.

## What changed from v1
- Variants removed: `DetailPanel`, `DetailTabel`, `VariantSwitcher`, `variant` and `sel` search params, arrow keys.
- K2 `GET /kelompok-instrumen/:id` returns `kategori: [{ id, nama, indikator: [{ id, nama_indikator, negasi_indikator }] }]`
  in creation order (array order stands for `created_at, id`). No per-kategori `jumlah_indikator`; the FE uses `kat.indikator.length`.
- C2 `GET /kategori/:id` dropped: handler, `kategoriQuery`, `KategoriFull` and the per-row loading/error block are gone.
- Paths renamed to `/kategori-instrumen/:id` and `/indikator-instrumen/:id`.
- Keeping place: the page shows the full-page loader only on first load (`isPending`); a refetch after a write keeps the
  component mounted, so the open-accordion `Set` and scroll position survive. The card subtitle reads "Memperbarui…" while refetching.
  Ids of deleted kategori stay in the set and are ignored.
- Delete-kategori confirm uses `kat.indikator.length`.
- The "Simulasi galat daftar" toggle is kept as a small floating pill (URL: `?simulasi=error`).

## URL state
List filters `q`, `jenis_kurasi`, `tipe_materi`, `jenjang_id`, `status`, `limit`, `page`; `form=new|<id>`; `simulasi=error` (list returns 500).

## Guards implemented (`-logic/guards.ts`, called by `-api/handlers.ts`)
1. Activation needs >= 1 kategori and >= 1 indikator (409).
2. Active kelompok: cannot delete its last indikator, or the last kategori holding indikator (409 "Nonaktifkan kelompok terlebih dahulu.").
3. Delete kelompok: 409 if it has kategori, 409 if used by programs. The Hapus button is disabled (with the reason) unless the kelompok has no kategori.
4. Kelompok used by a program cannot change jenis kurasi, tipe materi or lose a jenjang (409).
5. Duplicate `lower(trim(nama))` refused for kelompok (message differs if the match is inactive), kategori within a kelompok, indikator within a kategori. Unchanged names on edit are not re-checked, so seeded duplicates stay editable.
400: empty or over-long fields, empty jenjang. The form runs the same 400 checks client-side.

## Try these seeds
- `Instrumen Media Gim Edukasi SD` (active, one indikator): delete it or its kategori to hit guard 2.
- `Instrumen Media Lab Maya SMK` (inactive, no indikator): Aktifkan to hit guard 1.
- `Instrumen Substansi Literasi SMP (draf)`: empty but used by a program; Hapus hits guard 3. `Instrumen Media Video SD` / `Instrumen Substansi SMP`: change jenis, tipe or jenjang to hit guard 4.
- `Instrumen Substansi Lama`: no jenjang ("Tanpa jenjang"). `Instrumen Media Teks SD`: two kategori named "Kebahasaan".
- `Instrumen Substansi Interaktif SD (draf)`: empty, deletable.

## Try these seeds
Same as v1. For the keep-place question: open a kelompok with several kategori (for example `Instrumen Media Teks SD`),
open two accordions, scroll down, then add, edit or delete an indikator and watch that nothing collapses or jumps.

## Decisions
- Form and list filters live in the URL.
- State is in memory in the handlers module: edits persist until reload.
- K2 trade-off (RFC section 11): bigger first load, and the whole kelompok is refetched after every indikator write.
  Revisit with an `?include=indikator` option only if a kelompok grows to hundreds of indikator.

## Assumptions the brief did not cover
- A newly created kategori opens automatically (inferred nicety). C1 returns `201 { data: { id, nama, kelompok_id, updated_at } }`, with no `indikator`; the FE uses `id` to open it (RFC C1, Jira MCM-2671, 2026-12-04).
- C3 returns `{ data: { id, nama } }`; I1 and I2 still return the indikator record.
- A failed background refetch keeps the page mounted (so open accordions and scroll survive) and shows a critical banner with "Coba lagi" above it. The full error card shows only when there is no data yet.
- The jenjang multi-select is now UI SDK `Select` with `multiple` (v1 used `react-select`); the trigger lists the chosen labels.
- K2 strips `updated_at` from indikator.
- Not visually verified in a browser; only `pnpm typecheck` and `pnpm build` were run.

## Open questions
- Is the refetch latency after a write noticeable with a large kelompok, and is "Memperbarui…" enough feedback?
- Is the inline "Coba lagi" banner enough when a background refetch fails, or should it be a toast?

## What to watch for in review
- After each write, do the open accordions and the scroll position stay put?
- Does a new kategori opening by itself feel helpful or surprising?

## Mock API
`/api/cms-instrumen-kurasi/v2/*`, defined in `-api/handlers.ts` (K1 to K5, C1, C3, C4, I1 to I3, plus `GET jenjang`).
