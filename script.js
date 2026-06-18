let score = 0, lives = 5 , cpuLives = 3 ,  isPlaying = false, gameTimeout , isMuted = false;
let currentGameMode = "default";
let highScore = sessionStorage.getItem("rps-high") || 0;

const hands = {  rock: "✊🏻", paper: "✋🏻", scissors: "✌🏻" };
const badges = {
    5: { name: "Beginner Fighter ⚔️", className: "badge-Beginner" },
    10: { name: "Elite Player 🛡️", className: "badge-Elite" },
    20: { name: "Legendary Master 🔥", className: "badge-Legendary" }
};

const getEl = (id) => document.getElementById(id);
getEl("high-score").innerText = highScore;
function toggleModal(id, show) {
    if (id === "side-menu") {
        getEl(id).classList.toggle("open", show);
        getEl("menu-overlay").style.display = show ? "block" : "none";
    } else {
        getEl(id).style.display = show ? "flex" : "none";
    }
}

function switchMode(mode) {
    if (isPlaying) return;   //لو بترو هيخرج و مش هيكمل الفنكشن 
    currentGameMode = mode;
    getEl("mode-default").classList.toggle("active", mode === "default");
    getEl("mode-survival").classList.toggle("active", mode === "survival");
    getEl("cpu-stats-box").style.opacity = mode === "survival" ? "1" : "0";  //بيظهر الليفز بتاعت الكمبيوتر
    resetGame();
}

function play(choice) {
    if (lives === 0 || isPlaying) return;
    isPlaying = true;
    playSound("sound-click");
    const msg = getEl("status-msg");
    const playerHand = getEl("player-hand");
    const cpuHand = getEl("cpu-hand");
    msg.innerText = "Wait...";
    msg.classList.remove("win", "lose", "draw");
    playerHand.classList.add("shake-animation");
    cpuHand.classList.add("shake-animation");
    gameTimeout = setTimeout(() => {
        playerHand.classList.remove("shake-animation");
        cpuHand.classList.remove("shake-animation");
        const choices = Object.keys(hands);
        const cpuChoice = choices[Math.floor(Math.random() * 3)];   // دي الي بتخلي الكمبيوتر يختار عشوائي
        playerHand.innerText = hands[choice];
        cpuHand.innerText = hands[cpuChoice];
        const rules = {
            rock: "scissors",
            paper: "rock",
            scissors: "paper"
        };
        let result;
        if (choice === cpuChoice) {
            result = "draw";
        } else if (rules[choice] === cpuChoice) {
            result = "win";
        } else {
            result = "lose";
        }
        
        if (result === "win") {
            score++;
            msg.innerText = "You Win!";
            msg.classList.add("win");
            if (currentGameMode === "survival") {
                cpuLives--;
                if (cpuLives === 0) {
                    cpuLives = 3;
                }
                if (score % 3 === 0) {
                    lives = Math.min(lives + 3, 3);
                }
            }
            playSound("sound-win");
        }
        else if (result === "lose") {
            lives--;
            msg.innerText = "You Lose!";
            msg.classList.add("lose");
            playSound("sound-lose");
        }
        else {
            msg.innerText = "It's a Draw!";
            msg.classList.add("draw");
            playSound("sound-draw");
        }
        updateUI();
        if (lives === 0) {
           setTimeout(showGameOver , 600);
        } else {
            isPlaying = false;
        }

    }, 1200);
}

function updateUI() {
    getEl("current-score").innerText = score;
    let maxDisplay = currentGameMode === "survival" ? 3 : 5;
    getEl("lives-container").innerHTML =
        "❤️".repeat(Math.max(0, lives)) +
        "<span class='heart-empty'>❤️</span>" .repeat(Math.max(0, maxDisplay - lives));

    getEl("cpu-lives-container").innerHTML = "❤️".repeat(Math.max(0, cpuLives))+
          "<span class='heart-empty'>❤️</span>" .repeat(Math.max(0, maxDisplay - cpuLives));

    const badgeDisplay = getEl("badge-display");
    if (badges[score]) {
        const badge = badges[score];
        badgeDisplay.innerText = badge.name;
        badgeDisplay.className = "";  //دا عشان نشيل البادج القديم لو السكور بقي اعلي
        badgeDisplay.classList.add( badge.className, "badge-pop" );
        setTimeout(() => badgeDisplay.classList.remove("badge-pop") , 600);  //هنا بشيل الانيميشن
    }
}

function showGameOver() {
    if (score > highScore) {
        highScore = score;
        sessionStorage.setItem( "rps-high", highScore );
        getEl("high-score").innerText = highScore;
    }
    getEl("final-score").innerText = score;
    toggleModal("game-over-modal", true);
}

function resetGame() {
    clearTimeout(gameTimeout);
    isPlaying = false;
    score = 0;
    lives =  currentGameMode === "survival" ? 3 : 5;
    cpuLives = 3;
    getEl("player-hand").innerText = "✊🏻";
    getEl("cpu-hand").innerText = "✊🏻";
    const msg = getEl("status-msg");
    msg.innerText = "Choose your weapon!";
    msg.classList.remove("win", "lose", "draw");
    const badgeDisplay = getEl("badge-display");
    badgeDisplay.innerText = "";
    badgeDisplay.className = "";
    updateUI();
    toggleModal("game-over-modal", false);
}

function toggleSound() {
    isMuted = !isMuted;
    getEl("mute-btn").innerText =  isMuted ? "🔇" : "🔊";
}

function playSound(id) {
    if (isMuted) return;
    const sound = getEl(id);
    if (sound) {
        sound.currentTime = 0;
        sound.play().catch(() => {});
    }
}