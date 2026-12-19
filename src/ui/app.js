import { startFantasyFx, startWaterRipple } from "./fx.js";

const appEl = document.getElementById("app");
const STORAGE_KEY = "honglou_sim_save_v1";

let bundle = null;
let save = loadSave();
let homeStage = "gate"; // "gate" = 第一重太虚牌坊, "court" = 第二重孽海情天宫道

const RARITY_LABEL = {
  UR: "仙逸",
  SSR: "脱俗",
  SR: "清雅",
  R: "凡常"
};

function formatRarity(rarity) {
  return RARITY_LABEL[rarity] || rarity;
}

const RARITY_WEIGHT = { UR: 12, SSR: 24, SR: 36, R: 50 };

function loadSave() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        unlockedChars: Array.isArray(parsed.unlockedChars) ? parsed.unlockedChars : [],
        unlockedItems: Array.isArray(parsed.unlockedItems) ? parsed.unlockedItems : [],
        unlockedEvents: Array.isArray(parsed.unlockedEvents) ? parsed.unlockedEvents : [],
        excludedChars: Array.isArray(parsed.excludedChars) ? parsed.excludedChars : []
      };
    }
  } catch {}
  return {
    unlockedChars: [],
    unlockedItems: [],
    unlockedEvents: [],
    excludedChars: []
  };
}

function persistSave() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {}
}

function addUnique(arr, id) {
  if (id && !arr.includes(id)) arr.push(id);
}

async function init() {
  const res = await fetch("./data/bundle.json");
  if (!res.ok) throw new Error(`bundle.json 请求失败: HTTP ${res.status}`);
  bundle = await res.json();
  startFantasyFx(document.getElementById("fx-canvas"));
  startWaterRipple("rippleTurbulence");
  renderHome();
  playOpenCurtain(180);
}

function renderHome() {
  if (homeStage === "gate") {
    appEl.innerHTML = `
      <section class="gate-scene">
        <div class="mist-veil"></div>
        <button class="gate-portal-trigger" id="enterCourtBtn" type="button" aria-label="进入孽海情天">
          <span class="portal-seal-text">
            <span class="portal-col">進入</span>
            <span class="portal-col">幻境</span>
          </span>
        </button>
      </section>
    `;
    const enterBtn = document.getElementById("enterCourtBtn");
    if (enterBtn) {
      enterBtn.onclick = () => transitionHome("court");
    }
    return;
  }
  appEl.innerHTML = `
    <section class="court-scene">
      <div class="mist-veil"></div>

      <button class="dream-portal-btn" id="startBtn" type="button" aria-label="梦入红楼">
        <span class="portal-seal-text">
          <span class="portal-col">夢入</span>
          <span class="portal-col">紅樓</span>
        </span>
      </button>

      <button class="palace-scroll palace-chunyuan" id="palaceChunyuan" type="button" aria-label="春感司">
        <img src="./assets/scene/scroll-chunyuan.webp" alt="春感司" class="scroll-img" onerror="this.style.display='none'" />
        <span class="palace-caption">
          <span class="palace-title">春感司</span>
          <span class="palace-progress">${save.unlockedEvents.length}/${bundle.events.length}</span>
        </span>
      </button>

      <button class="palace-scroll palace-boming" id="palaceBoming" type="button" aria-label="薄命司">
        <img src="./assets/scene/scroll-boming.webp" alt="薄命司" class="scroll-img" onerror="this.style.display='none'" />
        <span class="palace-caption">
          <span class="palace-title">薄命司</span>
          <span class="palace-progress">${save.unlockedChars.length}/${bundle.characters.length}</span>
        </span>
      </button>

      <button class="palace-scroll palace-qiubei" id="palaceQiubei" type="button" aria-label="秋悲司">
        <img src="./assets/scene/scroll-qiubei.webp" alt="秋悲司" class="scroll-img" onerror="this.style.display='none'" />
        <span class="palace-caption">
          <span class="palace-title">秋悲司</span>
          <span class="palace-progress">${save.unlockedItems.length}/${bundle.items.length}</span>
        </span>
      </button>

      <button class="palace-scroll palace-chiqing" id="palaceChiqing" type="button" aria-label="痴情司">
        <img src="./assets/scene/scroll-chiqing.webp" alt="痴情司" class="scroll-img" onerror="this.style.display='none'" />
        <span class="palace-caption">
          <span class="palace-title">痴情司</span>
          <span class="palace-progress">${bundle.traits.length}</span>
        </span>
      </button>

      <button class="court-exit-btn" id="backGateBtn" type="button" aria-label="离开幻境">
        <span class="exit-seal-text">離開幻境</span>
      </button>
    </section>
  `;

  document.getElementById("palaceBoming").onclick = () => renderArchive();
  document.getElementById("palaceChiqing").onclick = () => renderTraits();
  document.getElementById("palaceChunyuan").onclick = () => renderEvents();
  document.getElementById("palaceQiubei").onclick = () => renderItems();
  document.getElementById("startBtn").onclick = () => renderQuestions();
  document.getElementById("backGateBtn").onclick = () => {
    homeStage = transitionHome("gate");
    renderHome();
  };
}

