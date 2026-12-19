import fs from 'node:fs';
fs.mkdirSync('/output', { recursive: true });
for (const f of fs.readdirSync('/input')) {
  if (!f.endsWith('.in')) continue;
  const dst = `/output/${f.slice(0, -3)}.out`;
  const b = fs.readFileSync(`/input/${f}`);
  let end = b.length;
  if (!end) { fs.writeFileSync(dst, ''); continue; }
  if (b[end - 1] === 10) {
    end--;
    if (end && b[end - 1] === 13) end--;
    if (end && b[end - 1] === 10) end--;
  }
  const out = Buffer.allocUnsafe(end + 1), seen = new Set();
  let p = 0, op = 0, hdr = 1;
  while (p <= end) {
    let nl = b.indexOf(10, p);
    if (nl < 0 || nl > end) nl = end;
    const e = nl > p && b[nl - 1] === 13 ? nl - 1 : nl;
    if (hdr) hdr = 0;
    else {
      const sz = seen.size;
      seen.add(b.toString('latin1', p, e)); // byte-exact
      if (seen.size === sz) { p = nl + 1; continue; }
    }
    if (e > p) op += b.copy(out, op, p, e);
    out[op++] = 10;
    p = nl + 1;
  }
  fs.writeFileSync(dst, out.subarray(0, op));
}
