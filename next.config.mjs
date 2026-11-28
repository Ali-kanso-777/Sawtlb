/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      // The demo songs come from SoundHelix, which does not allow other websites to
      // download its files directly. Routing them through your own address makes the
      // "save offline" button work. Your own songs do not need this.
      {
        source: "/demo-audio/:file",
        destination: "https://www.soundhelix.com/examples/mp3/:file",
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }],
      },
    ];
  },
};

export default nextConfig;
