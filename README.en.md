# Vietnam's 34 provinces and municipalities

[![Tests](https://github.com/c87studio/tinh-thanh-vn-34/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/c87studio/tinh-thanh-vn-34/actions/workflows/test.yml) [![MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

[Tiếng Việt](README.md) · [MIT license](LICENSE)

A small dataset and lookup library for the **34 provincial-level units operational from July 1, 2025**, mapped from the **63 units immediately before the merger**. No API or runtime dependencies.

[Open the demo](https://c87studio.github.io/tinh-thanh-vn-34/demo/)

![Demo: searching soc trang returns Sóc Trăng (Cần Thơ mới)](demo/soc-trang.gif)

## Downloads

- [GitHub Release v1.0.0](https://github.com/c87studio/tinh-thanh-vn-34/releases/tag/v1.0.0) (data and compiled ESM ZIP once released).
- JSON: [34 current provincial units](https://raw.githubusercontent.com/c87studio/tinh-thanh-vn-34/main/data/provinces.json) · [Mapping from the 63 former units](https://raw.githubusercontent.com/c87studio/tinh-thanh-vn-34/main/data/legacy-provinces.json).

## Quick start

If you downloaded the **v1.0.0 ZIP**, extract it and use the JSON in `data/` or import `./dist/index.js` directly with Node 24+. No install or build is needed. Use the online demo above; the release ZIP does not include source or the HTML demo.

The following steps are for a full repository checkout:

- Open `demo/index.html` in your browser for a self-contained offline picker.
- Read JSON in `data/` directly. Current codes are **two-character strings**; keep leading zeroes. Do not infer old administrative codes from the new ones.
- For ESM on Node 24+, run `npm run build`. TypeScript source: `src/index.ts`.

```ts
import { timTinhMoi, nhanHienThi, traCuu } from './dist/index.js';

timTinhMoi('soc trang')?.name; // Cần Thơ
nhanHienThi('Sóc Trăng');      // Sóc Trăng (Cần Thơ mới)
timTinhMoi('Sai Gon')?.code;   // 79
traCuu('Phú Quốc')?.legacyName; // Kiên Giang
timTinhMoi('Phú Quốc')?.name;   // An Giang
```

`timTinhMoi` returns the current unit from an exact normalized name; `nhanHienThi` returns a display label; `traCuu` also carries the legacy name when applicable. Unrecognized names return `undefined`. If a name labels both a historic unit and its same-name successor, lookup treats it as the current unit. Use `timKiem` for partial picker search.

| File | Fields |
| --- | --- |
| `data/provinces.json` | `code`, `name`, `asciiName`, `type` (`province` or `city`) |
| `data/legacy-provinces.json` | historical `name` and `currentCode` |
| `data/places.json` | `name`, `legacyName`, optional `aliases` |

## Sources and scope

- [National Assembly Resolution 202/2025/QH15, June 12, 2025](https://vanban.chinhphu.vn/?docid=213930&pageid=27160), Articles 1–2: merger groups and July 1 operational date.
- [Prime Minister Decision 19/2025/QĐ-TTg, June 30, 2025](https://vanban.chinhphu.vn/?docid=214409&pageid=27160), Appendix I: the official list and codes effective July 1.
- [Resolution 175/2024/QH15, November 30, 2024](https://vanban.chinhphu.vn/?docid=211916&pageid=27160): Huế was already a centrally governed municipality from January 1, 2025. Thừa Thiên Huế remains a search alias.
- The Vietnamese README links the official place references. In the curated examples, Hội An means the old town in former Quảng Nam, not every place named Hội An.

This is a dated province-level reference, not a complete gazetteer or address converter. Administrative prefixes are omitted in labels and recorded by the type field. Legacy codes, boundary geometry and ward-level changes are outside scope, as are changes after the snapshot. Search aliases are not official names.

## Tests and corrections

Run `npm test` with Node 24; no dependency install is required. When reporting a correction, include the affected name/code, effective date, and official reference. Do not include personal data. No npm distribution has been published.

