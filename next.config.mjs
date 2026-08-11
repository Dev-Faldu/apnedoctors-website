/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  /* The whole site is prerendered — no server actions, no route handlers, no
     runtime data. So it exports to plain HTML and can sit on any static host,
     including GoDaddy shared hosting.

     `trailingSlash` matters on Apache: it emits /platform/os/index.html rather
     than /platform/os.html, which is what cPanel serves correctly without any
     rewrite rules.

     Remove `output`/`trailingSlash` if the site ever needs a Node runtime. */
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
