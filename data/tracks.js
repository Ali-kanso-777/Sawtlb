/*
 ╔══════════════════════════════════════════════════════════════════════════╗
 ║  YOUR SONGS LIVE IN THIS FILE                                            ║
 ╚══════════════════════════════════════════════════════════════════════════╝

 To add a song, copy the template below, paste it inside the TRACKS list
 (just before the closing "];" at the bottom) and change the text in quotes.

   {
     id: "my-first-song",              // unique, small letters and dashes only
     title: "My First Song",
     titleAr: "أغنيتي الأولى",          // optional Arabic title
     artist: "Artist Name",
     artistAr: "اسم الفنان",            // optional Arabic artist name
     genres: ["indie"],                // tarab, indie, dabke, chill, electronic, pop
     src: "https://PASTE-YOUR-MP3-LINK-HERE.mp3",
     srcLow: "",                       // optional smaller MP3 used by Data Saver
     colors: ["#0f6b45", "#0a1f17"],   // the two colours of the cover art
     cover: "",                        // optional link to a square cover image
     album: "",                        // optional album name, creates an album page
     lyrics: "",                       // optional, lets people search by the words.
                                       // Write \n between lines.
   },

 Only use music and lyrics you own or have permission to share.

 The six songs below are computer-generated demo music from SoundHelix.com
 (by T. Schürger). Their titles and artist names are made up for the demo.
 The music has no singing: the lyrics are sample lines written for this demo so
 that lyric search can be tried.
*/

export const TRACKS = [
  {
    id: "corniche-lights",
    title: "Corniche Lights",
    titleAr: "أضواء الكورنيش",
    artist: "Cedar Waves",
    artistAr: "أمواج الأرز",
    genres: ["electronic", "chill"],
    src: "/demo-audio/SoundHelix-Song-1.mp3",
    srcLow: "",
    colors: ["#9f1239", "#1e1b4b"],
    cover: "",
    lyrics: "Lamps are waking by the water\nأضواء الكورنيش عم تلمع\nDrive me slowly past the sea",
  },
  {
    id: "mar-mikhael-morning",
    title: "Mar Mikhael Morning",
    titleAr: "صباح مار مخايل",
    artist: "Qahwa Club",
    artistAr: "نادي القهوة",
    genres: ["chill", "indie"],
    src: "/demo-audio/SoundHelix-Song-2.mp3",
    srcLow: "",
    colors: ["#b7791f", "#3b1d0f"],
    cover: "",
    lyrics: "Coffee steaming on the table\nصباح الخير يا مار مخايل\nThe street is yawning with the sun",
  },
  {
    id: "raouche-sunset",
    title: "Raouche Sunset",
    titleAr: "غروب الروشة",
    artist: "Cedar Waves",
    artistAr: "أمواج الأرز",
    genres: ["chill", "electronic"],
    src: "/demo-audio/SoundHelix-Song-3.mp3",
    srcLow: "",
    colors: ["#ea580c", "#4c0519"],
    cover: "",
    lyrics: "Orange sky behind the rocks\nالشمس عم تغطس بالبحر\nStay until the evening falls",
  },
  {
    id: "baalbek-steps",
    title: "Baalbek Steps",
    titleAr: "خطوات بعلبك",
    artist: "Zaffe Collective",
    artistAr: "فرقة الزفّة",
    genres: ["dabke"],
    src: "/demo-audio/SoundHelix-Song-6.mp3",
    srcLow: "",
    colors: ["#c8102e", "#0f5132"],
    cover: "",
    lyrics: "دقّوا الأرض وعلّوا الصوت\nHand in hand around the square\nStamp your feet till morning comes",
  },
  {
    id: "old-souk-strings",
    title: "Old Souk Strings",
    titleAr: "أوتار السوق العتيق",
    artist: "Bayt El Tarab",
    artistAr: "بيت الطرب",
    genres: ["tarab"],
    src: "/demo-audio/SoundHelix-Song-8.mp3",
    srcLow: "",
    colors: ["#a16207", "#14301f"],
    cover: "",
    lyrics: "يا ليل طوّل شوي علينا\nOld strings remember every name\nSing it softly one more time",
  },
  {
    id: "hamra-rooftop",
    title: "Hamra Rooftop",
    titleAr: "سطح الحمرا",
    artist: "Qahwa Club",
    artistAr: "نادي القهوة",
    genres: ["indie"],
    src: "/demo-audio/SoundHelix-Song-9.mp3",
    srcLow: "",
    colors: ["#0f766e", "#172554"],
    cover: "",
    lyrics: "Up above the Hamra noise\nنجوم بيروت فوق السطوح\nWe are counting city lights",
  },
];
