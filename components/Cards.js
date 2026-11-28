"use client";

import { Pause, Play } from "lucide-react";
import Artwork from "@/components/Artwork";
import { useApp } from "@/context/AppContext";
import { usePlayer } from "@/context/PlayerContext";
import { pick } from "@/lib/i18n";

export function PlaylistCard({ playlist, navigate, index = 0 }) {
  const { lang, t } = useApp();
  const { playList, togglePlay, isPlaying, listKey } = usePlayer();
  const title = pick(playlist.title, lang);
  const active = listKey === playlist.trackIds.join();

  return (
    <div className="rise group relative min-w-0" style={{ animationDelay: `${index * 70}ms` }}>
      <button
        type="button"
        onClick={() => navigate("playlist", playlist.id)}
        className="relative block w-full overflow-hidden rounded-3xl text-start shadow-xl transition duration-300 hover:-translate-y-1 hover:shadow-2xl active:scale-[0.97]"
      >
        <Artwork colors={playlist.colors} scene={playlist.scene} className="aspect-[3/4] w-full" rounded="rounded-3xl" />
        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/75 to-transparent p-3 pt-12">
          <span className="display line-clamp-2 text-xl leading-tight">{title}</span>
          <span className="mt-1 line-clamp-2 text-xs text-white/80">{pick(playlist.description, lang)}</span>
        </span>
      </button>
      <button
        type="button"
        onClick={() => (active ? togglePlay() : playList(playlist.trackIds))}
        className="absolute end-2 top-2 grid h-11 w-11 place-items-center rounded-full bg-gold text-ink shadow-lg transition hover:scale-110 active:scale-90"
        aria-label={`${t(active && isPlaying ? "pause" : "play")}: ${title}`}
      >
        {active && isPlaying ? (
          <Pause className="h-5 w-5" fill="currentColor" />
        ) : (
          <Play className="h-5 w-5 translate-x-px" fill="currentColor" />
        )}
      </button>
    </div>
  );
}

export function PlaylistGrid({ playlists, navigate }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
      {playlists.map((playlist, index) => (
        <PlaylistCard key={playlist.id} playlist={playlist} navigate={navigate} index={index} />
      ))}
    </div>
  );
}

// A swipeable row of big posters for the home screen.
export function PlaylistShelf({ playlists, navigate }) {
  return (
    <div className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-4 pt-1">
      {playlists.map((playlist, index) => (
        <div key={playlist.id} className="w-44 shrink-0 snap-start sm:w-52">
          <PlaylistCard playlist={playlist} navigate={navigate} index={index} />
        </div>
      ))}
    </div>
  );
}

export function ArtistRow({ artists, navigate }) {
  const { lang } = useApp();
  return (
    <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 py-1">
      {artists.map((artist) => (
        <button
          key={artist.name}
          type="button"
          onClick={() => navigate("artist", artist.name)}
          className="group w-24 shrink-0 text-center"
        >
          <span className="story-ring block rounded-full p-[3px] transition group-hover:scale-105 group-active:scale-95">
            <Artwork colors={artist.colors} cover={artist.cover} className="h-[90px] w-[90px] border-[3px] border-ink" rounded="rounded-full" />
          </span>
          <span className="mt-2 line-clamp-2 text-sm font-medium">
            {(lang === "ar" && artist.nameAr) || artist.name}
          </span>
        </button>
      ))}
    </div>
  );
}

export function AlbumGrid({ albums, navigate }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
      {albums.map((album) => (
        <button
          key={album.id}
          type="button"
          onClick={() => navigate("album", album.id)}
          className="min-w-0 rounded-3xl bg-surface p-3 text-start transition hover:-translate-y-1 hover:bg-raised"
        >
          <Artwork colors={album.colors} cover={album.cover} className="aspect-square w-full" rounded="rounded-2xl" />
          <span className="mt-2 block truncate font-bold">{album.title}</span>
          <span className="block truncate text-sm text-muted">{album.artist}</span>
        </button>
      ))}
    </div>
  );
}

export function SectionTitle({ children }) {
  return <h2 className="display mb-3 text-2xl">{children}</h2>;
}
