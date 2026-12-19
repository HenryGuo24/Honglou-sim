import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const root = process.cwd();
const readJson = (rel) => {
  const full = path.join(root, rel);
  const raw = fs.readFileSync(full, "utf8").replace(/^\uFEFF/, "").trim();
  if (!raw) throw new Error(`数据文件为空: ${rel}`);
  return JSON.parse(raw);
};
const writeJson = (rel, data) =>
  fs.writeFileSync(path.join(root, rel), JSON.stringify(data, null, 2) + "\n", "utf8");

function upsertById(list, entry) {
  const idx = list.findIndex((x) => x.id === entry.id);
  if (idx >= 0) list[idx] = entry;
  else list.push(entry);
}

function collectJsonFiles(targetPath, out = []) {
  const full = path.resolve(root, targetPath);
  if (!fs.existsSync(full)) throw new Error(`路径不存在: ${targetPath}`);
  const stat = fs.statSync(full);
  if (stat.isDirectory()) {
    const entries = fs.readdirSync(full, { withFileTypes: true })
      .sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      const child = path.join(full, entry.name);
      if (entry.isDirectory()) {
        collectJsonFiles(child, out);
      } else if (entry.isFile() && entry.name.endsWith(".json")) {
        out.push(child);
      }
    }
  } else if (stat.isFile() && full.endsWith(".json")) {
    out.push(full);
  }
  return out;
}

const rarityToFile = {
  UR: "data/characters/ur.json",
  SSR: "data/characters/ssr.json",
  SR: "data/characters/sr.json",
  R: "data/characters/r.json"
};

const targets = process.argv.slice(2);
if (targets.length === 0) {
  console.error("用法: node scripts/import-pack.mjs <文件或目录> [...]");
  process.exit(1);
}

const packFiles = targets.flatMap((t) => collectJsonFiles(t));
if (packFiles.length === 0) {
  console.error("未找到任何 .json 人物包。");
  process.exit(1);
}

const items = readJson("data/items.json");
const events = readJson("data/events.json");
const traits = readJson("data/traits.json");
const charsByFile = Object.fromEntries(
  Object.values(rarityToFile).map((rel) => [rel, readJson(rel)])
);

for (const file of packFiles) {
  const raw = fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "").trim();
  if (!raw) throw new Error(`人物包为空: ${path.relative(root, file)}`);
  let pack;
  try {
    pack = JSON.parse(raw);
  } catch (err) {
    throw new Error(`人物包 JSON 解析失败 (${path.relative(root, file)}): ${err.message}`);
  }

  for (const it of pack.items ?? []) upsertById(items, it);
  for (const ev of pack.events ?? []) upsertById(events, ev);
  for (const tr of pack.traits ?? []) upsertById(traits, tr);

  if (pack.character) {
    const ch = pack.character;
    const targetRel = rarityToFile[ch.rarity];
    if (!targetRel) throw new Error(`未知稀有度: ${ch.rarity} (${path.relative(root, file)})`);
    upsertById(charsByFile[targetRel], ch);
  }
  console.log("已合入:", path.relative(root, file));
}

writeJson("data/items.json", items);
writeJson("data/events.json", events);
writeJson("data/traits.json", traits);
for (const [rel, list] of Object.entries(charsByFile)) {
  writeJson(rel, list);
}

execFileSync(process.execPath, [path.join(root, "scripts/validate.mjs")], { stdio: "inherit" });