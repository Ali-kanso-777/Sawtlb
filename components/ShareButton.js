"use client";

import { Share2 } from "lucide-react";
import { iconButton } from "@/components/TrackButtons";
import { APP_NAME } from "@/data/config";
import { useApp } from "@/context/AppContext";
import { trackArtist, trackTitle } from "@/lib/i18n";

// Opens the phone's share sheet (WhatsApp, Instagram and so on).
// Where there is none, the message is copied instead.
export default function ShareButton({ track, className = iconButton, children }) {
  const { lang, t, showToast } = useApp();

  const share = async () => {
    const text = track
      ? t("shareSong", { song: trackTitle(track, lang), artist: trackArtist(track, lang), app: APP_NAME })
      : t("shareApp", { app: APP_NAME });
    const url = window.location.origin;
    try {
      if (navigator.share) {
        await navigator.share({ title: APP_NAME, text, url });
        return;
      }
    } catch (error) {
      if (error?.name === "AbortError") return; // The listener closed the share sheet.
    }
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      showToast(t("linkCopied"));
    } catch {
      showToast(url);
    }
  };

  return (
    <button type="button" onClick={share} className={className} aria-label={t("share")} title={t("share")}>
      {children || <Share2 className="h-5 w-5" />}
    </button>
  );
}
