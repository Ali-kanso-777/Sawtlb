"use client";

import Artwork from "@/components/Artwork";
import ImportMusic from "@/components/ImportMusic";
import { AlbumGrid, PlaylistGrid, SectionTitle } from "@/components/Cards";
import { songCount } from "@/components/views/CollectionView";
import { useApp } from "@/context/AppContext";
import { ALBUMS, getTracks, PLAYLISTS } from "@/lib/catalog";

export default function LibraryView({ navigate }) {
  const { likes, saved, library, t } = useApp();
  const shelves = [
    { id: "mymusic", title: t("myMusic"), count: library.length, icon: "music", colors: ["#7c3aed", "#1e0f4d"] },
    { id: "liked", title: t("likedSongs"), count: getTracks(likes).length, icon: "heart", colors: ["#c8102e", "#4a0613"] },
    { id: "saved", title: t("savedSongs"), count: getTracks(Object.keys(saved)).length, icon: "download", colors: ["#128a52", "#06301d"] },
  ];

  return (
    <div className="space-y-8">
      <h1 className="display text-4xl">{t("library")}</h1>
      <ImportMusic />
      <div className="grid gap-3 sm:grid-cols-3">
        {shelves.map((shelf) => (
          <button
            key={shelf.id}
            type="button"
            onClick={() => navigate(shelf.id)}
            className="flex items-center gap-4 rounded-2xl bg-surface p-3 text-start hover:bg-raised"
          >
            <Artwork colors={shelf.colors} icon={shelf.icon} className="h-16 w-16" rounded="rounded-xl" />
            <span>
              <span className="block text-lg font-bold">{shelf.title}</span>
              <span className="text-sm text-muted">{songCount(t, shelf.count)}</span>
            </span>
          </button>
        ))}
      </div>
      {ALBUMS.length > 0 && (
        <section>
          <SectionTitle>{t("albums")}</SectionTitle>
          <AlbumGrid albums={ALBUMS} navigate={navigate} />
        </section>
      )}
      <section>
        <SectionTitle>{t("playlists")}</SectionTitle>
        <PlaylistGrid playlists={PLAYLISTS} navigate={navigate} />
      </section>
    </div>
  );
}
