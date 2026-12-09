# v3: Konfigurasi Kurasi, tidak tersimpan di materi

Part of [cms-kurasi-assignment](../CONTEXT.md). Copy of the frozen [v2](../v2/CONTEXT.md) with the vocabulary and data model from RFC Draft v2.

- **RFC:** `docs/rfc/admin-super-kurasi-assignment-and-program.md` in the command-center repo (Draft v2, 2026-11-30; sections 3, 4.1, 5.2, 5.5, 6.3, 7.1 to 7.3; decisions Q27 to Q29).
- **URLs:** `/p/cms-kurasi-assignment/v3` (Kelola Materi), `/v3/konfigurasi` (list), `/v3/konfigurasi/baru` (create), `/v3/konfigurasi/$id` (detail, `?edit=1` to edit). Mock API under `/api/cms-kurasi-assignment/v3/konfigurasi`.
- **Status:** draft, updated 2026-12-09.

## Question
Does the flow still read clearly once the preset is called **Konfigurasi Kurasi**, is not remembered on the materi (the admin re-picks it on every assignment), and has no legacy "Lengkapi" state?

## Scope (single flow, no variants)
- Dialog `review` as in v2; Simulasi bar kept (not a variant switcher).
- Konfigurasi Kurasi pages: list (jenjang, tipe, search, page size 10/20/50, all in URL), create, detail/edit. Nama, jenjang, tipe read-only after save; eight values editable, all required.
- Shared in-memory store: a created or edited konfigurasi shows in the picker without reload.

## Decisions (RFC Q27 to Q29)
- Q27: the preset is called Konfigurasi Kurasi everywhere (UI, ids, API paths, `konfigurasi_kurasi_id`, alasan `konfigurasi_tidak_sesuai`).
- Q28: the konfigurasi is not stored on the materi. The picker is always empty when the dialog opens, also for a materi assigned before. The assign handler checks the konfigurasi matches jenjang and tipe, then discards the id. The no-op check compares only the eight values. A helper line under the picker says so.
- Q29: no legacy konfigurasi: no `is_legacy`, no partial save, no "Lengkapi", no "perlu dilengkapi" filter. Every konfigurasi has all eight values; PATCH with any value empty returns 400 "Semua isian wajib diisi" (shown as an alert).
- The materi list has no Program/Konfigurasi column; the detail page has no linked-materi count.
- Detail/edit note: "Perubahan tidak mengubah materi yang sudah ditugaskan."

## Assumptions (brief did not cover)
- v2's dialog does not show a "Sebelum" block for current values (only the per-materi before/after at confirm), so nothing was added; the brief's item 8 says not to add a "konfigurasi saat ini".
- The picker step label is "Konfigurasi Kurasi (opsional)"; empty picker means "Tanpa konfigurasi".
- Client-side required check on edit also shows the "Semua isian wajib diisi" alert, so the server message and the form agree.
- Four complete konfigurasi added to the seed (SMA modul ajar, SMP buku teks, SMA video, SMP modul ajar); 22 in total. The seed topic "Pengantar Pemrograman" became "Pengantar Koding" so the vocabulary grep stays clean.
- 2026-12-04: the institusi pickers (assignment dialog and Konfigurasi create/edit) now mirror the existing `GET /cms/institusi` (RFC E8): `nama` search, `limit`/`offset`, `meta.total`. They load 10 at a time with a "Muat lainnya" button and a "Menampilkan N dari M" footer; the seed has 34 institusi so a second page exists. The id-to-name lookup still loads one page of 50.
- Not exercised in a real browser (typecheck and build only).

- 2026-12-09 (K1, RFC `docs/rfc/cms-instrumen-kurasi-crud.md` section 3.2, Jira MCM-2666): `GET /cms/kelompok-instrumen` returns every kelompok when unfiltered, sorted by `updated_at` desc then `nama`. The `status_siap_pakai` param is dropped (assignment RFC Q30): the list returns every kelompok, ready or not. The pickers send `status=active` only, sort by `nama` on the client, and show a kelompok with 0 kategori or 0 indikator as a disabled option "<nama> · Belum siap". Inactive kelompok stay hidden. The name lookup stays unfiltered. Seed gained four extra kelompok (inactive or not ready) to exercise this.

## Open questions
- Kelompok yang sudah dipilih di konfigurasi lalu dinonaktifkan tidak muncul di pilihan saat mengubah konfigurasi; perlu perilaku khusus?
- Is re-picking on every assignment acceptable, or should the dialog suggest the konfigurasi that matches the current values?
- Should the dialog show the materi's current values next to the new ones before step 2?

## What to watch
- Does the admin understand, from the helper line, that nothing is remembered on the materi?
- With an empty picker, do the empty value fields read as "fill me" rather than as an error?
- Is the missing Program column on the materi list noticed or missed?
