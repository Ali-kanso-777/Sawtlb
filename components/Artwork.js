import { Heart, Download, Music } from "lucide-react";
import Scene from "@/components/Scenes";

// Cover art drawn in code (no image downloads): a playlist scene, or the
// three-arched window found on old Beirut houses over the song's own colours.
export default function Artwork({ colors, cover, icon, scene, className = "", rounded = "rounded-lg" }) {
  const Icon = { heart: Heart, download: Download, music: Music }[icon];
  return (
    <div
      className={`relative shrink-0 overflow-hidden ${rounded} ${className}`}
      style={{ background: `linear-gradient(145deg, ${colors[0]}, ${colors[1]})` }}
      aria-hidden="true"
    >
      {cover ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={cover} alt="" loading="lazy" className="h-full w-full object-cover" />
      ) : Icon ? (
        <Icon className="absolute inset-0 m-auto h-2/5 w-2/5 text-white" fill={icon === "heart" ? "currentColor" : "none"} />
      ) : scene ? (
        <Scene name={scene} />
      ) : (
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMax slice">
          <circle cx="76" cy="24" r="11" fill="#ffe08a" />
          <g fill="none" stroke="#fff" strokeWidth="2" opacity="0.85">
            <path d="M14 100V62a12 12 0 0 1 24 0v38" />
            <path d="M38 100V52a12 12 0 0 1 24 0v48" />
            <path d="M62 100V62a12 12 0 0 1 24 0v38" />
          </g>
          <path d="M38 100V52a12 12 0 0 1 24 0v48Z" fill="#000" opacity="0.25" />
        </svg>
      )}
    </div>
  );
}
