/** The 3D board needs WebGL and a visitor who has nothing against motion. */
export function canUse3d(): boolean {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}
