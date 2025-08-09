let level = 1;
let moves = 0;
let totalScore = 0; // total score across levels
let maxLevel = 7; // change if you want more levels
let firstCard, secondCard;
let lockBoard = false;

let images = [
    "img1.png",
    "img2.png",
    "img3.png",
    "img4.png",
    "img5.png",
    "img6.png",
    "img7.png",
    "img8.png"
];

// Ask player name
let playerName = localStorage.getItem("playerName");
if (!playerName) {
    playerName = prompt("Enter your name:");
    localStorage.setItem("playerName", playerName);
}

// Shuffle array
function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

// Create board
function createBoard() {
    const board = document.getElementById("game-board");
    board.innerHTML = "";
    let pairCount = level + 1;
    let selectedImages = images.slice(0, pairCount);
    let cardSet = [...selectedImages, ...selectedImages];
    shuffle(cardSet);

    let gridSize = Math.ceil(Math.sqrt(cardSet.length));
    board.style.gridTemplateColumns = `repeat(${gridSize}, 100px)`;

    cardSet.forEach(img => {
        let card = document.createElement("div");
        card.classList.add("card");

        let inner = document.createElement("div");
        inner.classList.add("card-inner");

        let front = document.createElement("div");
        front.classList.add("card-front");
        front.textContent = "⚡";

        let back = document.createElement("div");
        back.classList.add("card-back");
        back.style.backgroundImage = `url(${img})`;

        inner.appendChild(front);
        inner.appendChild(back);
        card.appendChild(inner);
        card.addEventListener("click", () => flipCard(card, img));
        board.appendChild(card);
    });

    document.getElementById("level").textContent = `Level: ${level}`;
    document.getElementById("score").textContent = `Moves: ${moves}`;
}

// Flip card
function flipCard(card, img) {
    if (lockBoard || card.classList.contains("flipped")) return;

    card.classList.add("flipped");
    if (!firstCard) {
        firstCard = { card, img };
        return;
    }
    secondCard = { card, img };
    moves++;
    document.getElementById("score").textContent = `Moves: ${moves}`;
    lockBoard = true;

    if (firstCard.img === secondCard.img) {
        resetTurn();
        checkLevelComplete();
    } else {
        setTimeout(() => {
            firstCard.card.classList.remove("flipped");
            secondCard.card.classList.remove("flipped");
            resetTurn();
        }, 800);
    }
}

// Reset card selection
function resetTurn() {
    [firstCard, secondCard] = [null, null];
    lockBoard = false;
}

// Score formula (less moves → higher score)
function calculateLevelScore(moves) {
    let baseScore = 1000;
    let penalty = 20; // points lost per move
    return Math.max(0, baseScore - (moves * penalty));
}

// Check if level is complete
function checkLevelComplete() {
    let allFlipped = [...document.querySelectorAll(".card")].every(card => card.classList.contains("flipped"));
    if (allFlipped) {
        let levelScore = calculateLevelScore(moves);
        totalScore += levelScore;

        if (level === maxLevel) {
            // Game complete → save total score
            saveScore(totalScore);
            alert(`🎉 Game Complete! Your total score: ${totalScore}`);

            // Reset game
            level = 1;
            moves = 0;
            totalScore = 0;
            createBoard();
            return;
        }

        document.getElementById("message").classList.remove("hidden");
    }
}

// Next level button
document.getElementById("next-level").addEventListener("click", () => {
    document.getElementById("message").classList.add("hidden");
    level++;
    moves = 0;
    createBoard();
});


// Save to scoreboard
function saveScore(finalScore) {
    let scores = JSON.parse(localStorage.getItem("scoreboard")) || [];
    scores.push({ name: playerName, score: finalScore });

    scores.sort((a, b) => b.score - a.score);
    scores = scores.slice(0, 10);

    localStorage.setItem("scoreboard", JSON.stringify(scores));
    renderScoreboard();
}

// Render scoreboard
function renderScoreboard() {
    let scores = JSON.parse(localStorage.getItem("scoreboard")) || [];
    let tbody = document.querySelector("#scoreboard tbody");
    tbody.innerHTML = "";

    scores.forEach((entry, index) => {
        let row = `<tr>
            <td>${index + 1}</td>
            <td>${entry.name}</td>
            <td>${entry.score}</td>
        </tr>`;
        tbody.innerHTML += row;
    });
}
renderScoreboard();

// Particle Background
const canvas = document.getElementById("particle-canvas");
const ctx = canvas.getContext("2d");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let particles = [];
for (let i = 0; i < 60; i++) {
    particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 4,
        speedX: (Math.random() - 0.5) * 2,
        speedY: (Math.random() - 0.5) * 2,
        color: `hsl(${Math.random() * 360}, 100%, 50%)`
    });
}

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
        p.x += p.speedX;
        p.y += p.speedY;

        if (p.x < 0 || p.x > canvas.width) p.speedX *= -1;
        if (p.y < 0 || p.y > canvas.height) p.speedY *= -1;
    });
    requestAnimationFrame(animateParticles);
}
animateParticles();

window.addEventListener("resize", () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

createBoard();
