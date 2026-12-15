/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Vite, GitHub Pages base path, and Vitest configuration
export default defineConfig({
  plugins: [react()],
  // Matches the GitHub repository name so assets load properly on GitHub Pages
  base: "/personal-task-manager/",
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/setupTests.ts",
  },
});