/* ساخت یک zip کوچک برای آزمون‌ها: {نام: Buffer} ← Buffer (فشرده با deflate) */
const zlib = require('zlib');
module.exports = files => { const A = [], C = []; let at = 0;
  Object.keys(files).forEach(n => { const nm = Buffer.from(n), d = files[n], z = zlib.deflateRawSync(d), h = Buffer.alloc(30), c = Buffer.alloc(46), crc = zlib.crc32 ? zlib.crc32(d) : 0;
    h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x800, 6); h.writeUInt16LE(8, 8); h.writeUInt32LE(crc, 14); h.writeUInt32LE(z.length, 18); h.writeUInt32LE(d.length, 22); h.writeUInt16LE(nm.length, 26);
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(0x800, 8); c.writeUInt16LE(8, 10); c.writeUInt32LE(crc, 16); c.writeUInt32LE(z.length, 20); c.writeUInt32LE(d.length, 24); c.writeUInt16LE(nm.length, 28); c.writeUInt32LE(at, 42);
    A.push(h, nm, z); C.push(c, nm); at += 30 + nm.length + z.length; });
  const cd = Buffer.concat(C), e = Buffer.alloc(22), n = Object.keys(files).length; e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(n, 8); e.writeUInt16LE(n, 10); e.writeUInt32LE(cd.length, 12); e.writeUInt32LE(at, 16); return Buffer.concat(A.concat([cd, e])); };
