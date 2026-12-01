"use client";
import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

/** Tilts its content in 3D toward the pointer, like a card held in the hand. */
export default function Tilt({
  children,
  className = "",
  max = 7,
  ...rest
}: { children: React.ReactNode; className?: string; max?: number } & React.HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current!;
    if (!window.matchMedia("(pointer: fine)").matches || prefersReducedMotion()) return;
    const inner = el.firstElementChild as HTMLElement | null;
    if (!inner) return;
    gsap.set(inner, { transformPerspective: 1100, transformOrigin: "50% 50%" });
    const rx = gsap.quickTo(inner, "rotationX", { duration: 0.9, ease: "power3" });
    const ry = gsap.quickTo(inner, "rotationY", { duration: 0.9, ease: "power3" });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * max * 2);
      rx(-((e.clientY - r.top) / r.height - 0.5) * max * 2);
    };
    const leave = () => {
      rx(0);
      ry(0);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [max]);

  return (
    <div ref={ref} className={`tilt ${className}`} {...rest}>
      <div className="tilt__in">{children}</div>
    </div>
  );
}
