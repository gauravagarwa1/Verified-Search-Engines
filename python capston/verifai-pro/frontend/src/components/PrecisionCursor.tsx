import React, { useEffect, useRef } from "react";

export const PrecisionCursor: React.FC = () => {
  const ringRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;

    const ring = ringRef.current;
    if (!ring) return;

    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let rafId = 0;
    let visible = false;

    const tick = () => {
      currentX += (targetX - currentX) * 0.24;
      currentY += (targetY - currentY) * 0.24;
      const offset = ring.classList.contains("is-interactive") ? 19 : 15;
      ring.style.transform = `translate3d(${currentX - offset}px, ${currentY - offset}px, 0)`;
      rafId = window.requestAnimationFrame(tick);
    };

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      const el = e.target as HTMLElement | null;
      const isText = Boolean(
        el?.closest('input[type="text"], input[type="search"], input[type="email"], input[type="password"], textarea')
      );
      const isInteractive = Boolean(
        el?.closest('a, button, select, summary, [role="button"], label[for]')
      );
      ring.classList.toggle("is-interactive", isInteractive);
      if (isText) {
        ring.style.opacity = "0";
      } else if (!visible || ring.style.opacity === "0") {
        visible = true;
        ring.style.opacity = "1";
      }
    };

    const onLeave = () => {
      visible = false;
      ring.style.opacity = "0";
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return <div ref={ringRef} className="precision-cursor-ring" aria-hidden="true" />;
};
