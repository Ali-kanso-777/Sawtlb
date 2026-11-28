"use client";

import { LoaderCircle, Pause, Play, Repeat, Repeat1, Shuffle, SkipBack, SkipForward, Volume2, VolumeX } from "lucide-react";
import { iconButton } from "@/components/TrackButtons";
import { useApp } from "@/context/AppContext";
import { usePlayer, usePlayerTime } from "@/context/PlayerContext";

export function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0:00";
  const total = Math.floor(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

export function PlayButton({ size = "md" }) {
  const { isPlaying, isLoading, togglePlay } = usePlayer();
  const { t } = useApp();
  const dimensions = size === "lg" ? "h-16 w-16" : "h-10 w-10";
  const iconSize = size === "lg" ? "h-7 w-7" : "h-5 w-5";
  return (
    <button
      type="button"
      onClick={togglePlay}
      className={`${dimensions} grid shrink-0 place-items-center rounded-full bg-gold text-ink transition hover:brightness-110 active:scale-90`}
      aria-label={isPlaying ? t("pause") : t("play")}
    >
      {isLoading && isPlaying ? (
        <LoaderCircle className={`${iconSize} animate-spin`} />
      ) : isPlaying ? (
        <Pause className={iconSize} fill="currentColor" />
      ) : (
        <Play className={`${iconSize} translate-x-px`} fill="currentColor" />
      )}
    </button>
  );
}

export function NextButton({ className = "" }) {
  const { next } = usePlayer();
  const { t } = useApp();
  return (
    <button type="button" onClick={next} className={`${iconButton} ${className}`} aria-label={t("next")}>
      <SkipForward className="h-6 w-6" fill="currentColor" />
    </button>
  );
}

// Playback controls stay left-to-right in every language, as music apps do.
export function Transport({ size = "md" }) {
  const { previous, shuffle, toggleShuffle, repeat, cycleRepeat } = usePlayer();
  const { t } = useApp();
  const repeatLabel = t(repeat === "one" ? "repeatOne" : repeat === "all" ? "repeatAll" : "repeatOff");
  const RepeatIcon = repeat === "one" ? Repeat1 : Repeat;

  return (
    <div dir="ltr" className={`flex items-center justify-center ${size === "lg" ? "w-full justify-between" : "gap-2"}`}>
      <button
        type="button"
        onClick={toggleShuffle}
        className={`${iconButton} ${shuffle ? "text-cedar-bright" : "text-muted"}`}
        aria-label={t("shuffle")}
        aria-pressed={shuffle}
        title={t("shuffle")}
      >
        <Shuffle className="h-5 w-5" />
      </button>
      <button type="button" onClick={previous} className={iconButton} aria-label={t("previous")}>
        <SkipBack className="h-6 w-6" fill="currentColor" />
      </button>
      <PlayButton size={size} />
      <NextButton />
      <button
        type="button"
        onClick={cycleRepeat}
        className={`${iconButton} ${repeat === "off" ? "text-muted" : "text-cedar-bright"}`}
        aria-label={repeatLabel}
        title={repeatLabel}
      >
        <RepeatIcon className="h-5 w-5" />
      </button>
    </div>
  );
}

export function SeekBar() {
  const { time, duration } = usePlayerTime();
  const { seek } = usePlayer();
  const { t } = useApp();
  const percent = duration ? (time / duration) * 100 : 0;
  return (
    <div dir="ltr" className="flex w-full items-center gap-2 text-xs tabular-nums text-muted">
      <span className="w-9 text-right">{formatTime(time)}</span>
      <input
        type="range"
        className="slider flex-1"
        style={{ "--fill": `${percent}%` }}
        min="0"
        max={duration || 1}
        step="0.1"
        value={Math.min(time, duration || 1)}
        disabled={!duration}
        onChange={(event) => seek(Number(event.target.value))}
        aria-label={t("seek")}
        aria-valuetext={`${formatTime(time)} / ${formatTime(duration)}`}
      />
      <span className="w-9">{formatTime(duration)}</span>
    </div>
  );
}

export function VolumeControl({ className = "" }) {
  const { volume, muted, setVolume, toggleMute, canSetVolume } = usePlayer();
  const { t } = useApp();
  const shown = muted ? 0 : volume;

  if (!canSetVolume) return <p className={`text-center text-xs text-muted ${className}`}>{t("volumeDevice")}</p>;

  return (
    <div dir="ltr" className={`flex items-center gap-1 ${className}`}>
      <button type="button" onClick={toggleMute} className={`${iconButton} text-muted`} aria-label={muted ? t("unmute") : t("mute")}>
        {shown === 0 ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
      </button>
      <input
        type="range"
        className="slider w-full"
        style={{ "--fill": `${shown * 100}%` }}
        min="0"
        max="1"
        step="0.01"
        value={shown}
        onChange={(event) => setVolume(Number(event.target.value))}
        aria-label={t("volume")}
      />
    </div>
  );
}

export function QualityBadge({ className = "" }) {
  const { activeSource } = usePlayer();
  const { dataSaver, t } = useApp();
  if (!activeSource) return null;

  const low = activeSource.quality === "low";
  const label = activeSource.offline ? t("qualityOffline") : low ? "LQ" : "HQ";
  const description = activeSource.offline
    ? t("qualityOffline")
    : low
      ? t("qualityLow")
      : dataSaver
        ? t("noLightVersion")
        : t("qualityHigh");
  const color = activeSource.offline || low ? "border-cedar-bright text-cedar-bright" : "border-gold/70 text-gold";

  return (
    <span
      className={`shrink-0 whitespace-nowrap rounded border px-1.5 py-0.5 text-[10px] font-bold ${color} ${className}`}
      title={description}
      aria-label={description}
    >
      {label}
    </span>
  );
}
