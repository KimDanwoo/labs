import gsap from 'gsap';
import * as THREE from 'three/webgpu';

export interface CinematicShot {
  readonly target: THREE.Vector3;
  readonly toward: THREE.Vector3;
  readonly width: number;
  readonly height: number;
}

const CINEMATIC = { inSeconds: 1.5, outSeconds: 1 } as const;
const FILL = { landscapeWidth: 0.6, portraitWidth: 0.85, height: 0.62, raise: 0.04 } as const;
const PORTRAIT_BELOW = 1;
const UP = new THREE.Vector3(0, 1, 0);

function shotDistance(camera: THREE.PerspectiveCamera, { width, height }: CinematicShot): number {
  const halfHeight = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const isPortrait = camera.aspect < PORTRAIT_BELOW;
  const widthFill = isPortrait ? FILL.portraitWidth : FILL.landscapeWidth;
  const byWidth = width / widthFill / (2 * halfHeight * camera.aspect);
  const byHeight = height / FILL.height / (2 * halfHeight);
  return Math.max(byWidth, byHeight);
}

export class Cinematic {
  active = false;
  progress = 0;
  #shot: CinematicShot | null = null;
  readonly #aim = new THREE.Vector3();
  readonly #dummy: THREE.PerspectiveCamera;

  constructor(camera: THREE.PerspectiveCamera) {
    this.#dummy = camera.clone();
  }

  start = (shot: CinematicShot): void => {
    this.active = true;
    this.#shot = shot;
    gsap.to(this, { progress: 1, duration: CINEMATIC.inSeconds, ease: 'power2.inOut', overwrite: true });
  };

  end = (): void => {
    this.active = false;
    gsap.to(this, { progress: 0, duration: CINEMATIC.outSeconds, ease: 'power2.inOut', overwrite: true });
  };

  blendInto(camera: THREE.PerspectiveCamera): void {
    const shot = this.#shot;
    if (!shot) return;
    if (this.progress <= 0) return;
    const distance = shotDistance(camera, shot);
    const raise = distance * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 2 * FILL.raise;
    this.#dummy.position.copy(shot.target).addScaledVector(shot.toward, distance);
    this.#dummy.lookAt(this.#aim.copy(shot.target).addScaledVector(UP, -raise));
    camera.position.lerp(this.#dummy.position, this.progress);
    camera.quaternion.slerp(this.#dummy.quaternion, this.progress);
  }
}
