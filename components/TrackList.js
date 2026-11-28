"use client";

import Artwork from "@/components/Artwork";
import { LikeButton, SaveButton } from "@/components/TrackButtons";
import { useApp } from "@/context/AppContext";
import { usePlayer } from "@/context/PlayerContext";
import { genreName, trackArtist, trackTitle } from "@/lib/i18n";

function Equalizer() {
  return (
    <span className="absolute inset-0 grid place-items-center bg-black/55">
      <span className="flex h-4 items-end gap-0.5">
        <span className="eq-bar" />
        <span className="eq-bar [animation-delay:-0.4s]" />
        <span className="eq-bar [animation-delay:-0.2s]" />
      </span>
    </span>
  );
}

export default function TrackList({ tracks, navigate, lyricLines = {} }) {
  const { lang, saved, online, t } = useApp();
  const { currentTrack, isPlaying, playList, togglePlay } = usePlayer();
  const ids = tracks.map((track) => track.id);

  return (
    <ul className="space-y-1">
      {tracks.map((track) => {
        const active = currentTrack?.id === track.id;
        const unavailable = !online && !saved[track.id] && !track.imported;
        const play = () => (active ? togglePlay() : playList(ids, track.id));
        return (
          <li
            key={track.id}
            className={`flex items-center gap-3 rounded-xl p-2 transition hover:bg-white/5 ${active ? "bg-white/[0.07]" : ""} ${unavailable ? "opacity-45" : ""}`}
          >
            <button type="button" onClick={play} className="relative shrink-0" tabIndex={-1} aria-hidden="true">
              <Artwork colors={track.colors} cover={track.cover} className="h-12 w-12" />
              {active && isPlaying && <Equalizer />}
            </button>
            <div className="min-w-0 flex-1">
              <button type="button" onClick={play} className="block w-full text-start">
                <span className={`block truncate font-semibold ${active ? "text-gold" : "text-white"}`}>
                  {trackTitle(track, lang)}
                </span>
              </button>
              <div className="flex min-w-0 items-center gap-1.5 text-sm text-muted">
                <button
                  type="button"
                  onClick={() => navigate("artist", track.artist)}
                  className="truncate hover:text-white hover:underline"
                >
                  {trackArtist(track, lang)}
                </button>
                <span aria-hidden="true">·</span>
                <span className="shrink-0">
                  {unavailable ? t("offlineOnly") : track.imported ? t("myMusic") : genreName(track.genres[0], lang)}
                </span>
              </div>
              {lyricLines[track.id] && (
                <p dir="auto" className="truncate text-sm italic text-gold-soft">
                  “{lyricLines[track.id]}”
                </p>
              )}
            </div>
            <LikeButton track={track} />
            <SaveButton track={track} allowRemove />
          </li>
        );
      })}
    </ul>
  );
}
