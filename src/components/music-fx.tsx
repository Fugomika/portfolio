"use client";

import { useMemo } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useMusic } from "@/components/music-provider";

// Seeded PRNG so the layout is stable between renders (and lint-pure).
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function Stars() {
  const stars = useMemo(() => {
    const r = rng(7);
    return Array.from({ length: 70 }, () => ({
      left: r() * 100,
      top: r() * 100,
      size: r() < 0.8 ? 2 : 3,
      delay: r() * 4,
      duration: 2 + r() * 3,
    }));
  }, []);
  return (
    <>
      {stars.map((s, i) => (
        <span
          key={i}
          className="absolute bg-ink"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            animation: `star-twinkle ${s.duration}s steps(4) ${s.delay}s infinite`,
          }}
        />
      ))}
      {[0, 1].map((i) => (
        <span
          key={`shoot-${i}`}
          className="shooting-star absolute h-0.5 w-24"
          style={{ top: `${12 + i * 30}%`, left: `${55 + i * 20}%`, animationDelay: `${i * 4.5}s` }}
        />
      ))}
    </>
  );
}

// --- Terraria: sky islands + wyverns ---------------------------------------
// Fixed Terraria-ish colours: these are drawn objects, not UI, so they don't
// follow the palette.
const T = {
  grass: "#5cbf3a",
  grassLight: "#8fe05a",
  dirt: "#8a5a33",
  stone: "#6f6a80",
  stoneDark: "#4d495c",
  trunk: "#6b4423",
  leaves: "#3f9a2e",
  brick: "#a6513c",
  roof: "#6e2c22",
  door: "#3a2a1a",
  water: "#3f8fe0",
  waterLight: "#8fd0ff",
  waterDark: "#2a66b8",
  scale: "#f4f7fc",
  scaleShade: "#a9bbdb",
  mane: "#5f8fd6",
  mouth: "#8a3350",
  eye: "#23264a",
};

/** A small floating island: grass, dirt, a tapering stone underside, a tree, and a hut or a lake. */
function Island({ width, house, lake }: { width: number; house?: boolean; lake?: boolean }) {
  const r = (x: number, y: number, w: number, h: number, fill: string) => (
    <rect x={x} y={y} width={w} height={h} fill={fill} />
  );
  return (
    <svg width={width} viewBox="0 0 40 30" style={{ shapeRendering: "crispEdges" }}>
      {/* tree */}
      {r(7, 3, 2, 7, T.trunk)}
      {r(4, 0, 8, 2, T.leaves)}
      {r(3, 2, 10, 3, T.leaves)}
      {r(5, 5, 6, 1, T.leaves)}
      {/* hut */}
      {house && (
        <>
          {r(23, 4, 12, 2, T.roof)}
          {r(24, 3, 10, 1, T.roof)}
          {r(24, 6, 10, 4, T.brick)}
          {r(28, 7, 2, 3, T.door)}
        </>
      )}
      {/* ground */}
      {r(2, 10, 36, 1, T.grassLight)}
      {r(2, 11, 36, 2, T.grass)}
      {r(3, 13, 34, 3, T.dirt)}
      {r(5, 16, 30, 3, T.stone)}
      {r(9, 19, 22, 3, T.stone)}
      {r(13, 22, 14, 3, T.stoneDark)}
      {r(17, 25, 6, 2, T.stoneDark)}
      {r(19, 27, 2, 2, T.stoneDark)}
      {/* lake: a basin cut into the grass and dirt, spilling over the right edge */}
      {lake && (
        <>
          {r(16, 10, 22, 1, T.waterLight)}
          {r(16, 11, 20, 2, T.water)}
          {r(18, 13, 16, 2, T.water)}
          {r(21, 15, 10, 1, T.waterDark)}
          {r(20, 11, 3, 1, T.waterLight)}
          {r(28, 12, 2, 1, T.waterLight)}
          {r(37, 11, 1, 7, T.waterLight)}
          {r(37, 19, 1, 2, T.water)}
          {r(37, 22, 1, 1, T.water)}
        </>
      )}
      {/* dangling bits */}
      {r(6, 19, 2, 2, T.dirt)}
      {r(33, 19, 1, 3, T.dirt)}
    </svg>
  );
}

// Wide screens: parked in the side gutters (outside the 1024px content
// column) so they never sit behind text.
const ISLANDS: {
  side: "left" | "right";
  inset: string;
  top: string;
  width: number;
  house?: boolean;
  lake?: boolean;
  duration: number;
  /** Narrow screens have no gutters, so they get their own single island. */
  screens: "wide" | "narrow";
}[] = [
  { side: "left", inset: "1rem", top: "16%", width: 112, house: true, duration: 5, screens: "wide" },
  { side: "right", inset: "1.25rem", top: "58%", width: 96, lake: true, duration: 6.5, screens: "wide" },
  { side: "left", inset: "2rem", top: "80%", width: 64, duration: 4.2, screens: "wide" },
  { side: "left", inset: "56%", top: "40%", width: 76, house: true, duration: 5.5, screens: "narrow" },
];

