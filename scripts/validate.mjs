import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const readJson = (rel) => {
  const full = path.join(root, rel);
  const raw = fs.readFileSync(full, "utf8").replace(/^\uFEFF/, "").trim();
  if (!raw) throw new Error(`JSON 文件为空: ${rel}`);
  try {
    return JSON.parse(raw);
  } catch (err) {
    throw new Error(`JSON 解析失败 (${rel}): ${err.message}`);
  }
};


const items = readJson("data/items.json");
const events = readJson("data/events.json");
const traits = readJson("data/traits.json");
const itemIds = new Set(items.map((x) => x.id));
const eventIds = new Set(events.map((x) => x.id));
const traitIds = new Set(traits.map((x) => x.id));

const charFiles = ["ur.json", "ssr.json", "sr.json", "r.json"];
const charIds = new Set();
const errors = [];

for (const file of charFiles) {
  const list = readJson(path.join("data/characters", file));
  for (const c of list) {
    if (charIds.has(c.id)) errors.push(`重复人物 ID: ${c.id} (${file})`);
    charIds.add(c.id);

    for (const id of c.items ?? []) {
      if (!itemIds.has(id)) errors.push(`${c.id} 引用了不存在的物品: ${id}`);
    }
    for (const id of c.events ?? []) {
      if (!eventIds.has(id)) errors.push(`${c.id} 引用了不存在的事件: ${id}`);
    }
    if (c.branchNode?.choices) {
      for (const ch of c.branchNode.choices) {
        if (!c.endings?.[ch.endingId]) {
          errors.push(`${c.id} 分支「${ch.label}」指向缺失结局: ${ch.endingId}`);
        }
      }
    }
  }
}

if (traits.some((t, i) => traits.findIndex((x) => x.id === t.id) !== i)) {
  errors.push("特质库存在重复 ID");
}
void traitIds;

if (errors.length) {
  console.error("校验失败：\n- " + errors.join("\n- "));
  process.exit(1);
}
console.log(`校验通过：共检查 ${charIds.size} 位人物、${itemIds.size} 件物品、${eventIds.size} 个事件。`);

