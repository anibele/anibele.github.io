const legacy = [
  // A terminal prompt, relational storage and a branching control flow.
  { x: 14, y: 136, path: 'M2 3h22v15H2z M6 8l4 3-4 3m7 0h6' },
  {
    x: 26,
    y: 296,
    path: 'M3 5a9 3 0 1 0 18 0 9 3 0 1 0-18 0v11c0 4 18 4 18 0V5 M3 10c0 4 18 4 18 0',
  },
  { x: 36, y: 90, path: 'M8 1h8v5H8z M12 6v5M4 15v-4h16v4 M1 15h6v5H1z M17 15h6v5h-6z' },
  { x: 22, y: 220, path: 'M8 2H5v5q0 3-4 3 4 0 4 3v5h3 M16 2h3v5q0 3 4 3-4 0-4 3v5h-3' },
  { x: 10, y: 354, path: 'M2 2h20v14H2z M5 5h14v8H5z M10 16v3m4-3v3M6 20h13' },
  { x: 34, y: 171, path: 'M2 2h20v6H2z M2 12h20v6H2z M5 5h2m2 0h2m-6 10h2m2 0h2' },
  {
    x: 19,
    y: 253,
    path: 'M6 4h13v13H6z M9 7h7v7H9z M9 1v3m7-3v3M9 17v4m7-4v4M2 8h4m-4 5h4m13-5h4m-4 5h4',
  },
  {
    x: 31,
    y: 115,
    path: 'M6 5v12m2-5q9 0 9-7 M6 1a2 2 0 1 0 .1 0 M6 17a2 2 0 1 0 .1 0 M17 1a2 2 0 1 0 .1 0',
  },
];
const future = [
  // A weighted network, a vector field and successive inference layers.
  {
    x: 995,
    y: 108,
    path: 'M2 3l12 8L2 19m0-16 0 16m12-8 9-6m-9 6 9 7 M12 11a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  },
  { x: 985, y: 306, path: 'M2 17l5-4m-3 0h3v3 M10 13l6-7m-4 1 4-1v4 M18 18l5-8m-4 2 4-2v4' },
  { x: 1004, y: 155, path: 'M2 6l10-5 10 5-10 5z M2 11l10 5 10-5 M2 16l10 5 10-5' },
  { x: 1000, y: 216, path: 'M4 6h16l3 6-4 6H6l-4-6z M9 11h2m4 0h2 M12 6V2h4' },
  { x: 984, y: 342, path: 'M2 3h19v11H9l-5 4v-4H2z M6 7l3 2-3 2m6 0h5' },
  {
    x: 999,
    y: 185,
    path: 'M2 7h3m-4 4h4m-2 4h3 M11 4q0 5-5 7 5 1 5 7 1-6 6-7-5-2-6-7z M19 1q0 3-3 4 3 1 3 4 1-3 4-4-3-1-4-4z',
  },
  { x: 987, y: 267, path: 'M2 3h5l6 7h8M2 17h5l6-7M5 10h5m5 3 4 4h4 M12 8l2 2-2 2-2-2z' },
  { x: 1001, y: 80, path: 'M2 3h7v5H2z M16 3h7v5h-7z M9 15h7v5H9z M5 8v3l6 4m9-7v3l-6 4M9 5h7' },
];

export function JanusFragments() {
  return (
    <svg className="janus-fragments" viewBox="0 0 1040 496" aria-hidden="true" focusable="false">
      {[legacy, future].map((side, index) =>
        side.map(({ x, y, path }, i) => (
          <g key={path} transform={`translate(${x} ${y})`}>
            <path
              d={path}
              className={index === 0 ? 'legacy-fragment' : 'future-fragment'}
              style={{ animationDelay: `-${index === 0 ? 1 + i * 1.75 : 0.6 + i * 2.125}s` }}
            />
          </g>
        )),
      )}
    </svg>
  );
}
