// A small jointed mannequin with one body area highlighted, for the injury table.

// Every joint and limb of the figure, drawn for its right side. `both` ones are mirrored to the left.
const PIECES = {
  head: { d: "M30 2a7 8 0 0 1 0 16a7 8 0 0 1 0-16Z" },
  neck: { d: "M27 19.5h6v4h-6Z" },
  torso: { d: "M23 25h14q2.500 0 2.500 3l-1.800 20q-.2 2-2.200 2h-11q-2 0-2.200-2l-1.800-20q0-3 2.500-3Z" },
  hip: { d: "M22.500 51.500h15q1.500 0 1.800 2l.9 6.500h-20.400l.9-6.500q.3-2 1.800-2Z" },
  groin: { d: "M25.500 61.500h9l-3.200 7.500q-1.300 2-2.600 0Z" },
  shoulder: { d: "M44 24.500a4.500 4.500 0 0 1 0 9a4.500 4.500 0 0 1 0-9Z", both: true },
  arm: { d: "M42.300 35.500l5-1.200l2.600 11l-4.600 1.100Z", both: true },
  elbow: { d: "M48.300 47.300a2.800 2.800 0 0 1 0 5.600a2.800 2.800 0 0 1 0-5.600Z", both: true },
  forearm: { d: "M47 54.500l4.400-.9l2 9.500l-3.400.7Z", both: true },
  wrist: { d: "M52.300 64.500a2 2 0 0 1 0 4a2 2 0 0 1 0-4Z", both: true },
  hand: { d: "M53.300 69.700q3.200 0 3.200 5q0 4.500-2.700 4.500q-2.800 0-2.800-4.500q0-5 2.300-5Z", both: true },
  thigh: { d: "M35.800 62h4.700q1 9-.6 18.500h-6.200q-2-8-1.300-11Z", both: true },
  knee: { d: "M36.700 81.800a3.600 3.600 0 0 1 0 7.200a3.600 3.600 0 0 1 0-7.200Z", both: true },
  calf: { d: "M33.700 90.300h6.200q1.500 5.500-.6 11h-4.600q-2.200-5.500-1-11Z", both: true },
  shin: { d: "M34.900 102.500h4.200l-.5 5h-3.200Z", both: true },
  ankle: { d: "M37 108.600a2.300 2.300 0 0 1 0 4.600a2.300 2.300 0 0 1 0-4.600Z", both: true },
  foot: { d: "M35.200 114.300h4l3 3.200l-2.300 3h-4.700Z", both: true },
  toe: { d: "M43 118.200q2.700 1 2.700 2.300h-4.500Z", both: true },
} satisfies Record<string, { d: string; both?: boolean }>;

type Piece = keyof typeof PIECES;

/** The pieces to highlight for each body part in the data. Any other body part highlights nothing. */
const AREAS: Record<string, { pieces: Piece[]; behind?: string; spot?: [x: number, y: number] }> = {
  Head: { pieces: ["head"] },
  Neck: { pieces: ["neck"], spot: [30, 21.5] },
  Shoulder: { pieces: ["shoulder"] },
  Torso: { pieces: ["torso"] },
  // The parts at the back of the body get a line, for the spine or the muscle.
  Back: { pieces: ["torso"], behind: "M30 27v21" },
  Arm: { pieces: ["arm"] },
  Elbow: { pieces: ["elbow"], spot: [48.3, 50.1] },
  Wrist: { pieces: ["wrist"], spot: [52.3, 66.5] },
  Hand: { pieces: ["hand"], spot: [53.8, 74.5] },
  Hip: { pieces: ["hip"] },
  Groin: { pieces: ["groin"], spot: [30, 65] },
  Thigh: { pieces: ["thigh"] },
  Hamstring: { pieces: ["thigh"], behind: "M36.800 64v15" },
  Knee: { pieces: ["knee"], spot: [36.7, 85.4] },
  "Lower Leg": { pieces: ["calf", "shin"] },
  Calf: { pieces: ["calf"], behind: "M36.800 92v8" },
  Achilles: { pieces: ["shin"], spot: [37, 105] },
  Ankle: { pieces: ["ankle"], spot: [37, 110.9] },
  Foot: { pieces: ["foot", "toe"] },
  Toe: { pieces: ["toe"], spot: [43.5, 119.3] },
};

// Turns the right side of the figure into its left side.
const MIRROR = "matrix(-1 0 0 1 60 0)";

/** Decoration only: the name of the body part is always written beside it. */
export function Mannequin({ part }: { part: string }) {
  const area = AREAS[part];
  const lit = new Set<string>(area?.pieces);
  const middle = area?.spot?.[0] === 30 || ["Head", "Torso", "Back", "Hip"].includes(part);
  const sides = middle ? [undefined] : [undefined, MIRROR];
  return (
    <svg className="mannequin" viewBox="0 0 60 126" aria-hidden="true">
      {Object.entries(PIECES).map(([name, piece]) => (
        <g key={name} className={lit.has(name) ? "lit" : undefined}>
          <path d={piece.d} />
          {"both" in piece && <path d={piece.d} transform={MIRROR} />}
        </g>
      ))}
      {area && sides.map((transform, i) => (
        <g key={i} transform={transform}>
          {/* A larger spot on a small area, because the area itself would be hard to see at this size. */}
          {area.spot && <circle cx={area.spot[0]} cy={area.spot[1]} r="5" />}
          {area.behind && <path className="behind" d={area.behind} />}
        </g>
      ))}
    </svg>
  );
}
