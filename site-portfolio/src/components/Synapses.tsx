import { memo, useLayoutEffect, useRef } from 'react';
import { project, tile } from './synapseOrbit';
import { observeFormation } from './synapseFormation';
import { desktop } from './synapsePaths';
import { phases } from './synapseTopology';
import { TechnologyRepertoire } from './TechnologyRepertoire';
import { atlas } from '../content/atlas';
import type { Language } from '../i18n';
import '../styles/synapses.css';

type Titles = (typeof atlas)['pt']['ecosystem']['phases'];
function desktopScene(titles: Titles) {
  const { width, height, box, marks, arcs } = desktop;
  const prefix = 'synapse-desktop-';
  const paint = (key: string) => 'url(#' + prefix + key + ')';
  return (
    <div
      className="synapse-scene synapse-desktop"
      role="img"
      aria-label={marks
        .map((m) => titles[m.id] + ': ' + m.brands.map((b) => b.name).join(', '))
        .join('; ')}
    >
      <svg className="synapse-fibres" viewBox={box} aria-hidden="true">
        <defs>
          {['blue', 'green'].map((tone) => (
            <g key={tone}>
              <radialGradient id={prefix + tone}>
                <stop stopColor={'var(--' + tone + ')'} stopOpacity=".45" />
                <stop offset=".52" stopColor={'var(--' + tone + ')'} stopOpacity=".13" />
                <stop offset="1" stopColor={'var(--' + tone + ')'} stopOpacity="0" />
              </radialGradient>
              <linearGradient id={prefix + tone + '-edge'} x2=".65" y2="1">
                <stop stopColor="var(--spark)" />
                <stop offset=".34" stopColor={'var(--' + tone + ')'} />
                <stop offset=".66" stopColor="var(--shade)" stopOpacity=".45" />
                <stop offset="1" stopColor={'var(--' + tone + ')'} />
              </linearGradient>
            </g>
          ))}
          <radialGradient id={prefix + 'lens'} cx=".32" cy=".23" r=".8">
            <stop stopColor="var(--lens-top)" />
            <stop offset=".46" stopColor="var(--lens-middle)" />
            <stop offset=".91" stopColor="var(--lens-end)" />
            <stop offset="1" stopColor="var(--shade)" />
          </radialGradient>
          <radialGradient id={prefix + 'reflection'} cx=".35" cy=".12" r=".68">
            <stop stopColor="#ffffff" stopOpacity=".28" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={prefix + 'seat'}>
            <stop stopColor="var(--bg)" />
            <stop offset=".76" stopColor="var(--bg)" stopOpacity=".93" />
            <stop offset="1" stopColor="var(--bg)" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={prefix + 'rim-light'}>
            <stop stopColor="var(--rim)" stopOpacity=".64" />
            <stop offset=".4" stopColor="var(--rim)" stopOpacity=".36" />
            <stop offset=".75" stopColor="var(--bg)" stopOpacity=".82" />
            <stop offset="1" stopColor="var(--bg)" stopOpacity="0" />
          </radialGradient>
          {arcs.map(({ id, a, b, axis, front }) => (
            <g key={id}>
              <linearGradient
                id={prefix + id}
                gradientUnits="userSpaceOnUse"
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
              >
                <stop stopColor={'var(--' + a.tone + ')'} />
                <stop offset=".26" stopColor={front ? 'var(--silver)' : 'var(--shade)'} />
                <stop offset=".48" stopColor={front ? 'var(--spark)' : 'var(--silver)'} />
                <stop offset=".73" stopColor={'var(--' + b.tone + ')'} />
                <stop offset="1" stopColor="var(--silver)" />
              </linearGradient>
              {front && (
                <linearGradient
                  id={prefix + 'crossing'}
                  gradientUnits="userSpaceOnUse"
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                >
                  <stop offset=".30" stopColor="var(--bg)" stopOpacity="0" />
                  <stop offset=".45" stopColor="var(--bg)" stopOpacity=".96" />
                  <stop offset=".55" stopColor="var(--bg)" stopOpacity=".96" />
                  <stop offset=".70" stopColor="var(--bg)" stopOpacity="0" />
                </linearGradient>
              )}
              <path id={prefix + id + '-axis'} fill="none" d={axis} pathLength="1" />
            </g>
          ))}
        </defs>
        <g fill="none" strokeLinecap="round">
          {[...arcs]
            .sort((a, b) => Number(a.front) - Number(b.front))
            .map(({ id, front, layers, halo, points }) => (
              <g key={id} data-bundle={id} stroke={paint(id)}>
                {front &&
                  [1.35, 1.16, 0.98, 0.8].map((factor) => (
                    <use
                      key={factor}
                      href={'#' + prefix + id + '-axis'}
                      stroke={paint('crossing')}
                      strokeWidth={factor * 85}
                      opacity=".52"
                    />
                  ))}
                {halo.map((d, i) => (
                  <path
                    key={'outer' + i}
                    d={d}
                    pathLength={1}
                    stroke={i === 0 ? 'var(--alloy)' : 'var(--silver)'}
                    opacity=".64"
                    strokeWidth=".85"
                  />
                ))}

                <use
                  href={'#' + prefix + id + '-axis'}
                  strokeWidth={front ? 16 : 10}
                  opacity=".09"
                />
                {layers.map((layer, index) => (
                  <g key={index} data-growth={index}>
                    {layer.map(({ d, width, opacity }, i) => (
                      <path key={i} pathLength={1} d={d} strokeWidth={width} opacity={opacity} />
                    ))}
                  </g>
                ))}
                {points.map((point, i) => (
                  <g
                    key={'pin' + i}
                    data-pin={i}
                    stroke="none"
                    fill={i === 0 ? 'var(--alloy)' : 'var(--spark)'}
                  >
                    <circle {...point} r={i === 0 ? 6 : 5} opacity=".17" />
                    <circle {...point} r={i === 0 ? 2.55 : 1.9} />
                  </g>
                ))}
              </g>
            ))}
        </g>
        {marks.map(({ id, orbit: { radius, minor, roll }, x, y, tone }) => {
          const edge = paint(tone + '-edge');
          return (
            <g
              key={id}
              data-track={id}
              transform={`translate(${x} ${y}) rotate(${roll})`}
              fill="none"
              stroke={edge}
              strokeLinecap="round"
            >
              <path
                d={`M${-radius} 0 A${radius} ${minor} 0 0 1 ${radius} 0`}
                opacity=".59"
                strokeWidth="1"
                pathLength="1"
              />
              <path
                d={`M${-radius} 0 A${radius} ${minor} 0 0 0 ${radius} 0`}
                opacity=".86"
                strokeWidth="1.45"
                pathLength="1"
              />
            </g>
          );
        })}
      </svg>
      <div className="synapse-orbits">
        <svg viewBox={box} aria-hidden="true" className="synapse-cores">
          <g data-layer="marks" textAnchor="middle">
            {marks.map(({ id, x, y, r, orbit, order, tone }) => {
              const lines = phaseLines(titles[id]);
              const { roll } = orbit;
              const edge = paint(tone + '-edge');
              return (
                <g key={id} data-phase={id} transform={`translate(${x} ${y})`}>
                  <circle r={r * 1.75} fill={paint(tone)} opacity=".47" />
                  <ellipse
                    transform={`rotate(${roll})`}
                    rx={r * 1.28}
                    ry={r * 0.91}
                    stroke={edge}
                    fill="none"
                    opacity=".6"
                  />
                  <circle r={r + 2} fill="var(--bg)" />
                  <circle r={r} fill={paint('lens')} stroke={edge} strokeWidth="1.35" />
                  <ellipse
                    cx={-r * 0.11}
                    cy={-r * 0.42}
                    rx={r * 0.74}
                    ry={r * 0.53}
                    fill={paint('reflection')}
                  />
                  <circle r={r - 3} fill="none" stroke={edge} opacity=".31" strokeWidth=".85" />
                  <g transform={`rotate(${roll})`} fill="none">
                    <path
                      d={`M${-1.28 * r} 0 A${1.28 * r} ${0.91 * r} 0 0 0 ${1.28 * r} 0`}
                      stroke={edge}
                      opacity=".86"
                      strokeWidth="1.15"
                    />
                    <ellipse
                      rx={r * 1.28}
                      ry={r * 0.91}
                      stroke="var(--alloy)"
                      strokeWidth="1.8"
                      pathLength="100"
                      strokeDasharray="4 46"
                    />
                  </g>
                  <text
                    className="synapse-order"
                    dy=".34em"
                    y={lines.length === 2 ? -18 : -13}
                    fill={'var(--' + tone + ')'}
                  >
                    {order}
                  </text>
                  <text className="synapse-title" y={lines.length === 2 ? 10 : 19}>
                    {lines.map((line, i) => (
                      <tspan key={i} x="0" dy={i ? '1.05em' : 0}>
                        {line}
                      </tspan>
                    ))}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
        {marks.flatMap((mark) =>
          mark.brands.map(({ name, logo, size, lines, azimuth }) => {
            const cy = lines.length > 1 ? -16 : -9;
            return (
              <span
                key={name}
                data-orbit={mark.id}
                data-brand={logo}
                style={{
                  width: (100 * tile.width) / width + '%',
                  height: (100 * tile.height) / height + '%',
                  ...project(mark, azimuth),
                }}
              >
                <svg
                  aria-hidden="true"
                  viewBox={`${-tile.width / 2} ${-tile.height / 2} ${tile.width} ${tile.height}`}
                  textAnchor="middle"
                >
                  <ellipse
                    cy={cy}
                    rx={size * 0.88}
                    ry={size * 0.88}
                    fill={paint(
                      ['mysql', 'bash', 'linux', 'java', 'axios'].includes(logo)
                        ? 'rim-light'
                        : 'seat',
                    )}
                  />
                  <image
                    href={'/logos/' + logo + '.svg'}
                    width={size}
                    height={size}
                    x={-size / 2}
                    y={cy - size / 2}
                  />
                  <text y={lines.length > 1 ? 18 : 26}>
                    {lines.map((line, i) => (
                      <tspan key={i} x="0" dy={i ? '1.03em' : 0}>
                        {line}
                      </tspan>
                    ))}
                  </text>
                </svg>
              </span>
            );
          }),
        )}
      </div>
    </div>
  );
}

function phaseLines(name: string) {
  const words = name.split(' ');
  return words.length < 3 ? [name] : [words.slice(0, -1).join(' '), words.at(-1)];
}

const Scene = memo(function Scene({ lang }: { lang: Language }) {
  const titles = atlas[lang].ecosystem.phases;
  return (
    <>
      {desktopScene(titles)}
      <ol className="synapse-scene synapse-mobile" role="list">
        {phases.map(({ id, brands, tone }, index) => (
          <li key={id} data-tone={tone}>
            {index < phases.length - 1 && (
              <svg
                className="phase-thread"
                viewBox="0 0 44 100"
                preserveAspectRatio="none"
                aria-hidden="true"
                fill="none"
              >
                <g className="phase-strands" stroke="currentColor">
                  <path pathLength="1" d="M22 0C-5 44 48 54 22 100" opacity=".46" />
                  <path pathLength="1" d="M22 0C49 44 -4 54 22 100" opacity=".4" />
                  <path
                    pathLength="1"
                    d="M22 0C8 32 35 65 22 100"
                    stroke="var(--silver)"
                    opacity=".8"
                  />
                  <path pathLength="1" d="M22 0C36 32 9 65 22 100" opacity=".64" />
                  <path pathLength="1" d="M22 0V100" strokeWidth="1.5" opacity=".7" />
                </g>
                <path
                  className="phase-pulse"
                  pathLength="1"
                  d="M22 0V100"
                  stroke="var(--spark)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray=".14 1.1"
                  opacity="0"
                />
              </svg>
            )}
            <div className="phase-caption">
              <span className="phase-number">
                {String(index + 1).padStart(2, '0')}
                <span className="phase-glint" aria-hidden="true" />
              </span>
              <h4>{titles[id]}</h4>
            </div>
            <div className="phase-brands">
              {brands.map(({ name, logo, size }) => (
                <img
                  key={logo}
                  src={'/logos/' + logo + '.svg'}
                  alt={name}
                  title={name}
                  width={size}
                  height={size}
                  loading="lazy"
                />
              ))}
            </div>
          </li>
        ))}
      </ol>
    </>
  );
});

export function Synapses({ lang }: { lang: Language }) {
  const t = atlas[lang];
  const frame = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (frame.current) return observeFormation(frame.current);
  }, []);
  return (
    <div className="atlas-block synapses" id="technology-ecosystem">
      <h3>{t.techTitle}</h3>
      <p className="synapse-intro">{t.ecosystem.intro}</p>
      <div ref={frame} className="synapse-art">
        <div className="synapse-stage" role="group" aria-label={t.ecosystem.cycle}>
          <Scene lang={lang} />
        </div>
        <button id="synapse-keys" type="button" hidden>
          <span>{t.ecosystem.pause}</span>
          <span>{t.ecosystem.resume}</span>
        </button>
      </div>
      <TechnologyRepertoire lang={lang} />
    </div>
  );
}
