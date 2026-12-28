import { crc32 } from 'node:zlib';
import { fromBufferPromise } from 'yauzl';
import { SaxesParser } from 'saxes';
import { fileError, resumeFormat, resumeTypes } from '../validation/resume';

const MiB = 1024 * 1024;
const mainType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml';
const macro = /macroenabled|vbaproject|vbadata|activex/i;

// Validate package structure without extracting files or resolving relationships.
// This is a format check, not malware scanning.
async function validDocx(bytes: Buffer) {
  if (bytes.readUInt32LE(0) !== 0x04034b50) return false;
  const zip = await fromBufferPromise(bytes, { strictFileNames: true, validateEntrySizes: true });
  const names = new Set<string>();
  let expanded = 0;
  let manifest = false;
  let relationship = false;
  let body = false;
  try {
    if (zip.entryCount > 256) return false;
    for await (const entry of zip.eachEntry()) {
      const name = entry.fileName;
      const lower = name.toLowerCase();
      expanded += entry.uncompressedSize;
      if (names.has(lower) || name.length > 256 || macro.test(name) || /\.bin$/i.test(name) ||
          entry.isEncrypted() || ![0, 8].includes(entry.compressionMethod) ||
          expanded > 16 * MiB || entry.uncompressedSize > 6 * MiB ||
          entry.uncompressedSize > Math.max(64 * 1024, entry.compressedSize * 150)) return false;
      names.add(lower);
      const local = await zip.readLocalFileHeaderPromise(entry);
      if (!local.fileName.equals(entry.fileNameRaw) || local.compressionMethod !== entry.compressionMethod) return false;
      const stream = await zip.openReadStreamPromise(entry);
      const xml = /\.(xml|rels)$/i.test(name);
      const chunks: Buffer[] = [];
      let length = 0;
      let checksum = 0;
      for await (const chunk of stream) {
        length += chunk.length;
        if (length > entry.uncompressedSize) return false;
        checksum = crc32(chunk, checksum);
        if (xml) chunks.push(chunk);
      }
      if (length !== entry.uncompressedSize || checksum !== entry.crc32) return false;
      if (!xml) continue;

      const parser = new SaxesParser({ xmlns: true });
      let depth = 0;
      let root = '';
      parser.on('doctype', () => { throw new Error('Unexpected DTD'); });
      parser.on('opentag', tag => {
        if (++depth > 100) throw new Error('XML depth');
        if (depth === 1) root = tag.local;
        const attr = (key: string) => tag.attributes[key]?.value;
        if (Object.values(tag.attributes).some(a => macro.test(a.value))) throw new Error('Active content');
        if (depth !== 2) return;
        if (name === '[Content_Types].xml' && root === 'Types' && tag.local === 'Override' &&
            attr('PartName') === '/word/document.xml' && attr('ContentType') === mainType) manifest = true;
        if (name === '_rels/.rels' && root === 'Relationships' && tag.local === 'Relationship' &&
            attr('Type')?.endsWith('/officeDocument') && attr('TargetMode') !== 'External' &&
            /^\/?word\/document\.xml$/.test(attr('Target'))) relationship = true;
        if (name === 'word/document.xml' && root === 'document' && tag.local === 'body' &&
            /\/(?:wordprocessingml\/2006\/main|wordprocessingml\/main)$/.test(tag.uri)) body = true;
      });
      parser.on('closetag', () => { depth--; });
      parser.write(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks))).close();
    }
    return manifest && relationship && body;
  } finally {
    zip.close();
  }
}

function validPdf(bytes: Buffer) {
  const text = bytes.toString('latin1');
  if (!/^%PDF-(?:1\.[0-7]|2\.0)[\r\n]/.test(text) || !/\b\d{1,10}\s+\d{1,5}\s+obj\b/.test(text)) return false;
  const end = /startxref\s+(\d+)\s+%%EOF\s*$/.exec(text.slice(-1024));
  if (!end) return false;
  const offset = Number(end[1]);
  return offset > 0 && offset < bytes.length && /^(?:xref\b|\d+\s+\d+\s+obj\b)/.test(text.slice(offset, offset + 64));
}

export async function validateAttachment(file: File) {
  const format = resumeFormat(file);
  if (!format || fileError(file)) return null;
  try {
    const content = Buffer.from(await file.arrayBuffer());
    if (!(format === 'pdf' ? validPdf(content) : await validDocx(content))) return null;
    return { content, filename: 'resume.' + format, contentType: resumeTypes[format] };
  } catch {
    return null;
  }
}
