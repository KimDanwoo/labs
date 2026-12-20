import * as THREE from 'three/webgpu';

import { UI_FONT_FAMILY } from '@views/drive/lib/engine/game/utilities/canvasFont';

export type PointAlign = 'left' | 'right';

export interface LabelArt {
  texture: THREE.Texture;
  width: number;
}

const LABEL = {
  height: 128,
  fontSize: 76,
  padding: 44,
  offsetVertical: 4,
  scale: 0.38,
  radius: 32,
  edge: 8,
} as const;
const CHANNEL = { edge: '#00ffff', fill: '#00ff00', text: '#ffff00' } as const;

export function labelArt(text: string): LabelArt {
  const font = `700 ${LABEL.fontSize}px ${UI_FONT_FAMILY}`;
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) throw new Error('2D canvas is not supported');
  context.font = font;
  const width = Math.ceil(context.measureText(text).width) + LABEL.padding * 2;
  canvas.width = width;
  canvas.height = LABEL.height;

  context.fillStyle = CHANNEL.edge;
  context.beginPath();
  context.roundRect(0, 0, width, LABEL.height, LABEL.radius);
  context.fill();
  context.fillStyle = CHANNEL.fill;
  context.beginPath();
  context.roundRect(
    LABEL.edge,
    LABEL.edge,
    width - LABEL.edge * 2,
    LABEL.height - LABEL.edge * 2,
    LABEL.radius - LABEL.edge,
  );
  context.fill();
  context.font = font;
  context.fillStyle = CHANNEL.text;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(text, width * 0.5, LABEL.height * 0.5 + LABEL.offsetVertical);

  const labelTexture = new THREE.CanvasTexture(canvas);
  labelTexture.colorSpace = THREE.NoColorSpace;
  return { texture: labelTexture, width };
}

export function concealedOffset(align: PointAlign): number {
  return align === 'left' ? -1 : 1;
}

export function oppositeAlign(align: PointAlign): PointAlign {
  return align === 'left' ? 'right' : 'left';
}

export function layoutLabel(label: THREE.Mesh, { width }: LabelArt): void {
  label.scale.x = (LABEL.scale * width) / LABEL.height;
  label.scale.y = LABEL.scale;
  label.position.x = -label.scale.x * 0.5;
}
