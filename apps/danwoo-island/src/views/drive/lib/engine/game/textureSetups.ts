import * as THREE from 'three/webgpu';

type TextureSetup = (texture: THREE.Texture) => void;

export const withSetups =
  (...setups: TextureSetup[]): TextureSetup =>
  (texture) => {
    for (const setup of setups) setup(texture);
  };

export const nearest: TextureSetup = (texture) => {
  texture.minFilter = THREE.NearestFilter;
  texture.magFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
};

export const linear: TextureSetup = (texture) => {
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
};

export const repeat: TextureSetup = (texture) => {
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
};

export const srgb: TextureSetup = (texture) => {
  texture.colorSpace = THREE.SRGBColorSpace;
};

export const unflipped: TextureSetup = (texture) => {
  texture.flipY = false;
};

const MIPMAP_ANISOTROPY = 4;
const SCREEN_PIXEL_RATIO_LIMIT = 2;

export const mipmapped: TextureSetup = (texture) => {
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = MIPMAP_ANISOTROPY;
};

export function fitToScreenShare(texture: THREE.Texture, screenShare: number): void {
  const image: unknown = texture.image;
  if (!(image instanceof HTMLImageElement)) return;
  const pixelRatio = Math.min(window.devicePixelRatio, SCREEN_PIXEL_RATIO_LIMIT);
  const screenPixels = Math.max(window.screen.width, window.screen.height) * pixelRatio;
  const scale = (screenPixels * screenShare) / image.naturalWidth;
  if (scale >= 1) return;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.naturalWidth * scale);
  canvas.height = Math.round(image.naturalHeight * scale);
  const context = canvas.getContext('2d');
  if (!context) return;
  context.imageSmoothingQuality = 'high';
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  texture.image = canvas;
}