function Islands() {
  return (
    <>
      {ISLANDS.map((isl, i) => (
        <span
          key={i}
          className={`absolute ${isl.screens === "wide" ? "hidden xl:block" : "xl:hidden"}`}
          style={{
            [isl.side]: isl.inset,
            top: isl.top,
            animation: `island-bob ${isl.duration}s steps(6) ${-i * 1.3}s infinite alternate`,
          }}
        >
          <Island width={isl.width} house={isl.house} lake={isl.lake} />
        </span>
      ))}
    </>
  );
}

type Part = "head" | "body" | "legs" | "thin" | "tail";
type Px = [x: number, y: number, w: number, h: number, fill: string];

const W = T.scale;
const S = T.scaleShade;
const M = T.mane;

const BODY: Px[] = [
  // dorsal fin, swept back
  [4, 1, 2, 1, M], [5, 2, 4, 1, M], [5, 3, 7, 1, M],
  // the band runs edge to edge with no end caps, so overlapping segments read as one long body
  [0, 4, 16, 6, W], [0, 10, 16, 2, S],
  [3, 6, 2, 1, S], [9, 8, 2, 1, S], [13, 6, 1, 1, S],
];

// All drawn facing right (+x); offset-rotate turns them along the path.
const SPRITES: Record<Part, Px[]> = {
  head: [
    // mane, horn
    [0, 2, 4, 3, M], [1, 1, 2, 1, M], [5, 1, 5, 2, S], [2, 0, 4, 1, S],
    // neck, skull, snout
    [0, 5, 4, 7, W], [0, 12, 4, 1, S], [3, 3, 10, 10, W],
    [13, 5, 8, 4, W], [21, 6, 2, 3, W], [21, 6, 1, 1, S],
    // open mouth, teeth, lower jaw, beard
    [13, 9, 9, 2, T.mouth],
    [14, 9, 1, 1, W], [17, 9, 1, 1, W], [20, 9, 1, 1, W], [16, 10, 1, 1, W], [19, 10, 1, 1, W],
    [11, 11, 10, 2, W], [11, 13, 9, 1, S], [3, 13, 8, 1, S],
    [12, 14, 2, 2, S], [13, 16, 1, 1, S],
    // eye, brow, whisker, cheek
    [10, 5, 2, 2, T.eye], [8, 4, 5, 1, S],
    [19, 4, 3, 1, S], [17, 3, 2, 1, S], [15, 2, 2, 1, S],
    [5, 8, 2, 1, S], [4, 10, 3, 1, S],
  ],
  body: BODY,
  legs: [
    ...BODY,
    [6, 11, 5, 2, W], [3, 12, 4, 2, W],
    [1, 14, 4, 1, S], [1, 15, 1, 1, S], [3, 15, 1, 1, S],
  ],
  thin: [
    [5, 3, 2, 1, M], [6, 4, 5, 1, M],
    [0, 5, 16, 4, W], [0, 9, 16, 2, S],
    [5, 7, 2, 1, S], [11, 6, 2, 1, S],
  ],
  tail: [
    [9, 5, 7, 4, W], [9, 9, 7, 2, S],
    [5, 6, 4, 3, W], [5, 9, 4, 1, S], [3, 7, 2, 2, S],
    // tail fin
    [0, 4, 3, 2, M], [0, 10, 3, 2, M], [1, 6, 2, 4, M],
  ],
};

/** One wyvern segment at 2 screen px per sprite px; the head gets a wider canvas for its snout. */
function WyvernPart({ part }: { part: Part }) {
  const [w, h] = part === "head" ? [24, 18] : [16, 16];
  return (
    <svg width={w * 2} height={h * 2} viewBox={`0 0 ${w} ${h}`} style={{ shapeRendering: "crispEdges" }}>
      {SPRITES[part].map(([x, y, pw, ph, fill], i) => (
        <rect key={i} x={x} y={y} width={pw} height={ph} fill={fill} />
      ))}
    </svg>
  );
}

// A long wavy path, wider than any screen; it starts and ends off-screen.
const WAVE =
  "path('M -500 70 Q -350 -50 -200 70 T 100 70 T 400 70 T 700 70 T 1000 70 T 1300 70 T 1600 70 T 1900 70 T 2200 70 T 2500 70 T 2800 70')";
const PARTS: Part[] = [
  "head", "legs", "body", "body", "body", "body", "body", "legs",
  "body", "body", "body", "body", "thin", "thin", "thin", "tail",
];
const FLIGHT_S = 28;
// Path is ~3.9k px and the flight is 70% of FLIGHT_S (~200 px/s), so this
// keeps ~24px between segments: chunky segments that still overlap a little.
const SEGMENT_GAP_S = 0.12;

