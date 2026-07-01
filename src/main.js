const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreElement = document.getElementById("score");
const restartButton = document.getElementById("restartButton");

const gravity = 0.6;
const keys = {};
let frameCount = 0;

const startPlayer = {
  x: 60,
  y: 320,
  width: 34,
  height: 48,
  velocityX: 0,
  velocityY: 0,
  speed: 4,
  jumpStrength: 13,
  grounded: false
};

const player = { ...startPlayer };

const platforms = [
  { x: 0, y: 410, width: 800, height: 40 },
  { x: 130, y: 330, width: 150, height: 20 },
  { x: 340, y: 260, width: 140, height: 20 },
  { x: 570, y: 200, width: 150, height: 20 },
  { x: 600, y: 340, width: 120, height: 20 }
];

const coins = [
  { x: 190, y: 292, size: 18, collected: false },
  { x: 400, y: 222, size: 18, collected: false },
  { x: 635, y: 162, size: 18, collected: false },
  { x: 650, y: 302, size: 18, collected: false }
];

const clouds = [
  { x: 85, y: 70, size: 28 },
  { x: 315, y: 48, size: 22 },
  { x: 590, y: 82, size: 30 }
];

let coinsCollected = 0;
let hasWon = false;

function resetGame() {
  Object.assign(player, startPlayer);

  coinsCollected = 0;
  hasWon = false;

  for (const coin of coins) {
    coin.collected = false;
  }

  updateScore();
}

function updateScore() {
  scoreElement.textContent = `Coins: ${coinsCollected} / ${coins.length}`;
}

// AABB means axis-aligned bounding box. It checks whether two rectangles overlap.
function rectanglesOverlap(first, second) {
  return (
    first.x < second.x + second.width &&
    first.x + first.width > second.x &&
    first.y < second.y + second.height &&
    first.y + first.height > second.y
  );
}

function coinBox(coin) {
  return {
    x: coin.x,
    y: coin.y,
    width: coin.size,
    height: coin.size
  };
}

function handleInput() {
  player.velocityX = 0;

  if (keys.ArrowLeft || keys.KeyA) {
    player.velocityX = -player.speed;
  }

  if (keys.ArrowRight || keys.KeyD) {
    player.velocityX = player.speed;
  }

  const jumpPressed = keys.Space || keys.KeyW || keys.ArrowUp;

  if (jumpPressed && player.grounded) {
    player.velocityY = -player.jumpStrength;
    player.grounded = false;
  }
}

function movePlayer() {
  player.x += player.velocityX;

  for (const platform of platforms) {
    if (rectanglesOverlap(player, platform)) {
      if (player.velocityX > 0) {
        player.x = platform.x - player.width;
      } else if (player.velocityX < 0) {
        player.x = platform.x + platform.width;
      }
    }
  }

  player.velocityY += gravity;
  player.y += player.velocityY;
  player.grounded = false;

  for (const platform of platforms) {
    if (rectanglesOverlap(player, platform)) {
      if (player.velocityY > 0) {
        player.y = platform.y - player.height;
        player.velocityY = 0;
        player.grounded = true;
      } else if (player.velocityY < 0) {
        player.y = platform.y + platform.height;
        player.velocityY = 0;
      }
    }
  }

  // Keep the player inside the visible canvas horizontally.
  if (player.x < 0) {
    player.x = 0;
  }

  if (player.x + player.width > canvas.width) {
    player.x = canvas.width - player.width;
  }
}

function collectCoins() {
  for (const coin of coins) {
    if (!coin.collected && rectanglesOverlap(player, coinBox(coin))) {
      coin.collected = true;
      coinsCollected += 1;
      updateScore();
    }
  }

  if (coinsCollected === coins.length) {
    hasWon = true;
  }
}

function update() {
  if (hasWon) {
    return;
  }

  handleInput();
  movePlayer();
  collectCoins();
}

function drawBackground() {
  const skyGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  skyGradient.addColorStop(0, "#75d5ff");
  skyGradient.addColorStop(0.58, "#c8f3ff");
  skyGradient.addColorStop(1, "#f7e7aa");
  ctx.fillStyle = skyGradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawClouds();
  drawHills();

  ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
  ctx.fillRect(0, 365, canvas.width, 45);
}

