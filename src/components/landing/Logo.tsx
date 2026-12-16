export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true" className="shrink-0">
        <circle cx="13" cy="13" r="13" fill={light ? "#ffffff" : "#3674b5"} />
        {/* Leaf-like roof mark */}
        <path
          d="M7.5 15.5c0-4.4 3.6-8 8-8h3v3c0 4.4-3.6 8-8 8h-3v-3Z"
          fill={light ? "#3674b5" : "#ffffff"}
        />
        <path
          d="M8.5 17.5 15 11"
          stroke={light ? "#ffffff" : "#3674b5"}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
      <span
        className={`font-serif text-xl font-semibold tracking-[-0.03em] ${
          light ? "text-white" : "text-ink"
        }`}
      >
        Harmony
      </span>
    </span>
  );
}
