// Your live Google Apps Script Web App URL
const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbypSSkYKvEDBSbIZfzMILzgZMYie7_atMgwTjEu4LsCTjvd8M1IJafwoM6frFh4VcU/exec";
const QUESTION_TIME = 30; // Single source of truth for timer duration (seconds)
const TOTAL_QUESTIONS = 10;

// Avatar Customization Config (Mii-style simple)
const AVATAR_OPTIONS = [
    { name: "Blue Star", color: "#3182ce", icon: "⭐" },
    { name: "Green Dino", color: "#38a169", icon: "🦖" },
    { name: "Purple Cat", color: "#6b11ff", icon: "🐱" },
    { name: "Red Rocket", color: "#ff5e00", icon: "🚀" },
    { name: "Yellow Smile", color: "#f6e05e", icon: "😊" },
    { name: "Teal Robot", color: "#38b2ac", icon: "🤖" },
    { name: "Brown Bear", color: "#a52a2a", icon: "🐻" },
    { name: "Orange Zap", color: "#e07a1c", icon: "⚡" },
    { name: "Pink Flower", color: "#d53f8c", icon: "🌸" },
    { name: "Aqua Fish", color: "#00d4ff", icon: "🐠" }
];

// Global Game State Variables
let selectedOperation = null;
let currentScore = 0;
let questionCount = 0;
let correctAnswer = 0;
let timerInterval = null;
let timeLeft = QUESTION_TIME;
let avatarIndex = 0;
let playerName = "Anonymous Explorer";
let currentLeaderboardOp = "addition";

// DOM Elements
const screens = {
    profile: document.getElementById("profile-screen"),
    menu: document.getElementById("menu-screen"),
    game: document.getElementById("game-screen"),
    gameover: document.getElementById("gameover-screen"),
    leaderboard: document.getElementById("leaderboard-screen")
};

function switchScreen(screenName) {
    Object.values(screens).forEach(s => s.classList.remove("active"));
    screens[screenName].classList.add("active");
}

function applyAvatarStyle(el, avatar, fontSize) {
    el.style.backgroundColor = avatar.color;
    el.style.borderColor = avatar.color;
    el.style.display = "flex";
    el.style.justifyContent = "center";
    el.style.alignItems = "center";
    el.style.fontSize = fontSize;
    el.textContent = avatar.icon;
}

// Character Creation: Update Preview
function updateAvatarPreview() {
    const avatar = AVATAR_OPTIONS[avatarIndex];
    applyAvatarStyle(document.getElementById("avatar-preview"), avatar, "80px");
}

updateAvatarPreview();

// Avatar Controls
document.getElementById("prev-btn").addEventListener("click", () => {
    avatarIndex = (avatarIndex - 1 + AVATAR_OPTIONS.length) % AVATAR_OPTIONS.length;
    updateAvatarPreview();
});

document.getElementById("next-btn").addEventListener("click", () => {
    avatarIndex = (avatarIndex + 1) % AVATAR_OPTIONS.length;
    updateAvatarPreview();
});

// Name Input Validation
const nameInputEl = document.getElementById("player-name-input");
nameInputEl.addEventListener("input", (e) => {
    const isNameValid = e.target.value.trim().length > 0;
    document.getElementById("create-profile-btn").disabled = !isNameValid;
});

// Profile Done Button
document.getElementById("create-profile-btn").addEventListener("click", () => {
    playerName = nameInputEl.value.trim() || "Anonymous Explorer";
    const avatar = AVATAR_OPTIONS[avatarIndex];
    applyAvatarStyle(document.getElementById("header-avatar"), avatar, "18px");
    switchScreen("menu");
});

// Operation Selection
document.querySelectorAll(".op-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
        document.querySelectorAll(".op-btn").forEach(b => b.classList.remove("selected"));
        e.currentTarget.classList.add("selected");
        selectedOperation = e.currentTarget.getAttribute("data-op");
        document.getElementById("start-btn").disabled = false;
    });
});

// Start Game
document.getElementById("start-btn").addEventListener("click", () => {
    currentScore = 0;
    questionCount = 0;
    document.getElementById("score-display").textContent = `Score: ${currentScore}`;
    switchScreen("game");
    nextQuestion();
});

// Question Generator Engine
function nextQuestion() {
    questionCount++;
    if (questionCount > TOTAL_QUESTIONS) {
        endGame();
        return;
    }

    timeLeft = QUESTION_TIME;
    const timerEl = document.getElementById("timer-display");
    timerEl.textContent = `⏱️ ${timeLeft}s`;
    
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        timeLeft--;
        timerEl.textContent = `⏱️ ${timeLeft}s`;
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            nextQuestion(); 
        }
    }, 1000);

    let num1, num2, qText;
    const isAlgebra = (questionCount === TOTAL_QUESTIONS);

    if (selectedOperation === "addition") {
        num1 = Math.floor(Math.random() * 50) + 1;
        num2 = Math.floor(Math.random() * 50) + 1;
        correctAnswer = num1 + num2;
        qText = isAlgebra ? `${num1} + ? = ${correctAnswer}` : `${num1} + ${num2} = ?`;
    } else if (selectedOperation === "subtraction") {
        num1 = Math.floor(Math.random() * 50) + 10;
        num2 = Math.floor(Math.random() * num1); 
        correctAnswer = num1 - num2;
        qText = isAlgebra ? `${num1} - ? = ${correctAnswer}` : `${num1} - ${num2} = ?`;
    } else if (selectedOperation === "multiplication") {
        num1 = Math.floor(Math.random() * 12) + 1;
        num2 = Math.floor(Math.random() * 12) + 1;
        correctAnswer = num1 * num2;
        qText = isAlgebra ? `${num1} × ? = ${correctAnswer}` : `${num1} × ${num2} = ?`;
    } else if (selectedOperation === "division") {
        num2 = Math.floor(Math.random() * 10) + 1;
        const multiplier = Math.floor(Math.random() * 10) + 1;
        num1 = num2 * multiplier; 
        correctAnswer = multiplier;
        qText = isAlgebra ? `? × ${num2} = ${num1}` : `${num1} ÷ ${num2} = ?`;
    }

    document.getElementById("question-text").textContent = qText;
    const answerInput = document.getElementById("answer-input");
    answerInput.value = "";
    answerInput.focus();
}

