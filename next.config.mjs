/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: { remotePatterns: [{ protocol: "https", hostname: "**" }] },
  async rewrites() {
    // Proxy every /backend/* call straight to your FastAPI server.
    // Keeps the browser same-origin (no CORS headaches) and works behind
    // any preview host / reverse proxy.
    const target = process.env.BACKEND_URL || "http://localhost:8000";
    return [
      { source: "/backend/:path*", destination: `${target.replace(/\/$/, "")}/:path*` },
    ];
  },
};

export default nextConfig;
