import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    // Matches the allowed origin in the backend CORS config (http://localhost:3000)
    port: 3000,
    strictPort: true,
  },
});
