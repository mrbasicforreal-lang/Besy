const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const startBtn = document.getElementById('start-btn');
const startScreen = document.getElementById('start-screen');

// Load Images
const meImg = new Image(); meImg.src = 'Mine.png'; 
const herImg = new Image(); herImg.src = 'Besy.png';

let gameActive = false;
let startTime = 0;
let timeSurvived = 0;
let player = { x: 0, y: 0, size: 80 }; 
let chaser = { x: 50, y: 50, size: 90, baseSpeed: 2.5, currentSpeed: 2.5 }; 
let hearts = [];

function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

// --- CONTROLS ---
function updatePosition(clientX, clientY) {
    if (!gameActive) return;
    player.x = clientX - player.size / 2;
    player.y = clientY - player.size / 2;
    if (Math.random() > 0.7) {
        hearts.push({ x: player.x + player.size/2, y: player.y + player.size/2, size: 15 + Math.random() * 20, life: 1.0 });
    }
}

window.addEventListener('mousemove', (e) => updatePosition(e.clientX, e.clientY));
window.addEventListener('touchmove', (e) => {
    e.preventDefault();
    updatePosition(e.touches[0].clientX, e.touches[0].clientY);
}, { passive: false });

// --- GAME LOGIC ---
function update() {
    if (!gameActive) return;

    // 1. CALCULATE TIME & SPEED
    timeSurvived = ((Date.now() - startTime) / 1000).toFixed(1);
    // Increase speed by 0.2 every second
    chaser.currentSpeed = chaser.baseSpeed + (parseFloat(timeSurvived) * 0.2);

    // 2. CHASE LOGIC
    let dx = player.x - chaser.x;
    let dy = player.y - chaser.y;
    let dist = Math.sqrt(dx * dx + dy * dy);

    if (dist > 5) {
        chaser.x += (dx / dist) * chaser.currentSpeed;
        chaser.y += (dy / dist) * chaser.currentSpeed;
    }

    // 3. CATCH TRIGGER
    if (dist < 50) {
        gameActive = false;
        alert(`GOTCHA! 💋\nYou lasted ${timeSurvived} seconds, but you can't run forever!`);
        location.reload(); 
    }

    draw();
    requestAnimationFrame(update);
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Timer
    ctx.fillStyle = "#ff4d4d";
    ctx.font = "bold 24px Arial";
    ctx.fillText(`Escaping for: ${timeSurvived}s`, 20, 40);

    // Draw Hearts
    hearts.forEach((h, i) => {
        ctx.globalAlpha = h.life;
        ctx.font = `${h.size}px serif`;
        ctx.fillText("❤️", h.x, h.y);
        h.life -= 0.015; 
        if (h.life <= 0) hearts.splice(i, 1);
    });
    ctx.globalAlpha = 1.0;

    // Draw Players
    ctx.drawImage(herImg, player.x, player.y, player.size, player.size);
    ctx.drawImage(meImg, chaser.x, chaser.y, chaser.size, chaser.size);
}

startBtn.addEventListener('click', () => {
    startScreen.style.display = 'none';
    gameActive = true;
    startTime = Date.now(); // Start the timer
    update();
});
