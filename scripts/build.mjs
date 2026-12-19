import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const dist = path.join(root, "dist");
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(path.join(dist, "data"), { recursive: true });

fs.copyFileSync(path.join(root, "index.html"), path.join(dist, "index.html"));
for (const dir of ["src", "assets"]) {
  const srcDir = path.join(root, dir);
  if (fs.existsSync(srcDir)) {
    fs.cpSync(srcDir, path.join(dist, dir), { recursive: true });
  }
}

fs.cpSync("assets", path.join(dist, "assets"), { recursive: true });

const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), "utf8"));
const characters = ["ur.json", "ssr.json", "sr.json", "r.json"].flatMap((f) =>
  readJson(path.join("data/characters", f))
);

const bundle = {
  questions: readJson("data/questions.json"),
  traits: readJson("data/traits.json"),
  events: readJson("data/events.json"),
  items: readJson("data/items.json"),
  characters
};

fs.writeFileSync(path.join(dist, "data/bundle.json"), JSON.stringify(bundle));
console.log("已生成 dist/data/bundle.json");