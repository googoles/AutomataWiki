import { defineConfig } from "vitest/config"
import react from "@vitejs/plugin-react"

export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      ignored: ["**/open-design/**"],
    },
  },
  test: {
    include: ["src/**/*.test.ts"],
    exclude: ["open-design/**", "node_modules/**", "dist/**"],
  },
})
