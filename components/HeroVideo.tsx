"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

// The homepage hero's background: a silent drone video of rooftops, looping
// edge to edge behind the hero's text, with a navy shade over it and a
// pause/play button in the bottom-right corner (WCAG 2.2.2).
//
// From 1024px up it is the 1920x1080 video, below that the 608x1080 portrait
// crop. The poster (the video's first frame) is an ordinary <img> in a
// <picture>, so each screen gets its own poster from the first paint, with
// no script, and the hero is never empty. The <video> has no source in the
// page: once the page has loaded, the script picks the file for the screen's
// width and only then starts loading it, so a phone never downloads the
// desktop file and a desktop never downloads the phone's. If the width later
// crosses 1024px (a tablet turned round, a window resized), the video swaps
// to the other file.
//
// With "reduce motion" turned on, or Save-Data, or a slow connection (2g or
// 3g), nothing loads or plays: the poster stays, and the button offers to
// play. The video also rests while the hero is scrolled out of view.
//
// The children (the hero's text) sit between the shade and the button, so the
// button comes after them, as it does on screen. Nothing here makes a
// stacking context around them: the case study pop-up inside must still
// cover the header.

const WIDE = "(min-width: 1024px)";
export const HERO_MEDIA = {
  wide: { video: "/images/hero-houses-loop.mp4", poster: "/images/hero-houses-poster.webp" },
  narrow: { video: "/images/hero-houses-loop-mobile.mp4", poster: "/images/hero-houses-poster-mobile.webp" },
} as const;

type Connection = { saveData?: boolean; effectiveType?: string };

// Whether to show the poster only, unless the visitor presses play.
function stillOnly(): boolean {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
  const connection = (navigator as Navigator & { connection?: Connection }).connection;
  return Boolean(connection?.saveData) || ["slow-2g", "2g", "3g"].includes(connection?.effectiveType ?? "");
}

export default function HeroVideo({ children }: { children: ReactNode }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  // Whether the video should be playing: what the button offers to undo.
  const [playing, setPlaying] = useState(true);
  const wantsToPlay = useRef(true);
  const inView = useRef(true);
  const loaded = useRef<"wide" | "narrow" | null>(null);

  function want(value: boolean) {
    wantsToPlay.current = value;
    setPlaying(value);
  }

  // Loads the file for the screen's width, unless it is already loaded.
  function load(video: HTMLVideoElement) {
    const size = window.matchMedia(WIDE).matches ? "wide" : "narrow";
    if (loaded.current === size) return;
    loaded.current = size;
    video.poster = HERO_MEDIA[size].poster;
    video.src = HERO_MEDIA[size].video;
  }

  function start(video: HTMLVideoElement) {
    load(video);
    if (!inView.current) return;
    video.muted = true;
    video.play().catch((error: DOMException) => {
      // The browser refused (Low Power Mode, for one) or can't play the
      // file: offer play instead. A play cut short by a pause or a new
      // source (scrolling away, a width swap) is not a refusal.
      if (error.name === "NotAllowedError" || error.name === "NotSupportedError") want(false);
    });
  }

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (stillOnly()) want(false);
    const onLoad = () => {
      if (wantsToPlay.current) start(video);
    };
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });

    const observer = new IntersectionObserver(([entry]) => {
      inView.current = entry.isIntersecting;
      if (!entry.isIntersecting) video.pause();
      else if (wantsToPlay.current && loaded.current) start(video);
    });
    observer.observe(video);

    const wide = window.matchMedia(WIDE);
    const onWidth = () => {
      if (!loaded.current) return;
      load(video);
      if (wantsToPlay.current) start(video);
    };
    wide.addEventListener("change", onWidth);

    return () => {
      window.removeEventListener("load", onLoad);
      observer.disconnect();
      wide.removeEventListener("change", onWidth);
    };
    // The handlers only read refs, so they are set up once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function toggle() {
    const video = videoRef.current;
    if (!video) return;
    if (playing) {
      want(false);
      video.pause();
    } else {
      want(true);
      start(video);
    }
  }

  return (
    <>
      <picture>
        <source media={WIDE} srcSet={HERO_MEDIA.wide.poster} width={1920} height={1080} />
        {/* eslint-disable-next-line @next/next/no-img-element -- the video's own poster, as it is: no resizing */}
        <img
          src={HERO_MEDIA.narrow.poster}
          alt=""
          width={608}
          height={1080}
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover transform-gpu backface-hidden"
        />
      </picture>
      <video
        ref={videoRef}
        muted
        loop
        playsInline
        preload="none"
        disablePictureInPicture
        disableRemotePlayback
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover transform-gpu backface-hidden"
      />
      {/* The navy shade: see .hero-video-shade in globals.css. The poster,
          video and shade each sit on their own GPU layer (transform-gpu), so
          the browser doesn't repaint the shade separately from the video
          while scrolling, which made it flicker. */}
      <div aria-hidden="true" className="hero-video-shade absolute inset-0 transform-gpu backface-hidden" />
      {children}
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "Pause background video" : "Play background video"}
        className="absolute bottom-3 right-3 lg:bottom-4 lg:right-4 flex h-11 w-11 items-center justify-center rounded-full bg-[#172554]/75 text-white ring-1 ring-white/70 transition-colors duration-200 hover:bg-[#172554] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#facc15]"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-current">
          {playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 5.5v13l10.5-6.5z" />}
        </svg>
      </button>
    </>
  );
}
