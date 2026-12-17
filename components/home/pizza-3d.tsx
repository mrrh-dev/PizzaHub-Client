"use client"

import { useEffect, useRef, useState } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { Environment, Lightformer, Sparkles } from "@react-three/drei"
import * as THREE from "three"
import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion"
import { AssemblyScene } from "./scene-assembly"

/** Flickering wood-fired glow behind the pizza in the showcase scene. */
function OvenGlow({ animate }: { animate: boolean }) {
  const light = useRef<THREE.PointLight>(null)
  useFrame(({ clock }) => {
    if (!light.current) return
    const t = clock.elapsedTime
    light.current.intensity = animate
      ? 44 + Math.sin(t * 7.3) * 8 + Math.sin(t * 13.7) * 4
      : 44
  })
  return (
    <pointLight
      ref={light}
      position={[-4.2, 1.8, -2.2]}
      color="#ff7a1f"
      intensity={44}
      distance={16}
      decay={2}
    />
  )
}

/**
 * Hero: the pizza assembles from its ingredients on a wooden peel, then turns and levitates.
 * Showcase: a moodier wood-fired variant — the pizza spins on a dark serving board in front of
 * an oven glow with drifting embers and a lower, more dramatic camera angle.
 */
export default function Pizza3D({
  theme,
  variant = "hero",
}: {
  theme: "light" | "dark"
  variant?: "hero" | "showcase"
}) {
  const box = useRef<HTMLDivElement>(null)
  const replay = useRef(0)
  const [visible, setVisible] = useState(true)
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    const el = box.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), {
      threshold: 0.05,
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const dark = theme === "dark"
  const showcase = variant === "showcase"
  return (
    <div
      ref={box}
      className="size-full"
      onPointerEnter={() => {
        replay.current += 1
      }}
      role="img"
      aria-label={
        showcase
          ? "A 3D pizza turning on a rustic wooden board in a warm wood-fired oven"
          : "A 3D pizza assembling from its ingredients"
      }
    >
      <Canvas
        shadows="percentage"
        dpr={[1, 1.75]}
        camera={
          showcase
            ? { position: [0, 0, 9.6], fov: 32 }
            : { position: [0, 1, 10.5], fov: 34 }
        }
        frameloop={visible ? "always" : "never"}
        gl={{
          antialias: true,
          alpha: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: showcase ? 1 : dark ? 1.05 : 1.12,
        }}
      >
        {/* Procedural studio softboxes: give the melted cheese, pepperoni grease and basil their specular sheen without an HDRI download */}
        <Environment resolution={256}>
          <Lightformer
            form="rect"
            intensity={showcase ? 2.6 : 3.6}
            color={showcase ? "#ffdcb0" : "#fff0dc"}
            position={[-4, 6, 4]}
            scale={[7, 5, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.4}
            color="#ffd2ae"
            position={[6, 1, 3]}
            scale={[3, 6, 1]}
          />
          <Lightformer
            form="rect"
            intensity={showcase ? 3.2 : 2.2}
            color="#ff9a4a"
            position={[-5, 1, -2]}
            scale={[5, 8, 1]}
          />
          <Lightformer
            form="ring"
            intensity={1.4}
            color="#ffffff"
            position={[0, 6, -4]}
            scale={4}
          />
        </Environment>
        <ambientLight intensity={showcase ? 0.18 : 0.3} />
        {/* Key light from upper left: casts the soft contact shadows under each pepperoni and the crust ridge */}
        <directionalLight
          castShadow
          position={[-3.5, 7, 5.5]}
          intensity={showcase ? 2.5 : 2.3}
          color={showcase ? "#ffdcb4" : "#fff1d8"}
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={showcase ? -5 : -4.5}
          shadow-camera-right={showcase ? 5 : 4.5}
          shadow-camera-top={showcase ? 5 : 4.5}
          shadow-camera-bottom={showcase ? -5 : -4.5}
          shadow-camera-near={1}
          shadow-camera-far={22}
          shadow-bias={-0.0003}
          shadow-normalBias={0.03}
        />
        <pointLight
          position={[5, 2, -3]}
          intensity={showcase ? 18 : 30}
          color="#ffa94d"
        />
        {showcase ? (
          <>
            <OvenGlow animate={!reduced} />
            <Sparkles
              count={36}
              scale={[9, 5, 4]}
              position={[-1, 1.4, -1.5]}
              size={3.2}
              speed={reduced ? 0 : 0.45}
              opacity={0.7}
              color="#ff9a3d"
            />
            <Sparkles
              count={14}
              scale={[5, 3, 2]}
              position={[1.5, 0.9, 2]}
              size={2}
              speed={reduced ? 0 : 0.3}
              opacity={0.45}
              color="#ffd58f"
            />
          </>
        ) : (
          <Sparkles
            count={dark ? 18 : 14}
            scale={[7, 6, 3]}
            size={2.2}
            speed={reduced ? 0 : 0.3}
            opacity={0.5}
            color={dark ? "#ffc66b" : "#ffe2a8"}
          />
        )}
        <AssemblyScene
          replay={replay}
          animate={!reduced}
          variant={variant}
        />
      </Canvas>
    </div>
  )
}
