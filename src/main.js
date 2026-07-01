const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;

const menuPanel = document.getElementById("menuPanel");
const controlsPanel = document.getElementById("controlsPanel");
const editorPanel = document.getElementById("editorPanel");
const hud = document.getElementById("hud");
const scoreElement = document.getElementById("score");
const statusText = document.getElementById("statusText");
const restartButton = document.getElementById("restartButton");
const startDefaultButton = document.getElementById("startDefaultButton");
const editorButton = document.getElementById("editorButton");
const controlsButton = document.getElementById("controlsButton");
const controlsBackButton = document.getElementById("controlsBackButton");
const editorBackButton = document.getElementById("editorBackButton");
const playCustomButton = document.getElementById("playCustomButton");
const clearMapButton = document.getElementById("clearMapButton");
const saveMapButton = document.getElementById("saveMapButton");
const loadMapButton = document.getElementById("loadMapButton");
const exportMapButton = document.getElementById("exportMapButton");
const importMapButton = document.getElementById("importMapButton");
const mapJson = document.getElementById("mapJson");
const editorStatus = document.getElementById("editorStatus");
const toolButtons = Array.from(document.querySelectorAll("[data-tool]"));

const keys = {};
let frameCount = 0;
let mode = "menu";

const gravity = 0.18;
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
const maxHealth = 3;
const invincibleFrames = 90;
const tileSize = 40;

const camera = { x: 0, y: 0 };
const editorCamera = { x: 0, y: 0 };
const player = {};

const assetBase = "assets/kenney-pixel-platformer/Tiles";
const sprites = {};

const spriteFiles = {
  playerIdle1: "Characters/tile_0006.png",
  playerIdle2: "Characters/tile_0007.png",
  playerRun1: "Characters/tile_0008.png",
  playerRun2: "Characters/tile_0009.png",
  playerJump: "Characters/tile_0018.png",
  playerFall: "Characters/tile_0019.png",
  playerDash: "Characters/tile_0021.png",
  platformLeft: "tile_0000.png",
  platformMid: "tile_0001.png",
  platformRight: "tile_0002.png",
  platformFill: "tile_0020.png",
  spike: "tile_0068.png",
  movingHazard: "tile_0012.png",
  saw: "tile_0128.png",
  gem1: "tile_0073.png",
  gem2: "tile_0074.png",
  heart: "tile_0044.png",
  finish: "tile_0096.png",
  hudHeart: "tile_0044.png",
  bgCloud: "Backgrounds/tile_0008.png",
  bgHill: "Backgrounds/tile_0012.png"
};

function loadSprites() {
  for (const [name, file] of Object.entries(spriteFiles)) {
    const image = new Image();
    image.onload = function () { image.ready = true; };
    image.onerror = function () { image.ready = false; };
    image.src = `${assetBase}/${file}`;
    sprites[name] = image;
  }
}

function spriteReady(name) {
  return sprites[name] && sprites[name].ready;
}

function drawSprite(name, x, y, width, height, flip = false, rotation = 0) {
  if (!spriteReady(name)) return false;

  ctx.save();
  ctx.translate(x + width / 2, y + height / 2);
  if (rotation !== 0) ctx.rotate(rotation);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(sprites[name], -width / 2, -height / 2, width, height);
  ctx.restore();
  return true;
}

let activeMap = null;
let activeMapName = "Default Map";
let editorMap = null;
let editorTool = "platform";
let health = maxHealth;
let coyoteCounter = 0;
let jumpBufferCounter = 0;
let variableJumpCounter = 0;
let airJumpsRemaining = maxAirJumps;
let dashCounter = 0;
let dashTrailCounter = 0;
let airDashAvailable = true;
let invincibleCounter = 0;
let deathFlashCounter = 0;
let hasWon = false;
let gemsCollected = 0;

