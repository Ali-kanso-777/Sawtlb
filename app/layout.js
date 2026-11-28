import { Lalezar, Readex_Pro } from "next/font/google";
import { APP_NAME } from "@/data/config";
import "./globals.css";

// One typeface that covers English, French and Arabic.
const readex = Readex_Pro({ subsets: ["latin", "latin-ext", "arabic"], variable: "--font-readex", display: "swap" });
// A bold poster-style typeface for headlines, also in Arabic and French.
const lalezar = Lalezar({ weight: "400", subsets: ["latin", "latin-ext", "arabic"], variable: "--font-lalezar", display: "swap" });

export const metadata = {
  title: `${APP_NAME} · Lebanese music`,
  description: "Lebanese playlists in English, Arabic and French, with offline listening and Data Saver.",
  manifest: "/manifest.json",
  applicationName: APP_NAME,
  appleWebApp: { capable: true, title: APP_NAME, statusBarStyle: "black-translucent" },
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0c0716",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" dir="ltr" className={`${readex.variable} ${lalezar.variable}`} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
