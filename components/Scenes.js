// Illustrations drawn in code, so they cost no mobile data.

function NightDrive() {
  return (
    <>
      <circle cx="74" cy="24" r="10" fill="#ffe2a3" />
      <path d="M0 56h12V40h12v16h8V32h14v24h22V44h12v12h20v44H0Z" fill="#070b1f" opacity="0.75" />
      <path d="M38 56h24l30 44H8Z" fill="#05070f" />
      <path className="road-line" d="M50 58v42" stroke="#ffd25f" strokeWidth="2.5" strokeDasharray="7 7" />
      <g fill="#ffd25f">
        <circle className="twinkle" cx="17" cy="46" r="1.4" />
        <circle className="twinkle [animation-delay:-1s]" cx="37" cy="39" r="1.4" />
        <circle className="twinkle [animation-delay:-0.5s]" cx="74" cy="50" r="1.4" />
      </g>
    </>
  );
}

function Tarab() {
  return (
    <>
      <g fill="none" stroke="#ffe2a3">
        {[16, 26, 36, 46].map((radius, index) => (
          <circle key={radius} className="ripple" style={{ animationDelay: `${index * -0.6}s` }} cx="42" cy="62" r={radius} strokeWidth="0.8" />
        ))}
      </g>
      <g transform="rotate(38 46 58)">
        <ellipse cx="46" cy="68" rx="19" ry="24" fill="#7c3f12" stroke="#ffe2a3" strokeWidth="1.5" />
        <circle cx="46" cy="66" r="6" fill="#2a1407" stroke="#ffe2a3" />
        <path d="M43 46V14h6v32" fill="#3b1c09" />
        <path d="M44 14v62M48 14v62" stroke="#fff3d0" strokeWidth="0.6" />
        <path d="M38 78h16M43 14l-9-7M49 14l9-7" stroke="#ffe2a3" strokeWidth="2" />
      </g>
    </>
  );
}

function Rooftop() {
  return (
    <>
      <circle cx="26" cy="28" r="13" fill="#ffcf5c" />
      <g fill="none" stroke="#fff" strokeWidth="2">
        <path d="M22 100V70a8 8 0 0 1 16 0v30M42 100V62a8 8 0 0 1 16 0v38M62 100V70a8 8 0 0 1 16 0v30" />
      </g>
      <path className="sway" d="M0 38q25 16 50 4t50 2" fill="none" stroke="#fff" strokeWidth="0.8" />
      <g fill="#ffe27a">
        {[[12, 43], [28, 48], [44, 44], [60, 41], [76, 43], [90, 46]].map(([x, y], index) => (
          <circle key={x} className="twinkle" style={{ animationDelay: `${index * -0.35}s` }} cx={x} cy={y} r="2.4" />
        ))}
      </g>
    </>
  );
}

function Dabke() {
  return (
    <>
      <path d="m0 20 10-10 10 10 10-10 10 10 10-10 10 10 10-10 10 10 10-10 10 10" fill="none" stroke="#fff" strokeWidth="2.5" />
      <path d="m0 30 10-10 10 10 10-10 10 10 10-10 10 10 10-10 10 10 10-10 10 10" fill="none" stroke="#ffd25f" strokeWidth="2.5" />
      {[16, 39, 62, 85].map((x, index) => (
        <g key={x} className="dance" style={{ animationDelay: `${index * -0.18}s` }} stroke="#fff" strokeWidth="3.5" strokeLinecap="round" fill="none">
          <circle cx={x} cy="49" r="5" fill="#fff" stroke="none" />
          <path d={`M${x} 57v20M${x - 12} 58l12 6 12-6M${x} 77l-7 15M${x} 77l9 8-1 8`} />
        </g>
      ))}
    </>
  );
}

