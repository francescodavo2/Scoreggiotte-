import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" = funziona su GitHub Pages in qualsiasi sottocartella (username.github.io/nome-repo)
export default defineConfig({ plugins: [react()], base: "./" });