function renderPageShell(title, bodyHtml, { backLabel = "返回宫道", backId = "homeBtn" } = {}) {
  appEl.innerHTML = `
    <section class="page-shell">
      <header class="page-topbar">
        <h1>${title}</h1>
        <button class="topbar-back-btn" id="${backId}" type="button">${backLabel}</button>
      </header>
      <div class="card page-scroll">${bodyHtml}</div>
    </section>
  `;
}

function renderArchive() {
  const html = `
    ${bundle.characters.map(c => {
      const unlocked = save.unlockedChars.includes(c.id);
      const excluded = save.excludedChars.includes(c.id);
      return `
        <div class="node">
          <strong>${unlocked ? c.name : "未解锁"}</strong>（${formatRarity(c.rarity)}）
          ${unlocked ? `<button class="secondary" data-toggle="${c.id}" style="margin-top:6px;padding:6px;">
            ${excluded ? "放回卡池" : "移出卡池"}
          </button>` : ""}
        </div>
      `;
    }).join("")}
  `;
  renderPageShell("薄命司（人物）", html);
  document.getElementById("homeBtn").onclick = renderHome;
  appEl.querySelectorAll("button[data-toggle]").forEach(btn => {
    btn.onclick = () => {
      const id = btn.dataset.toggle;
      if (save.excludedChars.includes(id)) {
        save.excludedChars = save.excludedChars.filter(x => x !== id);
      } else {
        save.excludedChars.push(id);
      }
      persistSave();
      renderArchive();
    };
  });
}

function renderTraits() {
  const html = `
    ${bundle.traits.map(t => `
      <div class="node"><strong>${t.name}</strong>：${t.description || ""}</div>
    `).join("")}
  `;
  renderPageShell("痴情司（特质）", html);
  document.getElementById("homeBtn").onclick = renderHome;
}

init().catch(err => {
  appEl.innerHTML = `<div class="card">加载失败：${err.message}</div>`;
});

function renderEvents() {
  const html = `
    ${bundle.events.map(ev => {
      const unlocked = save.unlockedEvents.includes(ev.id);
      return `<div class="node"><strong>${unlocked ? ev.name : "未解锁事件"}</strong>${ev.chapter ? `（${ev.chapter}）` : ""}：${unlocked ? (ev.summary || "") : "入梦触发后解锁"}</div>`;
    }).join("")}
  `;
  renderPageShell("春感司（事件）", html);
  document.getElementById("homeBtn").onclick = renderHome;
}

function renderItems() {
  const html = `
    ${bundle.items.map(it => {
      const unlocked = save.unlockedItems.includes(it.id);
      return `<div class="node"><strong>${unlocked ? it.name : "未解锁物品"}</strong>（${formatRarity(it.rarity)}）：${unlocked ? (it.summary || "") : "解锁对应人物后收录"}</div>`;
    }).join("")}
  `;
  renderPageShell("秋悲司（物品）", html);
  document.getElementById("homeBtn").onclick = renderHome;
}

