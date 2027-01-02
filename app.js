const missions = [
  {
    id: "password",
    title: "Password Fortress",
    subtitle: "Defend authentication",
    icon: "▣",
    color: "#35c9e8",
    bg: "rgba(53,201,232,.18)",
    lesson: "A strong password is long, unique, and difficult to guess. Password managers can generate and remember different passwords for every account.",
    tip: "Use at least 16 characters. Never reuse a password from an important account.",
    questions: [
      { question: "What makes a password strongest?", answers: ["A short familiar word", "A long, unique phrase", "Your birthday"], correct: 1 },
      { question: "What tool safely stores many passwords?", answers: ["A password manager", "A public chat", "A notes app"], correct: 0 }
    ],
    studio: {
      html: "<main>\n  <h1>Password Fortress</h1>\n  <p id=\"status\">Enter a practice phrase. This stays in the preview only.</p>\n  <input id=\"phrase\" placeholder=\"Practice phrase\" />\n  <button id=\"check\">Check length</button>\n</main>",
      css: "body{font-family:sans-serif;background:#08111f;color:#edf5ff;padding:16px}button,input{box-sizing:border-box;display:block;margin-top:10px;padding:10px;width:100%}",
      js: "document.getElementById('check').onclick=()=>{\n  const value=document.getElementById('phrase').value;\n  document.getElementById('status').textContent=value.length>=16?'Strong length. Keep it unique.':'Use at least 16 characters.';\n};"
    }
  },
  {
    id: "phishing",
    title: "Phishing Outpost",
    subtitle: "Spot deceptive messages",
    icon: "◈",
    color: "#b78cff",
    bg: "rgba(183,140,255,.18)",
    lesson: "Phishing is a scam that tries to pressure or trick you into sharing information or opening a harmful link. Pause and verify the sender before acting.",
    tip: "Hover over links on a computer or press and hold on a phone to inspect the destination.",
    questions: [
      { question: "A message creates an urgent deadline. What should you do?", answers: ["Act immediately", "Verify through a trusted channel", "Forward it"], correct: 1 },
      { question: "What is a common phishing warning sign?", answers: ["An unexpected request for secrets", "A message from a known friend", "Your own calendar reminder"], correct: 0 }
    ],
    studio: {
      html: "<main>\n  <h1>Inbox check</h1>\n  <article>\n    <strong>Urgent: verify now</strong>\n    <p>Click here to keep your account.</p>\n  </article>\n  <button id=\"flag\">Mark as suspicious</button>\n  <p id=\"result\"></p>\n</main>",
      css: "body{font-family:sans-serif;background:#120f1c;color:#f4edff;padding:16px}article{border:1px solid #b78cff;padding:12px;border-radius:12px}",
      js: "document.getElementById('flag').onclick=()=>{\n  document.getElementById('result').textContent='Good catch. Verify through a trusted channel.';\n};"
    }
  },
  {
    id: "privacy",
    title: "Privacy Vault",
    subtitle: "Control your digital footprint",
    icon: "⬡",
    color: "#ff9e64",
    bg: "rgba(255,158,100,.18)",
    lesson: "Privacy settings control who can see your profile, posts, location, and activity. Review permissions regularly and share only what is necessary.",
    tip: "Before posting, ask: who might see this later, and could it reveal sensitive details?",
    questions: [
      { question: "An app requests access to your contacts. What should you check?", answers: ["Whether the access is necessary", "Nothing if it is popular", "Give access to unlock the app"], correct: 0 },
      { question: "What is good privacy practice?", answers: ["Review permissions regularly", "Share location publicly", "Reuse old settings forever"], correct: 0 }
    ],
    studio: {
      html: "<main>\n  <h1>Permission card</h1>\n  <label><input type=\"checkbox\" id=\"contacts\" /> Share contacts</label>\n  <p id=\"note\">Only grant access the app needs.</p>\n</main>",
      css: "body{font-family:sans-serif;background:#1a120c;color:#fff4ea;padding:16px}",
      js: "document.getElementById('contacts').onchange=(event)=>{\n  document.getElementById('note').textContent=event.target.checked?'Contacts stay off unless the feature needs them.':'Least privilege is on.';\n};"
    }
  },
  {
    id: "ai",
    title: "AI Observatory",
    subtitle: "Learn to verify AI answers",
    icon: "✦",
    color: "#56d9a5",
    bg: "rgba(86,217,165,.18)",
    lesson: "AI can produce useful drafts, but it can also invent facts. Check important claims using reliable sources and protect sensitive information.",
    tip: "Treat AI as a thinking partner, not an unquestioned authority.",
    questions: [
      { question: "An AI gives a confident historical claim. What next?", answers: ["Publish it immediately", "Verify it with a trusted source", "Assume confidence means accuracy"], correct: 1 },
      { question: "What should you avoid sharing with AI tools?", answers: ["Public weather facts", "Private passwords or secrets", "A general grammar question"], correct: 1 }
    ],
    studio: {
      html: "<main>\n  <h1>Fact check</h1>\n  <p>AI draft: The first computer was built in 1066.</p>\n  <button id=\"verify\">Verify claim</button>\n  <p id=\"out\"></p>\n</main>",
      css: "body{font-family:sans-serif;background:#071611;color:#e9fff6;padding:16px}",
      js: "document.getElementById('verify').onclick=()=>{\n  document.getElementById('out').textContent='Unverified. Check a trusted source before sharing.';\n};"
    }
  }
];

