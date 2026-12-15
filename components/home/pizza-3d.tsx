"use client"

import { useEffect, useRef, useState } from "react"
import { Canvas } from "@react-three/fiber"
import { Environment, Lightformer, Sparkles } from "@react-three/drei"
import * as THREE from "three"
import { AssemblyScene } from "./scene-assembly"

/** The same photoreal whole pizza in both themes: it assembles from its ingredients, then slowly turns and levitates. */
export default function Pizza3D({ theme }: { theme: "light" | "dark" }) {
  const box = useRef<HTMLDivElement>(null)
  const replay = useRef(0)
  const [visible, setVisible] = useState(true)
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    const el = box.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), {
      threshold: 0.05,
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const dark = theme === "dark"
  return (
    <div
      ref={box}
      className="size-full"
      onPointerEnter={() => {
        replay.current += 1
      }}
      role="img"
      aria-label="A 3D pizza assembling from its ingredients"
    >
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [0, 1, 10.5], fov: 34 }}
        frameloop={visible ? "always" : "never"}
        gl={{
          antialias: true,
          alpha: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: dark ? 1.05 : 1.12,
        }}
      >
        {/* Procedural studio softboxes: give the melted cheese, pepperoni grease and basil their specular sheen without an HDRI download */}
        <Environment resolution={256}>
          <Lightformer
            form="rect"
            intensity={3.6}
            color="#fff0dc"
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
            intensity={2.2}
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
        <ambientLight intensity={0.3} />
        {/* Key light from upper left: casts the soft contact shadows under each pepperoni and the crust ridge */}
        <directionalLight
          castShadow
          position={[-3.5, 7, 5.5]}
          intensity={2.3}
          color="#fff1d8"
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-4.5}
          shadow-camera-right={4.5}
          shadow-camera-top={4.5}
          shadow-camera-bottom={-4.5}
          shadow-camera-near={1}
          shadow-camera-far={22}
          shadow-bias={-0.0003}
          shadow-normalBias={0.03}
        />
        <pointLight position={[5, 2, -3]} intensity={30} color="#ffa94d" />{" "}
        {/* warm rim light */}
        <Sparkles
          count={dark ? 18 : 14}
          scale={[7, 6, 3]}
          size={2.2}
          speed={reduced ? 0 : 0.3}
          opacity={0.5}
          color={dark ? "#ffc66b" : "#ffe2a8"}
        />
        <AssemblyScene replay={replay} animate={!reduced} />
      </Canvas>
    </div>
  )
}
