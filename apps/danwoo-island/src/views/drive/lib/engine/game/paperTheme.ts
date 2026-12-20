import { color, uniform } from 'three/tsl';
import type * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';

type ColorUniform = THREE.UniformNode<'color', THREE.Color>;

export interface PaperColors {
  readonly paper: ColorUniform;
  readonly edge: ColorUniform;
  readonly ink: ColorUniform;
}

const TOKEN = { paper: '--paper', edge: '--paper-edge', ink: '--ink' } as const;
const DAYTIME = { day: 'day', night: 'night' } as const;

let colors: PaperColors | null = null;

function token(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export function paperColors(): PaperColors {
  colors ??= {
    paper: uniform(color(token(TOKEN.paper))),
    edge: uniform(color(token(TOKEN.edge))),
    ink: uniform(color(token(TOKEN.ink))),
  };
  return colors;
}

export function bindPaperTheme(): void {
  const { local } = getGame().lighting;
  const apply = (isLit: boolean): void => {
    document.documentElement.dataset.daytime = isLit ? DAYTIME.night : DAYTIME.day;
    const { paper, edge, ink } = paperColors();
    paper.value.set(token(TOKEN.paper));
    edge.value.set(token(TOKEN.edge));
    ink.value.set(token(TOKEN.ink));
  };
  apply(local.isLit);
  local.events.on('lit', apply);
}
