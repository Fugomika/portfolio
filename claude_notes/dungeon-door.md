# Dungeon door (bottom-right corner)

A small 3D door fixed to the bottom-right corner of every page. It turns to
face the cursor, swings open on hover to show a dark void lit by two torches, and links to
`https://dungeon.fugomika.dev/` in a new tab (so any playing song keeps going).

## Files

- `src/components/dungeon-door.tsx` — the link and the cursor tracking.
- `src/app/globals.css` (`.door-*` block) — the 3D shape, hover and touch states.
- `src/app/layout.tsx` — mounts `<DungeonDoor />` next to the now-playing pill.
- `src/components/now-playing-pill.tsx` — max width narrowed so the pill and
  the door can't collide on a small phone.

## How the 3D works (no three.js)

The door is a handful of flat `<span>`s arranged with CSS transforms:

| Piece | What it does |
| --- | --- |
| `.door-slab` × 6 | Copies of the arched silhouette stacked along Z, a few pixels apart. Together they read as the frame's thickness. |
| `.door-frame` (front) | The doorway: a near-black void holding two torches, at `translateZ(depth / 2)`. |
| `.door-torch` × 2 | A stick, a flame (`::before`) and a soft glow (`::after`) that flicker while the door is open. |
| `.door-leaf` | The wooden door, hinged with `transform-origin: left`, opens with `rotateY(var(--door-open))`. |

Why stacked slabs instead of side faces: the first version was a box with flat
left/right/top faces. A flat face can't bend around an arch, so the curved top
is "extruded" by layering the same shape several times instead.

Two properties make flat pieces read as 3D:

- `perspective: 420px` on the link — things closer to the viewer look bigger.
- `transform-style: preserve-3d` on `.door` — children keep their own depth
  instead of being flattened into the parent's plane.

One gotcha: `overflow: hidden` flattens 3D children. The void needs clipping
to the arch, so the torches live inside `.door-frame`, while the leaf is a
*sibling* of the frame rather than a child — otherwise it couldn't swing out
toward you.

## Following the cursor

A `pointermove` listener on `window` measures how far the cursor is from the
door's centre, as a fraction of half the viewport (clamped to −1…1), and maps
that to at most 34° of turn and 22° of nod. The values go into `motion`
motion values wrapped in `useSpring`, which gives the slightly bouncy
"turning its head" feel without re-rendering React on every mouse move.

## Fallbacks

- **Touch screens** (`hover: none` / `pointer: coarse`): no listener is
  attached; CSS sways the door slowly and leaves it ajar so the torchlight shows.
- **Reduced motion**: no tracking, and the site-wide reduced-motion rule
  already stops the sway, the torch flicker and the swing transition.
- **Keyboard / screen readers**: it is a real `<a>` with an `aria-label`;
  focusing it opens the door and shows the label, same as hover.

## Tweaking

- Size: `--dw`, `--dh`, `--dd` on `.door-link` (a smaller set applies under 640px).
- How far it turns: `MAX_TURN` / `MAX_NOD` in the component.
- How far it opens: `--door-open` on hover (`-72deg`).
- Colours: the wood, iron bands, void and torches are fixed dark colours (a
  dungeon door stays dark in every theme); only the frame outline uses
  `--line`, so it still stands out in dark mode and under song palettes.
- Arch: `--arch` on `.door-link` (half the width gives a full semicircle).
- It sits at `z-[80]`, the same layer as the pill: above the page, below the
  project paper (`z-[90]`) and the lightbox (`z-[100]`).
