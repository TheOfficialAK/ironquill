// A picture written as a PNG (RGBA, 8 bits), for the art tools that run in node.
import zlib from 'node:zlib';
const CRC = new Int32Array(256).map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n; });
const crc = b => { let c = -1; for (const v of b) c = CRC[(c ^ v) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
const part = (t, d) => { const o = Buffer.alloc(d.length + 12); o.writeUInt32BE(d.length, 0); o.write(t, 4, 'latin1'); d.copy(o, 8); o.writeUInt32BE(crc(o.subarray(4, d.length + 8)), d.length + 8); return o; };
export function encodePNG(px, w, h){ const raw = Buffer.alloc((w*4 + 1)*h), H = Buffer.alloc(13); for (let y = 0; y < h; y++) Buffer.from(px.buffer, px.byteOffset + y*w*4, w*4).copy(raw, y*(w*4 + 1) + 1); H.writeUInt32BE(w, 0); H.writeUInt32BE(h, 4); H[8] = 8; H[9] = 6; return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', H), part('IDAT', zlib.deflateSync(raw, {level: 9})), part('IEND', Buffer.alloc(0))]); }
