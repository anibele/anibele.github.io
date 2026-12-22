import '../styles/anibele-logo.css';

export function AnibeleLogo({ animated = false }: { animated?: boolean }) {
  return (
    <span
      className={animated ? 'anibele-logo anibele-logo--animated' : 'anibele-logo'}
      role="img"
      aria-label="anibele."
    >
      {animated && (
        <svg width="0" height="0" aria-hidden="true" focusable="false">
          <defs>
            {/* The GIF pairs two opaque previews. Recover ink coverage from the red
                channel of each original matte, including the antialiased edges. */}
            <filter id="anibele-on-light" colorInterpolationFilters="sRGB">
              <feColorMatrix
                values="0 0 0 0 0
                        0 0 0 0 0
                        0 0 0 0 0
                        -1.040816 0 0 1 0"
              />
            </filter>
            <filter id="anibele-on-dark" colorInterpolationFilters="sRGB">
              <feColorMatrix
                values="0 0 0 0 0.960784
                        0 0 0 0 0.956863
                        0 0 0 0 0.925490
                        1.169725 0 0 0 -0.123853"
              />
            </filter>
          </defs>
        </svg>
      )}
    </span>
  );
}
