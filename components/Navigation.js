"use client";

import { Gauge, House, Library, Search, Settings } from "lucide-react";
import { APP_NAME, APP_NAME_AR } from "@/data/config";
import { PLAYLISTS } from "@/lib/catalog";
import { LANGUAGES, pick } from "@/lib/i18n";
import { useApp } from "@/context/AppContext";

const ITEMS = [
  { view: "home", icon: House, label: "home", short: "home" },
  { view: "search", icon: Search, label: "search", short: "search" },
  { view: "library", icon: Library, label: "library", short: "libraryShort" },
  { view: "settings", icon: Settings, label: "settings", short: "settings" },
];

export function Logo() {
  const { lang } = useApp();
  return (
    <span className="flex items-center gap-2">
      <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true">
        <rect width="32" height="32" rx="9" fill="#c8102e" />
        <g stroke="#fff" strokeWidth="2.4" strokeLinecap="round">
          <path d="M8 14v4M12 10v12M16 6.5v19M20 10v12M24 14v4" />
        </g>
      </svg>
      <span className="text-xl font-extrabold tracking-tight">{lang === "ar" ? APP_NAME_AR : APP_NAME}</span>
    </span>
  );
}

export function LanguageSwitch() {
  const { lang, setLang, t } = useApp();
  return (
    <div className="flex rounded-full bg-white/10 p-0.5" role="group" aria-label={t("language")}>
      {LANGUAGES.map((language) => (
        <button
          key={language.code}
          type="button"
          onClick={() => setLang(language.code)}
          aria-pressed={lang === language.code}
          aria-label={language.label}
          className={`h-8 min-w-9 rounded-full px-2 text-xs font-bold ${lang === language.code ? "bg-white text-ink" : "text-muted"}`}
        >
          {language.short}
        </button>
      ))}
    </div>
  );
}

export function DataSaverChip() {
  const { dataSaver, setDataSaver, showToast, t } = useApp();
  return (
    <button
      type="button"
      onClick={() => {
        setDataSaver(!dataSaver);
        showToast(t(dataSaver ? "dataSaverOff" : "dataSaverOn"));
      }}
      aria-pressed={dataSaver}
      aria-label={t("dataSaver")}
      title={t("dataSaver")}
      className={`flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-bold ${dataSaver ? "bg-cedar text-white" : "bg-white/10 text-muted"}`}
    >
      <Gauge className="h-4 w-4" />
      <span className="hidden sm:inline">{t("dataSaverShort")}</span>
    </button>
  );
}

export function Sidebar({ view, navigate }) {
  const { lang, t } = useApp();
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col overflow-y-auto border-e border-white/10 bg-surface p-4 pb-32 md:flex">
      <Logo />
      <nav className="mt-6 space-y-1">
        {ITEMS.map(({ view: target, icon: Icon, label }) => (
          <button
            key={target}
            type="button"
            onClick={() => navigate(target)}
            aria-current={view.name === target ? "page" : undefined}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-start font-semibold transition hover:bg-white/5 ${view.name === target ? "bg-white/10 text-white" : "text-muted"}`}
          >
            <Icon className="h-5 w-5" />
            {t(label)}
          </button>
        ))}
      </nav>
      <p className="mt-6 px-3 text-sm font-bold text-gold">{t("playlists")}</p>
      <ul className="mt-2 space-y-0.5">
        {PLAYLISTS.map((playlist) => (
          <li key={playlist.id}>
            <button
              type="button"
              onClick={() => navigate("playlist", playlist.id)}
              className={`w-full truncate rounded-lg px-3 py-2 text-start text-sm hover:text-white ${view.id === playlist.id ? "text-white" : "text-muted"}`}
            >
              {pick(playlist.title, lang)}
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}

export function BottomNav({ view, navigate }) {
  const { t } = useApp();
  return (
    <nav className="grid grid-cols-4 border-t border-white/10 bg-ink/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      {ITEMS.map(({ view: target, icon: Icon, short }) => (
        <button
          key={target}
          type="button"
          onClick={() => navigate(target)}
          aria-current={view.name === target ? "page" : undefined}
          className={`flex flex-col items-center gap-1 py-2 text-[11px] font-semibold ${view.name === target ? "text-gold" : "text-muted"}`}
        >
          <Icon className="h-5 w-5" />
          {t(short)}
        </button>
      ))}
    </nav>
  );
}
