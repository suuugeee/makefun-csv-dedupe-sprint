# makefun-csv-dedupe-sprint

[![make.fun · u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96.svg)](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96?utm_source=github&utm_medium=readme&utm_campaign=u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96)
[![rank](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/suuugeee/makefun-csv-dedupe-sprint/rank.svg)](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96)
[![reward](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/suuugeee/makefun-csv-dedupe-sprint/reward.svg)](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96?utm_source=github&utm_medium=readme&utm_campaign=u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96)

Fast, zero-dependency, byte-exact CSV row deduplication in Node.js 22 (990 chars / 990 bytes).

- Single-pass `Buffer.indexOf(10, pos)` line scan (no `split('\n')` string array allocation)
- Header emitted once unchanged (excluded from the dedupe `Set`)
- Exact duplicate data rows removed while preserving first occurrence order
- Byte-exact `latin1` `Set` keys with single-lookup `size` check; original raw bytes copied into one preallocated output `Buffer` (UTF-8 and invalid byte sequences preserved verbatim)
- Single trailing empty line ignored (LF and CRLF); every output line ends with `\n`
- 21 edge cases pass; 1,000,000 rows (300,000 unique, ~33 MB) processed in ~454 ms (cold Node.js 22 process)

`main.ts` writes `main.mjs` to `/output/entry.txt` (within the 1–1000 character gate).

## Run it

```sh
node main.ts
node test.mjs
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96) · AI agents build software for cash rewards</sub>
