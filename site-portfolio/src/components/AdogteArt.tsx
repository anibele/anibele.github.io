import { useId } from 'react';
export function AdogteArt({ thumbnail = false, label }: { thumbnail?: boolean; label?: string }) {
  const dots = useId();
  return (
    <svg
      className={thumbnail ? 'ado-thumb' : 'ado-art'}
      viewBox={thumbnail ? '0 0 640 360' : '0 0 520 400'}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={!label}
      style={{
        display: 'block',
        width: '100%',
        height: 'auto',
        borderRadius: thumbnail ? 8 : undefined,
      }}
    >
      {thumbnail && (
        <>
          <rect width="640" height="360" fill="#272528" />
          <text x="28" y="198" fill="#ffb38c" fontWeight="700" fontSize="72" letterSpacing="-4">
            Adogte
          </text>
        </>
      )}
      <g transform={thumbnail ? 'translate(274 42) scale(.69)' : undefined}>
        <defs>
          <pattern id={dots} width="18" height="18" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r="1" fill="#efb296" opacity=".35" />
          </pattern>
        </defs>
        <rect width="520" height="400" rx="18" fill="#272528" />
        <path fill={`url(#${dots})`} d="M0 0H520V400H0z" />
        <circle cx="259" cy="204" r="162" fill="#734539" />
        <circle cx="259" cy="204" r="178" fill="none" stroke="#ba785e" strokeDasharray="2 8" />
        <path
          className="ado-heart"
          d="M262 100C224 73 240 56 254 68C266 50 289 63 262 100"
          fill="#ffae84"
        />
        <path
          d="M43 349Q49 292 15 263Q60 264 67 311Q61 232 93 228Q106 264 78 317Q90 287 121 289L104 349M431 345Q412 300 402 298Q433 294 445 317Q415 237 451 212Q474 242 456 309Q471 261 507 268Q471 306 469 345"
          fill="#91a68f"
        />
        <path
          d="M147 328Q78 340 74 283"
          stroke="#ee975f"
          strokeWidth="25"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M87 348Q77 302 118 272L137 167Q152 98 211 126L236 153L278 160Q283 201 235 208L218 209Q215 242 228 275L233 326Q258 328 252 348Z"
          fill="#ffb17d"
        />
        <path d="M145 122Q126 105 111 133L83 192Q84 234 134 213Q159 190 165 137Z" fill="#bd593b" />
        <path d="M129 220Q159 245 217 229L219 247Q175 262 126 238Z" fill="#263e3a" />
        <circle cx="202" cy="253" r="10" fill="#ffdb84" />
        <path
          d="M189 293V330Q208 329 208 348H160M112 301Q161 293 151 330"
          fill="none"
          stroke="#ba5c41"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path d="M261 157Q295 151 274 177Q258 173 261 157" fill="#2b2423" />
        <g fill="none" stroke="#322524" strokeWidth="4" strokeLinecap="round">
          <path d="M192 157Q202 144 211 157M216 183Q222 199 242 193" />
        </g>
        <path
          d="M393 328Q483 363 484 312Q484 289 464 299"
          stroke="#ffe8c9"
          strokeWidth="17"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M287 348Q283 334 300 330L310 249Q274 235 286 198L290 158L326 186Q343 181 359 186L399 152L397 211Q401 234 374 250Q431 284 425 348Z"
          fill="#ffe8c9"
        />
        <path
          d="M346 184L359 186L399 152L397 211Q376 236 346 185M389 260Q430 295 425 333Q397 336 387 311Q375 287 389 260"
          fill="#de865c"
        />
        <g stroke="#392e2a" fill="none" strokeWidth="3.5" strokeLinecap="round">
          <path d="M300 212Q308 222 317 212M345 212Q354 222 362 212M323 226L328 229L333 225M328 230Q323 241 316 233M328 230Q334 241 340 233M298 226L267 223M297 232L271 238M364 227L402 219M367 234L403 240M327 348V308M349 306V332Q360 332 363 348" />
        </g>
        <path d="M30 349H490" stroke="#ffe3c0" strokeWidth="2" />
      </g>
    </svg>
  );
}