const plans = [
  { id: "Free", label: "Free", detail: "5 tutor messages each day" },
  { id: "Student", label: "Student", detail: "Demo student plan with unlimited messages" },
  { id: "Pro", label: "Pro", detail: "Demo unlimited plan" },
  { id: "School", label: "School", detail: "Demo classroom plan" }
];

const saved = JSON.parse(localStorage.getItem("cyberQuestProgress") || "{}");
let progress = {
  xp: Number(saved.xp) || 0,
  shields: Number(saved.shields ?? 3),
  streak: Number(saved.streak) || 0,
  completed: Array.isArray(saved.completed) ? saved.completed : [],
  tier: saved.tier || "Free",
  model: saved.model || "demo",
  keys: saved.keys && typeof saved.keys === "object" ? saved.keys : {},
  usageDate: saved.usageDate || "",
  messagesLeft: Number.isFinite(saved.messagesLeft) ? saved.messagesLeft : 5,
  files: saved.files || null
};

let activeMission = null;
let questionIndex = 0;
let answersLocked = false;
let editor = null;
let currentFile = "html";
let studioMode = "code";
let files = progress.files || {
  html: "<main>\n  <h1>Cyber Quest Studio</h1>\n  <p>Edit HTML, CSS, and JS, then run the preview.</p>\n</main>",
  css: "body{font-family:sans-serif;background:#08111f;color:#edf5ff;padding:16px}",
  js: "console.log('Studio ready');"
};

const missionGrid = document.getElementById("missionGrid");
const fallback = document.getElementById("editorFallback");

function todayStamp() {
  return new Date().toISOString().slice(0, 10);
}

function saveProgress() {
  progress.files = files;
  localStorage.setItem("cyberQuestProgress", JSON.stringify(progress));
}

function refreshUsage() {
  if (progress.usageDate !== todayStamp()) {
    progress.usageDate = todayStamp();
    progress.messagesLeft = progress.tier === "Free" ? 5 : 999;
    saveProgress();
  }
}

function levelForXp(xp) {
  return Math.floor(xp / 100) + 1;
}

function rankForXp(xp) {
  if (xp >= 300) return "Sentinel";
  if (xp >= 200) return "Guardian";
  if (xp >= 100) return "Scout";
  return "Novice";
}

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(screen => screen.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  document.querySelectorAll(".nav-button").forEach(button => {
    button.classList.toggle("active", button.dataset.screen === id);
  });
  if (id === "studioScreen") {
    setStudioMode(studioMode || "code");
    layoutEditor();
    if (previewIsVisible()) runPreview();
  }
}

