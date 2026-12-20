import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import * as THREE from 'three/webgpu';

import {
  anchorOf,
  distanceTo,
  exposeBand,
  exposeWholeScene,
  framedAnchors,
  onlyAnchors,
  planBands,
  rankedAnchors,
  visibleAnchors,
  warmStateVariant,
} from '@views/drive/lib/engine/game/preRenderer';

const BAND_COUNT = 2;
const UNPLANNED = -1;
const NEAR = 1;
const FAR = 50;

function meshAt(x: number): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicNodeMaterial());
  mesh.position.x = x;
  return mesh;
}

function sceneOf(...meshes: THREE.Mesh[]): THREE.Scene {
  const scene = new THREE.Scene();
  scene.add(...meshes);
  return scene;
}

const planByDistance = (scene: THREE.Scene) =>
  planBands(scene, {
    count: BAND_COUNT,
    fallback: UNPLANNED,
    expose: exposeWholeScene,
    rank: distanceTo(new THREE.Vector3()),
    isPlanned: () => true,
  });

describe('planBands', () => {
  it('puts the nearest anchors in the first band', () => {
    const near = meshAt(NEAR);
    const far = meshAt(FAR);
    const bandOf = planByDistance(sceneOf(far, near));
    assert.equal(bandOf(near), 0);
    assert.equal(bandOf(far), 1);
  });

  it('plans hidden anchors too and leaves unknown ones to the fallback', () => {
    const hidden = meshAt(NEAR);
    hidden.visible = false;
    const bandOf = planByDistance(sceneOf(hidden, meshAt(FAR)));
    assert.equal(bandOf(hidden), 0);
    assert.equal(bandOf(meshAt(NEAR)), UNPLANNED);
  });
});

describe('distanceTo', () => {
  it('measures to the edge of the bounds, so a big mesh centred far away still counts as near', () => {
    const wide = new THREE.Mesh(new THREE.BoxGeometry(FAR * 2, 1, FAR * 2), new THREE.MeshBasicNodeMaterial());
    wide.position.x = FAR;
    wide.updateMatrixWorld();
    assert.equal(distanceTo(new THREE.Vector3())(wide), 0);
  });
});

describe('rankedAnchors', () => {
  it('lists only the planned anchors, nearest first', () => {
    const near = meshAt(NEAR);
    const far = meshAt(FAR);
    const skipped = meshAt(0);
    const ranked = rankedAnchors(sceneOf(far, skipped, near), {
      expose: exposeWholeScene,
      rank: distanceTo(new THREE.Vector3()),
      isPlanned: (anchor) => anchor !== skipped,
    });
    assert.deepEqual(ranked, [near, far]);
  });

  it('pairs with onlyAnchors to expose exactly one batch', () => {
    const near = meshAt(NEAR);
    const far = meshAt(FAR);
    const scene = sceneOf(near, far);
    const restore = exposeBand(scene, { expose: exposeWholeScene, bandOf: onlyAnchors(new Set([far])), band: 0 });
    assert.deepEqual(visibleAnchors(scene), [far]);
    restore();
  });
});

describe('framedAnchors', () => {
  it('keeps anchors in view or exempt from culling and drops culled ones', () => {
    const camera = new THREE.PerspectiveCamera();
    camera.updateMatrixWorld();
    const projectionView = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const frustum = new THREE.Frustum().setFromProjectionMatrix(projectionView);
    const inView = meshAt(0);
    inView.position.z = -FAR;
    const behind = meshAt(0);
    behind.position.z = FAR;
    const unculled = meshAt(0);
    unculled.position.z = FAR;
    unculled.frustumCulled = false;
    const scene = sceneOf(inView, behind, unculled);
    scene.updateMatrixWorld();
    assert.deepEqual(framedAnchors(scene, frustum), [inView, unculled]);
  });
});

describe('exposeWholeScene', () => {
  it('reuses the same state-variant twin on every pass', () => {
    const material = new THREE.MeshBasicNodeMaterial();
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(), material);
    warmStateVariant(material, { depthTest: false });
    const scene = sceneOf(mesh);
    const firstRestore = exposeWholeScene(scene);
    const [firstTwin] = mesh.children;
    firstRestore();
    const secondRestore = exposeWholeScene(scene);
    const [secondTwin] = mesh.children;
    secondRestore();
    assert.ok(firstTwin);
    assert.equal(secondTwin, firstTwin);
    assert.equal(mesh.children.length, 0);
  });
});

describe('exposeBand', () => {
  it('shows only one band and restores every object afterwards', () => {
    const near = meshAt(NEAR);
    const far = meshAt(FAR);
    const scene = sceneOf(near, far);
    const bandOf = planByDistance(scene);
    const restore = exposeBand(scene, { expose: exposeWholeScene, bandOf, band: 0 });
    assert.deepEqual(visibleAnchors(scene), [near]);
    restore();
    assert.deepEqual(visibleAnchors(scene), [near, far]);
  });

  it('keeps a child mesh with its parent anchor', () => {
    const parent = meshAt(NEAR);
    const child = meshAt(FAR);
    parent.add(child);
    assert.equal(anchorOf(child), parent);
  });
});
