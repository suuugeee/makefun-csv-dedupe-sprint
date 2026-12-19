import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { performance } from 'node:perf_hooks';

// 读取仓库根目录的 main.mjs，校验 1..1000 字符门禁并替换路径执行全部边界测试
const source = fs.readFileSync(new URL('./main.mjs', import.meta.url), 'utf8');
assert.ok(source.length >= 1 && source.length <= 1000, `字符数越界: ${source.length}`);
assert.ok(source.trim().length > 0, '内容不能全为空白');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'csv-dedupe-test-'));
const inDir = path.join(tmp, 'input');
const outDir = path.join(tmp, 'output');
const runner = path.join(tmp, 'run.mjs');
fs.mkdirSync(inDir);
fs.writeFileSync(
  runner,
  source.replaceAll('/input', inDir).replaceAll('/output', outDir),
  'utf8',
);

// 20 组边界用例（覆盖空文件、表头、换行、CRLF、单尾空行、多尾空行、中间空行、引号、UTF-8、非 UTF-8 字节等）
const cases = [
  ['empty', Buffer.from(''), Buffer.from('')],
  ['header_only_no_nl', Buffer.from('a,b'), Buffer.from('a,b\n')],
  ['header_only_nl', Buffer.from('a,b\n'), Buffer.from('a,b\n')],
  ['header_only_crlf', Buffer.from('a,b\r\n'), Buffer.from('a,b\n')],
  ['header_and_trailing_empty', Buffer.from('a,b\n\n'), Buffer.from('a,b\n')],
  ['header_and_trailing_empty_crlf', Buffer.from('a,b\r\n\r\n'), Buffer.from('a,b\n')],
  ['header_and_two_trailing_empty', Buffer.from('a,b\n\n\n'), Buffer.from('a,b\n\n')],
  ['single_nl', Buffer.from('\n'), Buffer.from('\n')],
  ['double_nl', Buffer.from('\n\n'), Buffer.from('\n')],
  ['double_crlf', Buffer.from('\r\n\r\n'), Buffer.from('\n')],
  ['basic_dedupe_order', Buffer.from('id,v\n1,a\n2,b\n1,a\n3,c\n2,b\n'), Buffer.from('id,v\n1,a\n2,b\n3,c\n')],
  ['no_trailing_nl', Buffer.from('id,v\n1,a\n2,b\n1,a'), Buffer.from('id,v\n1,a\n2,b\n')],
  ['single_trailing_empty_ignored', Buffer.from('id,v\n1,a\n2,b\n1,a\n\n'), Buffer.from('id,v\n1,a\n2,b\n')],
  ['two_trailing_empty_keeps_one', Buffer.from('id,v\n1,a\n\n\n'), Buffer.from('id,v\n1,a\n\n')],
  ['three_trailing_empty_deduped', Buffer.from('id,v\n1,a\n\n\n\n'), Buffer.from('id,v\n1,a\n\n')],
  ['internal_empty_preserved_deduped', Buffer.from('id,v\n1,a\n\n\n2,b\n\n1,a\n'), Buffer.from('id,v\n1,a\n\n2,b\n')],
  ['header_equals_data_row', Buffer.from('a,b\na,b\na,b\n'), Buffer.from('a,b\na,b\n')],
  ['crlf_and_mixed', Buffer.from('id,v\r\n1,a\r\n1,a\n2,b\r\n2,b'), Buffer.from('id,v\n1,a\n2,b\n')],
  ['quoted_and_utf8', Buffer.from('id,txt\n1,"a,b"\n2,"a,b"\n1,"a,b"\n3,你好🚀\n3,你好🚀\n'), Buffer.from('id,txt\n1,"a,b"\n2,"a,b"\n3,你好🚀\n')],
  ['trailing_space_not_empty', Buffer.from('id,v\n1,a\n \n1,a\n \n'), Buffer.from('id,v\n1,a\n \n')],
  ['raw_invalid_utf8_distinct', Buffer.from([0x68, 0x0a, 0x80, 0x0a, 0x81, 0x0a, 0x80, 0x0a]), Buffer.from([0x68, 0x0a, 0x80, 0x0a, 0x81, 0x0a])],
];

// 写入非 .in 文件确认会被忽略
fs.writeFileSync(path.join(inDir, 'ignore.txt'), 'not csv\n');
for (const [name, input] of cases) {
  fs.writeFileSync(path.join(inDir, `${name}.in`), input);
}

execFileSync('node', [runner]);

for (const [name, , expected] of cases) {
  const actual = fs.readFileSync(path.join(outDir, `${name}.out`));
  assert.deepEqual(actual, expected, `用例失败: ${name}\nactual:   ${JSON.stringify(actual.toString('latin1'))}\nexpected: ${JSON.stringify(expected.toString('latin1'))}`);
}
assert.equal(fs.existsSync(path.join(outDir, 'ignore.out')), false, '不应输出非 .in 文件');

// 额外检查：100 万行压测（30 万唯一行，含引号与 UTF-8）
const bigDir = path.join(tmp, 'big-in');
const bigOut = path.join(tmp, 'big-out');
const bigRunner = path.join(tmp, 'run-big.mjs');
fs.mkdirSync(bigDir);
const rows = ['id,name,city,note'];
const cities = ['Shanghai', 'Tokyo', '北京', 'Zürich'];
for (let i = 0; i < 1_000_000; i++) {
  const id = i % 300_000;
  rows.push(`${id},"u${id}",${cities[id & 3]},ok`);
}
fs.writeFileSync(path.join(bigDir, 'bench.in'), rows.join('\n') + '\n');
fs.writeFileSync(bigRunner, source.replaceAll('/input', bigDir).replaceAll('/output', bigOut), 'utf8');

const t0 = performance.now();
execFileSync('node', [bigRunner]);
const elapsedMs = performance.now() - t0;
const outBuf = fs.readFileSync(path.join(bigOut, 'bench.out'));
let outLines = 0;
for (let i = 0; i < outBuf.length; i++) if (outBuf[i] === 10) outLines++;
assert.equal(outLines, 300_001, `唯一行数不匹配: ${outLines}`);

// 清理临时目录
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`ALL ${cases.length} edge cases passed | entry=${source.length} chars / ${Buffer.byteLength(source, 'utf8')} bytes | 1M rows (300k uniq) in ${elapsedMs.toFixed(1)} ms`);
