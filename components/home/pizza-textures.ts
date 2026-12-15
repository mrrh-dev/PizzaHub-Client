import * as THREE from "three";
import { rng } from "./pizza-shared";

/**
 * Procedural "photographic" surfaces for the 3D pizza.
 *
 * Everything is painted once on <canvas> elements when the scene mounts (no image downloads, no HDRI),
 * then handed to three.js as colour maps plus matching bump maps. The painting is layered the way real
 * food looks under a studio light: a base tone, large soft variations, leopard-spot char and blisters,
 * fine flour dust and grease speckle. Browser only (uses `document`).
 */

const TAU = Math.PI * 2;
type RGB = [number, number, number];
const rgba = (c: RGB, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

function makeCanvas(w: number, h: number) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  return { el, ctx: el.getContext("2d")! };
}

/** One soft elliptical dab of colour: strongest in the middle, fading to nothing at the rim (same hue, so no grey fringe). */
function soft(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, rot: number, c: RGB, a: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(rx, ry);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, rgba(c, a));
  g.addColorStop(0.55, rgba(c, a * 0.55));
  g.addColorStop(1, rgba(c, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/** Same as `soft`, but repeated across the left/right seam so a texture wrapped round a ring has no visible join. */
function softWrap(ctx: CanvasRenderingContext2D, w: number, x: number, y: number, rx: number, ry: number, rot: number, c: RGB, a: number) {
  const ext = Math.max(rx, ry);
  for (const dx of [0, -w, w]) {
    const px = x + dx;
    if (px + ext < 0 || px - ext > w) continue;
    soft(ctx, px, y, rx, ry, rot, c, a);
  }
}

function colorTexture(el: HTMLCanvasElement, wrapS = false) {
  const t = new THREE.CanvasTexture(el);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (wrapS) t.wrapS = THREE.RepeatWrapping;
  t.needsUpdate = true;
  return t;
}

function dataTexture(el: HTMLCanvasElement, wrapS = false) {
  const t = new THREE.CanvasTexture(el);
  t.colorSpace = THREE.NoColorSpace;
  t.anisotropy = 8;
  if (wrapS) t.wrapS = THREE.RepeatWrapping;
  t.needsUpdate = true;
  return t;
}

/* ------------------------------------------------------------------------------------------------ */
/* Crust: wood-fired cornicione with leopard-spot char, puffed pale blisters and flour dust.          */
/* Mapped onto a lathe, so the canvas wraps horizontally round the ring and runs along the profile.    */
/* ------------------------------------------------------------------------------------------------ */
function crust() {
  const W = 3072, H = 256, r = rng(101);
  const col = makeCanvas(W, H), bmp = makeCanvas(W, H);
  const c = col.ctx, b = bmp.ctx;

  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#c58a45");
  g.addColorStop(0.2, "#b8742f"); // top of the rim: most exposed to the oven, so most browned
  g.addColorStop(0.4, "#c98c42");
  g.addColorStop(0.58, "#dcae62");
  g.addColorStop(0.82, "#d6a458");
  g.addColorStop(1, "#b8864a");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  b.fillStyle = "#6e6e6e";
  b.fillRect(0, 0, W, H);

  // large, soft doughy variation
  for (let i = 0; i < 380; i++) {
    const x = r() * W, y = r() * H, s = 30 + r() * 80;
    const light = r() < 0.5;
    softWrap(c, W, x, y, s, s * (0.5 + r() * 0.4), r() * 3.14, light ? [255, 226, 160] : [150, 92, 38], 0.14);
  }
  // puffed, pale blisters (raised in the bump map)
  for (let i = 0; i < 420; i++) {
    const x = r() * W, y = H * (0.1 + r() * 0.72), s = 7 + r() * 20;
    softWrap(c, W, x, y, s, s * (0.6 + r() * 0.35), r() * 3.14, [246, 220, 160], 0.5);
    softWrap(b, W, x, y, s * 1.1, s * 0.9, r() * 3.14, [255, 255, 255], 0.55);
  }
  // leopard-spot char: brown halo, near-black core. Clustered on the upper rim.
  for (let i = 0; i < 640; i++) {
    const x = r() * W;
    const y = H * (0.12 + Math.pow(r(), 1.3) * 0.62);
    const s = 5 + r() * 16;
    const rot = r() * 3.14;
    softWrap(c, W, x, y, s * 1.7, s * 1.3, rot, [92, 48, 16], 0.5);
    softWrap(c, W, x, y, s, s * (0.65 + r() * 0.3), rot, [34, 17, 8], 0.78 + r() * 0.2);
    softWrap(b, W, x, y, s * 0.9, s * 0.7, rot, [40, 40, 40], 0.6); // charred bits sit slightly lower
  }
  // a few big dark scorch patches
  for (let i = 0; i < 26; i++) {
    const x = r() * W, y = H * (0.18 + r() * 0.45), s = 20 + r() * 32;
    softWrap(c, W, x, y, s * 1.5, s, r() * 3.14, [26, 13, 6], 0.7);
  }
  // flour dust + tiny pores
  for (let i = 0; i < 5200; i++) {
    const x = r() * W, y = r() * H, s = 0.7 + r() * 1.8;
    c.fillStyle = r() < 0.7 ? "rgba(255,246,224,0.28)" : "rgba(84,46,16,0.3)";
    c.beginPath();
    c.arc(x, y, s, 0, TAU);
    c.fill();
    b.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.25)" : "rgba(0,0,0,0.3)";
    b.beginPath();
    b.arc(x, y, s, 0, TAU);
    b.fill();
  }
  return { map: colorTexture(col.el, true), bump: dataTexture(bmp.el, true) };
}

/* ------------------------------------------------------------------------------------------------ */
/* Cheese: melted mozzarella seen from above. Creamy pools, golden browned bubbles, oil highlights    */
/* and a few gaps that let the tomato sauce show through. Alpha-cut at the ragged edge.               */
/* ------------------------------------------------------------------------------------------------ */
function cheese() {
  const S = 1024, R = S / 2, r = rng(202);
  const col = makeCanvas(S, S), bmp = makeCanvas(S, S);
  const c = col.ctx, b = bmp.ctx;

  const base = c.createRadialGradient(R, R, 0, R, R, R);
  base.addColorStop(0, "#f2d489");
  base.addColorStop(1, "#e6b95c");
  c.fillStyle = base;
  c.fillRect(0, 0, S, S);
  b.fillStyle = "#7a7a7a";
  b.fillRect(0, 0, S, S);

  const inDisc = (maxFrac = 0.98): [number, number] => {
    const a = r() * TAU, d = Math.sqrt(r()) * R * maxFrac;
    return [R + Math.cos(a) * d, R + Math.sin(a) * d];
  };

  // creamy / pale / golden pools of melted cheese
  for (let i = 0; i < 760; i++) {
    const [x, y] = inDisc();
    const s = 26 + r() * 62, k = r();
    const colr: RGB = k < 0.45 ? [250, 233, 180] : k < 0.7 ? [255, 245, 218] : [226, 166, 62];
    const rot = r() * 3.14;
    soft(c, x, y, s, s * (0.55 + r() * 0.4), rot, colr, k < 0.7 ? 0.5 : 0.42);
    soft(b, x, y, s, s * 0.75, rot, [255, 255, 255], 0.2);
  }
  // browned blisters: caramelised bubbles of cheese
  for (let i = 0; i < 170; i++) {
    const [x, y] = inDisc();
    const s = 9 + r() * 28, rot = r() * 3.14;
    soft(c, x, y, s * 1.35, s, rot, [190, 112, 34], 0.45);
    soft(c, x, y, s * 0.8, s * 0.62, rot, [150, 78, 20], 0.7);
    soft(b, x, y, s, s * 0.8, rot, [255, 255, 255], 0.5);
  }
  // scorched freckles
  for (let i = 0; i < 70; i++) {
    const [x, y] = inDisc();
    const s = 3 + r() * 9;
    soft(c, x, y, s, s * 0.8, r() * 3.14, [78, 38, 12], 0.7);
  }
  // oil glints
  for (let i = 0; i < 520; i++) {
    const [x, y] = inDisc();
    const s = 2 + r() * 6;
    soft(c, x, y, s, s * 0.7, r() * 3.14, [255, 252, 238], 0.5);
    soft(b, x, y, s * 1.2, s, 0, [255, 255, 255], 0.55);
  }
  // oregano / chilli flecks
  for (let i = 0; i < 260; i++) {
    const [x, y] = inDisc();
    c.fillStyle = r() < 0.7 ? "rgba(96,112,40,0.75)" : "rgba(168,48,24,0.65)";
    c.beginPath();
    c.ellipse(x, y, 1 + r() * 2.2, 0.8 + r() * 1.4, r() * 3, 0, TAU);
    c.fill();
  }

  // Cut holes (destination-out) so the sauce shows through, and rough up the outer edge.
  c.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 30; i++) {
    const a = r() * TAU, d = R * (0.5 + r() * 0.45), s = 12 + r() * 26;
    soft(c, R + Math.cos(a) * d, R + Math.sin(a) * d, s, s * (0.6 + r() * 0.5), r() * 3, [0, 0, 0], 1);
  }
  for (let i = 0; i < 190; i++) {
    const a = r() * TAU, d = R * (0.93 + r() * 0.1), s = 10 + r() * 26;
    soft(c, R + Math.cos(a) * d, R + Math.sin(a) * d, s, s * (0.6 + r() * 0.5), r() * 3, [0, 0, 0], 1);
  }
  c.globalCompositeOperation = "source-over";

  return { map: colorTexture(col.el), bump: dataTexture(bmp.el) };
}

