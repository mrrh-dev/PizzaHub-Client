import * as THREE from "three";

const v2 = (x: number, y: number) => new THREE.Vector2(x, y);

/**
 * Crust: one lathe-turned solid. Flat underside, a puffed oval cornicione, then a short slope down
 * to the sauce level in the middle. Local y=0 is the middle of the dough; the top centre sits at +0.10.
 */
export function crustGeometry() {
  const pts = [v2(0.001, -0.09), v2(1.6, -0.09)];
  const a = 0.27, b = 0.2, cx = 2.0, cy = 0.11, steps = 28, sweep = Math.PI * 1.15;
  for (let k = 0; k <= steps; k++) {
    const th = -Math.PI / 2 + (k / steps) * sweep;
    pts.push(v2(cx + a * Math.cos(th), cy + b * Math.sin(th)));
  }
  pts.push(v2(1.8, 0.2), v2(1.7, 0.11), v2(0.001, 0.1));
  return new THREE.LatheGeometry(pts, 192);
}

/** Pepperoni slice: slightly domed, with a thick curled bead round the edge (that "cupped" look after baking). */
export function pepperoniGeometry(r: number) {
  const pts = [
    v2(0.001, -0.028), v2(r * 0.95, -0.028), v2(r, 0.0), v2(r, 0.028),
    v2(r * 0.94, 0.052), v2(r * 0.82, 0.036), v2(r * 0.5, 0.042), v2(r * 0.2, 0.046), v2(0.001, 0.048),
  ];
  return new THREE.LatheGeometry(pts, 40);
}

/**
 * Basil leaf lying in the XZ plane (tip towards -z): ovate outline, a V-fold along the midrib
 * so the edges lift, and a gentle droop at the tip. UVs follow the source plane, so the vein texture lines up.
 */
export function leafGeometry(len = 0.64, wid = 0.44) {
  const g = new THREE.PlaneGeometry(1, 1, 8, 14);
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) + 0.5;
    const v = pos.getY(i) + 0.5;
    const half = Math.pow(Math.sin(Math.PI * Math.pow(v, 0.7)), 0.8) * 0.5; // widest about a third of the way up, pointed tip
    const x = (u - 0.5) * 2 * half * wid;
    const fold = Math.abs(x) * 0.4;
    const droop = -0.2 * len * v * v;
    pos.setXYZ(i, x, fold + droop, -(v - 0.15) * len);
  }
  g.computeVertexNormals();
  return g;
}