function renderQuestions() {
  const state = { gender: "any", ageGroup: "any", tag: "any", traitId: "" };

  const renderStep = (step) => {
    if (step === 1) {
      renderPageShell("警幻仙子问话 (1/4)", `
        <div class="node">您这次想穿越为何种性别？</div>
        <button data-val="female">女性（限定女角池）</button>
        <button data-val="male">男性（限定男角池）</button>
        <button class="secondary" data-val="any">随缘（不限）</button>
      `);
      appEl.querySelectorAll("button[data-val]").forEach(btn => {
        btn.onclick = () => { state.gender = btn.dataset.val; renderStep(2); };
      });
    } else if (step === 2) {
      renderPageShell("警幻仙子问话 (2/4)", `
        <div class="node">您希望处于哪个年龄段？</div>
        <button data-val="youth">少年（黛玉、探春、香菱、瑞珠等）</button>
        <button data-val="adult">青壮年（熙凤、袭人、司棋、侍书等）</button>
        <button data-val="elder">中老年（贾珍、焦大等）</button>
        <button class="secondary" data-val="any">随缘（不限）</button>
      `);
      appEl.querySelectorAll("button[data-val]").forEach(btn => {
        btn.onclick = () => { state.ageGroup = btn.dataset.val; renderStep(3); };
      });
    } else if (step === 3) {
      renderPageShell("警幻仙子问话 (3/4)", `
        <div class="node">您更倾向何种性情或才干？</div>
        <button data-val="poet">善诗文、重情致</button>
        <button data-val="capable">精明强干、长于治事</button>
        <button data-val="gentle">温和周全、外柔内刚</button>
        <button data-val="bold">刚烈率真、敢作敢为</button>
        <button class="secondary" data-val="any">顺其自然</button>
      `);
      appEl.querySelectorAll("button[data-val]").forEach(btn => {
        btn.onclick = () => { state.tag = btn.dataset.val; renderStep(4); };
      });
    } else if (step === 4) {
      renderPageShell("特质加持 (4/4)", `
        <div class="node">是否携带一项特质进入红楼？</div>
        <button data-tid="">不使用特质，直接入梦</button>
        ${bundle.traits.map(t => `
          <button class="secondary" data-tid="${t.id}">
            ${t.name}（${t.description || "提升关联人物概率"}）
          </button>
        `).join("")}
      `);
      appEl.querySelectorAll("button[data-tid]").forEach(btn => {
        btn.onclick = () => {
          state.traitId = btn.dataset.tid;
          const picked = drawCharacter(state);
          renderDrawResult(picked);
        };
      });
    }
  };

  renderStep(1);
}

function drawCharacter(prefs) {
  let pool = bundle.characters.filter(c => !save.excludedChars.includes(c.id));
  if (prefs.gender !== "any") {
    const gPool = pool.filter(c => c.gender === prefs.gender);
    if (gPool.length) pool = gPool;
  }
  if (prefs.ageGroup !== "any") {
    const aPool = pool.filter(c => c.ageGroup === prefs.ageGroup);
    if (aPool.length) pool = aPool;
  }
  if (pool.length === 0) pool = [...bundle.characters];

  const trait = bundle.traits.find(t => t.id === prefs.traitId);
  const weighted = pool.map(c => {
    let w = RARITY_WEIGHT[c.rarity] || 20;
    const tags = c.tags || [];
    if (prefs.tag !== "any" && tags.includes(prefs.tag)) w *= 2.2;
    if (trait && (trait.boostTags || []).some(t => tags.includes(t))) w *= 3.0;
    return { char: c, weight: w };
  });

  const total = weighted.reduce((s, x) => s + x.weight, 0);
  let r = Math.random() * total;
  for (const item of weighted) {
    r -= item.weight;
    if (r <= 0) return item.char;
  }
  return weighted[weighted.length - 1].char;
}