/* Tomato sauce: swirled passata with oily sheen and oregano. Mostly hidden, shows at the cheese gaps. */
function sauce() {
  const S = 512, r = rng(303);
  const { el, ctx: c } = makeCanvas(S, S);
  c.fillStyle = "#a82414";
  c.fillRect(0, 0, S, S);
  for (let i = 0; i < 46; i++) {
    c.strokeStyle = rgba(r() < 0.5 ? [208, 66, 34] : [128, 24, 14], 0.1);
    c.lineWidth = 5 + r() * 12;
    c.lineCap = "round";
    c.beginPath();
    const rad = 40 + r() * 200, a0 = r() * TAU;
    c.arc(S / 2 + (r() - 0.5) * 30, S / 2 + (r() - 0.5) * 30, rad, a0, a0 + 0.8 + r() * 1.8);
    c.stroke();
  }
  for (let i = 0; i < 520; i++) {
    const x = r() * S, y = r() * S, s = 5 + r() * 18;
    soft(c, x, y, s, s * 0.7, r() * 3, r() < 0.5 ? [120, 22, 12] : [222, 92, 46], 0.3);
  }
  for (let i = 0; i < 150; i++) {
    c.fillStyle = r() < 0.7 ? "rgba(74,92,30,0.8)" : "rgba(130,140,56,0.7)";
    c.beginPath();
    c.ellipse(r() * S, r() * S, 1.2 + r() * 2.2, 0.8 + r() * 1.4, r() * 3, 0, TAU);
    c.fill();
  }
  return colorTexture(el);
}

