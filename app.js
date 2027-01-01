const missions = [
  {
    id: "password",
    title: "Password Fortress",
    subtitle: "Defend authentication",
    icon: "▣",
    color: "#35c9e8",
    bg: "rgba(53,201,232,.12)",
    lesson: "A strong password is long, unique, and difficult to guess. Password managers can generate and remember different passwords for every account.",
    tip: "Use at least 16 characters. Never reuse a password from an important account.",
    questions: [
      { question: "What makes a password strongest?", answers: ["A short familiar word", "A long, unique phrase", "Your birthday"], correct: 1 },
      { question: "What tool safely stores many passwords?", answers: ["A password manager", "A public chat", "A notes app"], correct: 0 }
    ]
  },
  {
    id: "phishing",
    title: "Phishing Outpost",
    subtitle: "Spot deceptive messages",
    icon: "◈",
    color: "#b78cff",
    bg: "rgba(183,140,255,.12)",
    lesson: "Phishing is a scam that tries to pressure or trick you into sharing information or opening a harmful link. Pause and verify the sender before acting.",
    tip: "Hover over links on a computer or press and hold on a phone to inspect the destination.",
    questions: [
      { question: "A message creates an urgent deadline. What should you do?", answers: ["Act immediately", "Verify through a trusted channel", "Forward it"], correct: 1 },
      { question: "What is a common phishing warning sign?", answers: ["An unexpected request for secrets", "A message from a known friend", "Your own calendar reminder"], correct: 0 }
    ]
  },
  {
    id: "privacy",
    title: "Privacy Vault",
    subtitle: "Control your digital footprint",
    icon: "⬡",
    color: "#ff9e64",
    bg: "rgba(255,158,100,.12)",
    lesson: "Privacy settings control who can see your profile, posts, location, and activity. Review permissions regularly and share only what is necessary.",
    tip: "Before posting, ask: who might see this later, and could it reveal sensitive details?",
    questions: [
      { question: "An app requests access to your contacts. What should you check?", answers: ["Whether the access is necessary", "Nothing if it is popular", "Give access to unlock the app"], correct: 0 },
      { question: "What is good privacy practice?", answers: ["Review permissions regularly", "Share location publicly", "Reuse old settings forever"], correct: 0 }
    ]
  },
  {
    id: "ai",
    title: "AI Observatory",
    subtitle: "Learn to verify AI answers",
    icon: "✦",
    color: "#56d9a5",
    bg: "rgba(86,217,165,.12)",
    lesson: "AI can produce useful drafts, but it can also invent facts. Check important claims using reliable sources and protect sensitive information.",
    tip: "Treat AI as a thinking partner, not an unquestioned authority.",
    questions: [
      { question: "An AI gives a confident historical claim. What next?", answers: ["Publish it immediately", "Verify it with a trusted source", "Assume confidence means accuracy"], correct: 1 },
      { question: "What should you avoid sharing with AI tools?", answers: ["Public weather facts", "Private passwords or secrets", "A general grammar question"], correct: 1 }
    ]
  }
];

const saved = JSON.parse(localStorage.getItem("cyberQuestProgress") || "{}");
let progress = {
  xp: Number(saved.xp) || 0,
  shields: Number(saved.shields ?? 3),
  streak: Number(saved.streak) || 0,
  completed: Array.isArray(saved.completed) ? saved.completed : []
};
let activeMission = null;
let questionIndex = 0;
let answersLocked = false;

const missionGrid = document.getElementById("missionGrid");
const missionTitle = document.getElementById("missionTitle");
const missionSubtitle = document.getElementById("missionSubtitle");

function saveProgress() {
  localStorage.setItem("cyberQuestProgress", JSON.stringify(progress));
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
  document.queryElement = null;
  document.getElementById(id).classList.add("active");
  document.querySelectorAll(".nav-button").forEach(button => {
    button.classList.toggle("active", button.dataset.screen === id);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderMap() {
  missionGrid.innerHTML = "";
  missions.forEach((mission, index) => {
    const done = progress.completed.includes(mission.id);
    const previousDone = index === 0 || progress.completed.includes(missions[index - 1].id);
    const locked = false;
    const card = document.createElement("button");
    card.className = `mission-card${locked ? " locked" : ""}`;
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
      <span class="mission-arrow">${locked ? "◇" : "›"}</span>
    `;
    card.addEventListener("click", () => openLesson(mission));
    missionGrid.appendChild(card);
  });

  const xp = progress.xp;
  document.getElementById("xpValue").textContent = `${xp} XP`;
  document.getElementById("xpBar").style.width = `${(xp % 100)}%`;
  document.getElementById("rankValue").textContent = rankForXp(xp);
  document.getElementById("streakValue").textContent = `${progress.streak} days`;
  document.getElementById("shieldsValue").textContent = progress.shields;
  document.getElementById("levelRing").textContent = levelForXp(xp);
  document.getElementById("completeCount").textContent = `${progress.completed.length} / ${missions.length} complete`;

  const next = missions.find(mission => !progress.completed.includes(mission.id)) || missions[missions.length - 1];
  missionTitle.textContent = next.title;
  missionSubtitle.textContent = next.subtitle;
  updateProfile();
}

function openLesson(mission) {
  activeMission = mission;
  document.getElementById("lessonCard").innerHTML = `
    <span class="lesson-tag">${mission.id.toUpper ? mission.id.toUpperCase() : mission.id} • INTEL</span>
    <h1>${mission.title}</h1>
    <p>${mission.lesson}</p>
    <div class="lesson-tip"><strong>Field tip:</strong> ${mission.tip}</div>
    <button class="primary-button" id="startChallenge">Start challenge</button>
  `;
  document.getElementById("startChallenge").addEventListener("click", () => openQuiz(mission));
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
  const buttons = document.querySelectorAll(".answer-button");
  buttons.forEach((button, index) => {
    if (index === question.correct) button.classList.add("correct");
    if (index === answerIndex && answerIndex !== question.correct) button.classList.add("wrong");
  });

  const feedback = document.getElementById("quizFeedback");
  if (answerIndex === question.correct) {
    feedback.textContent = "Correct — signal secured.";
  } else {
    feedback.textContent = "Incorrect — the highlighted answer is the safe choice.";
  }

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
  const quizCard = document.getElementById("quizCard");
  quizCard.innerHTML = `
    <span class="lesson-tag">MISSION COMPLETE</span>
    <h1>${activeMission.title} secured!</h1>
    <p class="muted">${newlyCompleted ? "You earned 50 XP." : "You replayed this mission."}</p>
    <button class="primary-button" id="returnMap">Return to map</button>
  `;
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
}

document.querySelectorAll(".nav-button").forEach(button => {
  button.addEventListener("click", () => {
    if (button.id === "libraryNav") {
      openLesson(missions[0]);
      return;
    }
    showScreen(button.dataset.screen);
  });
});

document.getElementById("homeButton").addEventListener("click", () => showScreen("mapScreen"));
document.getElementById("profileButton").addEventListener("click", () => showScreen("profileScreen"));
document.getElementById("lessonBack").addEventListener("click", () => showScreen("mapScreen"));
document.getElementById("quizBack").addEventListener("click", () => showScreen("mapScreen"));
document.getElementById("profileBack").addEventListener("click", () => showScreen("mapScreen"));
document.getElementById("resetProgress").addEventListener("click", () => {
  if (confirm("Reset all mission progress?")) {
    progress = { xp: 0, shields: 3, streak: 0, completed: [] };
    saveProgress();
    renderMap();
  }
});

renderMap();
