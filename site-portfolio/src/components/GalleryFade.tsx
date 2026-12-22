import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';

// Keep the last decoded surface under the incoming surface, including during rapid selections.
export function GalleryFade({
  index,
  render,
}: {
  index: number;
  render: (index: number, active: boolean) => ReactNode;
}) {
  const [base, setBase] = useState(index);
  const [decoded, setDecoded] = useState<number | null>(null);
  const incoming = useRef<HTMLDivElement>(null);
  // Finish a visible blend before presenting the latest request. Pending decodes can be cancelled.
  const next = decoded ?? index;
  useLayoutEffect(() => {
    if (decoded === null) return;
    const timer = window.setTimeout(
      () => {
        setBase(decoded);
        setDecoded(null);
      },
      matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 300,
    );
    return () => window.clearTimeout(timer);
  }, [decoded]);
  useLayoutEffect(() => {
    if (base === index || decoded !== null) return;
    const image = incoming.current?.querySelector('img');
    if (!image) return;
    let active = true;
    async function reveal() {
      try {
        await image!.decode();
      } catch {
        return;
      }
      if (!active) return;
      setDecoded(index);
    }
    if (image.complete) void reveal();
    else image.addEventListener('load', reveal, { once: true });
    return () => {
      active = false;
      image.removeEventListener('load', reveal);
    };
  }, [index, base, decoded]);
  return (
    <>
      {(base === next ? [base] : [base, next]).map((i) => (
        <div
          key={i}
          ref={i !== base ? incoming : undefined}
          className="gallery-layer"
          aria-hidden={i !== index}
          data-visible={i === base || decoded === i}
        >
          {render(i, i === index)}
        </div>
      ))}
    </>
  );
}
