// Each playlist lists the "id" of the songs it contains (see data/tracks.js).
// To add your new song to a playlist, add its id to that playlist's trackIds.
export const PLAYLISTS = [
  {
    id: "beirut-night-drive",
    title: { en: "Beirut Night Drive", ar: "مشوار ليلي ببيروت", fr: "Virée nocturne à Beyrouth" },
    description: {
      en: "City lights from the Corniche to Hamra.",
      ar: "أضواء المدينة من الكورنيش إلى الحمرا.",
      fr: "Les lumières de la ville, de la Corniche à Hamra.",
    },
    scene: "night", // picture: night, tarab, rooftop, dabke or coffee
    colors: ["#5b21b6", "#0b1445"],
    trackIds: ["corniche-lights", "raouche-sunset", "hamra-rooftop"],
  },
  {
    id: "tarab-classics",
    title: { en: "Tarab & Classics", ar: "طرب وكلاسيكيات", fr: "Tarab et classiques" },
    description: {
      en: "Slow down for strings and long evenings.",
      ar: "على مهل مع الأوتار والسهرات الطويلة.",
      fr: "Prenez le temps : cordes et longues soirées.",
    },
    scene: "tarab",
    colors: ["#d98a06", "#4a1504"],
    trackIds: ["old-souk-strings", "mar-mikhael-morning"],
  },
  {
    id: "lebanese-indie",
    title: { en: "Lebanese Indie", ar: "إندي لبناني", fr: "Indé libanais" },
    description: {
      en: "Independent sounds from rooftops and studios.",
      ar: "أصوات مستقلة من السطوح والاستديوهات.",
      fr: "Les sons indépendants des toits et des studios.",
    },
    scene: "rooftop",
    colors: ["#0ea5a0", "#1e1b6b"],
    trackIds: ["hamra-rooftop", "mar-mikhael-morning", "raouche-sunset"],
  },
  {
    id: "dabke-party",
    title: { en: "Dabke & Party", ar: "دبكة وسهر", fr: "Dabké et fête" },
    description: {
      en: "Hold hands, stamp your feet.",
      ar: "شبّك إيدك ودقّ الأرض.",
      fr: "Main dans la main, tapez du pied.",
    },
    scene: "dabke",
    colors: ["#e3123a", "#0b6b3c"],
    trackIds: ["baalbek-steps", "corniche-lights"],
  },
  {
    id: "chill-coffee",
    title: {
      en: "Chill Coffee in Mar Mikhael",
      ar: "قهوة رايقة بمار مخايل",
      fr: "Café tranquille à Mar Mikhaël",
    },
    description: {
      en: "A quiet table, a hot cup, no rush.",
      ar: "طاولة هادية، فنجان سخن، وبلا عجلة.",
      fr: "Une table au calme, une tasse chaude, sans se presser.",
    },
    scene: "coffee",
    colors: ["#d9661f", "#4a1d3f"],
    trackIds: ["mar-mikhael-morning", "raouche-sunset", "old-souk-strings"],
  },
];