function renderHud() {
  const xp = progress.xp;
  document.getElementById("xpValue").textContent = `${xp} XP`;
  document.getElementById("xpBar").style.width = `${xp % 100}%`;
  document.getElementById("rankValue").textContent = rankForXp(xp);
  document.getElementById("streakValue").textContent = `${progress.streak} day${progress.streak === 1 ? "" : "s"}`;
  document.getElementById("profileButton").textContent = levelForXp(xp);
  document.getElementById("tierBadge").textContent = progress.tier;
  document.getElementById("completeCount").textContent = `${progress.completed.length} / ${missions.length} complete`;
  const next = missions.find(mission => !progress.completed.includes(mission.id)) || missions[missions.length - 1];
  document.getElementById("missionTitle").textContent = next.title;
  document.getElementById("missionSubtitle").textContent = next.subtitle;
  updateProfile();
}

function renderMap() {
  missionGrid.innerHTML = "";
  missions.forEach(mission => {
    const done = progress.completed.includes(mission.id);
    const card = document.createElement("button");
    card.className = "mission-card";
    card.style.setProperty("--icon-color", mission.color);
    card.style.setProperty("--icon-bg", mission.bg);
    card.style.setProperty("--progress", done ? "100%" : "0%");
    card.innerHTML = `
      <span class="mission-icon">${done ? "✓" : mission.icon}</span>
      <span class="mission-copy">
        <strong>${mission.title}</strong>
        <small>${done ? "Zone secured • 50 XP" : mission.subtitle}</small>
        <span class="mission-status"><i></i></span>
      </span>
      <span class="mission-arrow">›</span>
    `;
    card.addEventListener("click", () => openLesson(mission));
    missionGrid.appendChild(card);
  });
  renderHud();
}

function openLesson(mission) {
  activeMission = mission;
  document.getElementById("lessonCard").innerHTML = `
    <span class="lesson-tag">${mission.id.toUpperCase()} • INTEL</span>
    <h1>${mission.title}</h1>
    <p>${mission.lesson}</p>
    <div class="lesson-tip"><strong>Field tip:</strong> ${mission.tip}</div>
    <button class="primary-button" id="startChallenge">Start challenge</button>
    <button class="secondary-button" id="openStudio">Practice in studio</button>
  `;
  document.getElementById("startChallenge").addEventListener("click", () => openQuiz(mission));
  document.getElementById("openStudio").addEventListener("click", () => loadMissionStudio(mission));
  showScreen("lessonScreen");
}

function openQuiz(mission) {
  activeMission = mission;
  questionIndex = 0;
  answersLocked = false;
  renderQuestion();
  showScreen("quizScreen");
}

function renderQuestion() {
  const question = activeMission.questions[questionIndex];
  const quizCard = document.getElementById("quizCard");
  quizCard.innerHTML = `
    <span class="question-count">CHALLENGE ${questionIndex + 1} OF ${activeMission.questions.length}</span>
    <h1>${question.question}</h1>
    <div class="answer-list">
      ${question.answers.map((answer, index) => `<button class="answer-button" data-answer="${index}">${answer}</button>`).join("")}
    </div>
    <div class="quiz-feedback" id="quizFeedback"></div>
  `;
  quizCard.querySelectorAll(".answer-button").forEach(button => {
    button.addEventListener("click", () => answerQuestion(Number(button.dataset.answer)));
  });
}

function answerQuestion(answerIndex) {
  if (answersLocked) return;
  answersLocked = true;
  const question = activeMission.questions[questionIndex];
  document.querySelectorAll(".answer-button").forEach((button, index) => {
    if (index === question.correct) button.classList.add("correct");
    if (index === answerIndex && answerIndex !== question.correct) button.classList.add("wrong");
  });
  document.getElementById("quizFeedback").textContent = answerIndex === question.correct
    ? "Correct — signal secured."
    : "Incorrect — the highlighted answer is the safe choice.";
  setTimeout(() => {
    questionIndex += 1;
    if (questionIndex < activeMission.questions.length) {
      answersLocked = false;
      renderQuestion();
    } else {
      completeMission();
    }
  }, 850);
}

