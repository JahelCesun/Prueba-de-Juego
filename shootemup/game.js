const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const player = {
  x: 100,
  y: canvas.height / 2 - 25,
  width: 50,
  height: 50,
  color: "cyan",
  speed: 4,
  lives: 3,
  invincible: false
};

const enemies = [];

let keys = {};
let gameOver = false;
let coin = null;
let heart = null;
let score = 0;
let startTime = Date.now();

function spawnEnemy() {
  const centerY = Math.random() * canvas.height;
  const isTop = centerY < canvas.height / 2;
  const radius = 30 + Math.random() * 45;
  const angle = 0;

  enemies.push({
    baseX: canvas.width + Math.random() * 200,
    baseY: centerY,
    x: 0,
    y: 0,
    width: 35,
    height: 35,
    radius,
    angle,
    angularSpeed: 0.05 + Math.random() * 0.035,
    direction: isTop ? 1 : -1,
    color: "red",
    speed: 1.5 + Math.random()
  });
}

setInterval(spawnEnemy, 330);

// Coin and heart spawners
setInterval(spawnCoin, 4000);
setInterval(spawnHeart, 10000);

function spawnCoin() {
  const size = 30;
  const x = Math.random() * (canvas.width - size);
  const y = Math.random() * (canvas.height - size);

  coin = {
    x,
    y,
    originalSize: size,
    size: size,
    shrinkStart: Date.now() + 3000,
    createdAt: Date.now()
  };
}

function spawnHeart() {
  const size = 25;
  const x = Math.random() * (canvas.width - size);
  const y = Math.random() * (canvas.height - size);

  heart = {
    x,
    y,
    originalSize: size,
    size: size,
    shrinkStart: Date.now() + 2000,
    createdAt: Date.now()
  };
}

document.addEventListener("keydown", (e) => {
  keys[e.key] = true;
});
document.addEventListener("keyup", (e) => {
  keys[e.key] = false;
});

function update() {
  if (gameOver) return;

  // Player movement
  if (keys["w"]) player.y -= player.speed;
  if (keys["s"]) player.y += player.speed;
  if (keys["a"]) player.x -= player.speed;
  if (keys["d"]) player.x += player.speed;

  player.x = Math.max(0, Math.min(canvas.width - player.width, player.x));
  player.y = Math.max(0, Math.min(canvas.height - player.height, player.y));

  // Update enemies
  enemies.forEach((enemy) => {
    enemy.angle += enemy.angularSpeed;
    enemy.baseX -= enemy.speed;
    enemy.x = enemy.baseX + Math.cos(enemy.angle) * enemy.radius;
    enemy.y = enemy.baseY + Math.sin(enemy.angle) * enemy.radius * enemy.direction;
  });

  // Enemy vs player collision
  enemies.forEach((e) => {
    if (
      e.x < player.x + player.width &&
      e.x + e.width > player.x &&
      e.y < player.y + player.height &&
      e.y + e.height > player.y
    ) {
      if (!player.invincible) {
        player.lives -= 1;
        player.invincible = true;
        setTimeout(() => {
          player.invincible = false;
        }, 1000);
      }
    }
  });

  // Coin logic
  if (coin) {
    const now = Date.now();
    if (now >= coin.shrinkStart) {
      const shrinkProgress = (now - coin.shrinkStart) / 2000;
      coin.size = coin.originalSize * (1 - shrinkProgress);
      if (coin.size <= 0) coin = null;
    }

    if (
      coin &&
      player.x < coin.x + coin.size &&
      player.x + player.width > coin.x &&
      player.y < coin.y + coin.size &&
      player.y + player.height > coin.y
    ) {
      score += 10;
      coin = null;
      document.getElementById("score").textContent = "⭐ Puntaje: " + score;
    }
  }

  // Heart logic (actualizado)
  if (
    heart &&
    player.x < heart.x + heart.size &&
    player.x + player.width > heart.x &&
    player.y < heart.y + heart.size &&
    player.y + player.height > heart.y
  ) {
    if (player.lives < 5) {
      player.lives += 1;
      document.getElementById("lives").textContent = "❤️".repeat(player.lives);
      score += 5;  // +5 puntos si no tienes el máximo de vida
    } else {
      score += 50;  // +50 puntos si tienes el máximo de vida
    }
    heart = null;
    document.getElementById("score").textContent = "⭐ Puntaje: " + score;
  }

  // Update timer
  const elapsed = Math.floor((Date.now() - startTime) / 1000);
  document.getElementById("timer").textContent = "⏱️ Tiempo: " + elapsed + "s";

  // Game over
  if (player.lives <= 0) {
    gameOver = true;
    document.getElementById("restartButton").style.display = "block";
  }

  // Update lives display
  document.getElementById("lives").textContent = "❤️".repeat(player.lives);
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw player
  ctx.fillStyle = player.color;
  ctx.fillRect(player.x, player.y, player.width, player.height);

  // Draw enemies
  enemies.forEach((e) => {
    ctx.fillStyle = e.color;
    ctx.fillRect(e.x, e.y, e.width, e.height);
  });

  // Draw coin
  if (coin) {
    ctx.fillStyle = "yellow";
    ctx.beginPath();
    ctx.arc(coin.x + coin.size / 2, coin.y + coin.size / 2, coin.size / 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Draw heart
  if (heart) {
    ctx.fillStyle = "limegreen";
    ctx.beginPath();
    ctx.arc(heart.x + heart.size / 2, heart.y + heart.size / 2, heart.size / 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

function restartGame() {
  player.lives = 3;
  player.x = 100;
  player.y = canvas.height / 2 - 25;
  enemies.length = 0;
  coin = null;
  heart = null;
  score = 0;
  startTime = Date.now();
  gameOver = false;
  document.getElementById("restartButton").style.display = "none";
  document.getElementById("lives").textContent = "❤️❤️❤️";
  document.getElementById("score").textContent = "⭐ Puntaje: 0";
  document.getElementById("timer").textContent = "⏱️ Tiempo: 0s";
}

loop();
