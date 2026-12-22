import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Copy } from '../i18n';

export function ThumbnailStrip({
  selected,
  children,
  labels,
}: {
  selected: number;
  children: ReactNode;
  labels: Copy['showMedia'];
}) {
  const row = useRef<HTMLDivElement>(null);
  const indicator = useRef<HTMLSpanElement>(null);
  const previous = useRef(selected);
  const id = useId();
  const [edges, setEdges] = useState({ back: false, forward: false });
  useLayoutEffect(() => {
    const el = row.current!;
    function measure() {
      const back = el.scrollLeft > 1,
        forward = el.scrollWidth - el.clientWidth - el.scrollLeft > 1;
      setEdges((last) =>
        last.back === back && last.forward === forward ? last : { back, forward },
      );
    }
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    for (const item of el.children) observer.observe(item);
    el.addEventListener('scroll', measure, { passive: true });
    measure();
    return () => {
      observer.disconnect();
      el.removeEventListener('scroll', measure);
    };
  }, [children]);
  useLayoutEffect(() => {
    const el = row.current!,
      item = el.children[selected];
    if (!item) return;
    const marker = indicator.current!;
    const wrap = selected === 0 && previous.current === el.querySelectorAll('button').length - 1;
    previous.current = selected;
    function position(animate: boolean) {
      const target = item as HTMLElement;
      marker.style.transitionDuration = animate ? '' : '0s';
      marker.style.width = target.offsetWidth + 'px';
      marker.style.height = target.offsetHeight + 'px';
      marker.style.transform = 'translateX(' + target.offsetLeft + 'px)';
    }
    position(!wrap);
    const observer = new ResizeObserver(() => position(!wrap));
    observer.observe(item);
    observer.observe(el);
    const view = el.getBoundingClientRect(),
      box = item.getBoundingClientRect();
    const gap = 4;
    const offset =
      box.left < view.left + gap
        ? box.left - view.left - gap
        : Math.max(0, box.right - view.right + gap);
    if (offset)
      el.scrollBy({
        left: offset,
        behavior:
          wrap || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      });
    return () => observer.disconnect();
  }, [selected]);
  function move(forward: boolean) {
    const el = row.current!;
    const first = el.firstElementChild!;
    const stride = first.getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap);
    const step = Math.max(1, Math.floor(el.clientWidth / stride)) * stride;
    el.scrollBy({
      left: forward ? step : -step,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }
  return (
    <div className="thumb-strip">
      <div id={id} className="show-thumbs" ref={row}>
        {children}
        <span ref={indicator} className="thumb-marker" aria-hidden="true" />
      </div>
      {(edges.back || edges.forward) && (
        <div className="thumb-controls">
          <button
            type="button"
            aria-label={labels.scrollBack}
            aria-controls={id}
            aria-disabled={!edges.back}
            onClick={() => edges.back && move(false)}
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            aria-label={labels.scrollForward}
            aria-controls={id}
            aria-disabled={!edges.forward}
            onClick={() => edges.forward && move(true)}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
