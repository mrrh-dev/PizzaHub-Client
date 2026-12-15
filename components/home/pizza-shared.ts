import * as THREE from "three";

export type V3 = [number, number, number];

/** Deterministic pseudo-random numbers so server and client agree. */
export function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
export const mix = (a: number, b: number, e: number) => a + (b - a) * e;

/** Pie-slice outline in the XY plane, centred on the origin. */
export function sector(radius: number, from: number, to: number) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.absarc(0, 0, radius, from, to, false);
  s.lineTo(0, 0);
  return s;
}

export const COLORS = {
  dough: "#d9a45b", crust: "#c68a3e", sauce: "#b8301b", cheese: "#f6c65a", melted: "#f3a62f",
  mozzarella: "#fff0c4", pepperoni: "#b32a1a", basil: "#3f8f3a", olive: "#25241a", wood: "#8a5a35",
};
