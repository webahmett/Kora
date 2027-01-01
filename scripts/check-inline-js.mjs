import fs from "node:fs";
import vm from "node:vm";

const html = fs.readFileSync("index.html", "utf8");
const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)]
  .map(match => match[1])
  .filter(source => source.trim());

let failed = false;
scripts.forEach((source, index) => {
  try {
    new vm.Script(source, { filename: "index.html:inline-script-" + (index + 1) });
  } catch (error) {
    failed = true;
    console.error("Inline script " + (index + 1) + ": " + error.message);
  }
});

const markup = html.replace(/<script(?:\s[^>]*)?>[\s\S]*?<\/script>/gi, "");
const ids = [...markup.matchAll(/\bid=["']([^"']+)["']/g)].map(match => match[1]);
const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
if (duplicates.length) {
  failed = true;
  console.error("Duplicate HTML IDs:", [...new Set(duplicates)].join(", "));
}

for (const file of ["sw.js", "game-world.js", "kora-3d.js", "rewards.js"]) {
  if (!fs.existsSync(file)) continue;
  try {
    const source = fs.readFileSync(file, "utf8");
    new vm.Script(source.replace(/^import\s.+?;\s*/gm, ""), { filename: file });
  } catch (error) {
    if (/Cannot use import statement/.test(error.message)) continue;
    failed = true;
    console.error(file + ": " + error.message);
  }
}

if (failed) process.exit(1);
console.log("Kora syntax check passed: " + scripts.length + " inline scripts and HTML IDs checked.");
