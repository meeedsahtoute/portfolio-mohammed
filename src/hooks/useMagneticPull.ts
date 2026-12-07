"use client";

import { useEffect, useRef } from "react";

const MAX_PULL_PX = 3.5;

export function useMagneticPull<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reducedMotionQuery = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    );
    if (reducedMotionQuery?.matches) return;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let isHovering = false;
    let rafId: number | null = null;

    const animate = () => {
      currentX += (targetX - currentX) * 0.2;
      currentY += (targetY - currentY) * 0.2;

      if (
        !isHovering &&
        Math.abs(currentX) < 0.04 &&
        Math.abs(currentY) < 0.04
      ) {
        el.style.transform = "";
        rafId = null;
        return;
      }

      el.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;
      rafId = window.requestAnimationFrame(animate);
    };

    const startAnim = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(animate);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (reducedMotionQuery?.matches) return;
      const rect = el.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
      targetX = Math.max(-MAX_PULL_PX, Math.min(MAX_PULL_PX, nx * MAX_PULL_PX));
      targetY = Math.max(-MAX_PULL_PX, Math.min(MAX_PULL_PX, ny * MAX_PULL_PX));
      isHovering = true;
      startAnim();
    };

    const handlePointerLeave = () => {
      isHovering = false;
      targetX = 0;
      targetY = 0;
      startAnim();
    };

    el.addEventListener("pointermove", handlePointerMove, { passive: true });
    el.addEventListener("pointerleave", handlePointerLeave);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      el.removeEventListener("pointermove", handlePointerMove);
      el.removeEventListener("pointerleave", handlePointerLeave);
      el.style.transform = "";
    };
  }, []);

  return ref;
}