function renderDrawResult(ch) {
  addUnique(save.unlockedChars, ch.id);
  (ch.items || []).forEach(id => addUnique(save.unlockedItems, id));
  (ch.events || []).forEach(id => addUnique(save.unlockedEvents, id));
  persistSave();

  renderPageShell("命运揭晓", `
    <div style="font-size:22px;font-weight:bold;color:#8f2d2d;">${ch.name}（${formatRarity(ch.rarity)}）</div>
    <div class="node">你即将以「${ch.name}」的身份降生于红楼世界。</div>
    <button id="enterBtn">开始此生</button>
    <button class="secondary" id="redrawBtn">重新问话抽卡</button>
    <button class="secondary" id="homeBtn">梦回太虚</button>
  `);
  document.getElementById("enterBtn").onclick = () => renderStory(ch, 0);
  document.getElementById("redrawBtn").onclick = () => renderQuestions();
  document.getElementById("homeBtn").onclick = () => renderHome();
}

function renderStory(ch, step) {
  const nodes = ch.fixedNodes || [];
  const shown = nodes.slice(0, step + 1);
  const doneFixed = step >= nodes.length - 1;

  const html = `
    <div class="story-scroll">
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
      ${doneFixed && !ch.branchNode ? `<div class="node">此生主线暂告一段落，后续可在 JSON 中继续补全。</div>` : ""}
    </div>
    <button class="secondary" id="homeBtn">梦回太虚</button>
  `;

  renderPageShell(`${ch.name}（${formatRarity(ch.rarity)}）`, html);

  document.getElementById("homeBtn").onclick = renderHome;
  const nextBtn = document.getElementById("nextBtn");
  if (nextBtn) nextBtn.onclick = () => renderStory(ch, step + 1);

  appEl.querySelectorAll("button[data-idx]").forEach(btn => {
    btn.onclick = () => {
      const choice = ch.branchNode.choices[Number(btn.dataset.idx)];
      const end = ch.endings?.[choice.endingId] || {
        title: "前尘未定",
        summary: "此分支结局尚未在 JSON 中补全。"
      };
      renderPageShell(`${ch.name} · ${end.title}`, `
        <div class="node">${end.summary}</div>
        <button id="homeBtn2">梦回太虚</button>
      `);
      document.getElementById("homeBtn2").onclick = renderHome;
    };
  });
}

let isTransitioning = false;
let transitionTimer = null;

function setCurtainState(state) {
  const curtain = document.getElementById("cloudCurtain");
  if (!curtain) return;
  curtain.classList.remove("is-open", "is-closing");
  if (state) curtain.classList.add(state);
}

function playOpenCurtain(delayMs = 120) {
  const curtain = document.getElementById("cloudCurtain");
  if (!curtain) return;
  setCurtainState("is-closing");
  void curtain.offsetWidth;
  window.clearTimeout(transitionTimer);
  transitionTimer = window.setTimeout(() => {
    requestAnimationFrame(() => {
      setCurtainState("is-open");
    });
  }, delayMs);
}

function transitionHome(nextStage) {
  if (isTransitioning || nextStage === homeStage) return;
  const curtain = document.getElementById("cloudCurtain");
  if (!curtain) {
    homeStage = nextStage;
    renderHome();
    return;
  }

  isTransitioning = true;
  window.clearTimeout(transitionTimer);
  setCurtainState("is-closing");

  // 1. 先让白雾合拢并看得清
  transitionTimer = window.setTimeout(() => {
    try {
      homeStage = nextStage;
      renderHome();
    } finally {
      // 2. 换完场景后再拉开；即使渲染异常也保证释放锁
      requestAnimationFrame(() => {
        setCurtainState("is-open");
        transitionTimer = window.setTimeout(() => {
          isTransitioning = false;
        }, 1250);
      });
    }
  }, 650);
}
