import type { Photo } from '../content/media';

export function Picture({
  item,
  alt,
  sizes = '(max-width: 760px) 92vw, 520px',
}: {
  item: Photo;
  alt: string;
  sizes?: string;
}) {
  return (
    <img
      src={item.src}
      srcSet={item.smallSrc + ' ' + item.smallWidth + 'w, ' + item.src + ' ' + item.width + 'w'}
      sizes={sizes}
      width={item.width}
      height={item.height}
      loading="lazy"
      decoding="async"
      alt={alt}
    />
  );
}
