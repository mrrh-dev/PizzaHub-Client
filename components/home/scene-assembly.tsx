"use client"

import { useEffect, useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import { clamp01, COLORS, easeOut, mix, rng, type V3 } from "./pizza-shared"
import { createPizzaTextures, disposeTextures } from "./pizza-textures"
import {
  crustGeometry,
  leafGeometry,
  pepperoniGeometry,
} from "./pizza-geometry"

/** Seconds until every layer has locked into place. */
const TOTAL = 5.4
const MELT = 1.6 // shredded mozzarella slumps into the cheese layer over this long once everything has landed
const PEP_R = 0.27
const easeBack = (x: number) =>
  1 + 2.1 * Math.pow(x - 1, 3) + 1.1 * Math.pow(x - 1, 2)

interface Clock {
  t: number
}
interface Piece {
  from: V3
  fromRot: V3
  to: V3
  toRot: V3
  delay: number
}
interface PepPiece extends Piece {
  variant: number
}

function Fly({
  clock,
  piece,
  dur = 1.3,
  children,
}: {
  clock: React.RefObject<Clock>
  piece: Piece
  dur?: number
  children: React.ReactNode
}) {
  const ref = useRef<THREE.Group>(null)
  useFrame(() => {
    const g = ref.current
    if (!g) return
    const p = clamp01((clock.current.t - piece.delay) / dur)
    const move = easeBack(p),
      turn = easeOut(p)
    g.visible = p > 0
    g.position.set(
      mix(piece.from[0], piece.to[0], move),
      mix(piece.from[1], piece.to[1], move),
      mix(piece.from[2], piece.to[2], move)
    )
    g.rotation.set(
      mix(piece.fromRot[0], piece.toRot[0], turn),
      mix(piece.fromRot[1], piece.toRot[1], turn),
      mix(piece.fromRot[2], piece.toRot[2], turn)
    )
    g.scale.setScalar(easeOut(clamp01(p * 3))) // pieces grow in as they fly, so a replay never pops
  })
  return <group ref={ref}>{children}</group>
}

const SHRED_COUNT = 40

/** Shredded mozzarella: flies in as loose strands, then slumps and melts into the cheese layer. */
function Shreds({
  clock,
  shreds,
}: {
  clock: React.RefObject<Clock>
  shreds: { from: V3; to: V3; spin: number; delay: number }[]
}) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  useFrame(() => {
    const m = mesh.current
    if (!m) return
    const t = clock.current.t
    const melt = clamp01((t - TOTAL) / MELT)
    shreds.forEach((s, i) => {
      const p = clamp01((t - s.delay) / 1.2)
      const e = easeBack(p)
      dummy.position.set(
        mix(s.from[0], s.to[0], e),
        mix(s.from[1], s.to[1], e) - melt * 0.028,
        mix(s.from[2], s.to[2], e)
      )
      dummy.rotation.set(
        mix(2, 0, easeOut(p)),
        s.spin * (1 - easeOut(p) * 0.6),
        0
      )
      const grow = p > 0 ? easeOut(clamp01(p * 3)) : 0
      dummy.scale.set(
        grow * (1 + melt * 0.35),
        grow * (1 - melt * 0.8),
        grow * (1 + melt * 0.25)
      )
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
    })
    m.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, SHRED_COUNT]}
      frustumCulled={false}
      castShadow
    >
      <boxGeometry args={[0.26, 0.03, 0.05]} />
      <meshPhysicalMaterial
        color={COLORS.mozzarella}
        roughness={0.4}
        clearcoat={0.5}
        clearcoatRoughness={0.3}
      />
    </instancedMesh>
  )
}

