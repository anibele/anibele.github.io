const center = 450;
const outerRadius = 425;
const innerRadius = 134;
const thickness = 30;
const halfGap = 7.5;
// A small overlap beneath the cap prevents a transparent antialias seam at a shared edge.
const capJoin = -0.75;
export const ringViewBox = { width: 900, height: 780 };
const projection = { offset: 8, tilt: 0.84 };
export const ringProjection = `translate(0 ${projection.offset}) scale(1 ${projection.tilt})`;

const radians = (angle: number) => (angle * Math.PI) / 180;
const degrees = (angle: number) => (angle * 180) / Math.PI;

function point(angle: number, radius: number, depth = 0) {
  return [
    center + Math.cos(radians(angle)) * radius,
    center + Math.sin(radians(angle)) * radius + depth,
  ];
}

function arcTo(angle: number, radius: number, depth = 0, clockwise = true) {
  return `A ${radius} ${radius} 0 0 ${clockwise ? 1 : 0} ${point(angle, radius, depth).join(' ')}`;
}

function circleBand(start: number, end: number, radius: number) {
  return `M ${point(start, radius, capJoin).join(' ')} ${arcTo(end, radius, capJoin)} L ${point(end, radius, thickness).join(' ')} ${arcTo(start, radius, thickness, false)} Z`;
}

function radialWall(innerAngle: number, outerAngle: number) {
  const corners = [
    point(innerAngle, innerRadius, capJoin),
    point(outerAngle, outerRadius, capJoin),
    point(outerAngle, outerRadius, thickness),
    point(innerAngle, innerRadius, thickness),
  ];
  return `M ${corners.map((corner) => corner.join(' ')).join(' L ')} Z`;
}

// Top-centre anchors inside the projected caps (900 × 780). The upper
// pair widens towards the seam, the lower pair narrows towards the rim.
const labelAnchors = [
  [450, 51],
  [701, 151],
  [705, 415],
  [450, 524],
  [195, 415],
  [199, 151],
] as const;

function sector(index: number) {
  const [labelX, labelY] = labelAnchors[index];
  const angle = -90 + index * 60;
  const start = angle - 30;
  const end = angle + 30;
  const [x, y] = point(angle, 282);
  // Offset the two radial planes, instead of widening the gap with the radius.
  const edges = (radius: number) => {
    const inset = degrees(Math.asin(halfGap / radius));
    return [start + inset, end - inset];
  };
  const [outerStart, outerEnd] = edges(outerRadius);
  const [innerStart, innerEnd] = edges(innerRadius);

  // The projection looks from positive y. Curved walls change visibility at the horizontal
  // tangencies, so a sector that crosses either tangency contributes only its visible arc.
  const walls = (
    [
      ['outer', outerRadius, outerStart, outerEnd],
      ['inner', innerRadius, innerStart, innerEnd],
    ] as const
  ).map(([kind, radius, from, to]) => {
    const cuts = [from, ...[-180, 0, 180].filter((cut) => cut > from && cut < to), to];
    const visibleIndex = cuts
      .slice(1)
      .findIndex(
        (finish, i) => Math.sin(radians((cuts[i] + finish) / 2)) > 0 === (kind === 'outer'),
      );
    return {
      kind,
      path:
        visibleIndex >= 0
          ? circleBand(cuts[visibleIndex], cuts[visibleIndex + 1], radius)
          : circleBand(from, to, radius),
      visible: visibleIndex >= 0,
    };
  });

  return {
    x: (x / ringViewBox.width) * 100,
    y: ((projection.offset + y * projection.tilt) / ringViewBox.height) * 100,
    labelX: (labelX / ringViewBox.width) * 100,
    labelY: (labelY / ringViewBox.height) * 100,
    radialX: (x - center) / 282,
    radialY: ((y - center) / 282) * projection.tilt,
    order: Math.round(y),
    walls: [
      ...walls,
      {
        kind: 'start',
        path: radialWall(innerStart, outerStart),
        visible: Math.cos(radians(start)) < 0,
      },
      { kind: 'end', path: radialWall(innerEnd, outerEnd), visible: Math.cos(radians(end)) > 0 },
    ] as const,
    face: `M ${point(outerStart, outerRadius).join(' ')} ${arcTo(outerEnd, outerRadius)} L ${point(innerEnd, innerRadius).join(' ')} ${arcTo(innerStart, innerRadius, 0, false)} Z`,
    sweep: `M ${point(outerStart - 7, 280).join(' ')} ${arcTo(outerEnd + 7, 280)}`,
    shadowTransform: `translate(0 ${thickness})`,
  };
}

export const ringSegments = Array.from({ length: 6 }, (_, index) => sector(index));
