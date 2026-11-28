"use client";

import { useEffect, useState } from "react";
import { CircleCheck, Download, Heart, LoaderCircle, Trash2 } from "lucide-react";
import { useApp } from "@/context/AppContext";

export const iconButton =
  "grid h-10 w-10 shrink-0 place-items-center rounded-full transition hover:bg-white/10 active:scale-90";

export function LikeButton({ track, className = "" }) {
  const { likes, toggleLike, t } = useApp();
  const liked = likes.includes(track.id);
  return (
    <button
      type="button"
      onClick={() => toggleLike(track.id)}
      className={`${iconButton} ${liked ? "text-crimson-bright" : "text-muted"} ${className}`}
      aria-label={liked ? t("unlike") : t("like")}
      aria-pressed={liked}
      title={liked ? t("unlike") : t("like")}
    >
      <Heart key={String(liked)} className={`h-5 w-5 ${liked ? "pop" : ""}`} fill={liked ? "currentColor" : "none"} />
    </button>
  );
}

// Deleting needs two taps, so a song is not removed by accident.
function RemoveButton({ track, className }) {
  const { removeImported, showToast, t } = useApp();
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return undefined;
    const timer = setTimeout(() => setArmed(false), 3500);
    return () => clearTimeout(timer);
  }, [armed]);

  return (
    <button
      type="button"
      onClick={() => {
        if (armed) removeImported(track.id);
        else {
          setArmed(true);
          showToast(t("deleteAgain"));
        }
      }}
      className={`${iconButton} ${armed ? "bg-crimson text-white" : "text-muted"} ${className}`}
      aria-label={t(armed ? "deleteAgain" : "deleteSong")}
      title={t("deleteSong")}
    >
      <Trash2 className="h-5 w-5" />
    </button>
  );
}

// Online songs get a download button. Songs from "My Music" are already on the
// device, so lists show a delete button for them instead.
export function SaveButton({ track, className = "", allowRemove = false }) {
  if (!track.imported) return <DownloadButton track={track} className={className} />;
  return allowRemove ? <RemoveButton track={track} className={className} /> : null;
}

function DownloadButton({ track, className }) {
  const { saved, progress, toggleSaved, t } = useApp();
  const percent = progress[track.id];
  const saving = percent !== undefined;
  const isSaved = Boolean(saved[track.id]);
  const label = saving ? `${t("saving")} ${percent}%` : isSaved ? t("removeOffline") : t("saveOffline");

  return (
    <button
      type="button"
      onClick={() => toggleSaved(track)}
      disabled={saving}
      className={`${iconButton} ${isSaved ? "text-cedar-bright" : "text-muted"} ${className}`}
      aria-label={label}
      title={label}
    >
      {saving ? (
        <span className="relative grid place-items-center">
          <LoaderCircle className="h-7 w-7 animate-spin text-gold" />
          <span className="absolute text-[9px] font-bold text-white">{percent}</span>
        </span>
      ) : isSaved ? (
        <CircleCheck className="h-5 w-5" />
      ) : (
        <Download className="h-5 w-5" />
      )}
    </button>
  );
}
