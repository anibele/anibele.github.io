import { useEffect, useRef } from 'react';

// The two parts enter independently on short screens. Pausing a CSS animation keeps
// its current time, including the completed state of a one-shot stroke.
function useEntrance() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const frame = ref.current;
    if (!frame || !window.IntersectionObserver) return;
    const parts = frame.querySelectorAll<SVGSVGElement>('svg');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduced.matches) return;
    const visible = new Set<Element>();
    function sync() {
      for (const part of parts)
        part.toggleAttribute('data-moving', !document.hidden && visible.has(part));
    }
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      sync();
    });
    const stop = () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      reduced.removeEventListener('change', stop);
      frame.removeAttribute('data-animate');
      parts.forEach((part) => part.removeAttribute('data-moving'));
    };
    frame.setAttribute('data-animate', '');
    parts.forEach((part) => observer.observe(part));
    document.addEventListener('visibilitychange', sync);
    reduced.addEventListener('change', stop);
    return stop;
  }, []);
  return ref;
}

// In the original 1536 × 1024 coordinates. Each facet samples the same marble
// a little further to the right, never the older profile on the left.
const facets = [
  {
    shift: 132,
    d: 'M696 106l27 -21 -6 31z M726 134l27 -13 -8 43z M705 169l23 8 -19 23z M710 233l35 -40 6 31z M735 258l24 -22 -5 48z M696 302l24 -35 5 29z M735 342l25 -26 -13 43z M712 392l34 -18 -22 40z M746 437l16 -39 5 21z M693 473l29 -25 -11 37z M729 495l14 -21 5 29z M683 544l29 -36 -3 26z M721 558l20 -9 -18 33z M676 623l26 -37 10 13z M702 641l32 -29 -11 40z',
  },
  {
    shift: 224,
    d: 'M654 121l20 -19 -3 24z M679 151l8 19 -17 1z M631 192l28 -11 -11 24z M674 214l17 -15 -2 31z M634 254l10 -20 15 8z M665 268l23 -16 -4 12z M686 328l15 -10 -2 21z M640 364l33 -21 -18 29z M695 363l12 -7 -1 24z M647 438l19 -31 5 15z M672 460l16 -24 1 21z M613 497l29 -21 -13 21z M654 532l15 -31 10 9z M635 578l28 -20 -9 22z M665 665l14 -24 1 13z',
  },
  {
    shift: 304,
    d: 'M610 151l6 11 -9 -3z M568 222l19 -11 -5 15z M618 281l8 15 -12 -4z M548 308l8 -14 4 10z M588 349l23 -19 -6 20z M512 410l11 -13 -3 18z M605 392l11 -8 -3 15z M570 464l15 -14 -4 17z M593 521l12 -6 -2 13z M536 543l11 -13 -2 12z M609 600l12 -21 7 11z',
  },
];

