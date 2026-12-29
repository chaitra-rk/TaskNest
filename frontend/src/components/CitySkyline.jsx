/**
 * SVG night-city skyline whose windows light up in warm gold and electric blue
 * as the student completes tasks.
 */
const BUILDINGS = [
  { x: 10, w: 68, h: 110, cols: 3, rows: 6 },
  { x: 86, w: 84, h: 150, cols: 4, rows: 8 },
  { x: 178, w: 60, h: 95, cols: 3, rows: 5 },
  { x: 246, w: 96, h: 172, cols: 4, rows: 9 },
  { x: 350, w: 72, h: 128, cols: 3, rows: 7 },
  { x: 430, w: 88, h: 158, cols: 4, rows: 8 },
  { x: 526, w: 64, h: 105, cols: 3, rows: 5 },
  { x: 598, w: 92, h: 144, cols: 4, rows: 7 },
  { x: 698, w: 78, h: 118, cols: 3, rows: 6 },
];

export default function CitySkyline({ completedCount, totalCount }) {
  // Build a flat list of windows across all buildings
  const windows = [];
  const baseY = 190;

  BUILDINGS.forEach((b, bIdx) => {
    const padX = 10;
    const padY = 12;
    const gapX = (b.w - padX * 2) / b.cols;
    const gapY = (b.h - padY * 2) / b.rows;

    for (let r = 0; r < b.rows; r++) {
      for (let c = 0; c < b.cols; c++) {
        windows.push({
          key: `${bIdx}-${r}-${c}`,
          x: b.x + padX + c * gapX + 2,
          y: baseY - b.h + padY + r * gapY + 2,
          w: Math.max(6, gapX - 6),
          h: Math.max(7, gapY - 6),
          // Alternate warm gold and electric blue windows
          tone: (bIdx + r + c) % 4 === 0 ? "blue" : "gold",
          delay: ((bIdx * 3 + r + c) % 7) * 0.45,
        });
      }
    }
  });

  // Calculate how many windows should light up based on progress
  const ratio = totalCount > 0 ? completedCount / totalCount : 0;
  // Keep a few faint city lights on at 0%, then light up the skyline as tasks finish
  const litTarget =
    totalCount === 0 ? 6 : Math.max(4, Math.round(ratio * windows.length));

  return (
    <div className="skyline-wrap" aria-hidden="true">
      <svg
        viewBox="0 0 790 190"
        preserveAspectRatio="xMidYMax slice"
        className="skyline-svg"
      >
        <defs>
          <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#070d1f" />
            <stop offset="100%" stopColor="#0e1b3a" />
          </linearGradient>
        </defs>

        <rect width="790" height="190" fill="url(#skyGrad)" rx="14" />

        {/* Subtle stars */}
        <circle cx="60" cy="24" r="1.2" fill="#93c5fd" opacity="0.6" />
        <circle cx="155" cy="18" r="1.5" fill="#fde68a" opacity="0.7" />
        <circle cx="315" cy="14" r="1.1" fill="#93c5fd" opacity="0.5" />
        <circle cx="480" cy="22" r="1.4" fill="#fde68a" opacity="0.65" />
        <circle cx="640" cy="16" r="1.2" fill="#93c5fd" opacity="0.55" />
        <circle cx="745" cy="28" r="1.5" fill="#fde68a" opacity="0.7" />

        {/* Building silhouettes */}
        {BUILDINGS.map((b, idx) => (
          <rect
            key={idx}
            x={b.x}
            y={baseY - b.h}
            width={b.w}
            height={b.h}
            rx="3"
            fill="#091126"
            stroke="#1e293b"
            strokeWidth="1"
          />
        ))}

        {/* Windows that light up as tasks are completed */}
        {windows.map((win, idx) => {
          // Spread lit windows evenly across the skyline using a deterministic step
          const isLit = ((idx * 17) % windows.length) < litTarget;
          return (
            <rect
              key={win.key}
              x={win.x}
              y={win.y}
              width={win.w}
              height={win.h}
              rx="1.5"
              className={
                isLit
                  ? `window-lit window-${win.tone}`
                  : "window-dark"
              }
              style={isLit ? { animationDelay: `${win.delay}s` } : undefined}
            />
          );
        })}
      </svg>
    </div>
  );
}
