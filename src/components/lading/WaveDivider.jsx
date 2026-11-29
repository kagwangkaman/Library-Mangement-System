export default function WaveDivider() {
  return (
    <svg
      className="pointer-events-none absolute bottom-0 left-0 h-20 w-full sm:h-34 lg:h-40"
      viewBox="0 0 1440 200"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {/* back wave: high at the edges, dips in the middle */}
      <path
        className="text-slate-400"
        fill="currentColor"
        fillOpacity="0.95"
        d="M0,35 C180,30 400,95 600,95 C1000,95 1400,30 1440,30 L1440,200 L0,200 Z"
      />
      {/* front wave: low at the edges, high in the middle */}
      <path
        className="text-slate-50"
        fill="currentColor"
        d="M0,120 C240,90 460,50 720,65 C980,80 1200,130 1440,95 L1440,200 L0,200 Z"
      />
    </svg>
  );
}