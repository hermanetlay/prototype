# Cms Instrumen Kurasi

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
| [v1](v1/CONTEXT.md) | review | 2026-11-25 | Kelompok instrumen with kategori and indikator, guard rules, three detail layouts (halaman, panel, tabel). **`halaman` chosen.** |
| [v2](v2/CONTEXT.md) | draft | 2026-12-04 | `halaman` only. K2 returns every kategori with all its indikator (C2 dropped); accordion and scroll position kept after each write. |

## Decision log
| Date | Decision | Why |
|---|---|---|
| 2026-11-25 | Variant `halaman` chosen; v1 frozen | Matches the RFC (section 7) and the sprint plan (FE-03 to FE-05); `panel` and `tabel` are not built. Next iteration (v2) starts from `halaman` only |
| 2026-12-04 | K2 returns kategori with all indikator; C2 dropped | RFC v1.1; BE MR !1341 review. Prototyped in v2 |

## Open questions
- TODO
