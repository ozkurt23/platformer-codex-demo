const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreElement = document.getElementById("score");
const restartButton = document.getElementById("restartButton");

const gravity = 0.18;
const keys = {};
let frameCount = 0;

// These frame-based values target a slow, readable platformer feel at about 60 FPS.
// Acceleration still takes roughly two-thirds of a second to reach max speed.
const maxMoveSpeed = 2.16;
const groundAcceleration = 0.055;
const airAcceleration = 0.035;
const friction = 0.12;
const maxFallSpeed = 4.5;
const coyoteFrames = 8;
const jumpBufferFrames = 8;
const variableJumpFrames = 12;
const shortJumpCut = 0.25;
const maxAirJumps = 1;
const dashSpeed = 6;
const dashFrames = 8;
const dashTrailFrames = 12;

let coyoteCounter = 0;
let jumpBufferCounter = 0;
let variableJumpCounter = 0;
let airJumpsRemaining = maxAirJumps;
let dashCounter = 0;
let dashTrailCounter = 0;
let airDashAvailable = true;

const startPlayer = {
  x: 60,
  y: 320,
  width: 34,
  height: 48,
  velocityX: 0,
  velocityY: 0,
  jumpStrength: 7.8,
  grounded: false,
  facing: 1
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

  coyoteCounter = 0;
  jumpBufferCounter = 0;
  variableJumpCounter = 0;
  airJumpsRemaining = maxAirJumps;
  dashCounter = 0;
  dashTrailCounter = 0;
  airDashAvailable = true;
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
  const movingLeft = keys.ArrowLeft || keys.KeyA;
  const movingRight = keys.ArrowRight || keys.KeyD;

  const currentAcceleration = player.grounded ? groundAcceleration : airAcceleration;

  if (movingLeft && !movingRight) {
    player.velocityX -= currentAcceleration;
    player.facing = -1;
  } else if (movingRight && !movingLeft) {
    player.velocityX += currentAcceleration;
    player.facing = 1;
  } else {
    applyFriction();
  }

  player.velocityX = clamp(player.velocityX, -maxMoveSpeed, maxMoveSpeed);
}

function startDash() {
  if (!airDashAvailable) {
    return;
  }

  const movingLeft = keys.ArrowLeft || keys.KeyA;
  const movingRight = keys.ArrowRight || keys.KeyD;
  let dashDirection = player.facing;

  if (movingLeft && !movingRight) {
    dashDirection = -1;
  } else if (movingRight && !movingLeft) {
    dashDirection = 1;
  }

  // Dash state is separate from double jump state. It refreshes only on landing.
  player.facing = dashDirection;
  player.velocityX = dashDirection * dashSpeed;
  player.velocityY = 0;
  dashCounter = dashFrames;
  dashTrailCounter = dashTrailFrames;
  airDashAvailable = false;
}

function updateDashTimer() {
  if (dashCounter > 0) {
    dashCounter -= 1;
  }

  if (dashTrailCounter > 0) {
    dashTrailCounter -= 1;
  }
}

function isDashing() {
  return dashCounter > 0;
}

function tryBufferedJump() {
  if (jumpBufferCounter <= 0) {
    return;
  }

  // Ground and coyote jumps are checked first, so a buffered press on landing
  // becomes a normal jump as soon as collision marks the player grounded.
  if (coyoteCounter > 0) {
    startJump();
    coyoteCounter = 0;
    return;
  }

  // Double jump state: one air jump is available after leaving the ground.
  // It resets only when landing, and key repeat is ignored in the keydown handler.
  if (airJumpsRemaining > 0) {
    airJumpsRemaining -= 1;
    startJump();
  }
}

function startJump() {
  player.velocityY = -player.jumpStrength;
  player.grounded = false;
  jumpBufferCounter = 0;
  variableJumpCounter = variableJumpFrames;
}

function updateJumpTimers() {
  if (jumpBufferCounter > 0) {
    jumpBufferCounter -= 1;
  }

  if (variableJumpCounter > 0) {
    variableJumpCounter -= 1;
  }
}

function applyFriction() {
  if (player.velocityX > 0) {
    player.velocityX = Math.max(player.velocityX - friction, 0);
  } else if (player.velocityX < 0) {
    player.velocityX = Math.min(player.velocityX + friction, 0);
  }
}

function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(value, maximum));
}

function isJumpKey(code) {
  return code === "Space" || code === "KeyW" || code === "ArrowUp";
}

function isDashKey(code) {
  return code === "ShiftLeft" || code === "ShiftRight" || code === "KeyJ";
}

function movePlayer() {
  const wasGrounded = player.grounded;

  if (isDashing()) {
    player.velocityY = 0;
  }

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

  if (!isDashing()) {
    player.velocityY += gravity;
    player.velocityY = Math.min(player.velocityY, maxFallSpeed);
  }
  player.y += player.velocityY;
  player.grounded = false;

  for (const platform of platforms) {
    if (rectanglesOverlap(player, platform)) {
      if (player.velocityY > 0) {
        player.y = platform.y - player.height;
        player.velocityY = 0;
        player.grounded = true;
        variableJumpCounter = 0;
        airJumpsRemaining = maxAirJumps;
      } else if (player.velocityY < 0) {
        player.y = platform.y + platform.height;
        player.velocityY = 0;
      }
    }
  }

  if (player.grounded && !wasGrounded) {
    airDashAvailable = true;
  }

  // Coyote time lets the player still jump for a few frames after leaving ground.
  if (player.grounded) {
    coyoteCounter = coyoteFrames;
  } else if (coyoteCounter > 0) {
    coyoteCounter -= 1;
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

  if (!isDashing()) {
    handleInput();
    tryBufferedJump();
  }

  movePlayer();
  tryBufferedJump();
  updateJumpTimers();
  updateDashTimer();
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

  if (dashTrailCounter > 0) {
    ctx.fillStyle = "rgba(14, 165, 233, 0.25)";
    ctx.fillRect(player.x - player.facing * 18, player.y + 10, player.width, player.height - 14);
  }

  ctx.fillStyle = "rgba(18, 48, 71, 0.22)";
  ctx.beginPath();
  ctx.ellipse(centerX, player.y + player.height + 4, player.width * 0.45, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isDashing() ? "#0ea5e9" : "#f97316";
  ctx.fillRect(player.x + 4, player.y + 12, player.width - 8, player.height - 12);

  ctx.fillStyle = isDashing() ? "#67e8f9" : "#fb923c";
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
    event.code === "Space" ||
    event.code === "ShiftLeft" ||
    event.code === "ShiftRight"
  ) {
    event.preventDefault();
  }

  if (isJumpKey(event.code) && !event.repeat) {
    jumpBufferCounter = jumpBufferFrames;
  }

  if (isDashKey(event.code) && !event.repeat) {
    startDash();
  }

  keys[event.code] = true;
});

window.addEventListener("keyup", function (event) {
  keys[event.code] = false;

  // Variable jump height only cuts speed during the early part of a jump.
  // A quick tap cuts more upward speed, while a held jump keeps the full launch.
  if (isJumpKey(event.code) && player.velocityY < 0 && variableJumpCounter > 0) {
    player.velocityY *= shortJumpCut;
    variableJumpCounter = 0;
  }
});

restartButton.addEventListener("click", resetGame);

updateScore();
gameLoop();
