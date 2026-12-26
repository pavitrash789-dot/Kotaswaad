import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Frontend dev server proxies /api to the Express backend on :4000.
export default defineConfig({
  plugins: [react()],
  css: {
    postcss: {},
  },
  server: {
    host: true, // listen on all interfaces so phones on the same Wi-Fi can open it
    port: 5173,
    proxy: {
      "/api": "http://localhost:4000",
    },
  },
});

