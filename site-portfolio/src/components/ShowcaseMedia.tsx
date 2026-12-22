import { dg7Review, dg7Films, reviewCopy, highlightIndices, libraryIndices } from '../content/dg7Review';
import { gabrielCopy, gabrielPreviews } from '../content/gabrielReview';
import { rooms } from '../content/pizzaClips';
import { GalleryFade } from './GalleryFade';
import { useGalleryCycle } from './useGalleryCycle';
import { ThumbnailStrip } from './ThumbnailStrip';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Maximize2, Play, X } from 'lucide-react';
import { media } from '../content/media';
import { projects, type CaseId } from '../content/projects';
import type { Copy } from '../i18n';
import { Picture } from './Gallery';
import { ShowcasePreview } from './ShowcasePreview';

const selection = { dg7: [1, 4, 2, 3], pizzaria: [0, 6, 4, 5, 1, 3] } as const;
type Props = { id: CaseId; t: Copy };
function useEnhanced() {
  const [ready, set] = useState(false);
  useEffect(
    () => set(typeof HTMLDialogElement !== 'undefined' && !!HTMLDialogElement.prototype.showModal),
    [],
  );
  return ready;
}
// Overlapping alternatives let the longest translation size the row at its actual width.
function StableText({ options, selected }: { options: ReactNode[]; selected: number }) {
  return (
    <span className="show-stable-text">
      {options.map((text, i) => (
        <span key={i} aria-hidden={i !== selected}>
          {text}
        </span>
      ))}
    </span>
  );
}
function MediaDialog({
  label,
  close,
  children,
  t,
  step,
  heading,
}: {
  label: string;
  close: () => void;
  children: ReactNode;
  t: Copy;
  heading?: ReactNode;
  step?: (offset: number) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!,
      opener = document.activeElement as HTMLElement | null;
    dialog.showModal();
    return () => {
      dialog.close();
      opener?.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      className="show-dialog"
      ref={ref}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onKeyDown={(e) => {
        if (step && ['ArrowRight', 'ArrowLeft'].includes(e.key)) {
          e.preventDefault();
          step(e.key === 'ArrowRight' ? 1 : -1);
        }
        if (e.key === 'Tab' && !e.currentTarget.querySelector('.expanded-preview')) {
          const buttons = e.currentTarget.querySelectorAll<HTMLButtonElement>('button');
          const first = buttons[0],
            last = buttons[buttons.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
          if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }}
    >
      <header>
        <strong>{heading ?? label}</strong>
        <button autoFocus onClick={close} aria-label={t.close}>
          <X size={20} />
        </button>
      </header>
      {children}
    </dialog>
  );
}
export function DemoAction({ id, t, onOpen }: Props & { onOpen: () => void }) {
  const ready = useEnhanced(),
    [open, setOpen] = useState(false),
    [index, setIndex] = useState(0),
    [duration, setDuration] = useState(0);
  const review = dg7Review && id === 'dg7';
  const words = reviewCopy(t);
  const descriptions = review ? libraryIndices.map(i => words.descriptions[i]) : t.cases[id].videos;
  const films = review ? libraryIndices.map(i => dg7Films[i]) : media[id].videos,
    film = films[index],
    names = review ? libraryIndices.map(i => words.names[i]) : t.showMedia.films[id];
  function select(i: number) {
    setIndex(i);
    setDuration(0);
  }
  if (!ready)
    return (
      <details className="show-files">
        <summary>{t.showMedia.watch}</summary>
        {films.map((f, i) => (
          <p key={f.id}>
            <a href={f.src}>{names[i]}</a> · {descriptions[i]}{' '}
            {id !== 'pizzaria' && f.demo && t.demo}
          </p>
        ))}
      </details>
    );
  return (
    <>
      <button
        className="show-link"
        onClick={() => {
          onOpen();
          select(0);
          setOpen(true);
        }}
      >
        <Play size={16} />
        {t.showMedia.watch}
      </button>
      {open && (
        <MediaDialog
          label={projects[id].title + ' · ' + t.showMedia.watch}
          close={() => setOpen(false)}
          t={t}
        >
          <video
            key={film.id}
            className="show-player"
            controls
            playsInline
            preload="metadata"
            src={film.src}
            poster={film.poster}
            aria-label={names[index]}
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
          />
          <h4>
            <StableText
              selected={index}
              options={names.map((name) => (
                <>
                  {name}{' '}
                  <small style={{ visibility: duration ? undefined : 'hidden' }}>
                    · {duration ? Math.round(duration) : '00'} s
                  </small>
                </>
              ))}
            />
          </h4>
          <p>
            <StableText
              selected={index}
              options={films.map(
                (f, i) =>
                  descriptions[i] + (id !== 'pizzaria' && f.demo ? ' · ' + t.demo : ''),
              )}
            />
          </p>
          <div className="show-picks">
            {films.map((f, i) => (
              <button
                key={f.id}
                aria-pressed={index === i}
                onClick={() => {
                  if (i !== index) select(i);
                }}
              >
                {names[i]}
              </button>
            ))}
          </div>
        </MediaDialog>
      )}
    </>
  );
}
export function MediaPanel({ id, t, stopped = false }: {id: CaseId | 'gabriel'; t: Copy; stopped?: boolean}) {
  const ready = useEnhanced(),
    [zoom, setZoom] = useState(false);
  const privateGallery = id === 'dg7' && dg7Review;
  const gabriel = id === 'gabriel';
  const audiovisual = gabriel || id === 'pizzaria' || privateGallery;
  const clips = gabriel ? gabrielPreviews : privateGallery ? highlightIndices.map(i => dg7Films[i]) : rooms;
  const galleryCopy = gabriel ? gabrielCopy(t) : privateGallery ? { rooms: highlightIndices.map(i => reviewCopy(t).names[i]), captions: highlightIndices.map(i => reviewCopy(t).descriptions[i]) } : t.pizzaMedia;
  const indices = gabriel ? [] : selection[id],
    items = gabriel ? [] : media[id].images,
    names = gabriel ? galleryCopy.rooms : t.showMedia.photos[id];
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const inline = useRef<HTMLVideoElement>(null);
  const startTime = useRef(0);
  const expandedRef = useCallback((node: HTMLVideoElement | null) => {
    if (!node) return;
    return () => {
      node.pause();
      if (inline.current && inline.current.readyState >= 1)
        inline.current.currentTime = node.currentTime;
    };
  }, []);
  const cycle = useGalleryCycle(
    audiovisual ? clips.length - 1 : indices.length,
    stopped,
    focused || hovered,
    audiovisual,
  );
  const index = cycle.index,
    preview = audiovisual || index === indices.length;
  const source = indices[preview ? 0 : index],
    photo = items[source];
  const film = audiovisual || gabriel ? clips[index] : media[id].videos[0];
  const staticCopy = gabriel ? { videos: galleryCopy.captions, images: [] } : t.cases[id];
  const caption = audiovisual
    ? galleryCopy.captions[index]
    : preview
      ? staticCopy.videos[0]
      : staticCopy.images[source];
  const descriptions = indices.map(
    (n) => staticCopy.images[n] + (items[n].demo ? ' · ' + t.demo : ''),
  );
  const labels = audiovisual ? galleryCopy.rooms : [...names, t.showMedia.preview];
  const captions = audiovisual
    ? galleryCopy.captions
    : [...descriptions, staticCopy.videos[0] + (film.demo ? ' · ' + t.demo : '')];
  const step = (offset: number) => cycle.choose((index + offset + indices.length) % indices.length);
  return (
    <figure
      className="show-media" data-dg7-review={privateGallery || undefined}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(e) => setFocused(e.currentTarget.contains(e.relatedTarget))}
      onPointerEnter={(e) => setHovered(e.pointerType === 'mouse')}
      onPointerDown={() => setHovered(true)}
      onPointerUp={(e) => setHovered(e.pointerType === 'mouse')}
      onPointerCancel={() => setHovered(false)}
      onPointerLeave={() => setHovered(false)}
    >
      <div className="show-screen" data-tablet={id === 'pizzaria' && index === 0} data-phone={gabriel ? index === 1 : privateGallery && index === 2}>
        <div className="show-chrome" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <div className="show-stage" ref={cycle.stage}>
          <GalleryFade
            index={index}
            render={(i, active) =>
              audiovisual || i === indices.length ? (
                <ShowcasePreview
                  film={audiovisual ? clips[i] : film}
                  label={audiovisual ? galleryCopy.captions[i] : staticCopy.videos[0]}
                  active={active && !zoom}
                  videoRef={inline}
                  cycling={cycle.automatic}
                  onEnded={cycle.finish}
                />
              ) : (
                <Picture item={items[indices[i]]} alt={staticCopy.images[indices[i]]} />
              )
            }
          />
          {ready && (
            <button
              className="show-media-tool"
              aria-label={(preview ? t.galleryVideoOpen : t.galleryOpen) + ' · ' + labels[index]}
              onClick={() => {
                cycle.stop();
                if (preview && inline.current) {
                  startTime.current = inline.current.currentTime;
                  inline.current.pause();
                }
                setZoom(true);
              }}
            >
              <Maximize2 size={17} />
            </button>
          )}
        </div>
      </div>
      <figcaption>
        <StableText
          selected={index}
          options={captions.map((text, i) => (
            <>
              <strong>{labels[i]}</strong> · {text}
            </>
          ))}
        />
      </figcaption>
      {ready && (
        <ThumbnailStrip labels={t.showMedia} selected={index}>
          {(audiovisual ? clips.map((_, i) => i) : indices).map((n, i) => (
            <button
              key={n}
              aria-pressed={index === i}
              onClick={() => {
                cycle.choose(i);
              }}
            >
              <img
                src={audiovisual ? clips[i].thumb : items[n].src.replace('.webp', '-thumb.webp')}
                loading="lazy"
                width="72"
                height="32"
                alt=""
              />
              <span>{labels[i]}</span>
            </button>
          ))}
          {!audiovisual && (
            <button aria-pressed={preview} onClick={() => cycle.choose(indices.length)}>
              <Play size={19} aria-hidden="true" />
              <span>{t.showMedia.preview}</span>
            </button>
          )}
        </ThumbnailStrip>
      )}
      {zoom && preview && (
        <MediaDialog
          label={projects[id].title + ' · ' + labels[index]}
          t={t}
          close={() => setZoom(false)}
        >
          <video
            className="show-player expanded-preview"
            controls
            playsInline
            muted
            src={film.src}
            poster={film.poster}
            aria-label={caption}
            onLoadedMetadata={(e) => {
              const video = e.currentTarget;
              video.currentTime = startTime.current;
              void video.play().catch(() => {});
            }}
            ref={expandedRef}
          />
        </MediaDialog>
      )}
      {zoom && !preview && (
        <MediaDialog
          label={projects[id].title + ' · ' + names[index]}
          close={() => setZoom(false)}
          heading={
            <StableText
              selected={index}
              options={names.map((n) => projects[id].title + ' · ' + n)}
            />
          }
          step={step}
          t={t}
        >
          <Picture item={photo} alt={caption} sizes="90vw" />
          <p aria-live="polite">
            <StableText selected={index} options={descriptions} />
          </p>
          <div className="show-picks">
            <button onClick={() => step(-1)}>{t.previous}</button>
            <button onClick={() => step(1)}>{t.following}</button>
          </div>
        </MediaDialog>
      )}
    </figure>
  );
}
