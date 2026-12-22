import { useRef, useEffect, type RefObject } from 'react';
import {
  Tablet,
  ChefHat,
  ReceiptText,
  ChartNoAxesCombined,
  RotateCcw,
  Pizza,
  CupSoda,
  Citrus,
  Wheat,
} from 'lucide-react';
import { kitchenQueues, orders } from '../content/mauaQueue';
import type { MauaCopy } from '../content/maua';

const queues = kitchenQueues(orders, 35);
const symbols = [Tablet, ChefHat, ReceiptText, ChartNoAxesCombined];

function useEntrance(ref: RefObject<HTMLElement | null>, start?: (el: HTMLElement) => void) {
  useEffect(() => {
    const el = ref.current!;
    if (!window.IntersectionObserver) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.intersectionRatio >= 0.15)) return;
        observer.disconnect();
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
          el.dataset.entered = '';
          start?.(el);
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, start]);
}

export function Journey({ c }: { c: MauaCopy }) {
  const ref = useRef<HTMLOListElement>(null);
  useEntrance(ref);
  return (
    <ol className="ma-road" ref={ref}>
      {symbols.map((Icon, i) => (
        <li key={i}>
          <Icon aria-hidden="true" />
          <small>0{i + 1}</small>
          {c.roles[i]}
        </li>
      ))}
    </ol>
  );
}

function arrival(panel: HTMLElement) {
  panel.getAnimations({ subtree: true }).forEach((a) => a.cancel());
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const first = panel.querySelector<HTMLElement>('.ma-lane [data-table="1"]')!;
  const second = panel.querySelector<HTMLElement>('.ma-lane [data-table="2"]')!;
  const dy = second.getBoundingClientRect().top - first.getBoundingClientRect().top;
  const easing = 'cubic-bezier(.21,.76,.28,1)';
  first.animate([{ transform: 'translateY(' + dy + 'px)' }, { transform: 'none' }], {
    delay: 1670,
    duration: 730,
    fill: 'backwards',
    easing,
  });
  function appear(selector: string, delay: number, duration: number, slide = 0) {
    panel.querySelectorAll(selector).forEach((el) =>
      el.animate(
        [
          { opacity: 0, transform: 'translateY(' + slide + 'px)' },
          { opacity: 1, transform: 'none' },
        ],
        { delay, duration, fill: 'backwards', easing },
      ),
    );
  }
  panel
    .querySelector('.ma-first')!
    .animate([{ opacity: 1 }, { opacity: 0 }], { delay: 1290, duration: 180, fill: 'backwards' });
  appear('.ma-second', 1470, 370);
  appear('[data-table="2"]', 2020, 740, -6);
  appear('.ma-verdict', 2890, 720, 6);
}

export function Kitchen({ c }: { c: MauaCopy }) {
  const ref = useRef<HTMLDivElement>(null);
  useEntrance(ref, arrival);
  return (
    <div className="ma-board" ref={ref}>
      <div className="ma-clock">
        <strong>KDS / {c.remaining}</strong>
        <div>
          <span aria-hidden="true" className="ma-first">
            {c.arrival[0]}
          </span>
          <span className="ma-second">{c.arrival[1]}</span>
        </div>
      </div>
      <div className="ma-queues">
        {queues.map((lane, i) => (
          <div className="ma-lane" key={i}>
            <h3>{c.lanes[i]}</h3>
            <span>{c.limits[i]}</span>
            <ol>
              {lane.map((card) => (
                <li key={card.table} data-table={card.table}>
                  <strong>
                    {c.roles[0]} 0{card.table}
                  </strong>
                  {card.lines.map((line) => {
                    const Icon = line.name.startsWith('Pizza')
                      ? Pizza
                      : line.name.startsWith('Pão')
                        ? Wheat
                        : line.name.startsWith('Suco')
                          ? Citrus
                          : CupSoda;
                    return (
                      <div key={line.name}>
                        <Icon size={16} aria-hidden="true" />
                        <span>{line.name}</span>
                        <b>{line.left} min</b>
                      </div>
                    );
                  })}
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
      <div className="ma-bottom">
        <p className="ma-verdict">{c.outcome}</p>
        <button type="button" onClick={() => arrival(ref.current!)}>
          <RotateCcw size={16} />
          {c.again}
        </button>
      </div>
    </div>
  );
}

const stacks = [
  [
    ['React', 'react'],
    ['TypeScript', 'typescript'],
    ['TanStack React Query', 'reactquery'],
    ['Axios', 'axios'],
    ['Vite', 'vitejs'],
  ],
  [
    ['Java', 'java'],
    ['Spring Boot', 'springboot'],
    ['Spring Security', 'springsecurity'],
    ['JPA · Hibernate', 'hibernate'],
  ],
  [['MySQL', 'mysql']],
];
function Connector() {
  return (
    <svg className="ma-wire" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">
      {[8, 19, 30, 41, 52].map((y) => (
        <path key={y} d={'M0 30 C35 ' + y + ' 65 ' + y + ' 100 30'} />
      ))}
      <circle cx="0" cy="30" r="3" fill="currentColor" />
      <circle cx="100" cy="30" r="3" fill="currentColor" />
      <path className="ma-signal" pathLength={100} d="M0 30 H100" />
      <path className="ma-return" pathLength={100} d="M100 30 H0" />
    </svg>
  );
}
export function MauaArchitecture({ c }: { c: MauaCopy }) {
  const ref = useRef<HTMLDivElement>(null);
  useEntrance(ref);
  return (
    <div ref={ref} className="ma-flow">
      <div className="ma-layers">
        {stacks.map((stack, i) => (
          <div key={i}>
            <h3>{c.layers[i]}</h3>
            <ul>
              {stack.map(([name, icon]) => (
                <li key={icon}>
                  <img width="28" height="28" src={'/logos/' + icon + '.svg'} alt="" />
                  {name}
                </li>
              ))}
            </ul>
            <p>{c.layerText[i]}</p>
            {i < 2 && <Connector />}
          </div>
        ))}
      </div>
      <ol>
        {c.steps.map((step, i) => (
          <li key={step} style={{ animationDelay: i * 0.65 + 's' }}>
            <b>0{i + 1}</b>
            {step}
          </li>
        ))}
      </ol>
      <p>
        <code>GET /pedidos/cozinha</code> · {c.poll}
      </p>
    </div>
  );
}
