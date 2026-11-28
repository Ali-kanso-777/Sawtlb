"use client";

import { useEffect, useRef } from "react";
import { ChevronDown } from "lucide-react";
import Artwork from "@/components/Artwork";
import ShareButton from "@/components/ShareButton";
import { iconButton, LikeButton, SaveButton } from "@/components/TrackButtons";
import { QualityBadge, SeekBar, Transport, VolumeControl } from "@/components/Controls";
import { useApp } from "@/context/AppContext";
import { usePlayer } from "@/context/PlayerContext";
import { trackArtist, trackTitle } from "@/lib/i18n";

// A record that spins, with dancing bars underneath, while the song plays.
function Record({ track, playing }) {
  return (
    <div className={`flex w-full flex-col items-center ${playing ? "" : "still"}`}>
      <div className="vinyl relative grid aspect-square w-full max-w-[min(100%,36vh)] place-items-center rounded-full shadow-2xl">
        <Artwork colors={track.colors} cover={track.cover} className="aspect-square w-[62%]" rounded="rounded-full" />
        <span className="absolute h-4 w-4 rounded-full border-2 border-white/70 bg-ink" />
      </div>
      <div dir="ltr" className="mt-4 flex h-8 items-end gap-1" aria-hidden="true">
        {Array.from({ length: 21 }, (_, index) => (
          <span
            key={index}
            className="bar"
            style={{ animationDelay: `${((index * 5) % 11) * -0.13}s`, animationDuration: `${0.7 + ((index * 3) % 5) * 0.13}s` }}
          />
        ))}
      </div>
    </div>
  );
}

export default function NowPlaying({ onClose, navigate }) {
  const { currentTrack, activeSource, isPlaying } = usePlayer();
  const { lang, t, dataSaver } = useApp();
  const closeRef = useRef(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (event) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  if (!currentTrack) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t("nowPlaying")}
      className="sheet fixed inset-0 z-40 overflow-y-auto overflow-x-hidden"
      style={{ background: `linear-gradient(180deg, ${currentTrack.colors[0]} 0%, #0c0716 72%)` }}
    >
      <div className={`pointer-events-none fixed inset-0 overflow-hidden ${isPlaying ? "" : "still"}`} aria-hidden="true">
        <span className="blob -left-20 top-10" style={{ background: currentTrack.colors[0] }} />
        <span className="blob -right-24 top-1/3 [animation-delay:-5s]" style={{ background: "#e8b84b" }} />
        <span className="blob -bottom-24 left-1/4 [animation-delay:-9s]" style={{ background: "#0b8fa3" }} />
      </div>

      <div className="relative mx-auto flex min-h-full w-full max-w-md flex-col px-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-[calc(0.75rem+env(safe-area-inset-top))]">
        <div className="flex items-center justify-between">
          <span className="flex w-20 justify-start">
            <button ref={closeRef} type="button" onClick={onClose} className={iconButton} aria-label={t("close")}>
              <ChevronDown className="h-6 w-6" />
            </button>
          </span>
          <p className="text-center text-sm font-semibold">{t("nowPlaying")}</p>
          <span className="flex w-20 items-center justify-end gap-1">
            <QualityBadge />
            <ShareButton track={currentTrack} />
          </span>
        </div>

        <div className="flex flex-1 items-center justify-center py-4">
          <Record track={currentTrack} playing={isPlaying} />
        </div>

        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <p className="display truncate text-3xl">{trackTitle(currentTrack, lang)}</p>
            <button
              type="button"
              onClick={() => {
                onClose();
                navigate("artist", currentTrack.artist);
              }}
              className="block max-w-full truncate text-white/70 hover:underline"
            >
              {trackArtist(currentTrack, lang)}
            </button>
          </div>
          <LikeButton track={currentTrack} />
          <SaveButton track={currentTrack} />
        </div>

        <div className="mt-4">
          <SeekBar />
        </div>
        <div className="mt-3">
          <Transport size="lg" />
        </div>
        <VolumeControl className="mt-5" />
        {dataSaver && activeSource && !activeSource.offline && activeSource.quality === "high" && (
          <p className="mt-3 text-center text-xs text-muted">{t("noLightVersion")}</p>
        )}
        {currentTrack.lyrics && (
          <section className="mt-6 rounded-3xl bg-black/35 p-5">
            <h2 className="mb-2 text-sm font-bold text-gold">{t("lyrics")}</h2>
            {currentTrack.lyrics.split("\n").map((line, index) => (
              <p key={index} dir="auto" className="min-h-4 text-lg font-semibold leading-relaxed">
                {line}
              </p>
            ))}
          </section>
        )}
      </div>
    </div>
  );
}
