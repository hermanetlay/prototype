# Cms Kurasi Assignment

Initiative-level context. Applies to every version; each version's own
`CONTEXT.md` records what that iteration tried and decided.

## Problem
TODO

## Glossary
| Term (UI) | Meaning |
|---|---|
| TODO | TODO |

## Business rules
1. TODO

## Versions
| Version | Status | Date | What it explores |
|---|---|---|---|
| [v1](v1/CONTEXT.md) | review | 2026-11-24 | Bulk assign dialog in three variants (wizard, panel, review): program prefill, impact summary, type-to-confirm, partial-failure results. **`review` chosen.** |
| [v2](v2/CONTEXT.md) | review | 2026-11-25 | Program Penugasan pages (list, create, detail/edit, Lengkapi legacy) plus the `review` dialog only; shared store so programs show up in the picker. |
| [v3](v3/CONTEXT.md) | draft | 2026-11-30 | Rename to Konfigurasi Kurasi; no materi link, picker always empty; no legacy. |

## Decision log
| Date | Decision | Why |
|---|---|---|
| 2026-11-25 | Variant `review` chosen; v1 frozen | Eligibility table plus per-materi before/after confirm shows what is locked and what is discarded before the admin confirms. Next iteration (v2) starts from `review` only |
| 2026-11-30 | RFC v2 Q27 to Q29: rename Program to Konfigurasi Kurasi; konfigurasi not stored on the materi; no legacy konfigurasi | The preset is only a fill-in aid, so the materi keeps the eight values and nothing else; the admin re-picks it each time. v3 prototypes this |
| 2026-12-09 | K1 list behaviour (MCM-2666): kelompok list unfiltered by default; `status_siap_pakai` dropped (Q30); pickers ask for `status=active`, sort by nama, and show not-ready kelompok as disabled "Belum siap" | The endpoint no longer hides not-ready kelompok; showing them disabled tells the admin why a kelompok is unavailable. v3 mock follows it |

## Open questions
- TODO
