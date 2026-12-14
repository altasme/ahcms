// Decorative pulse trace: a faint full waveform with a bright segment sweeping along it.
const MID = 70;
function build() {
  let d = `M0 ${MID}`;
  for (let x = 0; x < 1560; x += 260) {
    d += ` L${x + 40} ${MID} L${x + 52} ${MID - 10} L${x + 64} ${MID} L${x + 86} ${MID} L${x + 94} ${MID + 10} L${x + 106} ${MID - 58} L${x + 120} ${MID + 34} L${x + 130} ${MID} L${x + 170} ${MID} L${x + 190} ${MID - 16} L${x + 210} ${MID}`;
  }
  return `${d} L1600 ${MID}`;
}
const D = build();

export function EcgTrace({ className = "", tone = "dark", delay = 0 }: { className?: string; tone?: "dark" | "light"; delay?: number }) {
  const base = tone === "dark" ? "rgba(255,255,255,.22)" : "rgba(14,39,68,.16)";
  const head = tone === "dark" ? "#FFFFFF" : "#C00000";
  const glow = tone === "dark" ? "rgba(255,255,255,.28)" : "rgba(192,0,0,.22)";
  const common = { fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const, vectorEffect: "non-scaling-stroke" as const, pathLength: 1000 };
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 1600 120" preserveAspectRatio="none" className={className}>
      <path d={D} stroke={base} strokeWidth={1.5} {...common} />
      <path d={D} stroke={glow} strokeWidth={9} className="ecg-sweep" style={{ animationDelay: `${delay}ms` }} {...common} />
      <path d={D} stroke={head} strokeWidth={2.5} className="ecg-sweep" style={{ animationDelay: `${delay}ms` }} {...common} />
    </svg>
  );
}
