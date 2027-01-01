import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const output = path.join(root, "www");
fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });

const allowed = new Set([".html", ".js", ".css", ".svg", ".webmanifest", ".png", ".jpg", ".jpeg", ".webp", ".woff", ".woff2", ".json"]);
for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const ext = path.extname(entry.name).toLowerCase();
  if (allowed.has(ext) && !["package.json", "capacitor.config.json"].includes(entry.name)) {
    fs.copyFileSync(path.join(root, entry.name), path.join(output, entry.name));
  }
}
if (!fs.existsSync(path.join(output, "index.html"))) throw new Error("index.html missing from Android web bundle.");
console.log("Android web bundle prepared:", fs.readdirSync(output).join(", "));