/* ------------------------------------------------------------------------------------------------ */
/* Pepperoni: wraps a small lathe. Canvas y runs from the centre of the top face (y=0) out to the     */
/* curled, darker rim and under the slice. Greasy fat flecks and dark pits.                           */
/* ------------------------------------------------------------------------------------------------ */
function pepperoni(seed: number) {
  const W = 512, H = 128, r = rng(seed);
  const col = makeCanvas(W, H), bmp = makeCanvas(W, H);
  const c = col.ctx, b = bmp.ctx;

  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#c63b28");
  g.addColorStop(0.25, "#b62e1e");
  g.addColorStop(0.375, "#962415");
  g.addColorStop(0.5, "#5a120b"); // charred, curled bead at the edge
  g.addColorStop(0.7, "#6e180d");
  g.addColorStop(1, "#46100a");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  b.fillStyle = "#808080";
  b.fillRect(0, 0, W, H);

  for (let i = 0; i < 34; i++) softWrap(c, W, r() * W, r() * H * 0.45, 8 + r() * 20, 5 + r() * 9, r() * 3, [224, 100, 70], 0.28);
  for (let i = 0; i < 80; i++) {
    const x = r() * W, y = r() * H * 0.46, s = 2.5 + r() * 6;
    softWrap(c, W, x, y, s, s * 0.8, r() * 3, [240, 178, 156], 0.6);   // fat flecks
    softWrap(b, W, x, y, s, s * 0.8, 0, [255, 255, 255], 0.35);
  }
  for (let i = 0; i < 110; i++) {
    const x = r() * W, y = r() * H * 0.5, s = 1.2 + r() * 3;
    softWrap(c, W, x, y, s, s, 0, [60, 8, 4], 0.75);                    // pits
    softWrap(b, W, x, y, s * 1.3, s * 1.3, 0, [0, 0, 0], 0.7);
  }
  for (let i = 0; i < 70; i++) softWrap(c, W, r() * W, H * (0.4 + r() * 0.15), 5 + r() * 9, 3 + r() * 4, r() * 3, [30, 6, 3], 0.5);
  return { map: colorTexture(col.el, true), bump: dataTexture(bmp.el, true) };
}

