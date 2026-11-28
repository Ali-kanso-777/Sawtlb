"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { DEFAULT_LANGUAGE } from "@/data/config";
import { LANGUAGES, translate } from "@/lib/i18n";
import { readSetting, writeSetting } from "@/lib/storage";
import { loadLikes, saveLikes } from "@/lib/likesStore";
import { clearSavedTracks, deleteSavedTrack, downloadTrack, listSavedTracks } from "@/lib/offline";
import { addToLibrary, deleteFromLibrary, isAudioFile, listLibrary, toTrack } from "@/lib/library";
import { setImportedTracks } from "@/lib/catalog";

const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

const toSavedEntry = (record) => ({
  url: URL.createObjectURL(record.blob),
  size: record.size,
  quality: record.quality,
});

export function AppProvider({ children }) {
  const [lang, setLangState] = useState(DEFAULT_LANGUAGE);
  const [dataSaver, setDataSaverState] = useState(false);
  const [likes, setLikes] = useState([]);
  const [saved, setSaved] = useState({});
  const [progress, setProgress] = useState({});
  const [online, setOnline] = useState(true);
  const [toast, setToast] = useState("");
  const [installPrompt, setInstallPrompt] = useState(null);
  const [installed, setInstalled] = useState(false);
  const toastTimer = useRef(null);
  const busy = useRef(new Set());
  const likesRef = useRef([]);
  const [library, setLibrary] = useState([]);
  const [importing, setImporting] = useState(false);
  const libraryRef = useRef([]);

  // Updates the song catalogue first, then redraws the screens that use it.
  const applyLibrary = useCallback((tracks) => {
    libraryRef.current = tracks;
    setImportedTracks(tracks);
    setLibrary(tracks);
  }, []);

  const dir = LANGUAGES.find((language) => language.code === lang)?.dir || "ltr";
  const t = useCallback((key, values) => translate(lang, key, values), [lang]);

  // Load everything remembered on this device.
  useEffect(() => {
    const storedLang = readSetting("lang", DEFAULT_LANGUAGE);
    if (LANGUAGES.some((language) => language.code === storedLang)) setLangState(storedLang);

    // On a first visit, follow the phone's own "data saver" setting if it is on.
    setDataSaverState(readSetting("dataSaver", Boolean(navigator.connection?.saveData)));

    loadLikes().then((ids) => {
      likesRef.current = ids;
      setLikes(ids);
    });

    let cancelled = false;
    listLibrary()
      .then((records) => {
        if (!cancelled) applyLibrary(records.map(toTrack));
      })
      .catch(() => {});
    listSavedTracks()
      .then((records) => {
        if (cancelled) return;
        setSaved(Object.fromEntries(records.map((record) => [record.id, toSavedEntry(record)])));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [applyLibrary]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  useEffect(() => {
    setInstalled(window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true);
    const onPrompt = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    const onInstalled = () => {
      setInstalled(true);
      setInstallPrompt(null);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const showToast = useCallback((message) => {
    clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = setTimeout(() => setToast(""), 3500);
  }, []);

  const setLang = useCallback((code) => {
    setLangState(code);
    writeSetting("lang", code);
  }, []);

  const setDataSaver = useCallback((value) => {
    setDataSaverState(value);
    writeSetting("dataSaver", value);
  }, []);

  const toggleLike = useCallback((id) => {
    const current = likesRef.current;
    const nextLikes = current.includes(id) ? current.filter((item) => item !== id) : [id, ...current];
    likesRef.current = nextLikes;
    setLikes(nextLikes);
    saveLikes(nextLikes);
  }, []);

  const toggleSaved = useCallback(
    async (track) => {
      if (busy.current.has(track.id)) return;
      busy.current.add(track.id);
      try {
        if (saved[track.id]) {
          await deleteSavedTrack(track.id);
          setSaved(({ [track.id]: _removed, ...rest }) => rest);
          showToast(t("removedToast"));
          return;
        }
        setProgress((current) => ({ ...current, [track.id]: 0 }));
        const useLow = dataSaver && Boolean(track.srcLow);
        const record = await downloadTrack(
          track.id,
          useLow ? track.srcLow : track.src,
          useLow ? "low" : "high",
          (percent) => setProgress((current) => ({ ...current, [track.id]: percent })),
        );
        setSaved((current) => ({ ...current, [track.id]: toSavedEntry(record) }));
        showToast(t("savedToast"));
      } catch {
        showToast(t("saveFailed"));
      } finally {
        busy.current.delete(track.id);
        setProgress(({ [track.id]: _done, ...rest }) => rest);
      }
    },
    [saved, dataSaver, showToast, t],
  );

  const clearDownloads = useCallback(async () => {
    try {
      await clearSavedTracks();
      setSaved({});
      showToast(t("removedToast"));
    } catch {
      showToast(t("saveFailed"));
    }
  }, [showToast, t]);

  const importFiles = useCallback(
    async (files) => {
      if (!files.length) return;
      setImporting(true);
      let added = 0;
      let failed = 0;
      for (const file of files) {
        try {
          if (!isAudioFile(file)) throw new Error("Not a playable audio file");
          const record = await addToLibrary(file, t("unknownArtist"));
          if (!libraryRef.current.some((track) => track.id === record.id)) {
            applyLibrary([...libraryRef.current, toTrack(record)]);
          }
          added += 1;
        } catch {
          failed += 1;
        }
      }
      setImporting(false);
      showToast(t(failed ? "addedSome" : "addedAll", { n: added, failed }));
    },
    [applyLibrary, showToast, t],
  );

  const removeImported = useCallback(
    async (id) => {
      try {
        await deleteFromLibrary(id);
        applyLibrary(libraryRef.current.filter((track) => track.id !== id));
        showToast(t("songDeleted"));
      } catch {
        showToast(t("deleteFailed"));
      }
    },
    [applyLibrary, showToast, t],
  );

  const install = useCallback(async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    setInstallPrompt(null);
  }, [installPrompt]);

  const value = useMemo(
    () => ({
      lang,
      dir,
      t,
      setLang,
      dataSaver,
      setDataSaver,
      likes,
      toggleLike,
      saved,
      progress,
      toggleSaved,
      clearDownloads,
      online,
      toast,
      showToast,
      installed,
      canInstall: Boolean(installPrompt),
      install,
      library,
      importing,
      importFiles,
      removeImported,
    }),
    [library, importing, importFiles, removeImported, lang,dir, t, setLang, dataSaver, setDataSaver, likes, toggleLike, saved, progress, toggleSaved, clearDownloads, online, toast, showToast, installed, installPrompt, install],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
