"use client";

import { useRef } from "react";

export function useSpecularBorderGrid<T extends HTMLElement>() {
  const itemRefs = useRef<(T | null)[]>([]);
  const rafRef = useRef<number | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });

  const updateBorders = () => {
    rafRef.current = null;
    const { x, y } = pointerRef.current;

    for (let i = 0; i < itemRefs.current.length; i++) {
      const el = itemRefs.current[i];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--mouse-x", `${(x - rect.left).toFixed(1)}px`);
      el.style.setProperty("--mouse-y", `${(y - rect.top).toFixed(1)}px`);
      el.style.setProperty("--border-opacity", "1");
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    pointerRef.current.x = e.clientX;
    pointerRef.current.y = e.clientY;
    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame(updateBorders);
    }
  };

  const handlePointerLeave = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    for (let i = 0; i < itemRefs.current.length; i++) {
      const el = itemRefs.current[i];
      if (!el) continue;
      el.style.setProperty("--border-opacity", "0");
    }
  };

  const setItemRef = (index: number) => (el: T | null) => {
    itemRefs.current[index] = el;
  };

  return {
    setItemRef,
    handlePointerMove,
    handlePointerLeave,
  };
}
