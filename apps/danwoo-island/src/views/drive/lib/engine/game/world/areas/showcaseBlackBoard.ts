import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { INPUT_MODE } from '@views/drive/lib/engine/game/inputs/inputTypes';
import { QUARTER_TURN } from '@views/drive/lib/engine/game/world/islandGeometry';
import { repaintSlots } from '@views/drive/lib/engine/game/world/islandMaterials';
import { islandModelMesh, islandPaletteMaterial } from '@views/drive/lib/engine/game/world/islandModels';

type Require = (name: string) => THREE.Object3D;

interface Labels {
  readonly playstation: THREE.Object3D;
  readonly xbox: THREE.Object3D;
  readonly mouseKeyboard: THREE.Object3D;
}

const LABEL_PREFIX = /^refBlackboardLabels/;
const MENU_SIGN_OFFSET = 0.34;
const BOARD_SLOT = { umber: 5, terracotta: 14 } as const;
const SUNLIT_BOARD = new Map([[BOARD_SLOT.umber, BOARD_SLOT.terracotta]]);

function showGamepadLabels({ xbox, playstation }: Labels): void {
  const isXbox = getGame().inputs.gamepad.type === 'xbox';
  xbox.visible = isXbox;
  playstation.visible = !isXbox;
}

function dressMenuSign(board: THREE.Object3D): void {
  for (const child of board.children) {
    const isUnlabeledMesh = child instanceof THREE.Mesh && !LABEL_PREFIX.test(child.name);
    if (isUnlabeledMesh) child.geometry.setDrawRange(0, 0);
  }
  const matrix = new THREE.Matrix4()
    .makeTranslation(MENU_SIGN_OFFSET, 0, 0)
    .multiply(new THREE.Matrix4().makeRotationY(QUARTER_TURN));
  const sign = islandModelMesh('surfMenuSign', matrix);
  repaintSlots(sign.geometry, SUNLIT_BOARD);
  sign.material = islandPaletteMaterial('surfMenuSign');
  board.add(sign);
}

function bindBlackBoardLabels(require: Require): void {
  const group = require('blackBoard');
  const parent = group.parent;
  const labels: Labels = {
    playstation: require('blackboardLabelsGamepadPlaystation'),
    xbox: require('blackboardLabelsGamepadXbox'),
    mouseKeyboard: require('blackboardLabelsMouseKeyboard'),
  };
  for (const label of Object.values(labels)) label.castShadow = false;
  labels.playstation.visible = false;
  labels.xbox.visible = false;

  const { inputs } = getGame();
  inputs.modeEvents.on('change', () => {
    if (inputs.mode === INPUT_MODE.gamepad) {
      showGamepadLabels(labels);
      labels.mouseKeyboard.visible = false;
      parent?.add(group);
    } else if (inputs.mode === INPUT_MODE.mouseKeyboard) {
      labels.xbox.visible = false;
      labels.playstation.visible = false;
      labels.mouseKeyboard.visible = true;
      parent?.add(group);
    } else if (inputs.mode === INPUT_MODE.touch) {
      parent?.remove(group);
    }
  });
  inputs.gamepad.events.on('typeChange', () => {
    if (inputs.mode === INPUT_MODE.gamepad) showGamepadLabels(labels);
  });
}

export function setUpBlackBoard(require: Require): void {
  dressMenuSign(require('blackBoard'));
  bindBlackBoardLabels(require);
}
