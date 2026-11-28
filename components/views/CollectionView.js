"use client";

import { ChevronLeft, Play, Shuffle } from "lucide-react";
import Artwork from "@/components/Artwork";
import TrackList from "@/components/TrackList";
import { iconButton } from "@/components/TrackButtons";
import { useApp } from "@/context/AppContext";
import { usePlayer } from "@/context/PlayerContext";

export function songCount(t, count) {
  return t(count === 1 ? "songCountOne" : "songCount", { n: count });
}

// One page layout shared by playlists, artists, Liked Songs and Saved Offline.
export default function CollectionView({ kind, title, description, colors, icon, scene, tracks, emptyText, navigate, goBack, cover, children }) {
  const { t } = useApp();
  const { playList } = usePlayer();
  const ids = tracks.map((track) => track.id);

  return (
    <div>
      <button type="button" onClick={goBack} className={`${iconButton} -ms-2 mb-2`} aria-label={t("back")}>
        <ChevronLeft className="h-6 w-6 rtl:rotate-180" />
      </button>

      <header className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-end sm:text-start">
        <Artwork
          colors={colors}
          icon={icon}
          scene={scene}
          cover={cover}
          className="h-40 w-40 shadow-2xl sm:h-48 sm:w-48"
          rounded={kind === "artist" ? "rounded-full" : "rounded-2xl"}
        />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-gold">{t(kind === "artist" ? "artist" : kind === "album" ? "album" : "playlist")}</p>
          <h1 className="display mt-1 text-4xl leading-tight sm:text-6xl">{title}</h1>
          {description && <p className="mt-2 text-muted">{description}</p>}
          <p className="mt-1 text-sm text-muted">{songCount(t, tracks.length)}</p>
        </div>
      </header>

      {children && <div className="mt-6">{children}</div>}

      {tracks.length > 0 ? (
        <>
          <div className="my-5 flex justify-center gap-3 sm:justify-start">
            <button
              type="button"
              onClick={() => playList(ids, undefined, { shuffle: false })}
              className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 font-bold text-ink active:scale-95"
            >
              <Play className="h-4 w-4" fill="currentColor" />
              {t("playAll")}
            </button>
            <button
              type="button"
              onClick={() => playList(ids, undefined, { shuffle: true })}
              className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3 font-bold active:scale-95"
            >
              <Shuffle className="h-4 w-4" />
              {t("shufflePlay")}
            </button>
          </div>
          <TrackList tracks={tracks} navigate={navigate} />
        </>
      ) : (
        <p className="mt-8 rounded-2xl bg-surface p-6 text-center text-muted">{emptyText}</p>
      )}
    </div>
  );
}
