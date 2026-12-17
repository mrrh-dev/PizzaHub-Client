"use client";

import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { useMounted } from "@/hooks/use-mounted";

const Pizza3D = dynamic(() => import("./pizza-3d"), { ssr: false });

/**
 * Mounts the 3D pizza (remounts on a theme switch so lighting resets and the assembly replays).
 * `showcase` uses the moodier wood-fired serving-board variant for the "Why choose PizzaHub?" section.
 */
export function PizzaStage({
  variant = "hero",
}: {
  variant?: "hero" | "showcase";
}) {
  const { resolvedTheme } = useTheme();
  const mounted = useMounted();
  if (!mounted) return <div className="grid size-full place-items-center text-6xl" aria-hidden>🍕</div>;
  const theme = resolvedTheme === "dark" ? "dark" : "light";
  return <Pizza3D key={`${theme}-${variant}`} theme={theme} variant={variant} />;
}
