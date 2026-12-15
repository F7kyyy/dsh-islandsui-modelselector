/**
 * Host half of dsh-islandsui-modelselector.
 *
 * The browser bundle (`./client.js`) carries both the complete Islands UI
 * skin and the integrated model selector. This entry exists so `dsh.client`
 * can discover that bundle and audits the built artifact; a missing artifact
 * is logged, never fatal.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const PACKAGE_ID = "dsh-islandsui-modelselector";

/** Warn in the host log if the browser artifact is missing; never block startup. */
function auditClientBundle(ctx) {
  try {
    const log = ctx?.logger?.info ? ctx.logger.info.bind(ctx.logger) : console.info.bind(console);
    const bundle = readFileSync(fileURLToPath(new URL("./client.js", import.meta.url)), "utf8");
    const checks = [
      [bundle.includes(`id: '${PACKAGE_ID}'`), "bundle id"],
      [bundle.includes("__ModuleLoader__.load"), "module loader marker"],
      [bundle.includes("conversation.input.model"), "model selector slot"],
      [bundle.includes("priority: -1"), "model selector priority"],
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

export default { apply };
