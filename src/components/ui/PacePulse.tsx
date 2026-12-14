import { useEffect, useRef, useState } from "react";
import { HOME } from "../../content/site";

const BPM = 110;

// The signature: a clock-locked 110 per minute beat, with an optional audible click.
export function PacePulse() {
  const [on, setOn] = useState(false);
  const ctx = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (!on) return;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx.current ||= new AC();
    const c = ctx.current;
    void c.resume();
    const click = () => {
      const o = c.createOscillator(), g = c.createGain();
      o.frequency.value = 880; o.type = "square";
      g.gain.setValueAtTime(0.0001, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.12, c.currentTime + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.06);
      o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + 0.07);
    };
    click();
    const id = window.setInterval(click, 60000 / BPM);
    return () => window.clearInterval(id);
  }, [on]);

  return (
    <div className="flex items-center gap-5 bg-white p-5 text-ink shadow-[0_18px_40px_-18px_rgba(8,26,48,.6)]">
      <div className="relative grid h-24 w-24 shrink-0 place-items-center" aria-hidden="true">
        <span className="beat-ring absolute inset-2 rounded-full border-[3px] border-tape" />
        <span className="beat-ring absolute inset-2 rounded-full border-[3px] border-tape" style={{ animationDelay: "-272ms" }} />
        <span className="relative grid h-14 w-14 place-items-center rounded-full bg-tape font-display text-2xl font-extrabold leading-none text-white">{BPM}</span>
      </div>
      <div>
        <p className="font-display text-2xl font-extrabold uppercase leading-none text-mat">{HOME.pace.title}</p>
        <p className="mt-1.5 max-w-[19rem] text-[15px] leading-snug text-ink-soft">{HOME.pace.text}</p>
        <button type="button" aria-pressed={on} onClick={() => setOn((v) => !v)} className="mt-2 inline-flex min-h-[44px] items-center text-[13px] font-bold uppercase tracking-[0.12em] text-mat underline decoration-tape decoration-2 underline-offset-4">
          {on ? HOME.pace.off : HOME.pace.on}
        </button>
      </div>
    </div>
  );
}
