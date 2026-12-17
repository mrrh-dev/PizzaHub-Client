"use client"

import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"

const VIDEOS = [
  {
    src: "/videos/01-brick-oven.mp4",
    label: "Pizzas baking in a brick oven",
  },
  {
    src: "/videos/02-cheese-pan.mp4",
    label: "Melted cheese bubbling in a pizza pan",
  },
  {
    src: "/videos/03-serving-pizza.mp4",
    label: "A pepperoni pizza being served",
  },
  {
    src: "/videos/04-courier.mp4",
    label: "A courier delivering an order on a scooter",
  },
  {
    src: "/videos/05-pulling-slice.mp4",
    label: "A hand pulling a hot slice of pepperoni pizza",
  },
  {
    src: "/videos/06-people-eating.mp4",
    label: "Friends sharing pizza around a restaurant table",
  },
]

/** Muted, control-free reel: plays each clip in order, then advances; clicking anywhere skips to the next. */
export function PizzaVideoShowcase() {
  const box = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [index, setIndex] = useState(0)
  const [visible, setVisible] = useState(true)
  const [ready, setReady] = useState(false)

  const next = () => {
    setReady(false)
    setIndex((i) => (i + 1) % VIDEOS.length)
  }

  useEffect(() => {
    const el = box.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.15 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const el = video.current
    if (!el) return
    if (visible) {
      // Muted autoplay is allowed by browsers; if it is ever blocked, the backdrop stays visible.
      el.play().catch(() => {})
    } else {
      el.pause()
    }
  }, [visible, index])

  return (
    <div ref={box} className="absolute inset-0">
      <video
        key={index}
        ref={video}
        src={VIDEOS[index].src}
        aria-label={VIDEOS[index].label}
        autoPlay
        muted
        playsInline
        preload="auto"
        disablePictureInPicture
        onEnded={next}
        onError={next}
        onCanPlay={() => setReady(true)}
        className={cn(
          "size-full object-cover transition-opacity duration-500",
          ready ? "opacity-100" : "opacity-0"
        )}
      />
      {/* Transparent click target: no native controls, one click = next clip. */}
      <button
        type="button"
        onClick={next}
        aria-label="Play the next pizza video"
        className="absolute inset-0 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-inset"
      />
    </div>
  )
}
