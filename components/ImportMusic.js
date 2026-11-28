"use client";

import { useRef } from "react";
import { FolderPlus, LoaderCircle } from "lucide-react";
import { useApp } from "@/context/AppContext";

export default function ImportMusic() {
  const { importFiles, importing, t } = useApp();
  const input = useRef(null);

  return (
    <div className="rounded-3xl border-2 border-dashed border-white/25 bg-surface p-5 text-center">
      <input
        ref={input}
        type="file"
        accept="audio/*,.mp3,.m4a"
        multiple
        hidden
        onChange={(event) => {
          importFiles([...event.target.files]);
          event.target.value = ""; // Allows choosing the same file again later.
        }}
      />
      <button
        type="button"
        onClick={() => input.current.click()}
        disabled={importing}
        className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 font-bold text-ink active:scale-95 disabled:opacity-60"
      >
        {importing ? <LoaderCircle className="h-5 w-5 animate-spin" /> : <FolderPlus className="h-5 w-5" />}
        {t(importing ? "adding" : "addMusic")}
      </button>
      <p className="mx-auto mt-3 max-w-md text-sm text-muted">{t("addMusicHelp")}</p>
    </div>
  );
}
