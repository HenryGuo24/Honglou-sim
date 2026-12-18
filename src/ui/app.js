const appEl = document.getElementById("app");
let bundle = null;

async function init() {
  const res = await fetch("./data/bundle.json");
  bundle = await res.json();
  renderHome();
}

function renderHome() {
  appEl.innerHTML = `
    <h1>太虚幻境</h1>
    <p class="sub">假作真时真亦假 · 工程化骨架联调版</p>
    <div class="card">
      <div>薄命司人物：${bundle.characters.length} 人</div>
      <div>春怨司事件：${bundle.events.length} 个</div>
      <div>秋悲司物品：${bundle.items.length} 件</div>
      <div>痴情司特质：${bundle.traits.length} 项</div>
      <button id="startBtn">梦入红楼（开始体验）</button>
    </div>
  `;
  document.getElementById("startBtn").onclick = () => {
    const ch = bundle.characters[0];
    if (!ch) {
      appEl.innerHTML = `<div class="card">data/characters/ 里暂无人物数据。</div>`;
      return;
    }
    renderStory(ch, 0);
  };
}

function renderStory(ch, step) {
  const nodes = ch.fixedNodes || [];
  const shown = nodes.slice(0, step + 1);
  const doneFixed = step >= nodes.length - 1;

  appEl.innerHTML = `
    <h1>${ch.name}（${ch.rarity}）</h1>
    <div class="card">
      ${shown.map(n => `<div class="node"><span class="age">${n.age}岁</span>${n.text}</div>`).join("")}
      ${!doneFixed ? `<button id="nextBtn">点击继续</button>` : ""}
      ${doneFixed && ch.branchNode ? `
        <div class="node" style="margin-top:8px;">
          <span class="age">${ch.branchNode.age}岁</span>${ch.branchNode.prompt}
        </div>
        ${ch.branchNode.choices.map((c, i) => `
          <button class="secondary" data-idx="${i}">${c.label}</button>
        `).join("")}
      ` : ""}
      <button class="secondary" id="homeBtn">梦回太虚</button>
    </div>
  `;

  document.getElementById("homeBtn").onclick = renderHome;
  const nextBtn = document.getElementById("nextBtn");
  if (nextBtn) nextBtn.onclick = () => renderStory(ch, step + 1);

  appEl.querySelectorAll("button[data-idx]").forEach(btn => {
    btn.onclick = () => {
      const choice = ch.branchNode.choices[Number(btn.dataset.idx)];
      const end = ch.endings[choice.endingId];
      appEl.innerHTML = `
        <h1>${ch.name} · ${end.title}</h1>
        <div class="card">
          <div class="node">${end.summary}</div>
          <button id="homeBtn2">梦回太虚</button>
        </div>
      `;
      document.getElementById("homeBtn2").onclick = renderHome;
    };
  });
}

init().catch(err => {
  appEl.innerHTML = `<div class="card">加载失败：${err.message}</div>`;
});

async function init() {
  const res = await fetch("./data/bundle.json");
  if (!res.ok) {
    throw new Error(`bundle.json 请求失败: HTTP ${res.status}`);
  }
  const text = await res.text();
  try {
    bundle = JSON.parse(text);
  } catch {
    throw new Error(`bundle.json 非法 JSON: ${text.slice(0, 120)}`);
  }
  renderHome();
}