function Coffee() {
  return (
    <>
      <circle cx="50" cy="68" r="38" fill="#fff" opacity="0.08" />
      <ellipse cx="48" cy="86" rx="34" ry="6" fill="#f6e7cf" />
      <path d="M25 54h46c0 22-8 31-23 31S25 76 25 54Z" fill="#fff6e6" />
      <path d="M70 58c16-2 16 18-3 18" fill="none" stroke="#fff6e6" strokeWidth="5" />
      <ellipse cx="48" cy="54" rx="23" ry="4" fill="#4a2411" />
      <g fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round">
        {[36, 48, 60].map((x, index) => (
          <path key={x} className="steam" style={{ animationDelay: `${index * -0.8}s` }} d={`M${x} 44c-8-8 8-12 0-22`} />
        ))}
      </g>
      <path d="M25 64h45" stroke="#c8102e" strokeWidth="4" />
    </>
  );
}

const SCENES = { night: NightDrive, tarab: Tarab, rooftop: Rooftop, dabke: Dabke, coffee: Coffee };

export default function Scene({ name }) {
  const Drawing = SCENES[name];
  if (!Drawing) return null;
  return (
    <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMin meet">
      <Drawing />
    </svg>
  );
}

// [position from the left, height]
const BUILDINGS = [
  [-236, 54], [-216, 80], [-176, 62], [-136, 94], [-96, 50], [-56, 76], [-16, 58],
  [4, 62], [24, 88], [44, 50], [64, 104], [84, 72], [104, 94], [124, 58], [144, 80], [164, 46], [184, 66],
  [336, 52], [356, 84], [396, 60], [436, 92], [476, 56], [516, 72], [556, 48],
];

// A row of sea waves wide enough for any screen.
const wavePath = (y) => `M-720 ${y}q20-9 40 0${"t40 0".repeat(46)}v140H-720Z`;

// The big picture at the top of the home screen: Beirut at sunset with the
// Raouche rocks. The buildings bounce like an equalizer while music plays.
export function BeirutScene({ playing }) {
  return (
    <svg
      viewBox="70 0 260 270"
      preserveAspectRatio="xMidYMax meet"
      className={`absolute inset-0 h-full w-full ${playing ? "" : "still"}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="270" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#1b0b3f" />
          <stop offset="0.55" stopColor="#a8175c" />
          <stop offset="1" stopColor="#ff8a3d" />
        </linearGradient>
        <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff1a8" />
          <stop offset="1" stopColor="#ff5a4e" />
        </linearGradient>
      </defs>
      <rect x="-720" y="-300" width="1840" height="620" fill="url(#sky)" />
      <g fill="#fff">
        {[[-90, 30], [-20, 66], [30, 20], [92, 44], [150, 14], [214, 36], [262, 12], [310, 30], [372, 62], [186, 70], [440, 22]].map(([x, y], index) => (
          <circle key={x} className="twinkle" style={{ animationDelay: `${index * -0.4}s` }} cx={x} cy={y} r="1.4" />
        ))}
      </g>
      <circle className="sun" cx="262" cy="150" r="48" fill="url(#sun)" />
      <g fill="#240a36">
        {BUILDINGS.map(([x, height], index) => (
          <g key={x} className="skyline" style={{ animationDelay: `${(index * 7) % 10 * -0.11}s` }}>
            <rect x={x} y={200 - height} width="18" height={height} rx="2" />
            <path d={`M${x + 5} ${208 - height}h3m4 0h3M${x + 5} ${222 - height}h3m4 0h3`} stroke="#ffd25f" strokeWidth="3" />
          </g>
        ))}
      </g>
      <g fill="#1a0828">
        <path d="m225 205 6-54 12-14 20 3 9 22-3 43h-13c2-22-16-26-17 0Z" />
        <path d="m283 205 3-34 11-12 14 9 4 37Z" />
      </g>
      <path className="wave" d={wavePath(200)} fill="#0e6f86" />
      <path className="wave wave-front" d={wavePath(220)} fill="#093c55" />
    </svg>
  );
}
