import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { parseGlb, writeGlb } from './gltfBinary.mjs';

const BASIS = 'KHR_texture_basisu';
const WEBP = 'EXT_texture_webp';
const WEBP_QUALITY = '90';
const LOSSLESS_BELOW_BYTES = 4096;

const align4 = (value) => (value + 3) & ~3;

function viewBytes(json, bin, index) {
  const { byteOffset = 0, byteLength } = json.bufferViews[index];
  return bin.subarray(byteOffset, byteOffset + byteLength);
}

function toWebp(png, workDirectory, index) {
  const source = path.join(workDirectory, `${index}.png`);
  const target = path.join(workDirectory, `${index}.webp`);
  writeFileSync(source, png);
  execFileSync('cwebp', ['-quiet', '-q', WEBP_QUALITY, '-alpha_q', '100', source, '-o', target]);
  return readFileSync(target);
}

function replaceImages(compressed, plain, workDirectory) {
  const replaced = new Map();
  compressed.json.images.forEach((image, index) => {
    const original = plain.json.images[index];
    if (original?.name !== image.name) throw new Error(`이미지 순서가 달라요: ${image.name}`);
    const png = viewBytes(plain.json, plain.bin, original.bufferView);
    const isSmall = png.byteLength < LOSSLESS_BELOW_BYTES;
    const bytes = isSmall ? png : toWebp(png, workDirectory, index);
    image.mimeType = isSmall ? 'image/png' : 'image/webp';
    replaced.set(image.bufferView, bytes);
  });
  return replaced;
}

function retargetTextures(json) {
  const usesWebp = json.images.some(({ mimeType }) => mimeType === 'image/webp');
  for (const texture of json.textures) {
    const { source } = texture.extensions[BASIS];
    delete texture.extensions;
    if (json.images[source].mimeType === 'image/webp') texture.extensions = { [WEBP]: { source } };
    else texture.source = source;
  }
  const swap = (list) => [...(list ?? []).filter((name) => name !== BASIS), ...(usesWebp ? [WEBP] : [])];
  json.extensionsUsed = swap(json.extensionsUsed);
  json.extensionsRequired = swap(json.extensionsRequired);
}

function repack(json, bin, replaced) {
  const chunks = [];
  let offset = 0;
  json.bufferViews = json.bufferViews.map((view, index) => {
    const bytes = replaced.get(index) ?? viewBytes(json, bin, index);
    chunks.push({ offset, bytes });
    const next = { ...view, buffer: 0, byteOffset: offset, byteLength: bytes.byteLength };
    offset = align4(offset + bytes.byteLength);
    return next;
  });
  json.buffers = [{ byteLength: offset }];
  const binary = Buffer.alloc(offset);
  for (const chunk of chunks) Buffer.from(chunk.bytes).copy(binary, chunk.offset);
  return binary;
}

const [compressedPath, plainPath, outputPath] = process.argv.slice(2);
if (!outputPath) throw new Error('사용법: node tools/replaceBasisTextures.mjs <basis.glb> <png.glb> <out.glb>');

const workDirectory = mkdtempSync(path.join(tmpdir(), 'basis-to-webp-'));
try {
  const compressed = parseGlb(readFileSync(compressedPath));
  const plain = parseGlb(readFileSync(plainPath));
  const replaced = replaceImages(compressed, plain, workDirectory);
  retargetTextures(compressed.json);
  const binary = repack(compressed.json, compressed.bin, replaced);
  writeFileSync(outputPath, writeGlb(compressed.json, binary));
  process.stdout.write(`${path.basename(outputPath)}: ${readFileSync(outputPath).byteLength} bytes\n`);
} finally {
  rmSync(workDirectory, { recursive: true, force: true });
}
