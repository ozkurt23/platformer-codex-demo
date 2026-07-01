const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreElement = document.getElementById("score");
const restartButton = document.getElementById("restartButton");

const gravity = 0.18;
const keys = {};
let frameCount = 0;

const world = {
  width: 1500,
  height: 1900
};

// Camera stays canvas-sized while the world is much larger.
const camera = {
  x: 0,
  y: 0
};

// These frame-based values target a slow, readable platformer feel at about 60 FPS.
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
const dashSpeed = 9.5;
const dashFrames = 16;
const dashTrailFrames = 18;

let coyoteCounter = 0;
let jumpBufferCounter = 0;
let variableJumpCounter = 0;
let airJumpsRemaining = maxAirJumps;
let dashCounter = 0;
let dashTrailCounter = 0;
let airDashAvailable = true;
let deathFlashCounter = 0;

const startPlayer = {
  x: 70,
  y: 1760,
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
  { x: 0, y: 1840, width: 360, height: 40 },
  { x: 250, y: 1745, width: 185, height: 22 },
  { x: 520, y: 1660, width: 180, height: 22 },
  { x: 820, y: 1580, width: 185, height: 22 },
  { x: 1110, y: 1490, width: 210, height: 22 },
  { x: 890, y: 1395, width: 165, height: 22 },
  { x: 610, y: 1305, width: 180, height: 22 },
  { x: 330, y: 1215, width: 170, height: 22 },
  { x: 90, y: 1120, width: 190, height: 22 },
  { x: 360, y: 1030, width: 175, height: 22 },
  { x: 650, y: 930, width: 190, height: 22 },
  { x: 960, y: 830, width: 170, height: 22 },
  { x: 1210, y: 735, width: 190, height: 22 },
  { x: 970, y: 640, width: 170, height: 22 },
  { x: 670, y: 545, width: 190, height: 22 },
  { x: 390, y: 455, width: 175, height: 22 },
  { x: 150, y: 360, width: 185, height: 22 },
  { x: 460, y: 260, width: 210, height: 22 },
  { x: 780, y: 175, width: 260, height: 24 }
];

const coins = [
  { x: 310, y: 1708, size: 18, collected: false },
  { x: 585, y: 1622, size: 18, collected: false },
  { x: 890, y: 1542, size: 18, collected: false },
  { x: 1180, y: 1452, size: 18, collected: false },
  { x: 940, y: 1357, size: 18, collected: false },
  { x: 670, y: 1267, size: 18, collected: false },
  { x: 385, y: 1177, size: 18, collected: false },
  { x: 150, y: 1082, size: 18, collected: false },
  { x: 420, y: 992, size: 18, collected: false },
  { x: 720, y: 892, size: 18, collected: false },
  { x: 1025, y: 792, size: 18, collected: false },
  { x: 1280, y: 697, size: 18, collected: false },
  { x: 1030, y: 602, size: 18, collected: false },
  { x: 735, y: 507, size: 18, collected: false },
  { x: 455, y: 417, size: 18, collected: false },
  { x: 225, y: 322, size: 18, collected: false },
  { x: 555, y: 222, size: 18, collected: false },
  { x: 900, y: 137, size: 18, collected: false }
];

const staticSpikes = [
  { x: 455, y: 1723, width: 80, height: 22 },
  { x: 720, y: 1638, width: 70, height: 22 },
  { x: 1050, y: 1468, width: 70, height: 22 },
  { x: 510, y: 1008, width: 70, height: 22 },
  { x: 1140, y: 713, width: 60, height: 22 },
  { x: 590, y: 238, width: 65, height: 22 }
];

const movingHazards = [
  { x: 710, y: 1518, width: 42, height: 42, axis: "x", distance: 130, speed: 0.035 },
  { x: 260, y: 1045, width: 38, height: 38, axis: "y", distance: 80, speed: 0.04 },
  { x: 850, y: 585, width: 42, height: 42, axis: "x", distance: 150, speed: 0.032 }
];

const rotatingHazards = [
  { x: 760, y: 1210, length: 72, radius: 15, speed: 0.035 },
  { x: 1180, y: 900, length: 78, radius: 16, speed: -0.03 },
  { x: 560, y: 345, length: 68, radius: 15, speed: 0.04 }
];

