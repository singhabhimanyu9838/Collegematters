import { defineConfig } from "vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [tanstackRouter(), react(), tailwind()],
});
