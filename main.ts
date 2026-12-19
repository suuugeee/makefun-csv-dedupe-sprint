import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

// 赛题评委读取 /output/entry.txt 中的 Node 去重程序源码，此处直接输出经本地实测的 main.mjs
const program = readFileSync(new URL('./main.mjs', import.meta.url), 'utf8');

if (program.length < 1 || program.length > 1000) {
  throw new Error(`entry.txt 长度超出限制：${program.length} 字符（要求 1..1000）`);
}

mkdirSync('/output', { recursive: true });
writeFileSync('/output/entry.txt', program, 'utf8');