function buildPieces() {
  const rand = rng(11)
  const scatter = (): V3 => {
    const a = rand() * Math.PI * 2,
      r = 2.4 + rand() * 2.2
    return [Math.cos(a) * r, 1.4 + rand() * 3.4, Math.sin(a) * r]
  }
  const spinRot = (): V3 => [rand() * 6, rand() * 6, rand() * 6]
  const piece = (to: V3, delay: number, toRot: V3 = [0, 0, 0]): Piece => ({
    from: scatter(),
    fromRot: spinRot(),
    to,
    toRot,
    delay,
  })
  const at = (r: number, a: number): [number, number] => [
    r * Math.cos(a),
    r * Math.sin(a),
  ]

  // Everything already on the pizza, so later toppings can find a free spot instead of piling up.
  const taken: { x: number; z: number; r: number }[] = []
  const free = (
    rMin: number,
    rMax: number,
    clearance: number
  ): [number, number] => {
    let p = at(rMin + Math.sqrt(rand()) * (rMax - rMin), rand() * Math.PI * 2)
    for (let tries = 0; tries < 40; tries++) {
      const q = at(
        rMin + Math.sqrt(rand()) * (rMax - rMin),
        rand() * Math.PI * 2
      )
      if (
        taken.every((t) => Math.hypot(t.x - q[0], t.z - q[1]) > t.r + clearance)
      ) {
        p = q
        break
      }
    }
    return p
  }

  const pepperoni: PepPiece[] = []
  ;(
    [
      [0, 1],
      [0.84, 5],
      [1.4, 8],
    ] as const
  ).forEach(([r, n]) => {
    const offset = rand() * Math.PI * 2
    for (let i = 0; i < n; i++) {
      const [x, z] = at(
        r + (rand() - 0.5) * 0.08,
        offset + (i / n) * Math.PI * 2 + (rand() - 0.5) * 0.18
      )
      taken.push({ x, z, r: PEP_R })
      pepperoni.push({
        ...piece([x, 0.435, z], 2.2 + pepperoni.length * 0.07, [
          (rand() - 0.5) * 0.1,
          rand() * 6,
          (rand() - 0.5) * 0.1,
        ]),
        variant: pepperoni.length % 3,
      })
    }
  })

  const olives: Piece[] = []
  for (let i = 0; i < 8; i++) {
    const [x, z] = free(0.3, 1.45, 0.14)
    taken.push({ x, z, r: 0.1 })
    olives.push(
      piece([x, 0.46, z], 3.0 + i * 0.07, [Math.PI / 2, 0, rand() * 3])
    )
  }

  const basil: Piece[] = []
  for (let i = 0; i < 6; i++) {
    const [x, z] = free(0.25, 1.4, 0.2)
    taken.push({ x, z, r: 0.25 })
    basil.push(
      piece([x, 0.49, z], 3.5 + i * 0.1, [
        0.05 + rand() * 0.06,
        rand() * Math.PI * 2,
        (rand() - 0.5) * 0.12,
      ])
    )
  }

  const shreds = Array.from({ length: SHRED_COUNT }, (_, i) => {
    const [x, z] = free(0.1, 1.65, 0.1)
    return {
      from: scatter(),
      to: [x, 0.405, z] as V3,
      spin: rand() * 3,
      delay: 1.5 + (i / SHRED_COUNT) * 0.9,
    }
  })

  return {
    peel: {
      from: [5, -1.4, 4.5] as V3,
      fromRot: [0.4, 1.2, 0.2] as V3,
      to: [0, 0, 0] as V3,
      toRot: [0, 0, 0] as V3,
      delay: 0,
    },
    dough: piece([0, 0.21, 0], 0.5),
    sauce: piece([0, 0.33, 0], 1.0),
    cheese: piece([0, 0.37, 0], 1.4),
    pepperoni,
    olives,
    basil,
    shreds,
  }
}

/** Painted surfaces + shaped geometry, built once on the client and released on unmount. */
function usePizzaAssets() {
  const assets = useMemo(
    () => ({
      tex: createPizzaTextures(),
      crust: crustGeometry(),
      pepperoni: pepperoniGeometry(PEP_R),
      leaf: leafGeometry(),
    }),
    []
  )
  useEffect(
    () => () => {
      disposeTextures(assets.tex)
      assets.crust.dispose()
      assets.pepperoni.dispose()
      assets.leaf.dispose()
    },
    [assets]
  )
  return assets
}

/** Rustic dark serving board for the showcase scene: no peel handle, just a thick charred wooden slab. */
function ServingBoard({ map }: { map: THREE.Texture }) {
  return (
    <group>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[2.95, 3.05, 0.22, 96]} />
        <meshStandardMaterial map={map} color="#7a5238" roughness={0.86} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} castShadow receiveShadow>
        <torusGeometry args={[2.99, 0.14, 12, 96]} />
        <meshStandardMaterial color="#2a1810" roughness={1} />
      </mesh>
    </group>
  )
}

