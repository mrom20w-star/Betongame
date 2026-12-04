export function RedFloatingShapes() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Ambient crimson glow orbs */}
      <div className="bg-shape-float-1 absolute -left-24 top-[12%] size-72 rounded-full bg-primary/14 blur-[90px]" />
      <div className="bg-shape-float-2 absolute -right-20 top-[52%] size-80 rounded-full bg-primary/12 blur-[100px]" />
      <div className="bg-shape-float-1 absolute bottom-[-8%] left-[30%] size-64 rounded-full bg-accent/10 blur-[85px]" />

      {/* Geometric floating red wireframes */}
      <div className="bg-shape-float-2 absolute left-[8%] top-[20%] size-14 rounded-2xl border border-primary/30 bg-primary/8 shadow-[0_0_25px_oklch(58%_0.23_27/0.2)]" />
      <div className="bg-shape-float-1 absolute right-[10%] top-[16%] size-20 rounded-full border border-primary/25 bg-primary/5" />
      <div className="bg-shape-float-3 absolute right-[14%] bottom-[22%] size-24 rounded-3xl border border-dashed border-primary/25" />
      <div className="bg-shape-float-2 absolute left-[12%] bottom-[26%] size-10 rotate-45 rounded-lg border border-primary/35 bg-primary/10" />

      {/* Rotating red SVG hexagons and triangles */}
      <svg
        viewBox="0 0 100 100"
        className="bg-shape-float-3 absolute left-[72%] top-[34%] size-16 text-primary/25"
        fill="none"
      >
        <polygon
          points="50,6 90,28 90,72 50,94 10,72 10,28"
          stroke="currentColor"
          strokeWidth="2"
        />
      </svg>

      <svg
        viewBox="0 0 100 100"
        className="bg-shape-float-1 absolute left-[18%] top-[62%] size-14 text-primary/25"
        fill="none"
      >
        <polygon points="50,10 90,85 10,85" stroke="currentColor" strokeWidth="2" />
      </svg>

      {/* Rising red geometric particles */}
      <span
        className="bg-shape-rise absolute bottom-0 left-[15%] size-2.5 rounded-full bg-primary/45 shadow-[0_0_10px_oklch(58%_0.23_27/0.8)]"
        style={{animationDelay: '0s', animationDuration: '11s'}}
      />
      <span
        className="bg-shape-rise absolute bottom-0 left-[38%] size-3 rotate-45 rounded-xs border border-primary/60 bg-primary/25"
        style={{animationDelay: '2.5s', animationDuration: '14s'}}
      />
      <span
        className="bg-shape-rise absolute bottom-0 left-[64%] size-2 rounded-full bg-accent/50 shadow-[0_0_12px_oklch(68%_0.21_25/0.8)]"
        style={{animationDelay: '5s', animationDuration: '10s'}}
      />
      <span
        className="bg-shape-rise absolute bottom-0 left-[84%] size-3.5 rounded-sm border border-primary/50 bg-primary/15"
        style={{animationDelay: '1.2s', animationDuration: '15s'}}
      />
    </div>
  );
}
