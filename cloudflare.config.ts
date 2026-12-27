import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./cloudflare/worker.js" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "kochbuch",
    compatibilityDate: "2026-12-17",
    entrypoint,
    assets: { runWorkerFirst: ["/api/*"] },
    observability: { enabled: true, logs: { enabled: true }, traces: { enabled: true, headSamplingRate: 0.05 } },
    env: {
      DB: bindings.d1({ name: "kochbuch", jurisdiction: "eu" }),
      FAMILIENCODE: bindings.secret()
    }
  }
});
