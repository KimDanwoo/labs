import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';
import { APP_ROOT, WORLD_DIRECTORY } from './worldPaths.mjs';

export const MEGABYTE = 1_000_000;

export const BUDGET = {
  ready: 4_700_000,
  landing: 8_300_000,
  scriptsGzip: 1_650_000,
};

const BUILD_DIRECTORY = path.join(APP_ROOT, '.next');
const CHUNK_DIRECTORY = path.join(BUILD_DIRECTORY, 'static/chunks');
const BUILD_ID_FILE = path.join(BUILD_DIRECTORY, 'BUILD_ID');
const ENGINE_ROOT = path.join(APP_ROOT, 'src/views/drive/lib/engine/game');
const FONT_DIRECTORY = 'danwoo/fonts';
const DECODER_FILES = ['draco/draco_wasm_wrapper.js', 'draco/draco_decoder.wasm'];
const BUILT_RESOURCE = /^built:/;
const SERVED_COMPRESSED = /\.(glb|js|wasm|svg|json)$/;
const SOUND_DIRECTORY = 'sounds';
const SOUNDS_REQUESTED_BY_CALLERS = ['sounds/reveal/'];
const SOUNDS_HEARD_AT_THE_START_SHORE = ['sounds/wind/', 'sounds/waves/'];
const PORTFOLIO_IMAGES = { directory: 'danwoo', extension: '.webp' };
const PAGE_FILES = ['favicons/favicon.svg', 'favicons/apple-touch-icon.png', 'ui/islandMark.webp'];

const worldFile = (relative) => path.join(WORLD_DIRECTORY, relative);
const sizeOf = (file) => statSync(file).size;
const gzipSizeOfFile = (file) => gzipSync(readFileSync(file)).byteLength;
const transferSizeOf = (file) => (SERVED_COMPRESSED.test(file) ? gzipSizeOfFile(file) : sizeOf(file));
const sum = (values) => values.reduce((total, value) => total + value, 0);

function filesUnder(directory) {
  return readdirSync(directory, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => path.join(entry.parentPath, entry.name));
}

function gzipSizeOf(directory, extension) {
  const files = filesUnder(directory).filter((file) => file.endsWith(extension));
  return sum(files.map(gzipSizeOfFile));
}

function soundBytes(prefixes) {
  const sounds = filesUnder(worldFile(SOUND_DIRECTORY));
  const relative = (file) => path.relative(WORLD_DIRECTORY, file).split(path.sep).join('/');
  return sum(sounds.filter((file) => prefixes.some((prefix) => relative(file).startsWith(prefix))).map(sizeOf));
}

function pageBytes() {
  const portfolio = readdirSync(worldFile(PORTFOLIO_IMAGES.directory))
    .filter((name) => name.endsWith(PORTFOLIO_IMAGES.extension))
    .map((name) => path.join(PORTFOLIO_IMAGES.directory, name));
  return sum([...portfolio, ...PAGE_FILES].map((file) => sizeOf(worldFile(file))));
}

async function engineModule(name) {
  return import(pathToFileURL(path.join(ENGINE_ROOT, name)).href);
}

async function resourceBytes() {
  const { introResources, driveResources } = await engineModule('gameResources.ts');
  const listed = [...introResources(), ...driveResources()].map((spec) => spec.path);
  const files = [...new Set(listed)].filter((file) => !BUILT_RESOURCE.test(file));
  const missing = files.filter((file) => !existsSync(worldFile(file)));
  if (missing.length) throw new Error(`자원 목록에 있지만 파일이 없어요:\n${missing.join('\n')}`);
  return sum(files.map((file) => transferSizeOf(worldFile(file))));
}

async function audioBytes() {
  const { EAGER_SOUNDS, IDLE_SOUNDS, SONGS } = await engineModule('audioConfig.ts');
  return {
    eager: soundBytes([...EAGER_SOUNDS, ...IDLE_SOUNDS, ...SOUNDS_REQUESTED_BY_CALLERS]),
    startShore: soundBytes(SOUNDS_HEARD_AT_THE_START_SHORE),
    music: sizeOf(worldFile(SONGS[0].path)),
  };
}

export const hasWorldAssets = () => existsSync(WORLD_DIRECTORY);

function requireProductionBuild() {
  const isProductionBuild = existsSync(BUILD_ID_FILE) && existsSync(CHUNK_DIRECTORY);
  if (!isProductionBuild) throw new Error(`운영 빌드가 없어요. 먼저 next build를 실행하세요: ${BUILD_DIRECTORY}`);
}

export async function measureBoot({ hasBuild = false } = {}) {
  if (hasBuild) requireProductionBuild();
  const parts = {
    scriptsGzip: hasBuild ? gzipSizeOf(CHUNK_DIRECTORY, '.js') : null,
    stylesGzip: hasBuild ? gzipSizeOf(CHUNK_DIRECTORY, '.css') : null,
    resources: await resourceBytes(),
    decoders: sum(DECODER_FILES.map((file) => transferSizeOf(worldFile(file)))),
    fonts: sum(
      filesUnder(worldFile(FONT_DIRECTORY))
        .filter((file) => file.endsWith('.woff2'))
        .map(sizeOf),
    ),
    page: pageBytes(),
    audio: await audioBytes(),
  };
  const assets = parts.resources + parts.decoders + parts.fonts + parts.page;
  const ready = assets + (parts.scriptsGzip ?? 0) + (parts.stylesGzip ?? 0);
  const { eager, startShore, music } = parts.audio;
  return { hasBuild, parts, ready, landing: ready + eager + startShore + music, scriptsGzip: parts.scriptsGzip };
}

export function budgetFor(measured, budget = BUDGET) {
  if (measured.hasBuild) return budget;
  return { ready: budget.ready - budget.scriptsGzip, landing: budget.landing - budget.scriptsGzip, scriptsGzip: 0 };
}

export function findOverBudget(measured, budget = budgetFor(measured)) {
  const megabytes = (bytes) => `${(bytes / MEGABYTE).toFixed(2)}MB`;
  return ['ready', 'landing', 'scriptsGzip']
    .filter((key) => (measured[key] ?? 0) > budget[key])
    .map((key) => `${key}: ${megabytes(measured[key])} > ${megabytes(budget[key])}`);
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const measured = await measureBoot({ hasBuild: !process.argv.includes('--assets-only') });
  process.stdout.write(`${JSON.stringify({ ...measured, budget: budgetFor(measured) }, null, 2)}\n`);
  const violations = findOverBudget(measured);
  if (violations.length) {
    process.stderr.write(`성능 예산을 넘었어요:\n${violations.join('\n')}\n`);
    process.exitCode = 1;
  }
}
