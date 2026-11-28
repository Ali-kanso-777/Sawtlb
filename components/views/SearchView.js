"use client";

import { Search, X } from "lucide-react";
import TrackList from "@/components/TrackList";
import VoiceSearch from "@/components/VoiceSearch";
import { ArtistRow, SectionTitle } from "@/components/Cards";
import { iconButton } from "@/components/TrackButtons";
import { useApp } from "@/context/AppContext";
import { ARTISTS, normalize, searchTracks, TRACKS, USED_GENRES } from "@/lib/catalog";
import { genreName } from "@/lib/i18n";

export default function SearchView({ navigate, query, setQuery }) {
  const { lang, t } = useApp();
  const hasQuery = normalize(query).length > 0;
  const matches = hasQuery ? searchTracks(query) : [];
  const lyricLines = Object.fromEntries(matches.map(({ track, line }) => [track.id, line]));
  const artists = hasQuery
    ? ARTISTS.filter((artist) => normalize(`${artist.name} ${artist.nameAr}`).includes(normalize(query)))
    : [];

  return (
    <div className="space-y-6">
      <h1 className="display text-4xl">{t("search")}</h1>
      <div className="flex items-center gap-2 rounded-full bg-white px-4 text-ink focus-within:ring-2 focus-within:ring-gold">
        <Search className="h-5 w-5 shrink-0" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("searchPlaceholder")}
          aria-label={t("searchPlaceholder")}
          className="h-12 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-ink/50"
          autoComplete="off"
          enterKeyHint="search"
        />
        {query && (
          <button type="button" onClick={() => setQuery("")} className={`${iconButton} hover:bg-black/10`} aria-label={t("close")}>
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <VoiceSearch onWords={setQuery} />

      <section>
        {!hasQuery && <SectionTitle>{t("browseGenres")}</SectionTitle>}
        <div className="flex flex-wrap gap-2">
          {USED_GENRES.map((genre) => {
            const name = genreName(genre, lang);
            const selected = normalize(query) === normalize(name);
            return (
              <button
                key={genre}
                type="button"
                onClick={() => setQuery(selected ? "" : name)}
                aria-pressed={selected}
                className={`rounded-full px-4 py-2 text-sm font-semibold ${selected ? "bg-cedar text-white" : "bg-raised text-white hover:bg-white/15"}`}
              >
                {name}
              </button>
            );
          })}
        </div>
      </section>

      {artists.length > 0 && (
        <section>
          <SectionTitle>{t("artists")}</SectionTitle>
          <ArtistRow artists={artists} navigate={navigate} />
        </section>
      )}

      {hasQuery && matches.length === 0 ? (
        <p className="rounded-2xl bg-surface p-6 text-center text-muted">{t("noResults", { q: query.trim() })}</p>
      ) : (
        <section>
          <SectionTitle>{hasQuery ? t("songs") : t("allSongs")}</SectionTitle>
          <TrackList tracks={hasQuery ? matches.map(({ track }) => track) : TRACKS} lyricLines={lyricLines} navigate={navigate} />
        </section>
      )}
    </div>
  );
}
