"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { APP_NAME } from "@/data/config";
import { getTrack, TRACKS } from "@/lib/catalog";
import { trackArtist, trackTitle } from "@/lib/i18n";
import { readSetting, writeSetting } from "@/lib/storage";
import { useApp } from "@/context/AppContext";

const PlayerContext = createContext(null);
// Playback time changes several times a second, so it has its own context
// to avoid redrawing the whole app each time.
const TimeContext = createContext({ time: 0, duration: 0 });

export const usePlayer = () => useContext(PlayerContext);
export const usePlayerTime = () => useContext(TimeContext);

function shuffled(ids) {
  const copy = [...ids];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// The built-in songs, used as the queue before anything is chosen.
const ALL_IDS = TRACKS.map((track) => track.id);

export function PlayerProvider({ children }) {
  const { lang, dataSaver, saved, library, showToast, t } = useApp();
  const audioRef = useRef(null);

  const [player, setPlayer] = useState({
    base: ALL_IDS, // the list in its normal order
    queue: ALL_IDS, // the order actually being played
    index: 0,
    shuffle: false,
    repeat: "off", // "off" | "all" | "one"
  });
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [source, setSource] = useState(null);
  const [timing, setTiming] = useState({ time: 0, duration: 0 });
  const [volume, setVolumeState] = useState(1);
  const [muted, setMuted] = useState(false);
  const [canSetVolume, setCanSetVolume] = useState(true);

  // Refs always hold the newest values, so lock-screen buttons never act on old data.
  const playerRef = useRef(player);
  const settingsRef = useRef({ dataSaver, saved });
  const loadedIdRef = useRef(null);
  settingsRef.current = { dataSaver, saved };

  const update = useCallback((changes) => {
    playerRef.current = { ...playerRef.current, ...changes };
    setPlayer(playerRef.current);
  }, []);

  const currentTrack = getTrack(player.queue[player.index]);

  const resolveSource = useCallback((track) => {
    const { dataSaver: saver, saved: offline } = settingsRef.current;
    if (track.imported) return { url: track.src, quality: "high", offline: true };
    const copy = offline[track.id];
    if (copy) return { url: copy.url, quality: copy.quality, offline: true };
    if (saver && track.srcLow) return { url: track.srcLow, quality: "low", offline: false };
    return { url: track.src, quality: "high", offline: false };
  }, []);

  const startPlayback = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.play().catch((error) => {
      // "AbortError" just means another song was chosen before this one started.
      if (error?.name === "AbortError") return;
      setIsPlaying(false);
      setIsLoading(false);
    });
  }, []);

  const loadAndPlay = useCallback(
    (id) => {
      const audio = audioRef.current;
      const track = getTrack(id);
      if (!audio || !track) return;
      const nextSource = resolveSource(track);
      loadedIdRef.current = id;
      setSource({ ...nextSource, id });
      setTiming({ time: 0, duration: 0 });
      setIsLoading(true);
      audio.src = nextSource.url;
      startPlayback();
    },
    [resolveSource, startPlayback],
  );

  const goTo = useCallback(
    (index) => {
      update({ index });
      loadAndPlay(playerRef.current.queue[index]);
    },
    [update, loadAndPlay],
  );

  const playList = useCallback(
    (requestedIds, startId, { shuffle } = {}) => {
      // Skip ids that no longer exist, e.g. a song deleted but still in a playlist.
      const ids = requestedIds.filter((id) => getTrack(id));
      if (!ids.length) return;
      const useShuffle = shuffle ?? playerRef.current.shuffle;
      const first = startId || (useShuffle ? ids[Math.floor(Math.random() * ids.length)] : ids[0]);
      const queue = useShuffle ? [first, ...shuffled(ids.filter((id) => id !== first))] : ids;
      const index = Math.max(0, queue.indexOf(first));
      update({ base: ids, queue, index, shuffle: useShuffle });
      loadAndPlay(queue[index]);
    },
    [update, loadAndPlay],
  );

  const resume = useCallback(() => {
    const audio = audioRef.current;
    const { queue, index } = playerRef.current;
    if (!audio) return;
    // Load again if nothing is loaded yet or the last attempt failed.
    if (loadedIdRef.current !== queue[index] || audio.error) loadAndPlay(queue[index]);
    else startPlayback();
  }, [loadAndPlay, startPlayback]);

  const pause = useCallback(() => audioRef.current?.pause(), []);

  const togglePlay = useCallback(() => {
    if (audioRef.current?.paused) resume();
    else pause();
  }, [resume, pause]);

  const seek = useCallback((seconds) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration)) return;
    audio.currentTime = Math.min(Math.max(seconds, 0), audio.duration);
    setTiming({ time: audio.currentTime, duration: audio.duration });
  }, []);

  const next = useCallback(() => {
    const { queue, index } = playerRef.current;
    goTo((index + 1) % queue.length);
  }, [goTo]);

  const previous = useCallback(() => {
    const audio = audioRef.current;
    const { queue, index, repeat } = playerRef.current;
    // Like most music apps: restart the song first, press again to go back.
    if (audio && audio.currentTime > 3) seek(0);
    else if (index > 0) goTo(index - 1);
    else if (repeat === "all") goTo(queue.length - 1);
    else if (loadedIdRef.current) seek(0);
  }, [goTo, seek]);

  const handleEnded = () => {
    const { queue, index, repeat } = playerRef.current;
    if (repeat === "one") {
      audioRef.current.currentTime = 0;
      startPlayback();
    } else if (index + 1 < queue.length) goTo(index + 1);
    else if (repeat === "all") goTo(0);
    else setIsPlaying(false);
  };

  const toggleShuffle = useCallback(() => {
    const { shuffle, base, queue, index } = playerRef.current;
    const currentId = queue[index];
    if (shuffle) {
      update({ shuffle: false, queue: base, index: Math.max(0, base.indexOf(currentId)) });
    } else {
      update({
        shuffle: true,
        queue: [currentId, ...shuffled(base.filter((id) => id !== currentId))],
        index: 0,
      });
    }
  }, [update]);

  const cycleRepeat = useCallback(() => {
    const order = { off: "all", all: "one", one: "off" };
    update({ repeat: order[playerRef.current.repeat] });
  }, [update]);

  const setVolume = useCallback((value) => {
    setVolumeState(value);
    setMuted(false);
    writeSetting("volume", value);
  }, []);

  const toggleMute = useCallback(() => setMuted((value) => !value), []);

  useEffect(() => {
    setVolumeState(readSetting("volume", 1));
    // iPhones and iPads only allow the hardware buttons to change the volume.
    const isAppleMobile =
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    setCanSetVolume(!isAppleMobile);
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = Math.min(Math.max(volume, 0), 1);
    audio.muted = muted;
  }, [volume, muted]);

  // If a song is deleted from "My Music", take it out of the queue.
  useEffect(() => {
    const { queue, base, index } = playerRef.current;
    if (base.every(getTrack)) return;
    const currentId = queue[index];
    const nextQueue = queue.filter(getTrack);
    const nextBase = base.filter(getTrack);
    if (getTrack(currentId)) {
      update({ queue: nextQueue, base: nextBase, index: nextQueue.indexOf(currentId) });
      return;
    }
    const audio = audioRef.current;
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    loadedIdRef.current = null;
    setSource(null);
    setIsLoading(false);
    setTiming({ time: 0, duration: 0 });
    update(
      nextQueue.length ? { queue: nextQueue, base: nextBase, index: 0 } : { queue: ALL_IDS, base: ALL_IDS, index: 0 },
    );
  }, [library, update]);

  // Space bar plays / pauses on computers.
  useEffect(() => {
    const onKey = (event) => {
      if (event.code !== "Space" || event.repeat) return;
      if (event.target.closest?.("input, textarea, select, button, a")) return;
      event.preventDefault();
      togglePlay();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [togglePlay]);

  // Lock-screen and headphone controls.
  useEffect(() => {
    if (!("mediaSession" in navigator)) return undefined;
    const handlers = {
      play: resume,
      pause,
      previoustrack: previous,
      nexttrack: next,
      seekto: (details) => seek(details.seekTime),
    };
    const setHandler = (action, handler) => {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch {
        // This browser does not support that particular button.
      }
    };
    Object.entries(handlers).forEach(([action, handler]) => setHandler(action, handler));
    return () => Object.keys(handlers).forEach((action) => setHandler(action, null));
  }, [resume, pause, previous, next, seek]);

  useEffect(() => {
    if (!("mediaSession" in navigator) || !currentTrack || !window.MediaMetadata) return;
    const artwork = currentTrack.cover
      ? [{ src: currentTrack.cover }]
      : [
          { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
        ];
    navigator.mediaSession.metadata = new window.MediaMetadata({
      title: trackTitle(currentTrack, lang),
      artist: trackArtist(currentTrack, lang),
      album: APP_NAME,
      artwork,
    });
  }, [currentTrack, lang]);

  useEffect(() => {
    if ("mediaSession" in navigator) navigator.mediaSession.playbackState = isPlaying ? "playing" : "paused";
  }, [isPlaying]);

  const syncTiming = () => {
    const audio = audioRef.current;
    const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
    setTiming({ time: audio.currentTime, duration });
    if (duration && navigator.mediaSession?.setPositionState) {
      try {
        navigator.mediaSession.setPositionState({
          duration,
          playbackRate: audio.playbackRate,
          position: Math.min(audio.currentTime, duration),
        });
      } catch {
        // Ignore browsers that reject position updates mid-load.
      }
    }
  };

  const handleError = () => {
    if (!audioRef.current.getAttribute("src")) return;
    setIsLoading(false);
    setIsPlaying(false);
    showToast(t("playFailed"));
  };

  // What is (or is about to be) playing, used by the quality badge.
  const activeSource = useMemo(() => {
    if (!currentTrack) return null;
    return source?.id === currentTrack.id ? source : resolveSource(currentTrack);
  }, [currentTrack, source, saved, dataSaver, resolveSource]);

  const value = useMemo(
    () => ({
      currentTrack,
      activeSource,
      listKey: source ? player.base.join() : "", // which list is playing
      isPlaying,
      isLoading,
      shuffle: player.shuffle,
      repeat: player.repeat,
      volume,
      muted,
      canSetVolume,
      playList,
      togglePlay,
      pause,
      next,
      previous,
      seek,
      toggleShuffle,
      cycleRepeat,
      setVolume,
      toggleMute,
    }),
    [currentTrack, activeSource, source, player.base, isPlaying, isLoading, player.shuffle, player.repeat, volume, muted, canSetVolume, playList, togglePlay, pause, next, previous, seek, toggleShuffle, cycleRepeat, setVolume, toggleMute],
  );

  return (
    <PlayerContext.Provider value={value}>
      <TimeContext.Provider value={timing}>
        {children}
        <audio
          ref={audioRef}
          preload={dataSaver ? "none" : "auto"}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onPlaying={() => setIsLoading(false)}
          onWaiting={() => setIsLoading(true)}
          onCanPlay={() => setIsLoading(false)}
          onTimeUpdate={syncTiming}
          onDurationChange={syncTiming}
          onEnded={handleEnded}
          onError={handleError}
        />
      </TimeContext.Provider>
    </PlayerContext.Provider>
  );
}
