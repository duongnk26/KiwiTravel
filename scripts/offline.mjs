import { readdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
const paths = ["/", "/manifest.webmanifest"];
for (const dir of ["assets", "icons"]) {
  for (const name of (await readdir("dist/" + dir)).sort())
    paths.push("/" + dir + "/" + name);
}
const source = await readFile("scripts/sw.js", "utf8");
const digest = createHash("sha256").update(source);
for (const path of paths)
  digest
    .update(path)
    .update(await readFile("dist" + (path === "/" ? "/index.html" : path)));
await writeFile(
  "dist/sw.js",
  "const version='soan-p3-" +
    digest.digest("hex").slice(0, 20) +
    "', paths=" +
    JSON.stringify(paths) +
    ";\n" +
    source,
);
