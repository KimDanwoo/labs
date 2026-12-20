import { Fn, mix, normalLocal, positionLocal, step, texture, vec2 } from 'three/tsl';
import * as THREE from 'three/webgpu';

import { STAMP_FRAME, STAMP_MARKS, STAMP_VIEWBOX } from '@views/drive/config/stampMarks';
import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { type IslandPlace, STAMP_PLACES } from '@views/drive/lib/engine/game/islandPlaces';
import { gradientColor } from '@views/drive/lib/engine/game/materials';
import { MeshDefaultMaterial } from '@views/drive/lib/engine/game/materials/meshDefaultMaterial';
import { stampLook } from '@views/drive/lib/passport/stampLook';

const SHEET = { width: 1280, height: 768, columns: 5, rows: 3, inset: 0.86, jitter: 0.1, tile: 0.46 } as const;
const PAPER = { top: '#f1e3c2', bottom: '#d9c292' } as const;
const INK = { core: '#c9301b', plain: '#2b3fb0', lineWidth: 4.6, turnScale: 2, minPressure: 0.9 } as const;
const FACING = 0.7;
const HALF = 0.5;
const DEGREES = Math.PI / 180;

function drawStamp(context: CanvasRenderingContext2D, place: IslandPlace, index: number): void {
  const shape = STAMP_MARKS[place.respawnName];
  if (!shape) return;
  const { turn, pressure } = stampLook(place.respawnName);
  const cell = { width: SHEET.width / SHEET.columns, height: SHEET.height / SHEET.rows };
  const size = Math.min(cell.width, cell.height) * SHEET.inset;
  const column = index % SHEET.columns;
  const row = Math.floor(index / SHEET.columns);
  const drift = (turn / INK.turnScale) * SHEET.jitter;
  context.save();
  context.translate((column + HALF) * cell.width + drift, (row + HALF) * cell.height - drift);
  context.rotate(turn * INK.turnScale * DEGREES);
  context.scale(size / STAMP_VIEWBOX, size / STAMP_VIEWBOX);
  context.translate(-STAMP_VIEWBOX * HALF, -STAMP_VIEWBOX * HALF);
  context.globalAlpha = Math.max(pressure, INK.minPressure);
  context.strokeStyle = place.isCore ? INK.core : INK.plain;
  context.lineWidth = INK.lineWidth;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.stroke(new Path2D(STAMP_FRAME[shape.frame]));
  context.stroke(new Path2D(shape.glyph));
  context.restore();
}

function createSheet(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = SHEET.width;
  canvas.height = SHEET.height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('2D canvas is not supported');
  const sheet = new THREE.CanvasTexture(canvas);
  sheet.colorSpace = THREE.SRGBColorSpace;
  sheet.wrapS = THREE.RepeatWrapping;
  sheet.wrapT = THREE.RepeatWrapping;
  const { passport } = getGame();
  const paint = (): void => {
    context.clearRect(0, 0, SHEET.width, SHEET.height);
    for (const [index, place] of STAMP_PLACES.entries()) {
      if (passport.has(place.respawnName)) drawStamp(context, place, index);
    }
    sheet.needsUpdate = true;
  };
  paint();
  passport.events.on('change', paint);
  return sheet;
}

function bodyBounds(body: THREE.Object3D | undefined): THREE.Box3 {
  if (!(body instanceof THREE.Mesh)) return new THREE.Box3(new THREE.Vector3(-1, -1, -1), new THREE.Vector3(1, 1, 1));
  body.geometry.computeBoundingBox();
  return body.geometry.boundingBox?.clone() ?? new THREE.Box3();
}

export function passportInkPaint(body: THREE.Object3D | undefined): THREE.Material {
  const bounds = bodyBounds(body);
  const sheet = createSheet();
  const strip = { width: SHEET.tile * SHEET.columns, height: SHEET.tile * SHEET.rows };
  const colorNode = Fn(() => {
    const along = positionLocal.x.sub(bounds.min.x).div(strip.width);
    const up = positionLocal.y.sub(bounds.min.y).div(strip.height);
    const across = positionLocal.z.sub(bounds.min.z).div(strip.height);
    const isLeft = step(0, normalLocal.z);
    const isSide = step(FACING, normalLocal.z.abs());
    const isTop = step(FACING, normalLocal.y);
    const sideUv = vec2(mix(along.oneMinus(), along, isLeft), up);
    const ink = texture(sheet, mix(sideUv, vec2(along, across), isTop));
    const coverage = ink.a.mul(isSide.add(isTop).min(1));
    return mix(gradientColor(PAPER.top, PAPER.bottom), ink.rgb, coverage);
  })();
  const material = new MeshDefaultMaterial({ colorNode });
  material.name = 'islandPassportInk';
  return material;
}
