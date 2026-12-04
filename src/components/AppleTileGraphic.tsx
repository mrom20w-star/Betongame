interface AppleTileGraphicProps {
  state: 'closed' | 'good' | 'bad';
}

export function AppleTileGraphic({state}: AppleTileGraphicProps) {
  if (state === 'closed') {
    return (
      <svg viewBox="0 0 48 48" className="size-9 opacity-60" aria-hidden="true">
        <defs>
          <linearGradient id="tileSlot" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2a1d1d" />
            <stop offset="100%" stopColor="#161010" />
          </linearGradient>
        </defs>
        <rect
          x="6"
          y="6"
          width="36"
          height="36"
          rx="10"
          fill="url(#tileSlot)"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="1.2"
        />
        <circle cx="24" cy="24" r="6" fill="rgba(255,255,255,0.05)" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 48 48"
      className={
        state === 'good'
          ? 'size-[78%] drop-shadow-[0_0_10px_rgba(74,222,128,0.65)]'
          : 'size-[78%] opacity-20 grayscale'
      }
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="safeAppleGrad" cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#86efac" />
          <stop offset="55%" stopColor="#22c55e" />
          <stop offset="100%" stopColor="#15803d" />
        </radialGradient>
      </defs>
      <path
        d="M24 13c-1-3 1-6 4-7"
        stroke="#a3e635"
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M24 12c3-4 8-4 9-1-2 3-6 4-9 1Z" fill="#4ade80" />
      <path
        d="M24 14c-4.5-1.5-10 1-11.5 6.5-2 7.5 2.5 17 8.5 18.5 1.5.4 2.5 0 3-.3.5.3 1.5.7 3 .3 6-1.5 10.5-11 8.5-18.5C34 15 28.5 12.5 24 14Z"
        fill="url(#safeAppleGrad)"
      />
      <ellipse
        cx="19"
        cy="21"
        rx="2.5"
        ry="4.5"
        transform="rotate(-20 19 21)"
        fill="rgba(255,255,255,0.42)"
      />
    </svg>
  );
}
