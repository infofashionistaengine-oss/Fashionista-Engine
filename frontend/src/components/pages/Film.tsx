"use client";
import { Pause, Play } from "lucide-react";
import { useRef, useState } from "react";
import { lookFilm } from "@/data/photos";

/** Starts only when asked, so nobody pays for the data by surprise */
export function Film() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  return (
    <div className="relative aspect-[4/5] overflow-hidden border-y border-line bg-black sm:aspect-video lg:aspect-[21/9]">
      <video ref={video} poster={lookFilm.poster} muted loop playsInline preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} aria-label="Young people in T-shirts, 12 seconds, no sound" className="mono size-full object-cover">
        <source src={lookFilm.small} media="(max-width: 767px)" type="video/mp4" /><source src={lookFilm.src} type="video/mp4" />
      </video>
      <span aria-hidden className={`pointer-events-none absolute inset-0 bg-linear-to-t from-black/80 to-black/10 transition-opacity ${playing ? "opacity-0" : ""}`} />
      <button type="button" onClick={() => (playing ? video.current?.pause() : video.current?.play())} className="btn absolute bottom-6 left-5 md:bottom-9 md:left-9">{playing ? <Pause /> : <Play />}{playing ? "Pause film" : "Play film"}</button>
    </div>
  );
}
