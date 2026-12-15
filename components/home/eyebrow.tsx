import { cn } from "@/lib/utils";

/** Small italic crimson label that sits above a section heading. */
export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("mb-1 text-sm font-medium italic tracking-wide text-primary dark:text-[#F59E0B]", className)}>{children}</p>;
}
