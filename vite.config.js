import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Cấu hình proxy nối Frontend sang Backend cổng 8081, tránh chặn route SPA /users và /photos khi F5
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/admin": "http://localhost:8081",
      "^/user($|/)": "http://localhost:8081",
      "/photosOfUser": "http://localhost:8081",
      "/commentsOfPhoto": "http://localhost:8081",
      "/photos/new": "http://localhost:8081",
      "/test": "http://localhost:8081",
      "/images": "http://localhost:8081",
    },
  },
});
