/**
 * Host half of dsh-islandsui-modelselector.
 *
 * The browser bundle (`./client.js`) carries both the complete Islands UI
 * skin and the integrated model selector. This entry owns the one thing the
 * browser cannot persist itself: the volatile `quickModels` config field that
 * backs the quick-model list. It also audits that the built client artifact
 * is present; a missing artifact is logged, never fatal.
 *
 * The volatile Config field is adapted from dsh-model-quick-selector 2.4.1
 * (MIT, Arrosam); see THIRD_PARTY_NOTICES.md.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import z from "@deepseek-ai/schemastery";

const PACKAGE_ID = "dsh-islandsui-modelselector";

/** One saved quick model, addressed by the two IDs the model directory uses. */
const QuickModel = z.object({
  provider: z.string().required(),
  model: z.string().required(),
});

export const Config = z.object({
  quickModels: z.array(QuickModel).default([])
    .description("Models shown in the quick-model list and vertical-drag picker, in display order.")
    .volatile(),
});

/** Warn in the host log if the browser artifact is missing; never block startup. */
function auditClientBundle(ctx) {
  try {
    const log = ctx?.logger?.info ? ctx.logger.info.bind(ctx.logger) : console.info.bind(console);
    const bundle = readFileSync(fileURLToPath(new URL("./client.js", import.meta.url)), "utf8");
    const checks = [
      [bundle.includes(`id: '${PACKAGE_ID}'`), "bundle id"],
      [bundle.includes("__ModuleLoader__.load"), "module loader marker"],
      [bundle.includes("priority: -1"), "model selector priority"],
      [bundle.includes("conversation.input.model"), "model selector slot"],
      [bundle.includes("isl-settingsPage"), "Islands UI settings"],
    ];
    const missing = checks.filter(([ok]) => !ok).map(([, name]) => name);
    log(missing.length === 0
      ? `[${PACKAGE_ID}] client bundle ready (${Buffer.byteLength(bundle, "utf8")} bytes)`
      : `[${PACKAGE_ID}] client bundle audit failed: ${missing.join(", ")}`);
  } catch (error) {
    try { console.warn(`[${PACKAGE_ID}] client bundle audit failed`, error); } catch { /* ignore */ }
  }
}

export function apply(ctx) {
  auditClientBundle(ctx);
}

export default { apply, Config };