function completeMission() {
  const newlyCompleted = !progress.completed.includes(activeMission.id);
  if (newlyCompleted) {
    progress.completed.push(activeMission.id);
    progress.xp += 50;
    progress.streak += 1;
  }
  saveProgress();
  renderHud();
  document.getElementById("quizCard").innerHTML = `
    <span class="lesson-tag">MISSION COMPLETE</span>
    <h1>${activeMission.title} secured!</h1>
    <p class="muted">${newlyCompleted ? "You earned 50 XP." : "You replayed this mission."}</p>
    <button class="primary-button" id="practiceNow">Practice in studio</button>
    <button class="secondary-button" id="returnMap">Return to map</button>
  `;
  document.getElementById("practiceNow").addEventListener("click", () => loadMissionStudio(activeMission));
  document.getElementById("returnMap").addEventListener("click", () => {
    renderMap();
    showScreen("mapScreen");
  });
}

function updateProfile() {
  document.getElementById("profileXp").textContent = progress.xp;
  document.getElementById("profileComplete").textContent = progress.completed.length;
  document.getElementById("profileStreak").textContent = progress.streak;
  document.getElementById("profileSummary").textContent =
    progress.completed.length === missions.length
      ? "All zones secured. The city is safer because of you."
      : `${missions.length - progress.completed.length} mission${missions.length - progress.completed.length === 1 ? "" : "s"} remain.`;
  document.getElementById("modelPicker").value = progress.model;
  document.getElementById("apiKeyInput").value = progress.keys[progress.model] || "";
  renderPlans();
  renderUpgradeBar();
}

function renderPlans() {
  const grid = document.getElementById("planGrid");
  grid.innerHTML = "";
  plans.forEach(plan => {
    const button = document.createElement("button");
    button.className = `plan-card${progress.tier === plan.id ? " active" : ""}`;
    button.innerHTML = `<strong>${plan.label}</strong><div class="muted">${plan.detail}</div>`;
    button.addEventListener("click", () => setTier(plan.id));
    grid.appendChild(button);
  });
}

function setTier(tier) {
  progress.tier = tier;
  progress.messagesLeft = tier === "Free" ? Math.min(progress.messagesLeft, 5) : 999;
  if (tier !== "Free") progress.messagesLeft = 999;
  saveProgress();
  renderHud();
  addMessage(`Switched to the ${tier} plan (demo).`);
}

function renderUpgradeBar() {
  const bar = document.getElementById("upgradeBar");
  if (progress.tier === "Free") {
    bar.innerHTML = `Free plan • ${progress.messagesLeft} messages left today <button type="button" id="upgradeNow">Student / Pro</button>`;
    document.getElementById("upgradeNow").onclick = () => showScreen("profileScreen");
  } else {
    bar.innerHTML = `${progress.tier} plan • unlimited demo messages`;
  }
}

function currentCode() {
  return editor ? editor.getValue() : fallback.value;
}

function setCurrentCode(value) {
  if (editor) editor.setValue(value);
  fallback.value = value;
}

function persistEditor() {
  files[currentFile] = currentCode();
  saveProgress();
}

const studioFiles = [
  ["html", "index.html", "HTML"],
  ["css", "styles.css", "CSS"],
  ["js", "lab.js", "JS"]
];

function setStudioMode(mode) {
  studioMode = mode;
  const screen = document.getElementById("studioScreen");
  screen.dataset.mode = mode;
  document.querySelector(".studio-split").dataset.mode = mode;
  document.getElementById("fileList").hidden = mode !== "files";
  const openFile = studioFiles.find(([id]) => id === currentFile);
  const desktopStudio = window.matchMedia("(min-width: 760px)").matches;
  document.getElementById("studioTitle").textContent = desktopStudio
    ? (openFile ? openFile[1] : "Code")
    : mode === "files" ? "Files" : mode === "preview" ? "Preview" : (openFile ? openFile[1] : "Code");
  document.querySelectorAll(".mode-button").forEach(button => {
    button.classList.toggle("active", button.dataset.mode === mode);
  });
  if (mode === "preview" || previewIsVisible()) runPreview();
  if (mode === "code") layoutEditor();
}

