// smooth lofted mesh along a path of rings: rings = [[x,y,z,w,h],...]; colorFn(i/n, s=sin(theta), c=cos(theta)) -> THREE.Color
function loft(rings, ref, colorFn, seg = 18) {
  const pos = [], col = [], idx = [], n = rings.length, R = new THREE.Vector3(...ref);
  const C = rings.map(r => new THREE.Vector3(r[0], r[1], r[2]));
  for (let i = 0; i < n; i++) {
    const T = new THREE.Vector3().subVectors(C[Math.min(n - 1, i + 1)], C[Math.max(0, i - 1)]).normalize();
    const U = R.clone().addScaledVector(T, -R.dot(T)).normalize(), V = new THREE.Vector3().crossVectors(T, U).normalize();
    for (let j = 0; j <= seg; j++) {
      const th = j / seg * Math.PI * 2, s = Math.sin(th), c = Math.cos(th);
      const p = C[i].clone().addScaledVector(U, rings[i][4] * s).addScaledVector(V, rings[i][3] * c);
      pos.push(p.x, p.y, p.z); const k = colorFn(i / (n - 1), s, c); col.push(k.r, k.g, k.b);
    }
  }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const sph = (r, ws = 12, hs = 9) => new THREE.SphereGeometry(r, ws, hs);
