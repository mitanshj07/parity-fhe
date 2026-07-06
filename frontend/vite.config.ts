import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";

const configDir = path.dirname(fileURLToPath(import.meta.url));

function resolveTfheWasm() {
  const candidates = [
    path.resolve(configDir, "..", "node_modules", "tfhe", "tfhe_bg.wasm"),
    path.resolve(configDir, "node_modules", "tfhe", "tfhe_bg.wasm")
  ];

  return candidates.find((candidate) => fs.existsSync(candidate));
}

function serveTfheWasm(): Plugin {
  return {
    name: "serve-tfhe-wasm",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const requestPath = req.url?.split("?")[0];
        if (!requestPath?.endsWith("/tfhe_bg.wasm")) {
          next();
          return;
        }

        const wasmPath = resolveTfheWasm();
        if (!wasmPath) {
          next();
          return;
        }

        res.statusCode = 200;
        res.setHeader("Content-Type", "application/wasm");
        res.setHeader("Cache-Control", "no-cache");
        fs.createReadStream(wasmPath).on("error", next).pipe(res);
      });
    }
  };
}

export default defineConfig({
  plugins: [react(), serveTfheWasm()],
  worker: {
    format: "es"
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"]
  }
});
