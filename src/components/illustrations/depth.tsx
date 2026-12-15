"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** How far (degrees) a picture leans toward the mouse pointer. */
const MAX_TILT = 14;

/**
 * Gives a flat picture a 3D feel: it sways slowly in space (CSS, `.animate-sway-3d`), and with a
 * mouse it also leans toward the pointer. Skipped for touch screens and reduced motion.
 */
export function Depth3D({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const tilt = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = tilt.current;
    if (!element) return;
    const canTilt = window.matchMedia(
      "(pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    if (!canTilt.matches) return;

    let frame = 0;
    const onMove = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = element.getBoundingClientRect();
        // -1..1 from the picture's centre, measured against a wide area so it reacts gently.
        const x = clamp(
          (event.clientX - (box.left + box.width / 2)) / (box.width * 2.5),
        );
        const y = clamp(
          (event.clientY - (box.top + box.height / 2)) / (box.height * 2.5),
        );
        element.style.transform = `rotateY(${x * MAX_TILT}deg) rotateX(${-y * MAX_TILT}deg)`;
      });
    };
    const onLeave = () => {
      cancelAnimationFrame(frame);
      element.style.transform = "";
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div className={`[perspective:900px] ${className}`}>
      <div className="animate-sway-3d [transform-style:preserve-3d]">
        <div
          ref={tilt}
          className="transition-transform duration-500 ease-out [transform-style:preserve-3d]"
        >
          {children}
        </div>
      </div>
    </div>
  );
}

function clamp(value: number) {
  return Math.max(-1, Math.min(1, value));
}
