# SawtLB: your click-by-click guide

No coding needed. Follow Part 1, then Part 2. Do Part 3 when you want your own music.
Button names on these websites change from time to time; pick the closest match.

## Before you start: three things to know

1. **Only upload music you made or have written permission to share.** Putting other
   artists' songs online without a licence can get your site and accounts removed.
2. **Vercel's free "Hobby" plan is for personal, non-commercial use only.** If you add
   ads, subscriptions or run this as a business, you need a paid plan.
3. **Free plans have limits.** They are plenty for testing and friends, not for
   thousands of listeners.

---

## Part 1: Put the code on GitHub

1. Go to <https://github.com> and click **Sign up**. Create your account and confirm your email.
2. Click the **+** button (top right), then **New repository**.
3. Repository name: `sawtlb`. Choose **Public** or **Private** (both work). Do not tick
   any extra boxes. Click **Create repository**.
4. On the next page, click the link **uploading an existing file**.
5. On your computer, open the folder `Documents\Claude Projects\sawtlb`.
6. Click inside it, press **Ctrl + A** to select everything, and drag it all onto the
   GitHub page. Drag the **contents** of the folder, not the `sawtlb` folder itself.
7. Wait until every file is listed, then click the green **Commit changes** button.

**Check:** the first page of your repository shows `app`, `components`, `context`, `data`,
`lib`, `public` and `package.json`.

---

## Part 2: Put it live with Vercel

1. Go to <https://vercel.com> and click **Sign Up**.
2. Choose the **Hobby** (free) plan, then **Continue with GitHub**, and approve the connection.
3. Click **Add New…**, then **Project**.
4. Find `sawtlb` in the list and click **Import**. If it is not listed, click the link to
   adjust GitHub permissions and allow that repository.
5. "Framework Preset" should already say **Next.js**. Change nothing else. Click **Deploy**.
6. After a few minutes you get a web address such as `https://sawtlb-xxxx.vercel.app`.
   That is your live app.

### Add it to your phone

- **iPhone:** open the address in **Safari**, tap **Share**, then **Add to Home Screen**.
- **Android:** open it in **Chrome**, tap **⋮**, then **Install app** or **Add to Home screen**.

### Test offline listening

1. Open the app, tap the download arrow beside a song, and wait for the green check.
2. Turn on Airplane Mode.
3. Open the app again, go to **Library → Saved Offline**, and press play.

Songs saved on one device stay on that device. On iPhone, save songs from inside the
home-screen app, because it keeps its storage separately from Safari.

---

## Part 3: Add your own MP3s

Choose **one** place to store your songs.

| | Supabase Storage (easier) | Cloudflare R2 (more room) |
|---|---|---|
| Free space | about 1 GB | about 10 GB |
| Free downloads | about 5 GB a month | no download fees |
| Bank card | not needed to start | usually asked for, even on the free tier |
| Catch | project pauses after about a week without activity | the free `r2.dev` link is rate-limited and meant for testing |

Check current limits on each company's pricing page.

**Prepare your files:** use simple names with no spaces, such as `my-first-song.mp3`.

### Option A: Supabase Storage

1. Go to <https://supabase.com>, click **Start your project**, and sign in with GitHub.
2. Click **New project**. Name it `sawtlb`, set a database password (save it somewhere safe),
   pick a region in Europe (closest to Lebanon), and click **Create new project**.
3. In the left menu click **Storage**, then **New bucket**.
4. Name it `songs`, switch **Public bucket** on, and click **Create**.
5. Open the bucket and click **Upload files**. Choose your MP3s.
6. Click a file, then **Copy URL** (or **Get URL**). That is your song link.

### Option B: Cloudflare R2

1. Go to <https://dash.cloudflare.com/sign-up> and create an account.
2. In the left menu open **R2 Object Storage**. Follow the steps to activate it.
3. Click **Create bucket**, name it `sawtlb-songs`, and create it.
4. Click **Upload** and drag in your MP3s.
5. Open the bucket's **Settings** tab. Find **Public Development URL**, click **Enable**,
   and confirm.
6. Still in Settings, find **CORS Policy**, click **Add CORS policy**, delete what is there,
   paste the text below, replace the address with your own Vercel address (no `/` at the end),
   and save. Without this step songs play, but "Save offline" fails.

