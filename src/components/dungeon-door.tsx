"use client";

import { useEffect, useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useUi } from "@/components/ui-provider";

const DUNGEON_URL = "https://dungeon.fugomika.dev/";
const MAX_TURN = 34;
const MAX_NOD = 22;

/**
 * A small 3D door pinned to the bottom-right corner that turns to face the
 * cursor and swings open on hover. The shape and hover states live in
 * globals.css (.door-*); this file only feeds it the cursor angle.
 */
export function DungeonDoor() {
  const { blip } = useUi();
  const reducedMotion = useReducedMotion();
  const anchor = useRef<HTMLAnchorElement>(null);

  const turn = useMotionValue(0);
  const nod = useMotionValue(0);
  const rotateY = useSpring(turn, { stiffness: 140, damping: 16 });
  const rotateX = useSpring(nod, { stiffness: 140, damping: 16 });

  useEffect(() => {
    // Touch screens have no cursor to follow; CSS gives them an idle sway.
    if (reducedMotion || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const onMove = (e: PointerEvent) => {
      const el = anchor.current;
      if (!el) return;
      const box = el.getBoundingClientRect();
      const dx = (e.clientX - (box.left + box.width / 2)) / (window.innerWidth / 2);
      const dy = (e.clientY - (box.top + box.height / 2)) / (window.innerHeight / 2);
      turn.set(Math.max(-1, Math.min(1, dx)) * MAX_TURN);
      nod.set(Math.max(-1, Math.min(1, dy)) * -MAX_NOD);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reducedMotion, turn, nod]);

  return (
    <a
      ref={anchor}
      href={DUNGEON_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Enter the dungeon (opens in a new tab)"
      onClick={() => blip("ping")}
      className="door-link group fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-[calc(1rem+env(safe-area-inset-right))] z-[80] block"
    >
      <span
        aria-hidden
        className="pixel-border pixel-shadow-sm pointer-events-none absolute right-full top-1/2 mr-4 -translate-y-1/2 whitespace-nowrap bg-card px-2 py-1 font-display text-xs opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        Enter the dungeon ↗
      </span>
      <motion.span aria-hidden className="door" style={{ rotateX, rotateY }}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <span key={i} className="door-slab" style={{ "--i": i } as React.CSSProperties} />
        ))}
        <span className="door-frame">
          <span className="door-torch door-torch-left" />
          <span className="door-torch door-torch-right" />
        </span>
        <span className="door-leaf" />
      </motion.span>
    </a>
  );
}
