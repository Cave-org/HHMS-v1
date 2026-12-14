// A simple illustrated hostel building in blues.
// Swap this for a real photo of the hostel when you have one (e.g. next/image with /public/hostel.jpg).

const litWindows = new Set([
  "0-1", "0-4", "0-8", "1-0", "1-3", "1-6", "1-9", "2-2", "2-5", "2-7",
]);

export default function HostelIllustration({
  className = "",
  fit = "xMidYMax meet",
}: {
  className?: string;
  fit?: string;
}) {
  const cols = 10;
  const rows = 3;
  return (
    <svg
      viewBox="0 0 800 420"
      className={className}
      role="img"
      aria-label="Illustration of the Harmony hostel building"
      preserveAspectRatio={fit}
    >
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d6e5fb" />
          <stop offset="1" stopColor="#f5f8fd" />
        </linearGradient>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e9f1fe" />
        </linearGradient>
      </defs>

      <rect width="800" height="420" fill="url(#sky)" />

      {/* Clouds */}
      <g fill="#ffffff" opacity="0.9">
        <ellipse cx="130" cy="70" rx="58" ry="16" />
        <ellipse cx="165" cy="60" rx="34" ry="16" />
        <ellipse cx="640" cy="52" rx="64" ry="15" />
        <ellipse cx="610" cy="44" rx="30" ry="13" />
      </g>

      {/* Back block */}
      <rect x="560" y="150" width="170" height="220" rx="6" fill="#bcd4f8" />
      {Array.from({ length: 4 }).map((_, r) =>
        Array.from({ length: 3 }).map((_, c) => (
          <rect
            key={`b-${r}-${c}`}
            x={580 + c * 50}
            y={170 + r * 48}
            width="28"
            height="30"
            rx="3"
            fill="#9fbbe8"
          />
        )),
      )}

      {/* Main block */}
      <rect x="90" y="120" width="520" height="250" rx="8" fill="url(#wall)" stroke="#bcd4f8" />
      <rect x="80" y="104" width="540" height="24" rx="6" fill="#0b2a6b" />
      <text
        x="350"
        y="121"
        textAnchor="middle"
        fontFamily="Luxe Uno, Inter Variable, sans-serif"
        fontSize="15"
        letterSpacing="2"
        fill="#ffffff"
      >
        Harmony Hostel
      </text>

      {Array.from({ length: rows }).map((_, r) =>
        Array.from({ length: cols }).map((_, c) => {
          const lit = litWindows.has(`${r}-${c}`);
          return (
            <g key={`w-${r}-${c}`}>
              <rect
                x={112 + c * 49}
                y={146 + r * 62}
                width="32"
                height="40"
                rx="4"
                fill={lit ? "#ffffff" : "#9fbbe8"}
                stroke={lit ? "#1f4fd1" : "none"}
                strokeWidth="1.5"
              />
              <rect x={108 + c * 49} y={186 + r * 62} width="40" height="5" rx="2" fill="#d6e5fb" />
            </g>
          );
        }),
      )}

      {/* Entrance */}
      <rect x="315" y="315" width="70" height="55" rx="4" fill="#1f4fd1" />
      <rect x="300" y="306" width="100" height="10" rx="4" fill="#0b2a6b" />

      {/* Trees */}
      <g>
        <rect x="46" y="320" width="6" height="50" fill="#0b2a6b" />
        <circle cx="49" cy="310" r="28" fill="#1f4fd1" opacity="0.85" />
        <rect x="748" y="330" width="6" height="40" fill="#0b2a6b" />
        <circle cx="751" cy="320" r="22" fill="#1f4fd1" opacity="0.7" />
      </g>

      {/* Ground */}
      <rect y="368" width="800" height="52" fill="#e9f1fe" />
      <rect y="368" width="800" height="3" fill="#bcd4f8" />
    </svg>
  );
}
