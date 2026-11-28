"use client";

import { Smartphone, Trash2 } from "lucide-react";
import { LanguageSwitch } from "@/components/Navigation";
import { songCount } from "@/components/views/CollectionView";
import { useApp } from "@/context/AppContext";
import { formatSize } from "@/lib/offline";

function Card({ title, children }) {
  return (
    <section className="rounded-2xl bg-surface p-5">
      <h2 className="mb-3 text-lg font-bold">{title}</h2>
      {children}
    </section>
  );
}

export default function SettingsView() {
  const { t, dataSaver, setDataSaver, saved, clearDownloads, installed, canInstall, install } = useApp();
  const copies = Object.values(saved);
  const totalSize = copies.reduce((sum, copy) => sum + copy.size, 0);

  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="display mb-6 text-4xl">{t("settings")}</h1>

      <Card title={t("language")}>
        <div className="inline-block">
          <LanguageSwitch />
        </div>
      </Card>

      <section className="rounded-2xl bg-surface p-5">
        <div className="flex items-center justify-between gap-4">
          <h2 id="data-saver-label" className="text-lg font-bold">{t("dataSaver")}</h2>
          <button
            type="button"
            role="switch"
            aria-checked={dataSaver}
            aria-labelledby="data-saver-label"
            onClick={() => setDataSaver(!dataSaver)}
            className={`flex h-8 w-14 shrink-0 items-center rounded-full p-1 transition ${dataSaver ? "justify-end bg-cedar" : "justify-start bg-white/20"}`}
          >
            <span className="h-6 w-6 rounded-full bg-white shadow" />
          </button>
        </div>
        <p className="mt-2 text-sm text-muted">{t("dataSaverHelp")}</p>
      </section>

      <Card title={t("storage")}>
        <p className="text-sm text-muted">{t("storageUsed", { n: songCount(t, copies.length), size: formatSize(totalSize) })}</p>
        <button
          type="button"
          onClick={clearDownloads}
          disabled={!copies.length}
          className="mt-3 inline-flex items-center gap-2 rounded-full border border-crimson-bright/60 px-4 py-2 text-sm font-bold text-crimson-bright disabled:opacity-40"
        >
          <Trash2 className="h-4 w-4" />
          {t("clearDownloads")}
        </button>
      </Card>

      <Card title={t("install")}>
        {installed ? (
          <p className="text-sm text-cedar-bright">{t("installed")}</p>
        ) : (
          <div className="space-y-3 text-sm text-muted">
            {canInstall && (
              <button type="button" onClick={install} className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 font-bold text-ink">
                <Smartphone className="h-4 w-4" />
                {t("installButton")}
              </button>
            )}
            <p>{t("installIos")}</p>
            <p>{t("installAndroid")}</p>
          </div>
        )}
      </Card>

      <Card title={t("about")}>
        <p className="text-sm text-muted">{t("credits")}</p>
      </Card>
    </div>
  );
}
