"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

// Drag to compare an old parish homepage with our redesign. A real range
// input sits on top (invisible), so keyboard and screen readers work and
// touch dragging is native. The new site is on the LEFT (clipped from the
// right) because our homepages put the headline on the left half, so the
// part worth seeing is never hidden behind the old site.
//
// hint (default on): people didn't know the handle could be dragged. So the
// first time the slider is mostly on screen, the handle nudges to one side
// and back to `start` once (a demo of the gesture), and a soft ring pulses
// around the handle. Both stop for good at the first touch, click or key
// press, and neither runs for visitors who ask for reduced motion.
const DEMO_DELAY = 400; // ms after it comes into view
const DEMO_STOPS = [66]; // one small nudge to the right, then back to start
const DEMO_LEG = 550; // ms per leg (gentle; about 1.1 seconds in all)

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

export default function BeforeAfterSlider({
  before,
  after,
  afterVideo,
  start = 55,
  sizes = "(min-width: 1024px) 48rem, 100vw",
  priority = false,
  hint = true,
}: {
  before: string;
  after: string;
  afterVideo?: { src: string; poster: string };
  start?: number;
  sizes?: string;
  priority?: boolean;
  hint?: boolean;
}) {
  const [pos, setPos] = useState(start);
  const [touched, setTouched] = useState(!hint);
  const box = useRef<HTMLDivElement>(null);
  const touchedRef = useRef(!hint);
  const video = useRef<HTMLVideoElement>(null);

  // Below the fold, the clip only downloads and plays once it's on screen.
  useEffect(() => {
    const v = video.current;
    if (priority || !v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [priority]);

  const stopHint = () => {
    touchedRef.current = true;
    setTouched(true);
  };

  useEffect(() => {
    if (!hint || !box.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let timer = 0;
    const path = [start, ...DEMO_STOPS, start];

    const play = () => {
      const t0 = performance.now();
      const step = (now: number) => {
        if (touchedRef.current) return;
        const elapsed = Math.max(0, now - t0); // first frame can predate t0
        const leg = Math.floor(elapsed / DEMO_LEG);
        if (leg >= path.length - 1) {
          setPos(start);
          return;
        }
        const t = easeInOut((elapsed % DEMO_LEG) / DEMO_LEG);
        setPos(path[leg] + (path[leg + 1] - path[leg]) * t);
        frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        timer = window.setTimeout(play, DEMO_DELAY);
      },
      { threshold: 0.6 },
    );
    observer.observe(box.current);
    return () => {
      observer.disconnect();
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [hint, start]);

  return (
    <div ref={box} className="relative aspect-[16/10] w-full select-none overflow-hidden bg-ink">
      <Image src={before} alt="A parish’s old website" fill sizes={sizes} priority={priority} className="object-cover object-top" />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <Image src={afterVideo?.poster ?? after} alt="The same parish’s new website by Parish Media Company" fill sizes={sizes} priority={priority} className="object-cover object-top" />
        {afterVideo && (
          // Sits over the still; hidden for visitors who turn off motion.
          <video
            src={afterVideo.src}
            poster={afterVideo.poster}
            ref={video}
            autoPlay={priority}
            preload={priority ? "auto" : "none"}
            muted
            loop
            playsInline
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover object-top motion-reduce:hidden"
          />
        )}
      </div>

      <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-gilt-light px-3 py-1 text-xs font-semibold text-ink sm:left-4 sm:top-4 sm:text-sm">
        New
      </span>
      <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-ink/75 px-3 py-1 text-xs font-semibold text-vellum backdrop-blur sm:right-4 sm:top-4 sm:text-sm">
        Old
      </span>

      {/* Divider line + handle (with a pulsing ring until the first touch) */}
      <div className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_12px_rgba(0,0,0,0.4)]" style={{ left: `${pos}%` }}>
        {!touched && (
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 h-11 w-11 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/70 motion-safe:animate-ping motion-reduce:hidden"
          />
        )}
        <span className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink shadow-xl">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} className="h-5 w-5" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="m9 6-6 6 6 6M15 6l6 6-6 6" />
          </svg>
        </span>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        value={Math.round(pos)}
        onChange={(e) => {
          stopHint();
          setPos(Number(e.target.value));
        }}
        onPointerDown={stopHint}
        onKeyDown={stopHint}
        aria-label="Drag to compare the new website with the old one"
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
    </div>
  );
}