function YoungJanus() {
  return (
    <svg className="closing-stone" viewBox="440 -12 880 870" aria-hidden="true" focusable="false">
      <defs>
        <image id="closing-marble" href="/janus-base.webp" width="1536" height="1024" />
        <radialGradient
          id="closing-edge"
          gradientUnits="userSpaceOnUse"
          cx="1100"
          cy="325"
          r="400"
          gradientTransform="translate(0 -325) scale(1 2)"
        >
          <stop offset=".6" stopColor="white" />
          <stop offset=".76" stopColor="#ebebeb" />
          <stop offset=".84" stopColor="#767676" />
          <stop offset=".91" stopColor="black" />
        </radialGradient>
        <mask
          id="closing-profile"
          maskUnits="userSpaceOnUse"
          x="640"
          y="0"
          width="650"
          height="880"
        >
          <rect x="640" width="650" height="880" fill="url(#closing-edge)" />
          <path
            fill="black"
            d="M697 131l85 6 -67 24z M724 211l37 -44 9 14z M702 256l68 -27 -27 42z M729 301l51 -28 -15 33z M712 335l63 -17 -29 44z M721 436l63 -73 -9 39z M731 464l53 -41 -40 66z M706 517l61 -32 -23 47z M692 603l86 -55 -33 45z M732 659l53 -49 -11 30z"
          />
        </mask>
        <mask
          id="closing-alpha"
          maskUnits="userSpaceOnUse"
          x="640"
          y="0"
          width="650"
          height="880"
          style={{ maskType: 'alpha' }}
        >
          <use href="#closing-marble" />
        </mask>
        <linearGradient
          id="closing-light"
          gradientUnits="userSpaceOnUse"
          x1="741"
          y1="502"
          x2="1190"
          y2="300"
        >
          <stop stopColor="var(--stone-back)" />
          <stop offset=".42" stopColor="var(--stone-mid)" />
          <stop offset=".78" stopColor="var(--stone-high)" />
          <stop offset="1" stopColor="var(--stone-rim)" />
        </linearGradient>
        <radialGradient
          id="closing-sheen"
          gradientUnits="userSpaceOnUse"
          cx="1182"
          cy="295"
          r="367"
        >
          <stop stopColor="#abd9ff" stopOpacity=".32" />
          <stop offset=".52" stopColor="#7eb7ec" stopOpacity=".15" />
          <stop offset="1" stopColor="#619ac9" stopOpacity="0" />
        </radialGradient>
        {facets.map(({ d, shift }) => (
          <clipPath key={shift} id={'closing-cut-' + shift}>
            <path d={d} />
          </clipPath>
        ))}
      </defs>
      <g className="closing-portrait" mask="url(#closing-profile)">
        <use href="#closing-marble" className="closing-rock" />

        <rect
          mask="url(#closing-alpha)"
          className="closing-tone"
          x="640"
          width="650"
          height="880"
          fill="url(#closing-light)"
        />
        <rect
          mask="url(#closing-alpha)"
          className="closing-sheen"
          x="640"
          width="650"
          height="880"
          fill="url(#closing-sheen)"
        />
      </g>
      {facets.map(({ shift, d }) => (
        <g key={shift} className="closing-flakes">
          <g clipPath={'url(#closing-cut-' + shift + ')'}>
            <use href="#closing-marble" x={-shift} className="closing-rock" />
            <path d={d} fill="var(--stone-mid)" opacity=".45" />
          </g>
          <path d={d} fill="none" stroke="var(--stone-rim)" strokeWidth="1.25" opacity=".7" />
        </g>
      ))}
    </svg>
  );
}

// Original pen strokes in writing order. The t bar and the i dot are separate
// gestures, as is the final hairline that returns from the last e.
function Signature() {
  return (
    <svg
      className="closing-signature"
      viewBox="0 0 408 109"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <g transform="rotate(-5 203 56)">
        <path
          pathLength="1"
          d="M48 35C66 20 62 7 44 16C24 26 2 64 14 69C24 74 46 52 53 42C51 56 26 91 17 85C10 79 32 55 65 45"
        />
        <path
          pathLength="1"
          d="M55 61Q66 52 72 44C50 80 76 64 86 44C76 64 79 69 91 56L103 42C99 56 108 60 97 65Q90 67 91 61Q101 70 123 39L135 20C121 45 105 83 134 55C149 37 156 42 153 48C150 38 128 58 135 64C140 69 153 49 156 45C143 69 159 66 168 48C171 41 164 43 165 51Q158 79 178 55C193 34 175 39 183 53Q190 61 201 48C192 36 180 65 191 65C201 65 211 42 201 44C195 47 200 65 222 48"
        />
        <path pathLength="1" strokeWidth="1.65" d="M104 41Q129 36 146 36" />
        <path
          pathLength="1"
          d="M201 77C228 60 266 1 267 16C267 25 243 83 259 69M219 57Q244 50 277 46"
        />
        <path
          pathLength="1"
          d="M264 61L277 45L267 64C291 33 297 39 285 58C277 72 301 55 306 44C284 81 316 60 335 21C343 1 319 28 311 58C309 72 327 61 329 48Q330 40 320 50Q328 68 347 48C353 37 337 41 334 55C330 77 369 49 378 18C382 1 357 39 355 59C354 70 368 56 375 49C385 36 368 39 366 56C365 74 388 51 399 48"
        />
        <path pathLength="1" strokeWidth="3.3" d="M310 35l1.5 -2" />
        <path pathLength="1" strokeWidth="1.25" d="M384 71C346 65 231 74 144 88Q119 93 166 88" />
      </g>
    </svg>
  );
}

export function JanusClosing({ label }: { label: string }) {
  const ref = useEntrance();
  return (
    <div className="closing-art" ref={ref} role="img" aria-label={label}>
      <YoungJanus />
      <Signature />
    </div>
  );
}