```json
[
  {
    "AllowedOrigins": ["https://YOUR-APP.vercel.app"],
    "AllowedMethods": ["GET", "HEAD"],
    "AllowedHeaders": ["*"]
  }
]
```

7. Your song link is the public address followed by the file name:
   `https://pub-xxxxxxxx.r2.dev/my-first-song.mp3`

### Paste the link into your app

1. On GitHub, open your repository, then `data`, then `tracks.js`.
2. Click the **pencil** icon.
3. Find the last song. After its closing `},` and **before** the final `];`, paste this and
   change the words inside the quotes:

```js
  {
    id: "my-first-song",
    title: "My First Song",
    titleAr: "أغنيتي الأولى",
    artist: "Artist Name",
    artistAr: "اسم الفنان",
    genres: ["indie"],
    src: "https://PASTE-YOUR-MP3-LINK-HERE.mp3",
    srcLow: "",
    colors: ["#0f6b45", "#0a1f17"],
    cover: "",
  },
```

4. Click **Commit changes**. Vercel updates your live app by itself in a few minutes.
5. To put the song in a playlist, edit `data/playlists.js` the same way and add
   `"my-first-song"` to that playlist's `trackIds` list, with commas between ids.

**Rules that prevent mistakes**

- Every `id` must be different.
- Keep the quotes, commas and brackets exactly as in the example.
- Playlist pictures you can use (`scene` in `data/playlists.js`): `night`, `tarab`,
  `rooftop`, `dabke`, `coffee`.
- Genres you can use: `tarab`, `indie`, `dabke`, `chill`, `electronic`, `pop`.
- If an update does not appear, open Vercel, click your project, then **Deployments**.
  A red **Error** means a typo. Your previous version stays online. Fix the file on GitHub.

### Make Data Saver actually save data

Data Saver can only play a lighter file if you provide one.

1. Open your song in the free program **Audacity**.
2. Choose **File → Export → Export as MP3**, set the bit rate to **64 kbps**, and save it as
   `my-first-song-low.mp3`.
3. Upload it and paste its link between the quotes of `srcLow`.

The player then shows **LQ** while Data Saver is on. Without a light file it honestly
shows **HQ**.

### Remove the demo songs

Delete their blocks in `data/tracks.js` (keep at least one song) and remove their ids from
`data/playlists.js`. Do this before sharing the app widely: demo songs are delivered
through your Vercel account and use its free data allowance.

---

## Search by lyrics and voice

- Add a `lyrics` line to a song in `data/tracks.js` and people can find it by its words.
  Write `\n` between lines. Only add lyrics you have permission to publish.
- On the **Search** screen, the microphone button turns spoken words into a search. It
  uses the browser's speech recognition, which needs internet and may send the audio to
  the browser maker (Google or Apple). It is missing in some browsers, such as Firefox.
- It does **not** recognise a song from its sound, as Shazam does. That needs a paid
  recognition service (for example ACRCloud or AudD) and your catalogue registered
  with it.

## My Music (files from the listener's device)

In **Library**, **Add music from my device** accepts audio files. The app reads the title,
artist, album, cover and lyrics stored inside MP3 files. Without them, name files
`Artist - Title.mp3`. Artist and album pages are created automatically.

These files stay in that one browser. Other people do not see them, and clearing the
browser's data deletes them, so keep the original files.

To publish an artist's album to **everyone**, get their written permission, upload the
files (Part 3), and give each song the same `artist` and `album` in `data/tracks.js`.

## Changing the name or colours

| What | File |
|---|---|
| App name in the app | `data/config.js` |
| App name on the home screen | `public/manifest.json` (`name` and `short_name`) |
| Colours | top of `app/globals.css` |
| Home-screen icons | `public/icons/` (keep the same file names and sizes) |
| Words in English, Arabic, French | `lib/i18n.js` |

## Connecting Supabase for Liked Songs (later)

Liked Songs are saved on each listener's device. Syncing them between devices is not set
up yet: it needs listener sign-in and a database table. All the saving code is in
`lib/likesStore.js`, so that is the one file a developer or AI assistant needs to change.
