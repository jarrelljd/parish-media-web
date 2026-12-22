"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

// A looping video for a /parish roadmap step, framed as a phone (vertical
// homily clip) or a browser window (a parish website). It only plays while
// on screen, so it costs nothing until the visitor scrolls to it. Visitors
// who turn off motion see the still poster instead.
export default function StepVideo({
  src,
  poster,
  label,
  frame,
  url,
  caption,
  sound = false,
}: {
  src: string;
  poster: string;
  label: string;
  frame: "phone" | "browser";
  // Shown in the browser frame's address bar.
  url?: string;
  caption?: string;
  // Offer a tap-to-unmute button (the clip has real audio worth hearing).
  sound?: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.35 }
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  const toggleSound = () => {
    const v = ref.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
    if (!v.muted) v.play().catch(() => {});
  };

  const video = (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-label={label}
      className="h-full w-full object-cover object-top"
    />
  );

  return (
    <figure className="mx-auto w-fit">
      {frame === "phone" ? (
        <div className="relative h-[26rem] w-[14.6rem] overflow-hidden rounded-[2.2rem] bg-ink p-2 shadow-2xl shadow-ink/30 ring-1 ring-ink/10 sm:h-[30rem] sm:w-[16.9rem]">
          <div className="relative h-full w-full overflow-hidden rounded-[1.7rem] bg-ink">
            {video}
            {sound && (
              <button
                type="button"
                onClick={toggleSound}
                aria-label={muted ? "Turn sound on" : "Turn sound off"}
                className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-ink/70 px-3 py-1.5 text-sm font-semibold text-vellum backdrop-blur transition hover:bg-ink/85"
              >
                {muted ? <VolumeX className="h-4 w-4" aria-hidden="true" /> : <Volume2 className="h-4 w-4" aria-hidden="true" />}
                {muted ? "Tap for sound" : "Sound on"}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="w-full max-w-[34rem] overflow-hidden rounded-2xl bg-white shadow-2xl shadow-ink/25 ring-1 ring-ink/10">
          <div className="flex items-center gap-2 border-b border-ink/10 bg-vellum px-4 py-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" aria-hidden="true" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" aria-hidden="true" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" aria-hidden="true" />
            {url && (
              <span className="ml-3 flex-1 truncate rounded-full bg-white px-3 py-0.5 text-center text-xs text-ink/50 ring-1 ring-ink/10">
                {url}
              </span>
            )}
          </div>
          <div className="aspect-[16/10] bg-ink">{video}</div>
        </div>
      )}
      {caption && <figcaption className="mt-3 text-center text-sm text-ink/55">{caption}</figcaption>}
    </figure>
  );
}