function Wyvern({ top, delay }: { top: string; delay: number }) {
  return (
    <div className="absolute left-0" style={{ top }}>
      {PARTS.map((part, i) => (
        <span
          key={i}
          className="absolute left-0 top-0 block"
          style={{
            offsetPath: WAVE,
            offsetRotate: "auto",
            offsetDistance: "0%",
            // Each segment trails the one in front of it by a fixed delay.
            animation: `wyvern-fly ${FLIGHT_S}s linear ${delay + i * SEGMENT_GAP_S}s infinite`,
            zIndex: PARTS.length - i,
          }}
        >
          <WyvernPart part={part} />
        </span>
      ))}
    </div>
  );
}

function Wyverns() {
  return (
    <>
      <Wyvern top="10%" delay={1} />
      <Wyvern top="44%" delay={14} />
    </>
  );
}

function Motes() {
  const motes = useMemo(() => {
    const r = rng(3);
    return Array.from({ length: 28 }, () => ({
      left: r() * 100,
      size: 5 + Math.floor(r() * 5),
      delay: -r() * 20,
      duration: 14 + r() * 12,
    }));
  }, []);
  return (
    <>
      {motes.map((m, i) => (
        <span
          key={i}
          className="absolute bottom-0 bg-amber"
          style={{
            left: `${m.left}%`,
            width: m.size,
            height: m.size,
            opacity: 0.55,
            animation: `mote-rise ${m.duration}s linear ${m.delay}s infinite`,
          }}
        />
      ))}
    </>
  );
}

/** A pixel bone, `h` px tall: knobs at both ends, a shaft between. */
function Bone({ h }: { h: number }) {
  return (
    <svg width="12" height={h} viewBox={`0 0 12 ${h}`} style={{ shapeRendering: "crispEdges" }}>
      <rect x="0" y="0" width="5" height="5" fill="var(--ink)" />
      <rect x="7" y="0" width="5" height="5" fill="var(--ink)" />
      <rect x="3" y="3" width="6" height={h - 6} fill="var(--ink)" />
      <rect x="0" y={h - 5} width="5" height="5" fill="var(--ink)" />
      <rect x="7" y={h - 5} width="5" height="5" fill="var(--ink)" />
    </svg>
  );
}

function Rain() {
  const { drops, splashes, bones } = useMemo(() => {
    const r = rng(19);
    return {
      // `near` drops are longer, brighter and faster, which fakes two depths.
      drops: Array.from({ length: 130 }, () => {
        const near = r() < 0.4;
        return {
          near,
          // Drops drift left as they fall, so they start up to 25% past the right edge.
          left: r() * 125,
          height: near ? 18 + r() * 10 : 9 + r() * 6,
          duration: near ? 0.9 + r() * 0.4 : 1.5 + r() * 0.7,
          delay: -r() * 3,
        };
      }),
      splashes: Array.from({ length: 16 }, () => ({
        left: r() * 100,
        duration: 1.2 + r() * 1.4,
        delay: -r() * 3,
      })),
      bones: Array.from({ length: 3 }, (_, i) => ({
        left: 20 + r() * 90,
        duration: 13 + r() * 8,
        delay: 3 + i * 5 + r() * 4,
      })),
    };
  }, []);
  return (
    <>
      {drops.map((d, i) => (
        <span
          key={i}
          className="absolute top-0 bg-ink"
          style={{
            left: `${d.left}%`,
            width: d.near ? 2 : 1,
            height: d.height,
            opacity: d.near ? 0.5 : 0.28,
            rotate: "10deg",
            animation: `rain-fall ${d.duration}s linear ${d.delay}s infinite`,
          }}
        />
      ))}
      {splashes.map((sp, i) => (
        <span
          key={`splash-${i}`}
          className="absolute bottom-0 h-0.5 w-2 bg-ink"
          style={{
            left: `${sp.left}%`,
            animation: `rain-splash ${sp.duration}s steps(6) ${sp.delay}s infinite`,
          }}
        />
      ))}
      {/* Sans was here: now and then a bone tumbles down with the rain... */}
      {bones.map((b, i) => (
        <span
          key={`bone-${i}`}
          className="absolute top-0"
          style={{
            left: `${b.left}%`,
            opacity: 0.45,
            animation: `bone-fall ${b.duration}s linear ${b.delay}s infinite both`,
          }}
        >
          <Bone h={26} />
        </span>
      ))}
      {/* ...and one eye flares in the dark, cyan then yellow. */}
      <span className="sans-eye absolute bottom-[16%] right-[7%] size-2" />
    </>
  );
}

/** Ambient background layer for the current track, behind all content. */
export function MusicFx() {
  const { on, track } = useMusic();
  const reducedMotion = useReducedMotion();
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* Keyed by effect, so switching songs cross-fades old → new */}
      <AnimatePresence>
        {on && !reducedMotion && (
          <motion.div
            key={track.effect}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.4, ease: "easeInOut" }}
          >
            {track.effect === "stars" && (
              <>
                <Stars />
                <Islands />
                <Wyverns />
              </>
            )}
            {track.effect === "motes" && <Motes />}
            {track.effect === "rain" && <Rain />}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