function drawClouds() {
  ctx.fillStyle = "rgba(255, 255, 255, 0.88)";

  for (const cloud of clouds) {
    ctx.beginPath();
    ctx.arc(cloud.x, cloud.y, cloud.size, 0, Math.PI * 2);
    ctx.arc(cloud.x + cloud.size * 0.9, cloud.y + 4, cloud.size * 0.78, 0, Math.PI * 2);
    ctx.arc(cloud.x - cloud.size * 0.9, cloud.y + 8, cloud.size * 0.66, 0, Math.PI * 2);
    ctx.arc(cloud.x + cloud.size * 1.8, cloud.y + 12, cloud.size * 0.58, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHills() {
  ctx.fillStyle = "#8ed081";
  ctx.beginPath();
  ctx.moveTo(0, 330);
  ctx.quadraticCurveTo(120, 230, 255, 330);
  ctx.quadraticCurveTo(390, 225, 540, 330);
  ctx.quadraticCurveTo(685, 245, 800, 330);
  ctx.lineTo(800, 410);
  ctx.lineTo(0, 410);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#66b96a";
  ctx.beginPath();
  ctx.moveTo(0, 355);
  ctx.quadraticCurveTo(160, 270, 330, 355);
  ctx.quadraticCurveTo(505, 255, 800, 350);
  ctx.lineTo(800, 410);
  ctx.lineTo(0, 410);
  ctx.closePath();
  ctx.fill();
}

function drawPlatforms() {
  for (const platform of platforms) {
    ctx.fillStyle = "#2f7d4f";
    ctx.fillRect(platform.x, platform.y, platform.width, platform.height);

    ctx.fillStyle = "#45c46f";
    ctx.fillRect(platform.x, platform.y, platform.width, 7);

    ctx.fillStyle = "rgba(18, 48, 71, 0.22)";
    ctx.fillRect(platform.x, platform.y + platform.height - 5, platform.width, 5);

    ctx.strokeStyle = "#14532d";
    ctx.lineWidth = 2;
    ctx.strokeRect(platform.x, platform.y, platform.width, platform.height);
  }
}

function drawCoins() {
  for (const coin of coins) {
    if (coin.collected) {
      continue;
    }

    const pulse = Math.sin(frameCount * 0.08 + coin.x * 0.02) * 0.18 + 0.82;
    const centerX = coin.x + coin.size / 2;
    const centerY = coin.y + coin.size / 2 + Math.sin(frameCount * 0.06 + coin.x) * 2;
    const radius = coin.size * pulse / 2;

    ctx.fillStyle = "#ffd84d";
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#a16207";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "rgba(255, 255, 255, 0.82)";
    ctx.beginPath();
    ctx.arc(centerX - radius * 0.3, centerY - radius * 0.35, radius * 0.22, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPlayer() {
  const centerX = player.x + player.width / 2;

  ctx.fillStyle = "rgba(18, 48, 71, 0.22)";
  ctx.beginPath();
  ctx.ellipse(centerX, player.y + player.height + 4, player.width * 0.45, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#f97316";
  ctx.fillRect(player.x + 4, player.y + 12, player.width - 8, player.height - 12);

  ctx.fillStyle = "#fb923c";
  ctx.beginPath();
  ctx.arc(centerX, player.y + 14, player.width * 0.43, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#123047";
  ctx.fillRect(player.x + 10, player.y + 13, 5, 5);
  ctx.fillRect(player.x + player.width - 15, player.y + 13, 5, 5);

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(player.x + 12, player.y + 14, 2, 2);
  ctx.fillRect(player.x + player.width - 13, player.y + 14, 2, 2);

  ctx.fillStyle = "#123047";
  ctx.fillRect(player.x + 8, player.y + player.height - 6, 8, 6);
  ctx.fillRect(player.x + player.width - 16, player.y + player.height - 6, 8, 6);
}

function drawWinMessage() {
  if (!hasWon) {
    return;
  }

  ctx.fillStyle = "rgba(18, 48, 71, 0.78)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
  ctx.fillRect(150, 150, 500, 150);

  ctx.strokeStyle = "#ffd84d";
  ctx.lineWidth = 6;
  ctx.strokeRect(150, 150, 500, 150);

  ctx.font = "bold 42px Arial";
  ctx.textAlign = "center";
  ctx.fillStyle = "#123047";
  ctx.fillText("You collected every coin!", canvas.width / 2, canvas.height / 2 - 12);

  ctx.font = "22px Arial";
  ctx.fillStyle = "#2f7d4f";
  ctx.fillText("Press Restart to play again.", canvas.width / 2, canvas.height / 2 + 32);
  ctx.textAlign = "left";
}

function draw() {
  frameCount += 1;
  drawBackground();
  drawPlatforms();
  drawCoins();
  drawPlayer();
  drawWinMessage();
}

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

window.addEventListener("keydown", function (event) {
  if (
    event.code === "ArrowLeft" ||
    event.code === "ArrowRight" ||
    event.code === "ArrowUp" ||
    event.code === "Space"
  ) {
    event.preventDefault();
  }

  keys[event.code] = true;
});

window.addEventListener("keyup", function (event) {
  keys[event.code] = false;
});

restartButton.addEventListener("click", resetGame);

updateScore();
gameLoop();
