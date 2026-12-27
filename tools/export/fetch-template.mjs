// Holt eine einzelne Datei aus einem großen Zip im Netz, ohne das ganze Zip zu laden (Range-Anfragen).
// node fetch-template.mjs <zip-url> <datei im zip> <ziel>
import fs from 'node:fs';
import zlib from 'node:zlib';

const [url, want, out] = process.argv.slice(2);

async function range(from, to) {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(url, { headers: { Range: `bytes=${from}-${to}` } });
      if (r.status !== 206) throw new Error(`Antwort ${r.status}, erwartet 206`);
      return Buffer.from(await r.arrayBuffer());
    } catch (e) {
      if (i >= 4) throw e;
      await new Promise((ok) => setTimeout(ok, 1000 * 2 ** i));
    }
  }
}

const probe = await fetch(url, { headers: { Range: 'bytes=0-0' } });
const size = Number(probe.headers.get('content-range')?.split('/')[1]);
if (!size) throw new Error('Server kann keine Teilstücke liefern');

// Verzeichnis am Ende des Zips
const tail = await range(size - Math.min(size, 65600), size - 1);
let e = tail.length - 22;
while (e >= 0 && tail.readUInt32LE(e) !== 0x06054b50) e--;
if (e < 0) throw new Error('Kein Zip-Verzeichnis gefunden');
const dirSize = tail.readUInt32LE(e + 12);
const dirAt = tail.readUInt32LE(e + 16);
const dir = await range(dirAt, dirAt + dirSize - 1);

for (let p = 0; p < dir.length && dir.readUInt32LE(p) === 0x02014b50; ) {
  const method = dir.readUInt16LE(p + 10);
  const packed = dir.readUInt32LE(p + 20);
  const plain = dir.readUInt32LE(p + 24);
  const n = dir.readUInt16LE(p + 28);
  const at = dir.readUInt32LE(p + 42);
  const name = dir.toString('utf8', p + 46, p + 46 + n);
  if (name === want) {
    const head = await range(at, at + 29);
    const start = at + 30 + head.readUInt16LE(26) + head.readUInt16LE(28);
    const data = await range(start, start + packed - 1);
    const file = method === 0 ? data : zlib.inflateRawSync(data);
    if (file.length !== plain) throw new Error(`Größe falsch: ${file.length} statt ${plain}`);
    fs.writeFileSync(out, file);
    console.log(`${want}: ${(file.length / 1048576).toFixed(1)} MB`);
    process.exit(0);
  }
  p += 46 + n + dir.readUInt16LE(p + 30) + dir.readUInt16LE(p + 32);
}
throw new Error(`${want} ist nicht im Zip`);