// Confetti Effects
function burstConfetti() {
    if (typeof confetti === "function") {
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
    }
}

function celebrationShower() {
    if (typeof confetti === "function") {
        confetti({ particleCount: 150, angle: 60, spread: 70, origin: { x: 0, y: 0.8 } });
        confetti({ particleCount: 150, angle: 120, spread: 70, origin: { x: 1, y: 0.8 } });
    }
}

// Answer Submission
function submitAnswer() {
    const rawValue = document.getElementById("answer-input").value.trim();
    if (rawValue === "") return;

    const userAns = Number(rawValue);
    if (userAns === correctAnswer) {
        clearInterval(timerInterval);
        burstConfetti(); 
        
        const pointsEarned = 10 + (timeLeft * 2);
        currentScore += pointsEarned;
        document.getElementById("score-display").textContent = `Score: ${currentScore}`;
    }
    nextQuestion();
}

document.getElementById("submit-answer-btn").addEventListener("click", submitAnswer);
document.getElementById("answer-input").addEventListener("keydown", (e) => {
    if (e.key === "Enter") submitAnswer();
});

// End Game
function endGame() {
    clearInterval(timerInterval);
    switchScreen("gameover");
    document.getElementById("final-score-display").textContent = currentScore;
    
    const avatar = AVATAR_OPTIONS[avatarIndex];
    applyAvatarStyle(document.getElementById("end-screen-avatar"), avatar, "45px");
}

// Google Sheets Score Submission
document.getElementById("goto-leaderboard-btn").addEventListener("click", async () => {
    const btn = document.getElementById("goto-leaderboard-btn");
    const gameOperation = selectedOperation;
    
    btn.textContent = "Saving...";
    btn.disabled = true;

    try {
        await fetch(WEB_APP_URL, {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({
                name: playerName,
                score: currentScore,
                operation: gameOperation,
                level: avatarIndex 
            })
        });
        
        currentLeaderboardOp = gameOperation; 
        updateFilterButtonUI(currentLeaderboardOp);
        
        await loadLeaderboard(currentLeaderboardOp);
        switchScreen("leaderboard");
        celebrationShower(); 
    } catch (error) {
        console.error("Error saving score:", error);
        alert("Could not save score, but great job playing!");
    } finally {
        btn.textContent = "Save to Leaderboard 🌟";
        btn.disabled = false;
    }
});

// Fetch and Display Filtered Leaderboard
async function loadLeaderboard(operation) {
    const listEl = document.getElementById("leaderboard-list");
    listEl.innerHTML = "<li>Loading top scores...</li>";
    
    try {
        const response = await fetch(`${WEB_APP_URL}?operation=${encodeURIComponent(operation)}`);
        const data = await response.json();
        
        listEl.innerHTML = "";
        if (!Array.isArray(data) || data.length === 0) {
            listEl.innerHTML = "<li>No scores for this mode yet. Be the first!</li>";
            return;
        }

        data.forEach((entry, idx) => {
            const parsedIdx = parseInt(entry.level, 10);
            const safeIdx = (!isNaN(parsedIdx) && parsedIdx >= 0 && parsedIdx < AVATAR_OPTIONS.length)
                ? parsedIdx
                : 0;
            const avatar = AVATAR_OPTIONS[safeIdx];

            const li = document.createElement("li");

            const profileDiv = document.createElement("div");
            profileDiv.className = "leaderboard-profile";

            const rankSpan = document.createElement("span");
            rankSpan.textContent = `#${idx + 1}`;

            const avatarDiv = document.createElement("div");
            avatarDiv.className = "ldr-avatar";
            applyAvatarStyle(avatarDiv, avatar, "16px");

            const nameSpan = document.createElement("span");
            nameSpan.textContent = entry.name || "Anonymous Explorer";

            profileDiv.append(rankSpan, avatarDiv, nameSpan);

            const scoreSpan = document.createElement("span");
            scoreSpan.textContent = `${entry.score} pts`;

            li.append(profileDiv, scoreSpan);
            listEl.appendChild(li);
        });
    } catch (error) {
        console.error("Leaderboard error:", error);
        listEl.innerHTML = "<li>Failed to load leaderboard.</li>";
    }
}

// Update Active Button UI Styling
function updateFilterButtonUI(op) {
    document.querySelectorAll(".filter-btn").forEach(btn => {
        btn.classList.toggle("active", btn.getAttribute("data-op") === op);
    });
}

// Filter Button Click Listeners
document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", async (e) => {
        const op = e.currentTarget.getAttribute("data-op");
        currentLeaderboardOp = op;
        updateFilterButtonUI(op);
        await loadLeaderboard(op);
    });
});

// Navigation Events
document.getElementById("view-leaderboard-btn").addEventListener("click", async () => {
    switchScreen("leaderboard");
    updateFilterButtonUI(currentLeaderboardOp);
    await loadLeaderboard(currentLeaderboardOp);
    celebrationShower(); 
});

document.getElementById("back-to-menu-btn").addEventListener("click", () => {
    switchScreen("menu");
});

document.getElementById("restart-btn").addEventListener("click", () => {
    switchScreen("menu");
});