const clouds = [
  { x: 120, y: 1600, size: 30 },
  { x: 620, y: 1400, size: 24 },
  { x: 1050, y: 1170, size: 32 },
  { x: 260, y: 850, size: 26 },
  { x: 980, y: 520, size: 30 },
  { x: 410, y: 210, size: 22 }
];

let coinsCollected = 0;
let hasWon = false;

function resetGame(showDeathFlash = false) {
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
  deathFlashCounter = showDeathFlash ? 30 : 0;

  for (const coin of coins) {
    coin.collected = false;
  }

  updateCamera(true);
  updateScore();
}

function updateScore() {
  scoreElement.textContent = `Gems: ${coinsCollected} / ${coins.length}`;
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

function circleOverlapsRect(circle, rect) {
  const closestX = clamp(circle.x, rect.x, rect.x + rect.width);
  const closestY = clamp(circle.y, rect.y, rect.y + rect.height);
  const distanceX = circle.x - closestX;
  const distanceY = circle.y - closestY;

  return distanceX * distanceX + distanceY * distanceY < circle.radius * circle.radius;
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
  // Air-only dash: it is unavailable while grounded and refreshes only after landing.
  if (player.grounded || !airDashAvailable) {
    return;
  }

  const movingLeft = keys.ArrowLeft || keys.KeyA;
  const movingRight = keys.ArrowRight || keys.KeyD;
  const movingUp = keys.ArrowUp || keys.KeyW;
  let dashX = player.facing;
  let dashY = 0;

  if (movingLeft && !movingRight) {
    dashX = -1;
  } else if (movingRight && !movingLeft) {
    dashX = 1;
  } else if (movingUp) {
    dashX = 0;
  }

  if (movingUp) {
    dashY = -1;
  }

  const length = Math.hypot(dashX, dashY) || 1;
  dashX /= length;
  dashY /= length;

  if (dashX !== 0) {
    player.facing = dashX < 0 ? -1 : 1;
  }

  // Dash state is separate from double jump state. It does not change airJumpsRemaining.
  player.velocityX = dashX * dashSpeed;
  player.velocityY = dashY * dashSpeed;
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
  if (jumpBufferCounter <= 0 || isDashing()) {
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

  if (player.x < 0) {
    player.x = 0;
  }

  if (player.x + player.width > world.width) {
    player.x = world.width - player.width;
  }

  if (player.y > world.height + 120) {
    killPlayer();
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

function updateHazards() {
  // Moving hazards use simple sine-wave motion, so they are predictable and readable.
  for (const hazard of movingHazards) {
    const offset = Math.sin(frameCount * hazard.speed) * hazard.distance;
    hazard.currentX = hazard.x + (hazard.axis === "x" ? offset : 0);
    hazard.currentY = hazard.y + (hazard.axis === "y" ? offset : 0);
  }

  // Rotating hazards use a circle at the end of a rotating arm for simple collision.
  for (const hazard of rotatingHazards) {
    hazard.angle = frameCount * hazard.speed;
    hazard.sawX = hazard.x + Math.cos(hazard.angle) * hazard.length;
    hazard.sawY = hazard.y + Math.sin(hazard.angle) * hazard.length;
  }
}

function checkHazards() {
  for (const spike of staticSpikes) {
    if (rectanglesOverlap(player, spike)) {
      killPlayer();
      return;
    }
  }

  for (const hazard of movingHazards) {
    const box = {
      x: hazard.currentX,
      y: hazard.currentY,
      width: hazard.width,
      height: hazard.height
    };

    if (rectanglesOverlap(player, box)) {
      killPlayer();
      return;
    }
  }

  for (const hazard of rotatingHazards) {
    if (circleOverlapsRect({ x: hazard.sawX, y: hazard.sawY, radius: hazard.radius }, player)) {
      killPlayer();
      return;
    }
  }
}

function killPlayer() {
  // Death currently restarts from the beginning because there are no checkpoints yet.
  resetGame(true);
}

function updateCamera(snap = false) {
  const targetX = clamp(player.x + player.width / 2 - canvas.width / 2, 0, world.width - canvas.width);
  const targetY = clamp(player.y + player.height / 2 - canvas.height / 2, 0, world.height - canvas.height);

  if (snap) {
    camera.x = targetX;
    camera.y = targetY;
  } else {
    camera.x += (targetX - camera.x) * 0.12;
    camera.y += (targetY - camera.y) * 0.12;
  }
}

function update() {
  if (hasWon) {
    return;
  }

  updateHazards();

  if (!isDashing()) {
    handleInput();
    tryBufferedJump();
  }

  movePlayer();
  tryBufferedJump();
  updateJumpTimers();
  updateDashTimer();
  collectCoins();
  checkHazards();
  updateCamera();

  if (deathFlashCounter > 0) {
    deathFlashCounter -= 1;
  }
}

function screenX(worldX) {
  return worldX - camera.x;
}

function screenY(worldY) {
  return worldY - camera.y;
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
}

function drawClouds() {
  ctx.fillStyle = "rgba(255, 255, 255, 0.88)";

  for (const cloud of clouds) {
    const x = screenX(cloud.x * 0.55);
    const y = screenY(cloud.y * 0.55 + 520);

    ctx.beginPath();
    ctx.arc(x, y, cloud.size, 0, Math.PI * 2);
    ctx.arc(x + cloud.size * 0.9, y + 4, cloud.size * 0.78, 0, Math.PI * 2);
    ctx.arc(x - cloud.size * 0.9, y + 8, cloud.size * 0.66, 0, Math.PI * 2);
    ctx.arc(x + cloud.size * 1.8, y + 12, cloud.size * 0.58, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHills() {
  const baseY = screenY(world.height - 230);

  ctx.fillStyle = "#8ed081";
  ctx.beginPath();
  ctx.moveTo(0, baseY);
  ctx.quadraticCurveTo(170, baseY - 115, 360, baseY);
  ctx.quadraticCurveTo(560, baseY - 120, 800, baseY);
  ctx.lineTo(800, canvas.height);
  ctx.lineTo(0, canvas.height);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#66b96a";
  ctx.beginPath();
  ctx.moveTo(0, baseY + 35);
  ctx.quadraticCurveTo(240, baseY - 40, 510, baseY + 35);
  ctx.quadraticCurveTo(650, baseY - 35, 800, baseY + 25);
  ctx.lineTo(800, canvas.height);
  ctx.lineTo(0, canvas.height);
  ctx.closePath();
  ctx.fill();
}

function drawPlatforms() {
  for (const platform of platforms) {
    const x = screenX(platform.x);
    const y = screenY(platform.y);

    ctx.fillStyle = "#2f7d4f";
    ctx.fillRect(x, y, platform.width, platform.height);

    ctx.fillStyle = "#45c46f";
    ctx.fillRect(x, y, platform.width, 7);

    ctx.fillStyle = "rgba(18, 48, 71, 0.22)";
    ctx.fillRect(x, y + platform.height - 5, platform.width, 5);

    ctx.strokeStyle = "#14532d";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, platform.width, platform.height);
  }
}

function drawCoins() {
  for (const coin of coins) {
    if (coin.collected) {
      continue;
    }

    const pulse = Math.sin(frameCount * 0.08 + coin.x * 0.02) * 0.18 + 0.82;
    const centerX = screenX(coin.x + coin.size / 2);
    const centerY = screenY(coin.y + coin.size / 2 + Math.sin(frameCount * 0.06 + coin.x) * 2);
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

function drawHazards() {
  drawStaticSpikes();
  drawMovingHazards();
  drawRotatingHazards();
}

function drawStaticSpikes() {
  for (const spike of staticSpikes) {
    const x = screenX(spike.x);
    const y = screenY(spike.y);
    const spikeCount = Math.max(2, Math.floor(spike.width / 18));
    const spikeWidth = spike.width / spikeCount;

    ctx.fillStyle = "#ef4444";
    ctx.strokeStyle = "#7f1d1d";
    ctx.lineWidth = 2;

    for (let i = 0; i < spikeCount; i += 1) {
      const left = x + i * spikeWidth;
      ctx.beginPath();
      ctx.moveTo(left, y + spike.height);
      ctx.lineTo(left + spikeWidth / 2, y);
      ctx.lineTo(left + spikeWidth, y + spike.height);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }
}

function drawMovingHazards() {
  for (const hazard of movingHazards) {
    const x = screenX(hazard.currentX);
    const y = screenY(hazard.currentY);

    ctx.fillStyle = "#be123c";
    ctx.fillRect(x, y, hazard.width, hazard.height);

    ctx.fillStyle = "#fecdd3";
    ctx.fillRect(x + 8, y + 8, hazard.width - 16, hazard.height - 16);

    ctx.strokeStyle = "#7f1d1d";
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, hazard.width, hazard.height);
  }
}

function drawRotatingHazards() {
  for (const hazard of rotatingHazards) {
    const centerX = screenX(hazard.x);
    const centerY = screenY(hazard.y);
    const sawX = screenX(hazard.sawX);
    const sawY = screenY(hazard.sawY);

    ctx.strokeStyle = "#7f1d1d";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(sawX, sawY);
    ctx.stroke();

    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.arc(sawX, sawY, hazard.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#fee2e2";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(sawX, sawY, hazard.radius * 0.55, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawPlayer() {
  const x = screenX(player.x);
  const y = screenY(player.y);
  const centerX = x + player.width / 2;

  if (dashTrailCounter > 0) {
    ctx.fillStyle = "rgba(14, 165, 233, 0.25)";
    ctx.fillRect(x - player.facing * 28, y + 10, player.width, player.height - 14);
  }

  ctx.fillStyle = "rgba(18, 48, 71, 0.22)";
  ctx.beginPath();
  ctx.ellipse(centerX, y + player.height + 4, player.width * 0.45, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isDashing() ? "#0ea5e9" : "#f97316";
  ctx.fillRect(x + 4, y + 12, player.width - 8, player.height - 12);

  ctx.fillStyle = isDashing() ? "#67e8f9" : "#fb923c";
  ctx.beginPath();
  ctx.arc(centerX, y + 14, player.width * 0.43, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#123047";
  ctx.fillRect(x + 10, y + 13, 5, 5);
  ctx.fillRect(x + player.width - 15, y + 13, 5, 5);

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x + 12, y + 14, 2, 2);
  ctx.fillRect(x + player.width - 13, y + 14, 2, 2);

  ctx.fillStyle = "#123047";
  ctx.fillRect(x + 8, y + player.height - 6, 8, 6);
  ctx.fillRect(x + player.width - 16, y + player.height - 6, 8, 6);
}

function drawDeathFlash() {
  if (deathFlashCounter <= 0) {
    return;
  }

  ctx.fillStyle = `rgba(239, 68, 68, ${deathFlashCounter / 90})`;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawWinMessage() {
  if (!hasWon) {
    return;
  }

  ctx.fillStyle = "rgba(18, 48, 71, 0.78)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
  ctx.fillRect(130, 145, 540, 160);

  ctx.strokeStyle = "#ffd84d";
  ctx.lineWidth = 6;
  ctx.strokeRect(130, 145, 540, 160);

  ctx.font = "bold 40px Arial";
  ctx.textAlign = "center";
  ctx.fillStyle = "#123047";
  ctx.fillText("You reached the summit!", canvas.width / 2, canvas.height / 2 - 18);

  ctx.font = "21px Arial";
  ctx.fillStyle = "#2f7d4f";
  ctx.fillText("All gems collected. Press Restart or R.", canvas.width / 2, canvas.height / 2 + 30);
  ctx.textAlign = "left";
}

function draw() {
  frameCount += 1;
  drawBackground();
  drawPlatforms();
  drawCoins();
  drawHazards();
  drawPlayer();
  drawDeathFlash();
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

  keys[event.code] = true;

  if (isJumpKey(event.code) && !event.repeat) {
    jumpBufferCounter = jumpBufferFrames;
  }

  if (isDashKey(event.code) && !event.repeat) {
    startDash();
  }

  if (event.code === "KeyR" && !event.repeat) {
    resetGame();
  }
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

restartButton.addEventListener("click", function () {
  resetGame();
});

resetGame();
gameLoop();
