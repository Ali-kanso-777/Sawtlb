"use client";

import { useEffect, useState } from "react";
import { Dices, Play, Share2 } from "lucide-react";
import TrackList from "@/components/TrackList";
import ShareButton from "@/components/ShareButton";
import { BeirutScene } from "@/components/Scenes";
import { ArtistRow, PlaylistShelf, SectionTitle } from "@/components/Cards";
import { useApp } from "@/context/AppContext";
import { usePlayer } from "@/context/PlayerContext";
import { ARTISTS, PLAYLISTS, TRACKS, USED_GENRES } from "@/lib/catalog";
import { genreName, pick } from "@/lib/i18n";

const PLACES = {
  en: ["Hamra", "Mar Mikhael", "Byblos", "Batroun", "Baalbek", "Tyre", "Zahle", "Tripoli"],
  ar: ["الحمرا", "مار مخايل", "جبيل", "البترون", "بعلبك", "صور", "زحلة", "طرابلس"],
  fr: ["Hamra", "Mar Mikhaël", "Byblos", "Batroun", "Baalbek", "Tyr", "Zahlé", "Tripoli"],
};

const GENRE_COLORS = ["#d6123c", "#7c3aed", "#0b7f8c", "#c2540a", "#12834a", "#c0267e"];

// A moving strip of Lebanese places. The list is repeated so it loops smoothly.
function Ticker() {
  const { lang } = useApp();
  const places = PLACES[lang] || PLACES.en;
  return (
    <div dir="ltr" className="-mx-4 -rotate-1 overflow-hidden bg-gold py-2 text-ink" aria-hidden="true">
      <div className="ticker flex w-max">
        {[0, 1].map((copy) => (
          <p key={copy} className="display flex shrink-0 text-lg">
            {[...places, ...places].map((place, index) => (
              <span key={index} className="flex items-center gap-4 pe-4">
                <span dir="auto">{place}</span>
                <span className="text-crimson">✦</span>
              </span>
            ))}
          </p>
        ))}
      </div>
    </div>
  );
}

export default function HomeView({ navigate, openPlayer }) {
  const { lang, t } = useApp();
  const { playList, isPlaying } = usePlayer();
  const [greeting, setGreeting] = useState("evening");
  const featured = PLAYLISTS[0];

  // Worked out in the browser so it follows the listener's own clock.
  useEffect(() => {
    const hour = new Date().getHours();
    setGreeting(hour >= 5 && hour < 12 ? "morning" : hour >= 12 && hour < 18 ? "afternoon" : "evening");
  }, []);

  const surprise = () => {
    playList(TRACKS.map((track) => track.id), undefined, { shuffle: true });
    openPlayer();
  };

  return (
    <div className="space-y-8">
      <section className="relative flex min-h-[26rem] flex-col overflow-hidden rounded-[2rem] shadow-2xl sm:min-h-[24rem]">
        <BeirutScene playing={isPlaying} />
        <div className="relative p-5 pb-32 sm:max-w-xl sm:p-8">
          <p className="inline-block rounded-full bg-black/35 px-3 py-1 text-sm font-semibold text-gold-soft">{t(greeting)}</p>
          <h1 className="display mt-3 text-5xl leading-[1.05] drop-shadow-lg sm:text-6xl">{t("heroTitle")}</h1>
          <p className="mt-2 max-w-xs text-sm font-medium text-white drop-shadow">{t("heroText")}</p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={surprise}
              className="glow-button inline-flex items-center gap-2 rounded-full bg-gold px-5 py-3 font-bold text-ink transition hover:scale-105 active:scale-95"
            >
              <Dices className="h-5 w-5" />
              {t("surprise")}
            </button>
            <ShareButton className="grid h-12 w-12 place-items-center rounded-full bg-black/45 backdrop-blur transition hover:scale-105 active:scale-95">
              <Share2 className="h-5 w-5" />
            </ShareButton>
          </div>
        </div>
        {featured && (
          <button
            type="button"
            onClick={() => playList(featured.trackIds)}
            className="absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-2xl bg-black/55 p-3 text-start backdrop-blur-md transition active:scale-[0.98] sm:inset-x-auto sm:start-6 sm:w-80"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-ink">
              <Play className="h-5 w-5 translate-x-px" fill="currentColor" />
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-semibold text-gold-soft">{t("featured")}</span>
              <span className="block truncate font-bold">{pick(featured.title, lang)}</span>
            </span>
          </button>
        )}
      </section>

      <Ticker />

      <section>
        <SectionTitle>{t("moodTitle")}</SectionTitle>
        <PlaylistShelf playlists={PLAYLISTS} navigate={navigate} />
      </section>

      <section>
        <SectionTitle>{t("vibeTitle")}</SectionTitle>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {USED_GENRES.map((genre, index) => (
            <button
              key={genre}
              type="button"
              onClick={() => playList(TRACKS.filter((track) => track.genres.includes(genre)).map((track) => track.id))}
              className="display relative h-20 overflow-hidden rounded-2xl p-3 text-start text-2xl transition last:odd:col-span-2 hover:-rotate-2 hover:scale-105 active:scale-95 sm:last:odd:col-span-1"
              style={{ background: GENRE_COLORS[index % GENRE_COLORS.length] }}
            >
              {genreName(genre, lang)}
              <Play className="absolute -bottom-3 -end-1 h-14 w-14 rotate-12 text-white/25" fill="currentColor" aria-hidden="true" />
            </button>
          ))}
        </div>
      </section>

      <section>
        <SectionTitle>{t("artists")}</SectionTitle>
        <ArtistRow artists={ARTISTS} navigate={navigate} />
      </section>

      <section>
        <SectionTitle>{t("allSongs")}</SectionTitle>
        <TrackList tracks={TRACKS} navigate={navigate} />
      </section>
    </div>
  );
}