const defaultMap = {
  name: "Default Summit",
  world: { width: 1560, height: 1960 },
  start: { x: 70, y: 1810 },
  finish: { x: 830, y: 110, width: 96, height: 90 },
  platforms: [
    { x: 0, y: 1890, width: 390, height: 40 },
    { x: 280, y: 1790, width: 190, height: 24 },
    { x: 560, y: 1700, width: 190, height: 24 },
    { x: 875, y: 1610, width: 200, height: 24 },
    { x: 1180, y: 1510, width: 230, height: 24 },
    { x: 955, y: 1408, width: 180, height: 24 },
    { x: 650, y: 1312, width: 190, height: 24 },
    { x: 355, y: 1218, width: 180, height: 24 },
    { x: 105, y: 1115, width: 205, height: 24 },
    { x: 390, y: 1020, width: 185, height: 24 },
    { x: 700, y: 918, width: 210, height: 24 },
    { x: 1020, y: 815, width: 185, height: 24 },
    { x: 1260, y: 720, width: 210, height: 24 },
    { x: 1020, y: 620, width: 185, height: 24 },
    { x: 700, y: 520, width: 210, height: 24 },
    { x: 415, y: 425, width: 185, height: 24 },
    { x: 160, y: 330, width: 200, height: 24 },
    { x: 490, y: 235, width: 220, height: 24 },
    { x: 800, y: 145, width: 280, height: 24 }
  ],
  spikes: [
    { x: 500, y: 1768, width: 90, height: 22 },
    { x: 790, y: 1678, width: 70, height: 22 },
    { x: 1110, y: 1488, width: 70, height: 22 },
    { x: 585, y: 998, width: 76, height: 22 },
    { x: 1205, y: 698, width: 60, height: 22 },
    { x: 710, y: 213, width: 70, height: 22 }
  ],
  gems: [
    { x: 342, y: 1752 }, { x: 625, y: 1662 }, { x: 952, y: 1572 },
    { x: 1260, y: 1472 }, { x: 1014, y: 1370 }, { x: 720, y: 1274 },
    { x: 420, y: 1180 }, { x: 185, y: 1077 }, { x: 470, y: 982 },
    { x: 790, y: 880 }, { x: 1090, y: 777 }, { x: 1340, y: 682 },
    { x: 1095, y: 582 }, { x: 780, y: 482 }, { x: 480, y: 387 },
    { x: 245, y: 292 }, { x: 590, y: 197 }, { x: 930, y: 105 }
  ],
  hearts: [
    { x: 1225, y: 1468 },
    { x: 435, y: 978 },
    { x: 745, y: 478 }
  ],
  movingHazards: [
    { x: 760, y: 1546, width: 42, height: 42, axis: "x", distance: 135, speed: 0.035 },
    { x: 292, y: 1040, width: 38, height: 38, axis: "y", distance: 82, speed: 0.04 },
    { x: 900, y: 560, width: 42, height: 42, axis: "x", distance: 155, speed: 0.032 }
  ],
  rotatingHazards: [
    { x: 800, y: 1210, length: 74, radius: 15, speed: 0.035 },
    { x: 1215, y: 900, length: 82, radius: 16, speed: -0.03 },
    { x: 610, y: 342, length: 70, radius: 15, speed: 0.04 }
  ]
};

function createBlankEditorMap() {
  return {
    name: "Custom Map",
    world: { width: 1560, height: 1960 },
    start: { x: 80, y: 1810 },
    finish: { x: 840, y: 130, width: 80, height: 80 },
    platforms: [{ x: 0, y: 1890, width: 360, height: 40 }],
    spikes: [],
    gems: [],
    hearts: [],
    movingHazards: [],
    rotatingHazards: []
  };
}

function cloneMap(map) {
  return JSON.parse(JSON.stringify(map));
}

function prepareMap(map) {
  for (const gem of map.gems) gem.collected = false;
  for (const heart of map.hearts) heart.collected = false;
  updateHazards(map);
  return map;
}

function resetPlayer() {
  Object.assign(player, {
    x: activeMap.start.x,
    y: activeMap.start.y,
    width: 34,
    height: 48,
    velocityX: 0,
    velocityY: 0,
    jumpStrength: 7.8,
    grounded: false,
    facing: 1,
    animation: "idle"
  });

  health = maxHealth;
  coyoteCounter = 0;
  jumpBufferCounter = 0;
  variableJumpCounter = 0;
  airJumpsRemaining = maxAirJumps;
  dashCounter = 0;
  dashTrailCounter = 0;
  airDashAvailable = true;
  invincibleCounter = 0;
  deathFlashCounter = 0;
  hasWon = false;
}

function startGame(map, name) {
  activeMap = prepareMap(cloneMap(map));
  activeMapName = name;
  mode = "playing";
  resetPlayer();
  updateCamera(true);
  updateScore();
  showPanel("game");
}

function restartCurrentMap(showDeathFlash = false) {
  if (!activeMap) return;

  for (const gem of activeMap.gems) gem.collected = false;
  for (const heart of activeMap.hearts) heart.collected = false;
  resetPlayer();
  deathFlashCounter = showDeathFlash ? 30 : 0;
  updateCamera(true);
  updateScore();
}

function updateScore() {
  if (!activeMap) {
    scoreElement.textContent = "Gems: 0 / 0";
    statusText.textContent = "Health: 3";
    return;
  }

  gemsCollected = activeMap.gems.filter((gem) => gem.collected).length;
  const finishText = gemsCollected === activeMap.gems.length ? "Finish open" : "Collect all gems";
  scoreElement.textContent = `Gems: ${gemsCollected} / ${activeMap.gems.length} - ${finishText}`;
  statusText.textContent = `Health: ${"♥".repeat(health)}${"♡".repeat(maxHealth - health)} - ${activeMapName}`;
}

function rectanglesOverlap(first, second) {
  return first.x < second.x + second.width &&
    first.x + first.width > second.x &&
    first.y < second.y + second.height &&
    first.y + first.height > second.y;
}

