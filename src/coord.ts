export type Coord = {
  x: number;
  y: number;
};

export const add = (a: Coord, b: Coord): Coord => ({
  x: a.x + b.x,
  y: a.y + b.y,
});

const SingleDirection = {
  N: { x: 0, y: 1 },
  NE: { x: 1, y: 0 },
  SE: { x: 1, y: -1 },
  S: { x: 0, y: -1 },
  SW: { x: -1, y: 0 },
  NW: { x: -1, y: 1 },
} as const;
type SingleDirection = keyof typeof SingleDirection;

const CompoundDirection = {
  E: add(SingleDirection.NE, SingleDirection.SE),
  W: add(SingleDirection.NW, SingleDirection.SW),
};
type CompoundDirection = keyof typeof CompoundDirection;

export type Direction =
  | SingleDirection
  | CompoundDirection
  | `${SingleDirection}${SingleDirection}`
  | `${number}${SingleDirection}`
  | `${number}${SingleDirection}${SingleDirection}`;

export const fromDir = (direction: Direction): Coord => {
  const compound = CompoundDirection[direction as CompoundDirection];
  if (compound !== undefined) {
    return compound;
  }

  const match = direction.match(/(\d*)(NE|SE|SW|NW|N|S)(NE|SE|SW|NW|N|S)*/);

  if (!match) {
    throw new Error(`Invalid direction: ${direction}`);
  }

  const [, countStr, aStr, bStr] = match as [
    unknown,
    `${number}` | "",
    SingleDirection,
    SingleDirection | "",
  ];

  const count = countStr ? parseInt(countStr) : 1;
  const a = SingleDirection[aStr];
  const an = { x: a.x * count, y: a.y * count };
  const b = bStr ? SingleDirection[bStr] : undefined;
  return b ? add(an, b) : an;
};

export const fromDist = (() => {
  // prettier-ignore
  const map: Record<number, Direction[]> = {
    1: ["N", "NE", "SE", "S", "SW", "NW"],
    2: ["2N", "NNE", "2NE", "E", "2SE", "SSE", "2S", "SSW", "2SW", "W", "2NW", "NNW"],
    3: ["3N", "2NNE", "2NEN", "3NE", "2NESE", "2SENE", "3SE", "2SES", "2SSE", "3S", "2SSW", "2SWS", "3SW", "2SWNW", "2NWSW", "3NW", "2NWN", "2NNW"],
  };
  return Object.fromEntries(
    Object.entries(map).map(([k, v]) => [k, v.map(fromDir)]),
  ) as Record<number, Coord[]>;
})();

export const toAbs = ({ x, y }: Coord): number => {
  if (x === 0 && y === 0) {
    return 0;
  } else if (x >= 0 && y > 0) {
    const n = x + y;
    const base = 3 * n * n - 3 * n + 1;
    return base + x;
  } else if (x > 0 && y <= 0) {
    if (x >= -y) {
      const n = x;
      const base = 3 * n * n - 2 * n + 1;
      return base - y;
    } else {
      const n = -y;
      const base = 3 * n * n - n + 1;
      return base + x;
    }
  } else if (x <= 0 && y < 0) {
    const n = -x - y;
    const base = 3 * n * n + 1;
    return base - x;
  } else {
    if (-x >= y) {
      const n = -x;
      const base = 3 * n * n + n + 1;
      return base + y;
    } else {
      const n = y;
      const base = 3 * n * n + 2 * n + 1;
      return base + n + x;
    }
  }
};

export const sort = (coords: Coord[]): void => {
  coords.sort((a, b) => toAbs(a) - toAbs(b));
};

export const fromAbs = (() => {
  const lookup: Record<number, Coord> = {};
  const coords = Array.from({ length: 19 }, (_, i) => i - 9);
  for (const x of coords) {
    for (const y of coords) {
      const coord = { x, y };
      lookup[toAbs(coord)] = coord;
    }
  }

  return (abs: number): Coord => lookup[abs]!;
})();