function renderFileTabs() {
  const tabs = document.getElementById("fileTabs");
  const list = document.getElementById("fileList");
  tabs.innerHTML = "";
  list.innerHTML = "";
  studioFiles.forEach(([id, label, kind]) => {
    const button = document.createElement("button");
    button.className = `file-tab${currentFile === id ? " active" : ""}`;
    button.textContent = label;
    button.addEventListener("click", () => switchFile(id));
    tabs.appendChild(button);

    const row = document.createElement("button");
    row.className = "file-row";
    row.innerHTML = `<strong>${label}</strong><small>${kind}</small>`;
    row.addEventListener("click", () => {
      switchFile(id);
      setStudioMode("code");
    });
    list.appendChild(row);
  });
}

function switchFile(id) {
  persistEditor();
  currentFile = id;
  const language = id === "js" ? "javascript" : id;
  if (editor) monaco.editor.setModelLanguage(editor.getModel(), language);
  setCurrentCode(files[id]);
  renderFileTabs();
  setStudioMode(studioMode);
}

function layoutEditor() {
  if (editor) editor.layout();
}

function previewIsVisible() {
  const pane = document.querySelector(".preview-pane");
  return pane && getComputedStyle(pane).display !== "none";
}

function runPreview() {
  persistEditor();
  if (!previewIsVisible()) return;
  const current = document.getElementById("previewFrame");
  const frame = document.createElement("iframe");
  frame.id = "previewFrame";
  frame.title = "Live preview";
  frame.setAttribute("sandbox", "allow-scripts");
  const doc = `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>${files.css}</style></head><body>${files.html}<script>${files.js}<\/script></body></html>`;
  current.replaceWith(frame);
  frame.srcdoc = doc;
}

function sameStudioFiles(left, right) {
  return Boolean(left && right && left.html === right.html && left.css === right.css && left.js === right.js);
}

function loadMissionStudio(mission) {
  const next = { ...mission.studio };
  if (!sameStudioFiles(files, next) && !confirm("Replace the current studio files with this mission's starter code?")) {
    studioMode = "code";
    showScreen("studioScreen");
    return;
  }
  files = next;
  currentFile = "html";
  studioMode = "code";
  if (editor) monaco.editor.setModelLanguage(editor.getModel(), "html");
  setCurrentCode(files.html);
  renderFileTabs();
  saveProgress();
  showScreen("studioScreen");
}

function looksLikeSecret(text) {
  return /(password|api[_-]?key|secret|token)\s*[:=]\s*\S+/i.test(text) || /\bsk-[A-Za-z0-9]{8,}\b/.test(text);
}

function addMessage(text, isUser = false) {
  const div = document.createElement("div");
  div.className = `message ${isUser ? "user" : "ai"}`;
  div.textContent = text;
  const box = document.getElementById("chatMessages");
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

function demoReply(text) {
  const code = `${files.html}\n${files.css}\n${files.js}`.slice(0, 280);
  const lower = text.toLowerCase();
  if (lower.includes("phish")) return "Pause on urgent messages. Verify the sender through a trusted channel before you tap a link.";
  if (lower.includes("password")) return "Use a long unique phrase and a password manager. Never paste a real password into this tutor.";
  if (lower.includes("explain")) {
    return "This lab is a small practice page. The HTML builds the screen, the CSS sets the dark look, and the JavaScript reacts when you tap a button. Change one piece, run the preview, and check that the page still does the safe thing.";
  }
  return `Got it: "${text}"\n\nI can explain the current lab, a mission, or a safer way to write the page. Demo tutor is on. Add a local API key on the Agent screen to try Gemini, OpenAI, or Grok.`;
}

async function askRemoteModel(text) {
  const key = progress.keys[progress.model];
  if (!key) return `${demoReply(text)}\n\nNo ${progress.model} key is saved, so the demo tutor answered.`;
  const prompt = `You are a defensive cybersecurity tutor for students. Never ask for passwords or secrets. Keep answers short.\n\nStudent: ${text}\n\nStudio files:\n${files.html}\n${files.js}`;
  try {
    if (progress.model === "gemini") {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${encodeURIComponent(key)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      });
      const data = await response.json();
      return data.candidates?.[0]?.content?.parts?.[0]?.text || "Gemini returned no text.";
    }
    const endpoint = progress.model === "grok" ? "https://api.x.ai/v1/chat/completions" : "https://api.openai.com/v1/chat/completions";
    const model = progress.model === "grok" ? "grok-2-latest" : "gpt-4o-mini";
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model, messages: [{ role: "user", content: prompt }] })
    });
    const data = await response.json();
    return data.choices?.[0]?.message?.content || `${progress.model} returned no text.`;
  } catch (error) {
    return `The ${progress.model} request could not finish in this WebView. ${demoReply(text)}`;
  }
}

