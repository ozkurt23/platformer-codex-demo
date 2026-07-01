const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreElement = document.getElementById("score");
const restartButton = document.getElementById("restartButton");

const gravity = 0.6;
const keys = {};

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
  ctx.fillStyle = "#87ceeb";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#dff7ff";
  ctx.fillRect(0, 365, canvas.width, 45);
}

function drawPlatforms() {
  ctx.fillStyle = "#2f855a";

  for (const platform of platforms) {
    ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
  }
}

function drawCoins() {
  for (const coin of coins) {
    if (coin.collected) {
      continue;
    }

    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(
      coin.x + coin.size / 2,
      coin.y + coin.size / 2,
      coin.size / 2,
      0,
      Math.PI * 2
    );
    ctx.fill();

    ctx.strokeStyle = "#a16207";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function drawPlayer() {
  ctx.fillStyle = "#dc2626";
  ctx.fillRect(player.x, player.y, player.width, player.height);
}

function drawWinMessage() {
  if (!hasWon) {
    return;
  }

  ctx.fillStyle = "rgba(23, 32, 38, 0.78)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 44px Arial";
  ctx.textAlign = "center";
  ctx.fillText("You collected every coin!", canvas.width / 2, canvas.height / 2 - 12);

  ctx.font = "22px Arial";
  ctx.fillText("Press Restart to play again.", canvas.width / 2, canvas.height / 2 + 32);
  ctx.textAlign = "left";
}

function draw() {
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
