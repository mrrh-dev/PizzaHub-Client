"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useTheme } from "next-themes";

const Pizza3D = dynamic(() => import("./pizza-3d"), { ssr: false });

/** Mounts the 3D pizza (the same scene in both themes; remounts on a theme switch so lighting resets and the assembly replays). */
export function PizzaStage() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="grid size-full place-items-center text-6xl" aria-hidden>🍕</div>;
  const theme = resolvedTheme === "dark" ? "dark" : "light";
  return <Pizza3D key={theme} theme={theme} />;
}
