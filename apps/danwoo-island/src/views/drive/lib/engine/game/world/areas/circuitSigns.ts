import { color, mix, texture, uniform, uv } from 'three/tsl';
import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { MeshDefaultMaterial } from '@views/drive/lib/engine/game/materials/meshDefaultMaterial';
import type { WorldObject } from '@views/drive/lib/engine/game/objectColliders';
import { QUARTER_TURN } from '@views/drive/lib/engine/game/world/islandGeometry';
import { ISLAND_COLORS, repaintSlots } from '@views/drive/lib/engine/game/world/islandMaterials';
import {
  type IslandModelKey,
  islandModelMesh,
  islandPaletteMaterial,
} from '@views/drive/lib/engine/game/world/islandModels';

interface SignLine {
  readonly text: string;
  readonly font: string;
  readonly y: number;
  readonly maxWidth?: number;
}

const BOARD_COLOR = ISLAND_COLORS.paper;
const SIGN_FRAMES = {
  course: { model: 'circuitBoard', panelLift: 0.6 },
  reset: { model: 'resetSign', panelLift: 0.25 },
} as const satisfies Record<string, { model: IslandModelKey; panelLift: number }>;
const INK_COLOR = ISLAND_COLORS.ink;
const NIGHT_GLOW = 0.45;
const FRAME_SLOT = { umber: 5, driftwood: 11 } as const;
const SUNLIT_FRAME = new Map([[FRAME_SLOT.umber, FRAME_SLOT.driftwood]]);
const HIDDEN_TITLE = 'Text002';
const COURSE_SIGN_SIZE = [512, 512] as const;

interface SignContent {
  readonly size: readonly [number, number];
  readonly lines: readonly SignLine[];
}

function courseSign(checkpointCount: number, best: string | null): SignContent {
  const record: SignLine[] = best
    ? [
        { text: '최고 기록', font: '400 24px MaruBuri', y: 352, maxWidth: 440 },
        { text: best, font: '700 44px MaruBuri', y: 400, maxWidth: 440 },
      ]
    : [{ text: '출발선에서 시작할 수 있어요', font: '400 28px MaruBuri', y: 400, maxWidth: 440 }];
  return {
    size: COURSE_SIGN_SIZE,
    lines: [
      { text: '동쪽 해안 서킷', font: '700 56px MaruBuri', y: 135, maxWidth: 460 },
      { text: `${checkpointCount}개의 체크포인트를 따라`, font: '400 28px MaruBuri', y: 240, maxWidth: 440 },
      { text: '한 바퀴 달려보세요', font: '400 28px MaruBuri', y: 290, maxWidth: 440 },
      ...record,
    ],
  };
}
const RESET_SIGN = {
  size: [256, 64],
  lines: [{ text: '장애물', font: '700 32px MaruBuri', y: 32 }],
} as const satisfies SignContent;

function drawSign(canvas: HTMLCanvasElement, { size, lines }: SignContent): void {
  const [width, height] = size;
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('2D canvas is not supported');
  context.fillStyle = INK_COLOR;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  for (const { text, font, y, maxWidth } of lines) {
    context.font = font;
    context.fillText(text, width / 2, y, maxWidth);
  }
}

function signTexture(content: SignContent): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  drawSign(canvas, content);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

let nightGlow: THREE.UniformNode<'float', number> | null = null;

function sharedNightGlow(): THREE.UniformNode<'float', number> {
  if (nightGlow) return nightGlow;
  const glow = uniform(0);
  const { local } = getGame().lighting;
  const apply = (isLit: boolean): void => {
    glow.value = isLit ? NIGHT_GLOW : 0;
  };
  apply(local.isLit);
  local.events.on('lit', apply);
  nightGlow = glow;
  return glow;
}

function inkedMaterial(map: THREE.Texture): MeshDefaultMaterial {
  const ink = texture(map, uv(1));
  const colorNode = mix(color(BOARD_COLOR), ink.rgb, ink.a);
  return new MeshDefaultMaterial({
    colorNode,
    emissiveNode: colorNode.mul(sharedNightGlow()),
    hasCoreShadows: false,
    hasWater: false,
    hasSeeThrough: true,
  });
}

function hideTitle(objects: readonly WorldObject[]): void {
  const title = objects.find((item) => item.visual?.object3D.name === HIDDEN_TITLE)?.visual?.object3D;
  if (title instanceof THREE.Mesh) title.geometry.setDrawRange(0, 0);
}

export function paintCourseSign(
  board: THREE.Object3D,
  objects: readonly WorldObject[],
  checkpointCount: number,
): (best: string | null) => void {
  hideTitle(objects);
  const map = signTexture(courseSign(checkpointCount, null));
  if (board instanceof THREE.Mesh) board.material = inkedMaterial(map);
  return (best) => {
    if (!(map.image instanceof HTMLCanvasElement)) return;
    drawSign(map.image, courseSign(checkpointCount, best));
    map.needsUpdate = true;
  };
}

export function paintObstacleResetSign(sign: THREE.Object3D): void {
  if (sign instanceof THREE.Mesh) sign.material = inkedMaterial(signTexture(RESET_SIGN));
}

function panelHalfHeight(panel: THREE.Mesh): number {
  panel.geometry.computeBoundingBox();
  return (panel.geometry.boundingBox?.getSize(new THREE.Vector3()).y ?? 0) / 2;
}

function frameSign(panel: THREE.Object3D, { model, panelLift }: (typeof SIGN_FRAMES)[keyof typeof SIGN_FRAMES]): void {
  if (!(panel instanceof THREE.Mesh)) return;
  if (!panel.parent) return;
  const ground = panel.position.y - panelHalfHeight(panel) - panelLift;
  const matrix = new THREE.Matrix4()
    .makeTranslation(panel.position.x, ground, panel.position.z)
    .multiply(new THREE.Matrix4().makeRotationFromQuaternion(panel.quaternion))
    .multiply(new THREE.Matrix4().makeRotationY(QUARTER_TURN));
  const frame = islandModelMesh(model, matrix);
  repaintSlots(frame.geometry, SUNLIT_FRAME);
  frame.material = islandPaletteMaterial(model);
  panel.parent.add(frame);
}

export function frameCourseSigns(board: THREE.Object3D, reset: THREE.Object3D): void {
  frameSign(board, SIGN_FRAMES.course);
  frameSign(reset, SIGN_FRAMES.reset);
}
