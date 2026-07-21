import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    tanstackRouter({
      target: "react",
      autoCodeSplitting: true,
      routeFileIgnorePrefix: "~",
    }),
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@repo/blocks": path.resolve(__dirname, "../../packages/blocks/src"),
      "@repo/types": path.resolve(__dirname, "../../packages/types/src"),
      react: path.resolve(__dirname, "node_modules/react"),
      "react-dom": path.resolve(__dirname, "node_modules/react-dom"),
      "react-hook-form": path.resolve(__dirname, "node_modules/react-hook-form"),
    },
    dedupe: ["react", "react-dom", "react-hook-form"],
  },
  server: {
    port: 5173,
  },
});
