import { phases, type PhaseId } from './synapseTopology';

type Point = [x: number, y: number];
type Station = [x: number, y: number, radius: number, tilt: number, roll: number, begin: number];
type Layout = Record<PhaseId, Station>;

// Radius, inclination to the screen, rotation of the projected major
// axis, then the starting azimuth. All angles here are in degrees.
const wide: Layout = {
  plan: [464, 159, 154, 48, 16, 209],
  design: [188, 369, 136, 38, -14, 250],
  develop: [460, 578, 153, 46, -19, 195],
  integrate: [840, 159, 149, 48, -18, 225],
  deliver: [1112, 369, 140, 38, 11, 210],
  operate: [840, 578, 147, 45, 19, 238],
};
function stations(layout: Layout) {
  return phases.map((phase, index) => {
    const [x, y, radius, tilt, roll, begin] = layout[phase.id];
    const brands = phase.brands;
    return {
      ...phase,
      x,
      y,
      r: 56,
      order: String(index + 1).padStart(2, '0'),
      orbit: { radius, minor: radius * Math.cos((tilt * Math.PI) / 180), roll },
      brands: brands.map((brand, i) => ({
        ...brand,
        azimuth: begin / 360 + i / brands.length,
      })),
    };
  });
}

// Control handles are relative to the station, so a branch and its
// optical seat move together. The outer strand and the core take different
// bends, with the sign of the fan controlling the twist of the silk.
type Handle = [x: number, y: number, fanX: number, fanY: number];
function geometry() {
  const marks = stations(wide);
  function arc(
    a: (typeof marks)[number],
    b: (typeof marks)[number],
    first: Handle,
    last: Handle,
    front = false,
  ) {
    const cross = a.tone !== b.tone;
    const count = cross ? 31 : 21;
    function handle({ x, y }: typeof a, [u, v, s, t]: Handle, lane: number): Point {
      return [x + u + lane * s, y + v + lane * t];
    }
    function curve(lane: number): [Point, Point, Point] {
      return [handle(a, first, lane), handle(b, last, lane), [b.x, b.y]];
    }
    function strand(lane: number) {
      return (
        'M' +
        a.x +
        ' ' +
        a.y +
        'C' +
        curve(lane)
          .flat()
          .map((n) => +n.toFixed(2))
          .join(' ')
      );
    }
    const fibres = Array.from({ length: count }, (_, i) => {
      const f = (2 * i) / (count - 1) - 1;
      const lane = f * (0.62 + 0.38 * f * f) + 0.085 * Math.sin(f * 5) * (1 - f * f);
      const ridge = i === 0 || i === count - 1 || i === Math.floor(count / 2);
      const opacity = ridge ? 0.78 : 0.33 + 0.35 * Math.cos(f * 6) ** 2;
      return { d: strand(lane), width: ridge ? 1.32 : 0.88, opacity };
    });
    const halo = [strand(1.29), strand(-1.32)];
    // Tiny reflected highlights stay on an actual guide fibre.
    function glint(t: number, lane: number) {
      const { x, y } = a;
      const [p, q, [u, v]] = curve(lane);
      const s = 1 - t;
      return {
        cx: +(x * s ** 3 + 3 * p[0] * s * s * t + 3 * q[0] * s * t * t + u * t ** 3).toFixed(2),
        cy: +(y * s ** 3 + 3 * p[1] * s * s * t + 3 * q[1] * s * t * t + v * t ** 3).toFixed(2),
      };
    }
    const points = cross
      ? [glint(0.22, 1.29), glint(0.78, -1.32)]
      : [glint(a.tone === 'blue' ? 0.61 : 0.37, 1.29), glint(0.52, -1.32)];
    return {
      a,
      b,
      id: a.id + '-' + b.id,
      front,
      cross,
      // Animate nested bands instead of creating one effect per path.
      layers: Array.from({ length: 4 }, (_, i) =>
        fibres.filter((_, j) => Math.floor((Math.abs(2 * j - count + 1) * 4) / count) === i),
      ),
      halo,
      points,
      axis: strand(0),
    };
  }

  type Bend = [first: Handle, last: Handle, front?: boolean];
  const bends: Bend[] = [
    [
      [-146, -4, 26, -39],
      [5, -120, -68, -18],
    ],
    [
      [-6, 128, -45, -24],
      [-115, 0, -33, 68],
    ],
    [[186, 0, -33, -51], [-184, 0, -11, -39], true],
    [
      [136, 0, 1, -67],
      [0, -120, 56, 0],
    ],
    [
      [0, 120, 61, 0],
      [134, 0, -17, 39],
    ],
    [
      [-187, 0, -18, 22],
      [190, 0, -42, 65],
    ],
  ];
  const arcs = marks.map((a, i) => arc(a, marks[(i + 1) % marks.length], ...bends[i]));
  const width = 1300;
  const height = 750;
  return { marks, arcs, width, height, box: `0 0 ${width} ${height}` };
}

export const desktop = geometry();
export type Geometry = typeof desktop;
