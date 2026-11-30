import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

type IntroPhase = "entering" | "leaving" | "done";

const WORDMARK = "CloudHub".split("");
// Two identical periods so the layer can loop sideways without a seam.
const WAVE_PATH = "M0,0 L0,90 C240,170 480,170 720,90 C960,10 1200,10 1440,90 C1680,170 1920,170 2160,90 C2400,10 2640,10 2880,90 L2880,0 Z";

export function WelcomeIntro() {
  const [phase, setPhase] = useState<IntroPhase>("entering");
  const leaving = phase === "leaving";
  const skipRef = useRef<HTMLButtonElement>(null);

  const leave = useCallback(() => {
    setPhase((current) => current === "entering" ? "leaving" : current);
  }, []);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(leave, reducedMotion ? 700 : 5000);
    return () => window.clearTimeout(timer);
  }, [leave]);

  useEffect(() => {
    if (!leaving) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => setPhase("done"), reducedMotion ? 80 : 1650);
    return () => window.clearTimeout(timer);
  }, [leaving]);

  useEffect(() => {
    if (phase === "done") return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [phase]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") leave();
      if (event.key === "Tab" && phase !== "done") {
        event.preventDefault();
        skipRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [leave, phase]);

  if (phase === "done") return null;

  return (
    <div
      className={cn("welcome-intro fixed inset-0 z-[100] text-primary-foreground", leaving && "welcome-leaving")}
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to CloudHub"
    >
      <div className="absolute inset-0 overflow-hidden bg-primary">
        <div className="welcome-content relative flex h-full flex-col px-6 py-6 sm:px-10 sm:py-8 lg:px-16">
          <div className="flex items-center justify-between">
            <div className="welcome-brand flex items-center gap-3" aria-label="CloudHub">
              <svg viewBox="0 0 64 64" className="size-10 shrink-0" aria-hidden="true">
                <path d="M16 45a10 10 0 0 1 2-19.8A14 14 0 0 1 45 29a8 8 0 0 1 1 16Z" fill="currentColor" />
                <circle cx="47" cy="18" r="6" fill="var(--accent)" />
              </svg>
              <span className="text-xl font-semibold tracking-[-0.04em]" aria-hidden="true">
                {WORDMARK.map((letter, index) => (
                  <span key={`${letter}-${index}`} className="welcome-letter inline-block" style={{ animationDelay: `${120 + index * 55}ms` }}>{letter}</span>
                ))}
              </span>
            </div>
            <span className="welcome-kicker hidden text-[11px] font-medium uppercase tracking-[0.24em] text-primary-foreground/70 sm:block">
              Your files, beautifully together
            </span>
          </div>

          <div className="my-auto max-w-6xl py-12">
            <div className="welcome-kicker mb-6 text-[11px] font-medium uppercase tracking-[0.26em] text-primary-foreground/75 sm:mb-8">
              One workspace. Every source.
            </div>
            <h1 aria-label="Every cloud. One home." className="text-[clamp(3.35rem,10vw,9rem)] font-semibold leading-[0.88] tracking-[-0.075em]">
              <span className="block overflow-hidden pb-[0.08em]">
                <span className="welcome-title-line block">Every cloud.</span>
              </span>
              <span className="block overflow-hidden pb-[0.12em]">
                <span className="welcome-title-line welcome-title-second block">
                  One <span className="relative inline-block text-accent">home<span className="welcome-orbit" aria-hidden="true" /></span><span className="text-primary-foreground">.</span>
                </span>
              </span>
            </h1>
            <div className="mt-7 max-w-xl sm:mt-10">
              <p className="welcome-description text-balance text-base leading-relaxed text-primary-foreground/80 sm:text-lg">
                Telegram, Google Drive and your home drive —<br className="hidden sm:block" /> finally moving as one.
              </p>
            </div>
          </div>

          <div className="flex items-end justify-between gap-6">
            <div className="welcome-progress flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.22em] text-primary-foreground/65">
              <span className="relative h-px w-16 overflow-hidden bg-primary-foreground/25 sm:w-24">
                <span className="absolute inset-0 origin-left bg-accent" />
              </span>
              Opening your drive
            </div>
            <button
              ref={skipRef}
              type="button"
              onClick={leave}
              className="welcome-skip group flex items-center gap-2 rounded-full border border-primary-foreground/30 px-4 py-2.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary-foreground hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
            >
              Skip intro
              <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>
      </div>

      <div className="welcome-wave pointer-events-none absolute left-0 w-full overflow-hidden text-primary" aria-hidden="true">
        <svg className="welcome-wave-layer welcome-wave-back absolute left-0 top-0 h-full w-[200%] opacity-50" viewBox="0 0 2880 180" preserveAspectRatio="none">
          <path fill="currentColor" d={WAVE_PATH} />
        </svg>
        <svg className="welcome-wave-layer welcome-wave-front absolute left-0 top-0 h-[78%] w-[200%]" viewBox="0 0 2880 180" preserveAspectRatio="none">
          <path fill="currentColor" d={WAVE_PATH} />
        </svg>
      </div>
    </div>
  );
}