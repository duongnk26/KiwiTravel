import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

for (const name of ["verify-data","sync-prototype","verify-design","verify-gameplay","verify-assets","narrations"]) {
  const file = fileURLToPath(new URL(name + ".mjs", import.meta.url));
  const result = spawnSync(process.execPath, [file,"--check"], {stdio:"inherit"});
  if (result.status !== 0) process.exitCode = 1;
}
if (!process.exitCode) console.log("PHASE 0 READY");