/** Whole artisan pizza that assembles from its ingredients, then slowly turns and levitates. */
export function AssemblyScene({
  replay,
  animate,
  variant = "hero",
}: {
  replay: React.RefObject<number>
  animate: boolean
  variant?: "hero" | "showcase"
}) {
  const showcase = variant === "showcase"
  const pieces = useMemo(() => buildPieces(), [])
  const { tex, crust, pepperoni, leaf } = usePizzaAssets()
  const clock = useRef<Clock>({ t: animate ? 0 : TOTAL + 2 })
  const lastReplay = useRef(0)
  const spin = useRef<THREE.Group>(null)
  const tilt = useRef<THREE.Group>(null)

  const baseTilt = showcase ? 0.58 : 1.15

  useFrame((state, dt) => {
    const c = clock.current
    if (replay.current !== lastReplay.current) {
      lastReplay.current = replay.current
      if (animate && c.t > TOTAL + 0.5) c.t = 0 // hovering re-runs the assembly once it has finished
    }
    c.t += dt
    const settled = clamp01((c.t - TOTAL) / 1.2)
    if (spin.current && animate) spin.current.rotation.y += dt * (showcase ? 0.16 : 0.22)
    if (tilt.current) {
      tilt.current.rotation.x = THREE.MathUtils.lerp(
        tilt.current.rotation.x,
        baseTilt + state.pointer.y * (showcase ? 0.05 : 0.1),
        0.05
      )
      tilt.current.rotation.z = THREE.MathUtils.lerp(
        tilt.current.rotation.z,
        -state.pointer.x * (showcase ? 0.06 : 0.1),
        0.05
      )
      tilt.current.position.y =
        animate && !showcase
          ? Math.sin(state.clock.elapsedTime * 1.2) * 0.12 * settled
          : 0
    }
  })

  return (
    <group ref={tilt} rotation={[baseTilt, 0, 0]}>
      {showcase && <ServingBoard map={tex.wood} />}
      <group ref={spin} position={showcase ? [0, 0.2, 0] : [0, 0, 0]}>
        {/* wooden peel */}
        {!showcase && (
          <Fly clock={clock} piece={pieces.peel} dur={1.6}>
            <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[2.62, 2.62, 0.1, 96]} />
              <meshStandardMaterial map={tex.wood} roughness={0.8} />
            </mesh>
            <mesh
              position={[2.3, 0.04, 2.3]}
              rotation={[0, Math.PI / 4, 0]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[0.55, 0.09, 1.7]} />
              <meshStandardMaterial map={tex.wood} roughness={0.8} />
            </mesh>
          </Fly>
        )}

        {/* dough with a charred, blistered cornicione */}
        <Fly clock={clock} piece={pieces.dough}>
          <mesh geometry={crust} castShadow receiveShadow>
            <meshStandardMaterial
              map={tex.crust}
              bumpMap={tex.crustBump}
              bumpScale={1.6}
              roughness={0.9}
            />
          </mesh>
        </Fly>

        {/* tomato sauce */}
        <Fly clock={clock} piece={pieces.sauce}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <circleGeometry args={[1.86, 96]} />
            <meshPhysicalMaterial
              map={tex.sauce}
              roughness={0.4}
              clearcoat={0.5}
              clearcoatRoughness={0.3}
              side={THREE.DoubleSide}
            />
          </mesh>
        </Fly>

        {/* melted mozzarella: browned bubbles, oil sheen, gaps where the sauce shows */}
        <Fly clock={clock} piece={pieces.cheese}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <circleGeometry args={[1.9, 128]} />
            <meshPhysicalMaterial
              map={tex.cheese}
              bumpMap={tex.cheeseBump}
              bumpScale={2}
              alphaTest={0.5}
              roughness={0.36}
              clearcoat={0.6}
              clearcoatRoughness={0.22}
              sheen={0.6}
              sheenColor="#fff0c8"
              side={THREE.DoubleSide}
            />
          </mesh>
        </Fly>
        <Shreds clock={clock} shreds={pieces.shreds} />

        {pieces.pepperoni.map((p, i) => (
          <Fly key={`p${i}`} clock={clock} piece={p} dur={1.1}>
            <mesh geometry={pepperoni} castShadow receiveShadow>
              <meshPhysicalMaterial
                map={tex.pepperoni[p.variant]}
                bumpMap={tex.pepperoniBump[p.variant]}
                bumpScale={1.2}
                roughness={0.5}
                clearcoat={0.5}
                clearcoatRoughness={0.28}
              />
            </mesh>
          </Fly>
        ))}

        {pieces.olives.map((p, i) => (
          <Fly key={`o${i}`} clock={clock} piece={p} dur={1}>
            <mesh scale={[1, 1, 0.8]} castShadow>
              <torusGeometry args={[0.1, 0.045, 12, 24]} />
              <meshPhysicalMaterial
                color="#1c1a14"
                roughness={0.28}
                clearcoat={0.9}
                clearcoatRoughness={0.15}
              />
            </mesh>
          </Fly>
        ))}

        {pieces.basil.map((p, i) => (
          <Fly key={`b${i}`} clock={clock} piece={p} dur={1.1}>
            <mesh geometry={leaf} castShadow receiveShadow>
              <meshPhysicalMaterial
                map={tex.leaf}
                bumpMap={tex.leafBump}
                bumpScale={0.8}
                roughness={0.38}
                clearcoat={0.55}
                clearcoatRoughness={0.3}
                side={THREE.DoubleSide}
              />
            </mesh>
          </Fly>
        ))}
      </group>
    </group>
  )
}