/* Wooden peel / board. */
function wood() {
  const S = 512, r = rng(404);
  const { el, ctx: c } = makeCanvas(S, S);
  c.fillStyle = "#a76f3e";
  c.fillRect(0, 0, S, S);
  for (let i = 0; i < 150; i++) {
    const y0 = r() * S, amp = 1 + r() * 4, f = 0.0006 + r() * 0.0022, ph = r() * 6;
    c.strokeStyle = r() < 0.75 ? rgba([88, 52, 24], 0.1 + r() * 0.2) : rgba([208, 158, 100], 0.12 + r() * 0.12);
    c.lineWidth = 0.6 + r() * 2.4;
    c.beginPath();
    for (let x = 0; x <= S; x += 8) {
      const y = y0 + Math.sin(x * f * 6 + ph) * amp;
      if (x === 0) c.moveTo(x, y);
      else c.lineTo(x, y);
    }
    c.stroke();
  }
  for (let i = 0; i < 4; i++) soft(c, r() * S, r() * S, 24 + r() * 20, 12 + r() * 8, 0, [70, 40, 18], 0.35);
  const t = colorTexture(el, true);
  t.wrapT = THREE.RepeatWrapping;
  return t;
}

/* Basil: glossy leaf with a pale midrib and branching side veins. Tip at the top of the canvas. */
function leaf() {
  const S = 256, r = rng(505);
  const col = makeCanvas(S, S), bmp = makeCanvas(S, S);
  const c = col.ctx, b = bmp.ctx;

  const g = c.createLinearGradient(0, 0, S, 0);
  g.addColorStop(0, "#1f5a1e");
  g.addColorStop(0.5, "#3a8a30");
  g.addColorStop(1, "#1f5a1e");
  c.fillStyle = g;
  c.fillRect(0, 0, S, S);
  b.fillStyle = "#9a9a9a";
  b.fillRect(0, 0, S, S);

  for (let i = 0; i < 90; i++) soft(c, r() * S, r() * S, 8 + r() * 22, 6 + r() * 16, r() * 3, r() < 0.5 ? [112, 178, 70] : [14, 58, 20], 0.16);

  const vein = (x0: number, y0: number, x1: number, y1: number, w: number, a: number) => {
    c.strokeStyle = `rgba(170,214,120,${a})`;
    c.lineWidth = w;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(x0, y0);
    c.lineTo(x1, y1);
    c.stroke();
    b.strokeStyle = "rgba(0,0,0,0.55)";
    b.lineWidth = w;
    b.lineCap = "round";
    b.beginPath();
    b.moveTo(x0, y0);
    b.lineTo(x1, y1);
    b.stroke();
  };
  vein(S / 2, S, S / 2, 6, 5, 0.85); // midrib
  for (let k = 1; k <= 8; k++) {
    const y = S - k * 27;
    const reach = 98 - k * 7;
    vein(S / 2, y, S / 2 - reach, y - 58, 1.8, 0.5);
    vein(S / 2, y, S / 2 + reach, y - 58, 1.8, 0.5);
  }
  return { map: colorTexture(col.el), bump: dataTexture(bmp.el) };
}

export interface PizzaTextures {
  crust: THREE.Texture;
  crustBump: THREE.Texture;
  cheese: THREE.Texture;
  cheeseBump: THREE.Texture;
  sauce: THREE.Texture;
  pepperoni: THREE.Texture[];
  pepperoniBump: THREE.Texture[];
  wood: THREE.Texture;
  leaf: THREE.Texture;
  leafBump: THREE.Texture;
}

export function createPizzaTextures(): PizzaTextures {
  const cr = crust(), ch = cheese(), pp = [pepperoni(611), pepperoni(622), pepperoni(633)], lf = leaf();
  return {
    crust: cr.map, crustBump: cr.bump,
    cheese: ch.map, cheeseBump: ch.bump,
    sauce: sauce(),
    pepperoni: pp.map((p) => p.map), pepperoniBump: pp.map((p) => p.bump),
    wood: wood(),
    leaf: lf.map, leafBump: lf.bump,
  };
}

export function disposeTextures(t: PizzaTextures) {
  Object.values(t).forEach((v) => (Array.isArray(v) ? v : [v]).forEach((tex) => tex.dispose()));
}
