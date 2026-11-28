"use client";

import { ChevronUp } from "lucide-react";
import Artwork from "@/components/Artwork";
import { LikeButton, SaveButton } from "@/components/TrackButtons";
import { NextButton, PlayButton, QualityBadge, SeekBar, Transport, VolumeControl } from "@/components/Controls";
import { useApp } from "@/context/AppContext";
import { usePlayer, usePlayerTime } from "@/context/PlayerContext";
import { trackArtist, trackTitle } from "@/lib/i18n";

function ThinProgress() {
  const { time, duration } = usePlayerTime();
  return (
    <div dir="ltr" className="absolute inset-x-3 bottom-0 h-0.5 overflow-hidden rounded bg-white/10">
      <div className="h-full bg-gold" style={{ width: `${duration ? (time / duration) * 100 : 0}%` }} />
    </div>
  );
}

export default function PlayerBar({ onExpand }) {
  const { currentTrack } = usePlayer();
  const { lang, t } = useApp();
  if (!currentTrack) return null;
  const title = trackTitle(currentTrack, lang);
  const artist = trackArtist(currentTrack, lang);

  return (
    <>
      {/* Phone: compact player sitting above the bottom navigation */}
      <div className="relative mx-2 mb-1 flex items-center gap-2 rounded-xl bg-raised p-2 shadow-2xl md:hidden">
        <button type="button" onClick={onExpand} className="flex min-w-0 flex-1 items-center gap-3 text-start" aria-label={`${t("openPlayer")}: ${title}`}>
          <Artwork colors={currentTrack.colors} cover={currentTrack.cover} className="h-11 w-11" />
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold">{title}</span>
            <span className="flex items-center gap-1.5 text-xs text-muted">
              <QualityBadge />
              <span className="truncate">{artist}</span>
              <ChevronUp className="h-3.5 w-3.5 shrink-0" />
            </span>
          </span>
        </button>
        <LikeButton track={currentTrack} />
        <div dir="ltr" className="flex items-center">
          <PlayButton />
          <NextButton />
        </div>
        <ThinProgress />
      </div>

      {/* Computer and tablet: full player bar */}
      <div className="hidden grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,1fr)] items-center gap-4 border-t border-white/10 bg-surface px-4 py-3 md:grid">
        <div className="flex min-w-0 items-center gap-3">
          <button type="button" onClick={onExpand} className="shrink-0" aria-label={t("openPlayer")}>
            <Artwork colors={currentTrack.colors} cover={currentTrack.cover} className="h-14 w-14" />
          </button>
          <div className="min-w-0">
            <p className="truncate font-semibold">{title}</p>
            <p className="truncate text-sm text-muted">{artist}</p>
          </div>
          <LikeButton track={currentTrack} />
          <SaveButton track={currentTrack} className="hidden lg:grid" />
        </div>
        <div className="flex flex-col items-center gap-1">
          <Transport />
          <SeekBar />
        </div>
        <div className="flex items-center justify-end gap-3">
          <QualityBadge />
          <VolumeControl className="w-36" />
        </div>
      </div>
    </>
  );
}