async function sendMessage(text) {
  refreshUsage();
  if (looksLikeSecret(text)) {
    addMessage("That looks like a secret. Keep passwords and API keys out of tutor chat.", false);
    return;
  }
  if (progress.tier === "Free" && progress.messagesLeft <= 0) {
    addMessage("Daily free limit reached. Open Agent to switch to the Student demo plan.");
    return;
  }
  addMessage(text, true);
  if (progress.tier === "Free") progress.messagesLeft -= 1;
  saveProgress();
  renderUpgradeBar();
  const reply = progress.model === "demo" ? demoReply(text) : await askRemoteModel(text);
  addMessage(reply);
}

function setupEditor() {
  const container = document.getElementById("editor-container");
  renderFileTabs();
  container.hidden = true;
  fallback.hidden = false;
  fallback.value = files[currentFile];
  fallback.addEventListener("input", persistEditor);

  if (!window.require) return;
  require.config({ paths: { vs: "https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.45.0/min/vs" } });
  require(["vs/editor/editor.main"], () => {
    editor = monaco.editor.create(container, {
      value: files[currentFile],
      language: currentFile === "js" ? "javascript" : currentFile,
      theme: "vs-dark",
      automaticLayout: true,
      fontSize: 14,
      minimap: { enabled: false },
      scrollBeyondLastLine: false,
      wordWrap: "on"
    });
    container.hidden = false;
    fallback.hidden = true;
    editor.onDidChangeModelContent(persistEditor);
  });
}

document.querySelectorAll(".nav-button").forEach(button => {
  button.addEventListener("click", () => showScreen(button.dataset.screen));
});
document.getElementById("homeButton").addEventListener("click", () => showScreen("mapScreen"));
document.getElementById("profileButton").addEventListener("click", () => showScreen("profileScreen"));
document.getElementById("lessonBack").addEventListener("click", () => showScreen("mapScreen"));
document.getElementById("quizBack").addEventListener("click", () => showScreen("mapScreen"));
document.getElementById("runPreview").addEventListener("click", () => {
  runPreview();
  setStudioMode("preview");
});
document.querySelectorAll(".mode-button").forEach(button => {
  button.addEventListener("click", () => setStudioMode(button.dataset.mode));
});
document.getElementById("modelPicker").addEventListener("change", event => {
  progress.model = event.target.value;
  saveProgress();
  updateProfile();
});
document.getElementById("saveKey").addEventListener("click", () => {
  progress.keys[progress.model] = document.getElementById("apiKeyInput").value.trim();
  saveProgress();
  addMessage(`${progress.model} key saved on this device only.`);
});
document.getElementById("resetProgress").addEventListener("click", () => {
  if (!confirm("Reset all mission progress?")) return;
  progress = { ...progress, xp: 0, shields: 3, streak: 0, completed: [] };
  saveProgress();
  renderMap();
});
document.getElementById("chatForm").addEventListener("submit", event => {
  event.preventDefault();
  const input = document.getElementById("chatInput");
  const text = input.value.trim();
  if (!text) return;
  input.value = "";
  sendMessage(text);
});

refreshUsage();
setupEditor();
renderMap();
addMessage("Hi! I'm your studio tutor. Ask me to explain a mission or the code in the lab. Free tier has 5 messages today. Student, Pro, and School plans are demo upgrades.");
