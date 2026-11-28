"use client";

import { useCallback, useState } from "react";
import { WifiOff } from "lucide-react";
import { AppProvider, useApp } from "@/context/AppContext";
import { PlayerProvider } from "@/context/PlayerContext";
import { BottomNav, DataSaverChip, LanguageSwitch, Logo, Sidebar } from "@/components/Navigation";
import PlayerBar from "@/components/PlayerBar";
import NowPlaying from "@/components/NowPlaying";
import PwaSetup from "@/components/PwaSetup";
import HomeView from "@/components/views/HomeView";
import SearchView from "@/components/views/SearchView";
import LibraryView from "@/components/views/LibraryView";
import SettingsView from "@/components/views/SettingsView";
import CollectionView from "@/components/views/CollectionView";
import { useViews } from "@/lib/useViews";
import ImportMusic from "@/components/ImportMusic";
import { AlbumGrid, SectionTitle } from "@/components/Cards";
import { ALBUMS, getAlbum, getArtist, getPlaylist, getTracks } from "@/lib/catalog";
import { pick } from "@/lib/i18n";

function Screen({ view, navigate, goBack, query, setQuery, openPlayer }) {
  const { lang, t, likes, saved, library } = useApp();
  const shared = { navigate, goBack };

  if (view.name === "home") return <HomeView navigate={navigate} openPlayer={openPlayer} />;
  if (view.name === "search") return <SearchView navigate={navigate} query={query} setQuery={setQuery} />;
  if (view.name === "library") return <LibraryView navigate={navigate} />;
  if (view.name === "settings") return <SettingsView />;

  if (view.name === "liked") {
    return <CollectionView {...shared} title={t("likedSongs")} colors={["#c8102e", "#4a0613"]} icon="heart" tracks={getTracks(likes)} emptyText={t("likedEmpty")} />;
  }
  if (view.name === "saved") {
    return <CollectionView {...shared} title={t("savedSongs")} colors={["#128a52", "#06301d"]} icon="download" tracks={getTracks(Object.keys(saved))} emptyText={t("savedEmpty")} />;
  }

  if (view.name === "mymusic") {
    return (
      <CollectionView {...shared} title={t("myMusic")} colors={["#7c3aed", "#1e0f4d"]} icon="music" tracks={library} emptyText={t("myMusicEmpty")}>
        <ImportMusic />
      </CollectionView>
    );
  }

  const album = view.name === "album" ? getAlbum(view.id) : null;
  if (album) {
    return <CollectionView {...shared} kind="album" title={album.title} description={album.artist} colors={album.colors} cover={album.cover} tracks={album.tracks} />;
  }

  const playlist = view.name === "playlist" ? getPlaylist(view.id) : null;
  if (playlist) {
    return <CollectionView {...shared} title={pick(playlist.title, lang)} description={pick(playlist.description, lang)} colors={playlist.colors} scene={playlist.scene} tracks={getTracks(playlist.trackIds)} />;
  }

  const artist = view.name === "artist" ? getArtist(view.id) : null;
  if (artist) {
    const albums = ALBUMS.filter((item) => item.artist === artist.name);
    return (
      <CollectionView {...shared} kind="artist" title={(lang === "ar" && artist.nameAr) || artist.name} colors={artist.colors} cover={artist.cover} tracks={artist.tracks}>
        {albums.length > 0 && (
          <>
            <SectionTitle>{t("albums")}</SectionTitle>
            <AlbumGrid albums={albums} navigate={navigate} />
          </>
        )}
      </CollectionView>
    );
  }

  return (
    <div className="py-20 text-center">
      <p className="text-muted">{t("notFound")}</p>
      <button type="button" onClick={() => navigate("home")} className="mt-4 rounded-full bg-gold px-5 py-2.5 font-bold text-ink">
        {t("home")}
      </button>
    </div>
  );
}

function Layout() {
  const { view, navigate, goBack } = useViews();
  const { online, toast, t } = useApp();
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState("");
  const closePlayer = useCallback(() => setExpanded(false), []);

  return (
    <div className="flex min-h-dvh">
      <Sidebar view={view} navigate={navigate} />

      <div className="min-w-0 flex-1" inert={expanded}>
        <header className="sticky top-0 z-20 bg-ink/90 pt-[env(safe-area-inset-top)] backdrop-blur">
          <div className="flex items-center justify-between gap-2 px-4 py-3">
            <button type="button" onClick={() => navigate("home")} className="md:invisible">
              <Logo />
            </button>
            <div className="flex items-center gap-2">
              <DataSaverChip />
              <LanguageSwitch />
            </div>
          </div>
          {!online && (
            <p role="status" className="flex items-center justify-center gap-2 bg-crimson px-4 py-1.5 text-sm font-semibold">
              <WifiOff className="h-4 w-4" />
              {t("offlineBanner")}
            </p>
          )}
        </header>
        <main className="mx-auto max-w-6xl px-4 pb-48 pt-2 md:pb-36">
          <Screen view={view} navigate={navigate} goBack={goBack} query={query} setQuery={setQuery} openPlayer={() => setExpanded(true)} />
        </main>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30" inert={expanded}>
        <PlayerBar onExpand={() => setExpanded(true)} />
        <BottomNav view={view} navigate={navigate} />
      </div>

      {expanded && <NowPlaying onClose={closePlayer} navigate={navigate} />}

      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 top-20 z-50 flex justify-center px-4">
        {toast && <p className="rounded-full bg-white px-4 py-2 text-center text-sm font-semibold text-ink shadow-2xl">{toast}</p>}
      </div>
    </div>
  );
}

export default function AppShell() {
  return (
    <AppProvider>
      <PlayerProvider>
        <Layout />
        <PwaSetup />
      </PlayerProvider>
    </AppProvider>
  );
}
