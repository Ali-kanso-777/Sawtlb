"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, Square } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { usePlayer } from "@/context/PlayerContext";

const SPEECH_LANGUAGE = { en: "en-US", ar: "ar-LB", fr: "fr-FR" };

// "Say the words": turns speech into text using the browser's own speech
// recognition, then searches titles and lyrics with it. It understands words,
// not melodies.
export default function VoiceSearch({ onWords }) {
  const { lang, t, showToast } = useApp();
  const { pause } = usePlayer();
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const recognition = useRef(null);

  useEffect(() => {
    setSupported(Boolean(window.SpeechRecognition || window.webkitSpeechRecognition));
    return () => recognition.current?.abort();
  }, []);

  const start = () => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const session = new Recognition();
    session.lang = SPEECH_LANGUAGE[lang] || "en-US";
    session.interimResults = true;
    session.onresult = (event) => {
      onWords([...event.results].map((result) => result[0].transcript).join(" "));
    };
    session.onerror = (event) => {
      if (event.error === "aborted") return;
      const blocked = event.error === "not-allowed" || event.error === "service-not-allowed";
      showToast(t(blocked ? "micBlocked" : "micFailed"));
    };
    session.onend = () => setListening(false);
    recognition.current = session;
    pause(); // So the microphone does not hear the app's own music.
    try {
      session.start();
      setListening(true);
    } catch {
      showToast(t("micFailed"));
    }
  };

  if (!supported) return <p className="text-center text-sm text-muted">{t("micUnsupported")}</p>;

  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <button
        type="button"
        onClick={listening ? () => recognition.current?.stop() : start}
        className={`grid h-20 w-20 place-items-center rounded-full text-white transition active:scale-90 ${listening ? "listening bg-crimson" : "bg-gradient-to-br from-crimson to-[#7c3aed]"}`}
        aria-label={t(listening ? "micStop" : "micStart")}
        aria-pressed={listening}
      >
        {listening ? <Square className="h-7 w-7" fill="currentColor" /> : <Mic className="h-8 w-8" />}
      </button>
      <p role="status" className="text-sm font-semibold">{t(listening ? "micListening" : "micStart")}</p>
    </div>
  );
}
