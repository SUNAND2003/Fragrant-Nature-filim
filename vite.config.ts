import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const apiTarget = process.env["API_URL"] ?? "http://127.0.0.1:4000";
const publicDir = path.resolve(import.meta.dirname, "public");

function bypassLocalPublicUpload(url: string | undefined): string | undefined {
  if (!url) return undefined;
  const pathname = url.split("?")[0] ?? "";
  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return undefined;
  }
  const relative = decoded.replace(/^\/+/, "");
  const candidate = path.resolve(publicDir, relative);
  if (!candidate.startsWith(`${publicDir}${path.sep}`)) return undefined;
  try {
    if (fs.statSync(candidate).isFile()) return url;
  } catch {
    // Not in public/ — fall through to the backend /uploads proxy.
  }
  return undefined;
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // Vite-native replacement for the vite-tsconfig-paths plugin ("@/*" alias).
    tsconfigPaths: true,
  },
  server: {
    // The Express API (`npm run backend`) is proxied in dev so the browser
    // only ever talks to one origin.
    proxy: {
      "/api": { target: apiTarget, changeOrigin: true },
      "/uploads": {
        target: apiTarget,
        changeOrigin: true,
        bypass: (req) => bypassLocalPublicUpload(req.url),
      },
    },
  },
});
