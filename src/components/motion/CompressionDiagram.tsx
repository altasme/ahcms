// Technical line drawing of a compression cycle: ripple rings, chest curve, hands, depth ticks.
export function CompressionDiagram({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`on-mat rubber mat-corners shadow-mat relative isolate overflow-hidden ${className}`}>
      <div className="absolute inset-0 -z-10 opacity-50 [background-image:radial-gradient(rgba(255,255,255,.22)_1px,transparent_1.2px)] [background-size:22px_22px]" />
      <svg viewBox="0 0 400 300" className="h-full w-full" fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round">
        <g transform="translate(200 214)">
          {[0, 1, 2].map((n) => (
            <circle key={n} r="46" strokeWidth="1.5" className="ripple" style={{ animationDelay: `${n * 360}ms` }} />
          ))}
        </g>
        <path d="M28 252H372" stroke="#C00000" strokeWidth="3" strokeDasharray="14 9" />
        <g className="press">
          <path d="M60 222Q200 150 340 222" strokeWidth="2.5" />
          <path d="M92 214Q200 164 308 214" strokeWidth="1" opacity=".45" />
        </g>
        <g className="press-hands">
          <rect x="164" y="82" width="72" height="26" rx="5" fill="#fff" stroke="none" />
          <path d="M200 108V158" strokeWidth="3" />
          <path d="M184 142L200 160L216 142" strokeWidth="2.5" />
        </g>
        <g strokeWidth="1.5" opacity=".6">
          {[0, 1, 2, 3, 4, 5].map((n) => <path key={n} d={`M352 ${150 + n * 16}h${n % 5 === 0 ? 22 : 12}`} />)}
          <path d="M352 150V230" />
        </g>
      </svg>
    </div>
  );
}