function circleOverlapsRect(circle, rect) {
  const closestX = clamp(circle.x, rect.x, rect.x + rect.width);
  const closestY = clamp(circle.y, rect.y, rect.y + rect.height);
  const distanceX = circle.x - closestX;
  const distanceY = circle.y - closestY;
  return distanceX * distanceX + distanceY * distanceY < circle.radius * circle.radius;
}

function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(value, maximum));
}

function boxFromPoint(item, size) {
  return { x: item.x, y: item.y, width: size, height: size };
}

function isJumpKey(code) {
  return code === "Space" || code === "KeyW" || code === "ArrowUp";
}

function isDashKey(code) {
  return code === "ShiftLeft" || code === "ShiftRight" || code === "KeyJ";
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

function applyFriction() {
  if (player.velocityX > 0) {
    player.velocityX = Math.max(player.velocityX - friction, 0);
  } else if (player.velocityX < 0) {
    player.velocityX = Math.min(player.velocityX + friction, 0);
  }
}

function startDash() {
  if (mode !== "playing" || player.grounded || !airDashAvailable) return;

  const movingLeft = keys.ArrowLeft || keys.KeyA;
  const movingRight = keys.ArrowRight || keys.KeyD;
  const movingUp = keys.ArrowUp || keys.KeyW;
  let dashX = player.facing;
  let dashY = 0;

  if (movingLeft && !movingRight) dashX = -1;
  else if (movingRight && !movingLeft) dashX = 1;
  else if (movingUp) dashX = 0;

  if (movingUp) dashY = -1;

  const length = Math.hypot(dashX, dashY) || 1;
  dashX /= length;
  dashY /= length;

  if (dashX !== 0) player.facing = dashX < 0 ? -1 : 1;

  // Air-only dash state is separate from double jump state.
  player.velocityX = dashX * dashSpeed;
  player.velocityY = dashY * dashSpeed;
  dashCounter = dashFrames;
  dashTrailCounter = dashTrailFrames;
  airDashAvailable = false;
}

function isDashing() {
  return dashCounter > 0;
}

function tryBufferedJump() {
  if (jumpBufferCounter <= 0 || isDashing()) return;

  if (coyoteCounter > 0) {
    startJump();
    coyoteCounter = 0;
    return;
  }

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

function updateTimers() {
  if (jumpBufferCounter > 0) jumpBufferCounter -= 1;
  if (variableJumpCounter > 0) variableJumpCounter -= 1;
  if (dashCounter > 0) dashCounter -= 1;
  if (dashTrailCounter > 0) dashTrailCounter -= 1;
  if (invincibleCounter > 0) invincibleCounter -= 1;
  if (deathFlashCounter > 0) deathFlashCounter -= 1;
}

function movePlayer() {
  const wasGrounded = player.grounded;

  player.x += player.velocityX;
  for (const platform of activeMap.platforms) {
    if (rectanglesOverlap(player, platform)) {
      if (player.velocityX > 0) player.x = platform.x - player.width;
      else if (player.velocityX < 0) player.x = platform.x + platform.width;
    }
  }

  if (!isDashing()) {
    player.velocityY += gravity;
    player.velocityY = Math.min(player.velocityY, maxFallSpeed);
  }

  player.y += player.velocityY;
  player.grounded = false;

  for (const platform of activeMap.platforms) {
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

  if (player.grounded && !wasGrounded) airDashAvailable = true;

  if (player.grounded) coyoteCounter = coyoteFrames;
  else if (coyoteCounter > 0) coyoteCounter -= 1;

  player.x = clamp(player.x, 0, activeMap.world.width - player.width);

  if (player.y > activeMap.world.height + 160) {
    health = 0;
    restartCurrentMap(true);
  }
}

function updateHazards(map) {
  for (const hazard of map.movingHazards) {
    const offset = Math.sin(frameCount * hazard.speed) * hazard.distance;
    hazard.currentX = hazard.x + (hazard.axis === "x" ? offset : 0);
    hazard.currentY = hazard.y + (hazard.axis === "y" ? offset : 0);
  }

  for (const hazard of map.rotatingHazards) {
    hazard.angle = frameCount * hazard.speed;
    hazard.sawX = hazard.x + Math.cos(hazard.angle) * hazard.length;
    hazard.sawY = hazard.y + Math.sin(hazard.angle) * hazard.length;
  }
}

function checkHazards() {
  if (invincibleCounter > 0) return;

  for (const spike of activeMap.spikes) {
    if (rectanglesOverlap(player, spike)) {
      damagePlayer();
      return;
    }
  }

  for (const hazard of activeMap.movingHazards) {
    const box = { x: hazard.currentX, y: hazard.currentY, width: hazard.width, height: hazard.height };
    if (rectanglesOverlap(player, box)) {
      damagePlayer();
      return;
    }
  }

  for (const hazard of activeMap.rotatingHazards) {
    if (circleOverlapsRect({ x: hazard.sawX, y: hazard.sawY, radius: hazard.radius }, player)) {
      damagePlayer();
      return;
    }
  }
}

function damagePlayer() {
  health -= 1;
  updateScore();

  if (health <= 0) {
    restartCurrentMap(true);
    return;
  }

  invincibleCounter = invincibleFrames;
  deathFlashCounter = 18;
  player.velocityY = -4;
  player.velocityX = -player.facing * 2;
}

function collectItems() {
  for (const gem of activeMap.gems) {
    if (!gem.collected && rectanglesOverlap(player, boxFromPoint(gem, 18))) {
      gem.collected = true;
      updateScore();
    }
  }

  for (const heart of activeMap.hearts) {
    if (!heart.collected && rectanglesOverlap(player, boxFromPoint(heart, 20))) {
      heart.collected = true;
      health = Math.min(maxHealth, health + 1);
      updateScore();
    }
  }

  const allGems = activeMap.gems.every((gem) => gem.collected);
  if (allGems && rectanglesOverlap(player, activeMap.finish)) {
    hasWon = true;
  }
}

function updatePlayerAnimation() {
  if (isDashing()) player.animation = "dash";
  else if (player.velocityY < -0.4) player.animation = "jump";
  else if (player.velocityY > 0.6 && !player.grounded) player.animation = "fall";
  else if (Math.abs(player.velocityX) > 0.25) player.animation = "run";
  else player.animation = "idle";
}

function updateCamera(snap = false) {
  const map = mode === "editor" ? editorMap : activeMap;
  if (!map) return;

  if (mode === "editor") {
    camera.x = clamp(editorCamera.x, 0, Math.max(0, map.world.width - canvas.width));
    camera.y = clamp(editorCamera.y, 0, Math.max(0, map.world.height - canvas.height));
    return;
  }

  const subjectX = player.x + player.width / 2;
  const subjectY = player.y + player.height / 2;

  // X camera: always center-follow horizontally so side exploration feels direct.
  const targetX = clamp(subjectX - canvas.width / 2, 0, Math.max(0, map.world.width - canvas.width));

  // Y camera: deadzone only. Small jumps inside this safe vertical band do not move camera.y.
  const deadzoneHalfHeight = canvas.height * 0.5 * 0.75;
  let targetY = camera.y;
  const top = camera.y + canvas.height / 2 - deadzoneHalfHeight;
  const bottom = camera.y + canvas.height / 2 + deadzoneHalfHeight;

  if (subjectY < top) targetY = subjectY - canvas.height / 2 + deadzoneHalfHeight;
  if (subjectY > bottom) targetY = subjectY - canvas.height / 2 - deadzoneHalfHeight;
  targetY = clamp(targetY, 0, Math.max(0, map.world.height - canvas.height));

  if (snap) {
    camera.x = targetX;
    camera.y = targetY;
  } else {
    camera.x += (targetX - camera.x) * 0.18;
    camera.y += (targetY - camera.y) * 0.14;
  }
}

function updateGame() {
  if (hasWon) return;

  updateHazards(activeMap);

  if (!isDashing()) {
    handleInput();
    tryBufferedJump();
  }

  movePlayer();
  tryBufferedJump();
  updateTimers();
  collectItems();
  checkHazards();
  updatePlayerAnimation();
  updateCamera();
}

function screenX(worldX) { return worldX - camera.x; }
function screenY(worldY) { return worldY - camera.y; }

function drawPixelGrid(pattern, palette, x, y, scale, flip = false) {
  // Pixel sprites are tiny text grids drawn as scaled rectangles for original crisp art.
  for (let row = 0; row < pattern.length; row += 1) {
    for (let col = 0; col < pattern[row].length; col += 1) {
      const key = pattern[row][col];
      if (key === ".") continue;
      ctx.fillStyle = palette[key];
      const drawCol = flip ? pattern[row].length - 1 - col : col;
      ctx.fillRect(x + drawCol * scale, y + row * scale, scale, scale);
    }
  }
}

const playerPalette = {
  O: "#f97316",
  L: "#fb923c",
  D: "#9a3412",
  B: "#123047",
  W: "#ffffff",
  C: "#22d3ee"
};

const playerSprites = {
  idle: [
    "....OO....",
    "...OLLO...",
    "...OWWO...",
    "....BB....",
    "..LOOOOL..",
    ".LOOCCOOL.",
    ".LOOOOOOL.",
    "..LOOOOL..",
    "...ODDO...",
    "...D..D...",
    "..DD..DD.."
  ],
  run1: [
    "....OO....", "...OLLO...", "...OWWO...", "....BB....", "..LOOOOL..",
    ".LOOCCOOL.", ".LOOOOOOL.", "..LOOOOL..", "...ODDO...", "..D....D..", ".DD....DD."
  ],
  run2: [
    "....OO....", "...OLLO...", "...OWWO...", "....BB....", "..LOOOOL..",
    ".LOOCCOOL.", ".LOOOOOOL.", "..LOOOOL..", "...ODDO...", "...D..D...", "..DD..DD.."
  ],
  jump: [
    "....OO....", "...OLLO...", "...OWWO...", "....BB....", ".LLOOOOLL.",
    "..OOCCOO..", "..OOOOOO..", "...OOOO...", "...ODDO...", "..D....D..", ".DD....DD."
  ],
  fall: [
    "....OO....", "...OLLO...", "...OWWO...", "....BB....", "..LOOOOL..",
    ".LOOCCOOL.", ".LOOOOOOL.", "..LOOOOL..", "...ODDO...", "...D..D...", "..DD..DD.."
  ],
  dash: [
    "....CC....", "...CLLC...", "...CWWC...", "....BB....", "..CCCCCC..",
    ".CCCCCCCC.", ".CCCCCCCC.", "..CCCCCC..", "...CDDC...", "..C....C..", ".CC....CC."
  ]
};

function drawBackground() {
  ctx.fillStyle = "#6ec6ff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawParallaxLayer(0.18, "#b8f0ff", 1450, 90);
  drawParallaxLayer(0.35, "#72c77f", 1740, 130);
  drawParallaxLayer(0.52, "#3d9b62", 1860, 170);
}

function drawParallaxLayer(speed, color, baseY, height) {
  const y = baseY - camera.y * speed;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, y);
  ctx.lineTo(120, y - height * 0.5);
  ctx.lineTo(260, y);
  ctx.lineTo(440, y - height * 0.75);
  ctx.lineTo(650, y);
  ctx.lineTo(800, y - height * 0.45);
  ctx.lineTo(800, canvas.height);
  ctx.lineTo(0, canvas.height);
  ctx.closePath();
  ctx.fill();
}

function drawPlatform(platform) {
  const x = screenX(platform.x);
  const y = screenY(platform.y);
  const spriteSize = 36;
  const tiles = Math.ceil(platform.width / spriteSize);

  for (let i = 0; i < tiles; i += 1) {
    const tx = x + i * spriteSize;
    const width = Math.min(spriteSize, platform.width - i * spriteSize);
    let spriteName = "platformMid";
    if (i === 0) spriteName = "platformLeft";
    if (i === tiles - 1) spriteName = "platformRight";

    if (!drawSprite(spriteName, tx, y, width, Math.max(24, platform.height))) {
      ctx.fillStyle = "#276749";
      ctx.fillRect(tx, y + 8, width, platform.height - 8);
      ctx.fillStyle = "#4ade80";
      ctx.fillRect(tx, y, width, 8);
      ctx.fillStyle = "#14532d";
      ctx.fillRect(tx, y + platform.height - 5, width, 5);
    }
  }
}

function drawGem(gem) {
  if (gem.collected) return;
  const pulse = Math.sin(frameCount * 0.1 + gem.x) * 2;
  const x = screenX(gem.x);
  const y = screenY(gem.y + pulse);
  const spriteName = Math.floor(frameCount / 16) % 2 === 0 ? "gem1" : "gem2";
  if (drawSprite(spriteName, x - 4, y - 4, 28, 28)) return;
  const pattern = ["..G..", ".GLG.", "GLLLG", ".GLG.", "..G.."];
  drawPixelGrid(pattern, { G: "#0ea5e9", L: "#a5f3fc" }, x, y, 4);
}

function drawHeart(heart) {
  if (heart.collected) return;
  const x = screenX(heart.x);
  const y = screenY(heart.y + Math.sin(frameCount * 0.08 + heart.x) * 2);
  if (drawSprite("heart", x - 4, y - 4, 28, 28)) return;
  const pattern = [".R.R.", "RRRRR", "RRRRR", ".RRR.", "..R.."];
  drawPixelGrid(pattern, { R: "#ef4444" }, x, y, 4);
}

function drawSpike(spike) {
  const x = screenX(spike.x);
  const y = screenY(spike.y);
  const count = Math.max(2, Math.floor(spike.width / 24));
  const width = spike.width / count;

  for (let i = 0; i < count; i += 1) {
    const left = x + i * width;
    if (drawSprite("spike", left, y - 2, width, spike.height + 4)) continue;
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.moveTo(left, y + spike.height);
    ctx.lineTo(left + width / 2, y);
    ctx.lineTo(left + width, y + spike.height);
    ctx.closePath();
    ctx.fill();
  }
}

function drawMovingHazard(hazard) {
  const x = screenX(hazard.currentX);
  const y = screenY(hazard.currentY);
  if (drawSprite("movingHazard", x, y, hazard.width, hazard.height)) return;
  ctx.fillStyle = "#7f1d1d";
  ctx.fillRect(x, y, hazard.width, hazard.height);
  ctx.fillStyle = "#dc2626";
  ctx.fillRect(x + 4, y + 4, hazard.width - 8, hazard.height - 8);
}

function drawRotatingHazard(hazard) {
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
  ctx.fillStyle = "#991b1b";
  ctx.fillRect(centerX - 5, centerY - 5, 10, 10);
  if (drawSprite("saw", sawX - hazard.radius, sawY - hazard.radius, hazard.radius * 2, hazard.radius * 2, false, hazard.angle)) return;
  const pattern = ["..S..", ".SSS.", "SSWSS", ".SSS.", "..S.."];
  drawPixelGrid(pattern, { S: "#ef4444", W: "#fee2e2" }, sawX - 10, sawY - 10, 4);
}

function drawFinish() {
  const allGems = activeMap.gems.every((gem) => gem.collected);
  const x = screenX(activeMap.finish.x);
  const y = screenY(activeMap.finish.y);
  if (drawSprite("finish", x, y, activeMap.finish.width, activeMap.finish.height)) {
    if (!allGems) {
      ctx.fillStyle = "rgba(15, 23, 42, 0.45)";
      ctx.fillRect(x, y, activeMap.finish.width, activeMap.finish.height);
    }
    return;
  }
  ctx.fillStyle = allGems ? "#facc15" : "#64748b";
  ctx.fillRect(x, y, activeMap.finish.width, activeMap.finish.height);
  ctx.fillStyle = allGems ? "#fef3c7" : "#cbd5e1";
  ctx.fillRect(x + 12, y + 12, activeMap.finish.width - 24, activeMap.finish.height - 24);
}

function drawPlayer() {
  const x = screenX(player.x) - 3;
  const y = screenY(player.y) - 8;

  if (dashTrailCounter > 0) {
    ctx.globalAlpha = 0.45;
    drawSprite("playerDash", x - player.facing * 34, y + 8, 48, 48, player.facing < 0);
    ctx.globalAlpha = 1;
  }

  if (invincibleCounter > 0 && Math.floor(frameCount / 5) % 2 === 0) return;

  let spriteName = "playerIdle1";
  if (player.animation === "idle") spriteName = Math.floor(frameCount / 24) % 2 === 0 ? "playerIdle1" : "playerIdle2";
  if (player.animation === "run") spriteName = Math.floor(frameCount / 8) % 2 === 0 ? "playerRun1" : "playerRun2";
  if (player.animation === "jump") spriteName = "playerJump";
  if (player.animation === "fall") spriteName = "playerFall";
  if (player.animation === "dash") spriteName = "playerDash";

  if (drawSprite(spriteName, x, y, 48, 48, player.facing < 0)) return;

  const scale = 4;
  const spriteKey = player.animation === "run" ? (Math.floor(frameCount / 10) % 2 === 0 ? "run1" : "run2") : player.animation;
  const sprite = playerSprites[spriteKey] || playerSprites.idle;
  drawPixelGrid(sprite, playerPalette, x, y + 10, scale, player.facing < 0);
}

function drawHeartsHud() {
  for (let i = 0; i < maxHealth; i += 1) {
    const x = 18 + i * 26;
    const y = 18;
    if (i < health && drawSprite("hudHeart", x, y, 22, 22)) continue;
    const pattern = [".R.R.", "RRRRR", "RRRRR", ".RRR.", "..R.."];
    drawPixelGrid(pattern, { R: i < health ? "#ef4444" : "#94a3b8" }, x, y, 4);
  }
}

function drawGame() {
  drawBackground();
  for (const platform of activeMap.platforms) drawPlatform(platform);
  for (const gem of activeMap.gems) drawGem(gem);
  for (const heart of activeMap.hearts) drawHeart(heart);
  drawFinish();
  for (const spike of activeMap.spikes) drawSpike(spike);
  for (const hazard of activeMap.movingHazards) drawMovingHazard(hazard);
  for (const hazard of activeMap.rotatingHazards) drawRotatingHazard(hazard);
  drawPlayer();
  drawHeartsHud();
  drawDeathFlash();
  drawWinMessage();
}

function drawDeathFlash() {
  if (deathFlashCounter <= 0) return;
  ctx.fillStyle = `rgba(239, 68, 68, ${deathFlashCounter / 80})`;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawWinMessage() {
  if (!hasWon) return;
  ctx.fillStyle = "rgba(18, 48, 71, 0.78)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
  ctx.fillRect(130, 145, 540, 160);
  ctx.strokeStyle = "#ffd84d";
  ctx.lineWidth = 6;
  ctx.strokeRect(130, 145, 540, 160);
  ctx.font = "bold 38px Arial";
  ctx.textAlign = "center";
  ctx.fillStyle = "#123047";
  ctx.fillText("Summit Cleared!", canvas.width / 2, canvas.height / 2 - 18);
  ctx.font = "20px Arial";
  ctx.fillStyle = "#2f7d4f";
  ctx.fillText("Press R or Restart to play again.", canvas.width / 2, canvas.height / 2 + 30);
  ctx.textAlign = "left";
}

function showPanel(nextMode) {
  menuPanel.classList.toggle("hidden", nextMode !== "menu");
  controlsPanel.classList.toggle("hidden", nextMode !== "controls");
  editorPanel.classList.toggle("hidden", nextMode !== "editor");
  hud.classList.toggle("hidden", nextMode !== "game");
}

function drawMenuBackdrop() {
  camera.x = 0;
  camera.y = 1200;
  drawBackground();
  ctx.fillStyle = "rgba(18, 48, 71, 0.25)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.font = "bold 34px Arial";
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.fillText("Choose a route above", canvas.width / 2, canvas.height / 2);
  ctx.textAlign = "left";
}

function drawEditor() {
  const map = editorMap;
  camera.x = editorCamera.x;
  camera.y = editorCamera.y;
  drawBackground();
  drawEditorGrid(map);
  for (const platform of map.platforms) drawPlatform(platform);
  for (const gem of map.gems) drawGem(gem);
  for (const heart of map.hearts) drawHeart(heart);
  drawFinishForMap(map);
  for (const spike of map.spikes) drawSpike(spike);
  updateHazards(map);
  for (const hazard of map.movingHazards) drawMovingHazard(hazard);
  for (const hazard of map.rotatingHazards) drawRotatingHazard(hazard);
  drawEditorStart(map.start);
}

function drawFinishForMap(map) {
  const oldMap = activeMap;
  activeMap = map;
  drawFinish();
  activeMap = oldMap;
}

function drawEditorStart(start) {
  const x = screenX(start.x);
  const y = screenY(start.y);
  ctx.fillStyle = "#22c55e";
  ctx.fillRect(x, y, 34, 48);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x + 9, y + 10, 16, 8);
}

function drawEditorGrid(map) {
  ctx.strokeStyle = "rgba(18, 48, 71, 0.16)";
  ctx.lineWidth = 1;
  const startX = Math.floor(camera.x / tileSize) * tileSize;
  const startY = Math.floor(camera.y / tileSize) * tileSize;

  for (let x = startX; x < camera.x + canvas.width; x += tileSize) {
    ctx.beginPath();
    ctx.moveTo(screenX(x), 0);
    ctx.lineTo(screenX(x), canvas.height);
    ctx.stroke();
  }

  for (let y = startY; y < camera.y + canvas.height; y += tileSize) {
    ctx.beginPath();
    ctx.moveTo(0, screenY(y));
    ctx.lineTo(canvas.width, screenY(y));
    ctx.stroke();
  }

  ctx.strokeStyle = "#123047";
  ctx.strokeRect(screenX(0), screenY(0), map.world.width, map.world.height);
}

function screenToWorld(event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX + camera.x,
    y: (event.clientY - rect.top) * scaleY + camera.y
  };
}

function snap(value) {
  return Math.floor(value / tileSize) * tileSize;
}

function placeEditorObject(worldPoint) {
  const x = snap(worldPoint.x);
  const y = snap(worldPoint.y);
  if (editorTool === "erase") {
    eraseEditorObject(x, y);
    return;
  }
  if (editorTool === "platform") editorMap.platforms.push({ x, y, width: tileSize * 3, height: 24 });
  if (editorTool === "spike") editorMap.spikes.push({ x, y: y + 18, width: tileSize, height: 22 });
  if (editorTool === "gem") editorMap.gems.push({ x: x + 10, y: y + 10, collected: false });
  if (editorTool === "heart") editorMap.hearts.push({ x: x + 10, y: y + 10, collected: false });
  if (editorTool === "start") editorMap.start = { x, y: y - 8 };
  if (editorTool === "finish") editorMap.finish = { x, y, width: tileSize * 2, height: tileSize * 2 };
  if (editorTool === "moving") editorMap.movingHazards.push({ x, y, width: 40, height: 40, axis: "x", distance: 100, speed: 0.035 });
  if (editorTool === "rotating") editorMap.rotatingHazards.push({ x: x + 20, y: y + 20, length: 70, radius: 15, speed: 0.035 });
  saveEditorMap();
}

function eraseEditorObject(x, y) {
  const pointBox = { x, y, width: tileSize, height: tileSize };
  editorMap.platforms = editorMap.platforms.filter((item) => !rectanglesOverlap(pointBox, item));
  editorMap.spikes = editorMap.spikes.filter((item) => !rectanglesOverlap(pointBox, item));
  editorMap.gems = editorMap.gems.filter((item) => !rectanglesOverlap(pointBox, boxFromPoint(item, 18)));
  editorMap.hearts = editorMap.hearts.filter((item) => !rectanglesOverlap(pointBox, boxFromPoint(item, 20)));
  editorMap.movingHazards = editorMap.movingHazards.filter((item) => !rectanglesOverlap(pointBox, { x: item.x, y: item.y, width: item.width, height: item.height }));
  editorMap.rotatingHazards = editorMap.rotatingHazards.filter((item) => Math.abs(item.x - x) > 50 || Math.abs(item.y - y) > 50);
  saveEditorMap();
}

function setEditorTool(tool) {
  editorTool = tool;
  editorStatus.textContent = `Tool: ${tool}. Left click places, right click erases.`;
  for (const button of toolButtons) {
    button.classList.toggle("active", button.dataset.tool === tool);
  }
}

function saveEditorMap() {
  localStorage.setItem("summitGemRunnerCustomMap", JSON.stringify(editorMap));
}

function loadEditorMap() {
  const saved = localStorage.getItem("summitGemRunnerCustomMap");
  if (!saved) return false;
  try {
    editorMap = JSON.parse(saved);
    return true;
  } catch {
    return false;
  }
}

function exportEditorMap() {
  mapJson.value = JSON.stringify(editorMap, null, 2);
}

function importEditorMap() {
  try {
    const parsed = JSON.parse(mapJson.value);
    editorMap = parsed;
    saveEditorMap();
    editorStatus.textContent = "Imported map JSON.";
  } catch {
    editorStatus.textContent = "Import failed: invalid JSON.";
  }
}

function updateEditorCamera() {
  const speed = 12;
  if (keys.ArrowLeft || keys.KeyA) editorCamera.x -= speed;
  if (keys.ArrowRight || keys.KeyD) editorCamera.x += speed;
  if (keys.ArrowUp || keys.KeyW) editorCamera.y -= speed;
  if (keys.ArrowDown || keys.KeyS) editorCamera.y += speed;
  editorCamera.x = clamp(editorCamera.x, 0, editorMap.world.width - canvas.width);
  editorCamera.y = clamp(editorCamera.y, 0, editorMap.world.height - canvas.height);
}

function update() {
  frameCount += 1;

  if (mode === "playing") updateGame();
  if (mode === "editor") updateEditorCamera();
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (mode === "playing") drawGame();
  else if (mode === "editor") drawEditor();
  else drawMenuBackdrop();
}

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

startDefaultButton.addEventListener("click", function () {
  startGame(defaultMap, "Default Map");
});

editorButton.addEventListener("click", function () {
  if (!editorMap && !loadEditorMap()) editorMap = createBlankEditorMap();
  mode = "editor";
  showPanel("editor");
  setEditorTool(editorTool);
});

controlsButton.addEventListener("click", function () {
  mode = "controls";
  showPanel("controls");
});

controlsBackButton.addEventListener("click", function () {
  mode = "menu";
  showPanel("menu");
});

editorBackButton.addEventListener("click", function () {
  mode = "menu";
  showPanel("menu");
});

playCustomButton.addEventListener("click", function () {
  saveEditorMap();
  startGame(editorMap, "Custom Map");
});

clearMapButton.addEventListener("click", function () {
  editorMap = createBlankEditorMap();
  saveEditorMap();
});

saveMapButton.addEventListener("click", saveEditorMap);
loadMapButton.addEventListener("click", loadEditorMap);
exportMapButton.addEventListener("click", exportEditorMap);
importMapButton.addEventListener("click", importEditorMap);
restartButton.addEventListener("click", function () { restartCurrentMap(); });

for (const button of toolButtons) {
  button.addEventListener("click", function () {
    setEditorTool(button.dataset.tool);
  });
}

canvas.addEventListener("contextmenu", function (event) {
  if (mode === "editor") event.preventDefault();
});

canvas.addEventListener("mousedown", function (event) {
  if (mode !== "editor") return;
  event.preventDefault();
  const point = screenToWorld(event);
  if (event.button === 2) eraseEditorObject(snap(point.x), snap(point.y));
  else placeEditorObject(point);
});

window.addEventListener("keydown", function (event) {
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space", "ShiftLeft", "ShiftRight"].includes(event.code)) {
    event.preventDefault();
  }

  keys[event.code] = true;

  if (mode === "playing") {
    if (isJumpKey(event.code) && !event.repeat) jumpBufferCounter = jumpBufferFrames;
    if (isDashKey(event.code) && !event.repeat) startDash();
    if (event.code === "KeyR" && !event.repeat) restartCurrentMap();
  }

  if (mode === "editor") {
    const shortcuts = {
      Digit1: "platform", Digit2: "spike", Digit3: "gem", Digit4: "heart",
      Digit5: "start", Digit6: "finish", Digit7: "moving", Digit8: "rotating", Digit9: "erase"
    };
    if (shortcuts[event.code]) setEditorTool(shortcuts[event.code]);
  }
});

window.addEventListener("keyup", function (event) {
  keys[event.code] = false;

  if (mode === "playing" && isJumpKey(event.code) && player.velocityY < 0 && variableJumpCounter > 0) {
    player.velocityY *= shortJumpCut;
    variableJumpCounter = 0;
  }
});

editorMap = createBlankEditorMap();
loadEditorMap();
loadSprites();
showPanel("menu");
updateScore();
gameLoop();
