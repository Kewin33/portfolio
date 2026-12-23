import * as THREE from 'three';

/** Night sky with a faint nebula, painted once. */
export function spaceBackground(): THREE.Texture {
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [1024, 640];
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 0, 1024, 640);
  const clouds: [number, number, number, string][] = [
    [180, 130, 330, '14,116,144'], [300, 210, 190, '34,211,238'], [860, 470, 360, '30,64,175'], [760, 90, 240, '30,58,138'], [90, 540, 260, '67,56,202'], [560, 330, 420, '15,40,90'],
  ];
  ctx.globalCompositeOperation = 'lighter';
  for (const [x, y, r, color] of clouds) {
    const glow = ctx.createRadialGradient(x, y, 0, x, y, r);
    glow.addColorStop(0, `rgba(${color},0.26)`);
    glow.addColorStop(1, `rgba(${color},0)`);
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 1024, 640);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function stars(count = 500): THREE.Points {
  const points = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const direction = new THREE.Vector3().randomDirection().multiplyScalar(30 + Math.random() * 20);
    points.set([direction.x, direction.y, -Math.abs(direction.z)], i * 3);
  }
  const geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(points, 3));
  return new THREE.Points(geometry, new THREE.PointsMaterial({ color: '#e0f2fe', size: 0.14, transparent: true, opacity: 0.85 }));
}

/** Dark glass with glowing lines around every square. */
export function boardMesh(): THREE.Group {
  const group = new THREE.Group();
  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(8.8, 0.24, 8.8),
    new THREE.MeshStandardMaterial({ color: '#0b1530', metalness: 0.7, roughness: 0.25, transparent: true, opacity: 0.94 })
  );
  slab.position.y = -0.14;
  const rim = new THREE.LineSegments(new THREE.EdgesGeometry(slab.geometry), new THREE.LineBasicMaterial({ color: '#7dd3fc', transparent: true, opacity: 0.55 }));
  rim.position.copy(slab.position);
  group.add(slab, rim);

  const plate = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.93, 0.93).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ metalness: 0.5, roughness: 0.3 }), 64);
  const frames: Record<'cyan' | 'pink', number[]> = { cyan: [], pink: [] };
  const matrix = new THREE.Matrix4();
  for (let i = 0; i < 64; i++) {
    const [x, z] = [(i % 8) - 3.5, Math.floor(i / 8) - 3.5];
    const light = (Math.floor(i / 8) + (i % 8)) % 2 === 0;
    plate.setMatrixAt(i, matrix.makeTranslation(x, -0.012, z));
    plate.setColorAt(i, new THREE.Color(light ? '#1d3a6b' : '#0a1226'));
    const h = 0.465;
    const corners = [[x - h, z - h], [x + h, z - h], [x + h, z + h], [x - h, z + h]];
    corners.forEach(([cx, cz], c) => {
      const [nx, nz] = corners[(c + 1) % 4];
      frames[light ? 'cyan' : 'pink'].push(cx, 0, cz, nx, 0, nz);
    });
  }
  group.add(plate);
  for (const [name, color, opacity] of [['cyan', '#38bdf8', 0.95], ['pink', '#a855f7', 0.6]] as const) {
    const geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(frames[name], 3));
    group.add(new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color, transparent: true, opacity })));
  }
  return group;
}
