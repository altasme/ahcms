import { useCallback, useEffect, useState } from "react";
import { HERO_SLIDES, HOME } from "../../content/site";
import { usableImage } from "../../content/getContent";
import { Img } from "../ui/Img";
import { Icon } from "../ui/Icon";

const INTERVAL = 6500;

// Crossfading hero slideshow with a slow push-in. Pausable, and static under reduced motion.
export function HeroSlides() {
  const slides = HERO_SLIDES.filter((s) => usableImage(s.image));
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hold, setHold] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(m.matches);
    on();
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);

  const next = useCallback(() => setI((v) => (v + 1) % slides.length), [slides.length]);
  useEffect(() => {
    if (!playing || hold || reduced || slides.length < 2) return;
    const id = window.setTimeout(next, INTERVAL);
    return () => window.clearTimeout(id);
  }, [i, playing, hold, reduced, next, slides.length]);

  if (!slides.length) return null;
  return (
    <>
      <div className="absolute inset-x-0 top-0 -z-10 overflow-hidden max-lg:h-[min(66vw,420px)] lg:inset-0" aria-hidden="true">
        {slides.map((s, n) => (
          <div key={s.image.src} className="hero-slide absolute inset-0" data-active={n === i} style={{ opacity: n === i ? 1 : 0, ["--pos" as string]: s.position }}>
            <Img image={s.image} alt="" sizes="100vw" eager={n === 0} className="hero-slide-img h-full w-full" />
          </div>
        ))}
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,26,48,.94)_0%,rgba(8,26,48,.82)_38%,rgba(8,26,48,.28)_78%,rgba(8,26,48,.12)_100%)] max-lg:[background-image:linear-gradient(0deg,#0E2744_0%,rgba(14,39,68,.35)_30%,rgba(14,39,68,0)_55%)]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-mat-deep/70 to-transparent max-lg:hidden" />
      </div>
      {slides.length > 1 && (
        <div
          role="group" aria-roledescription="carousel" aria-label={HOME.hero.slidesLabel}
          className="wrap absolute inset-x-0 top-[calc(min(66vw,420px)-3.5rem)] z-10 flex items-center justify-end gap-3 lg:bottom-28 lg:top-auto"
          onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}
        >
          <ul className="flex items-center">
            {slides.map((s, n) => (
              <li key={s.image.src}>
                <button type="button" aria-label={`${HOME.hero.goTo} ${n + 1}`} aria-current={n === i} onClick={() => setI(n)} className="group grid h-11 w-10 place-items-center">
                  <span className={`block h-1 w-6 transition-colors ${n === i ? "bg-white" : "bg-white/40 group-hover:bg-white/70"}`} />
                </button>
              </li>
            ))}
          </ul>
          {!reduced && (
            <button type="button" aria-label={playing ? HOME.hero.pause : HOME.hero.play} aria-pressed={!playing} onClick={() => setPlaying((v) => !v)} className="grid h-11 w-11 place-items-center border-2 border-white/70 text-white hover:bg-white hover:text-mat">
              {playing ? <span className="flex gap-1" aria-hidden="true"><i className="block h-4 w-1 bg-current" /><i className="block h-4 w-1 bg-current" /></span> : <Icon name="arrow" size={18} />}
            </button>
          )}
          <p className="sr-only" aria-live="polite">{slides[i].image.alt}</p>
        </div>
      )}
    </>
  );
}
