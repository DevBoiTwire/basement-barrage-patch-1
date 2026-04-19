const WIDTH = 960;
const HEIGHT = 540;
const WAVE_DURATION = 16;

const CHARACTERS = {
  bleood: {
    id: "bleood",
    name: "bleood",
    hair: "dreads",
    hairColor: "#191118",
    skin: "#6f3d2a",
    body: "#4a234f",
    accent: "#b265ff",
    projectile: "cup",
    projectileName: "Styrofoam cups with purple juice",
    fireRate: 0.28,
    moveSpeed: 264,
    projectileSpeed: 320,
    projectileDamage: 1.45,
    spread: 0.03,
    burst: 1,
    line: "he pours hella juice. you need trained ears to listen to him btw.",
  },
  osamason: {
    id: "osamason",
    name: "osamason",
    hair: "dreads",
    hairColor: "#b69157",
    skin: "#6f3d2a",
    body: "#2d4420",
    accent: "#99ef7a",
    projectile: "bill",
    projectileName: "8-bit dollar bills",
    fireRate: 0.19,
    moveSpeed: 276,
    projectileSpeed: 360,
    projectileDamage: 1.1,
    spread: 0.05,
    burst: 2,
    line: "that n*gga got hella flex musik im tellin yu.",
  },
  che: {
    id: "che",
    name: "che",
    hair: "dreads",
    hairColor: "#191118",
    skin: "#d9a17a",
    body: "#6a3e2d",
    accent: "#ffd166",
    projectile: "bunny",
    projectileName: "8-bit bunnies",
    fireRate: 0.23,
    moveSpeed: 272,
    projectileSpeed: 300,
    projectileDamage: 1.08,
    spread: 0.09,
    burst: 2,
    line: "raininglol cant stop d*ckriding him.",
  },
  xaviersobased: {
    id: "xaviersobased",
    name: "xaviersobased",
    hair: "afro",
    hairColor: "#191118",
    skin: "#d9a17a",
    body: "#17304f",
    accent: "#9ef8ff",
    projectile: "dot",
    projectileName: "White dots with black outlines",
    fireRate: 0.11,
    moveSpeed: 292,
    projectileSpeed: 410,
    projectileDamage: 0.82,
    spread: 0.015,
    burst: 1,
    line: "hes so based i just cant do nun about it.",
  },
  "2slimey": {
    id: "2slimey",
    name: "2slimey",
    hair: "curly",
    hairColor: "#191118",
    skin: "#d9a17a",
    body: "#144a34",
    accent: "#86f7b2",
    projectile: "burger",
    projectileName: "8-bit burgers",
    fireRate: 0.35,
    moveSpeed: 250,
    projectileSpeed: 265,
    projectileDamage: 1.9,
    spread: 0.045,
    burst: 1,
    line: "hes fat asf.",
  },
  nettspend: {
    id: "nettspend",
    name: "nettspend",
    hair: "shortStraight",
    hairColor: "#c39d6e",
    skin: "#f0d8c8",
    body: "#6f2e5a",
    accent: "#ff8ed1",
    projectile: "disc",
    projectileName: "Music discs",
    fireRate: 0.21,
    moveSpeed: 284,
    projectileSpeed: 350,
    projectileDamage: 1.05,
    spread: 0.035,
    burst: 2,
    line: "he went crazy on ELC.",
  },
};

const ENEMY_TYPES = [
  {
    id: "critic",
    name: "Critic",
    speed: 78,
    hp: 2.2,
    size: 20,
    score: 16,
    tint: "#ff8370",
    accent: "#3a0915",
    contactDamage: 11,
  },
  {
    id: "security",
    name: "Security",
    speed: 56,
    hp: 4.8,
    size: 24,
    score: 26,
    tint: "#ffd166",
    accent: "#1f2238",
    contactDamage: 14,
  },
  {
    id: "bootlegger",
    name: "Bootlegger",
    speed: 108,
    hp: 1.5,
    size: 16,
    score: 12,
    tint: "#6ef3d6",
    accent: "#12282d",
    contactDamage: 9,
  },
];

const BOSS_TEMPLATE = {
  id: "rennesy",
  name: "Rennesy",
  speed: 46,
  hp: 34,
  size: 48,
  score: 260,
  tint: "#ff8f63",
  accent: "#8ef9ee",
  contactDamage: 20,
};

const selectScreen = document.getElementById("select-screen");
const gameScreen = document.getElementById("game-screen");
const characterGrid = document.getElementById("character-grid");
const hudName = document.getElementById("hud-name");
const hudHealth = document.getElementById("hud-health");
const hudScore = document.getElementById("hud-score");
const hudWave = document.getElementById("hud-wave");
const hudBest = document.getElementById("hud-best");
const gameOverOverlay = document.getElementById("game-over");
const gameOverTitle = document.getElementById("game-over-title");
const gameOverStats = document.getElementById("game-over-stats");
const restartButton = document.getElementById("restart-button");
const backButton = document.getElementById("back-button");
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;

const input = {
  up: false,
  down: false,
  left: false,
  right: false,
  fire: false,
};

const pointer = {
  x: WIDTH / 2,
  y: HEIGHT / 2,
  active: false,
};

const gameState = {
  mode: "select",
  activeCharacterId: null,
  player: null,
  enemies: [],
  projectiles: [],
  particles: [],
  score: 0,
  wave: 1,
  waveTimer: 0,
  elapsed: 0,
  spawnTimer: 0.8,
  lastTime: 0,
  best: Number(localStorage.getItem("basementBarrageBest") || 0),
  cameraShake: 0,
  beat: 0,
  running: false,
  boss: {
    active: false,
    spawned: false,
    spawnDelay: 0,
    wave: 0,
  },
  bannerText: "",
  bannerSubtext: "",
  bannerTimer: 0,
  bannerAccent: "#ffffff",
};

hudBest.textContent = String(gameState.best);

const backgroundCanvas = document.createElement("canvas");
backgroundCanvas.width = WIDTH;
backgroundCanvas.height = HEIGHT;
const backgroundCtx = backgroundCanvas.getContext("2d");
backgroundCtx.imageSmoothingEnabled = false;

buildCharacterCards();
buildBackground();
bindInput();
requestAnimationFrame(frame);

function buildCharacterCards() {
  characterGrid.innerHTML = "";

  Object.values(CHARACTERS).forEach((character) => {
    const card = document.createElement("article");
    card.className = "character-card";
    card.style.setProperty("--card-glow", `${character.accent}55`);

    const preview = document.createElement("div");
    preview.className = "character-preview";
    preview.innerHTML = '<div class="preview-grid"></div>';

    const previewCanvas = document.createElement("canvas");
    previewCanvas.width = 96;
    previewCanvas.height = 96;
    const previewCtx = previewCanvas.getContext("2d");
    previewCtx.imageSmoothingEnabled = false;
    preview.appendChild(previewCanvas);
    drawCharacterPortrait(previewCtx, character, 48, 48, 3);

    const copy = document.createElement("div");
    copy.className = "character-copy";
    copy.innerHTML = `
      <h3>${character.name}</h3>
      <p>${character.line}</p>
      <div class="character-meta">
        <span class="tag">${character.projectileName}</span>
        <span class="tag">Speed ${Math.round(character.moveSpeed)}</span>
      </div>
    `;

    const button = document.createElement("button");
    button.className = "action-button";
    button.textContent = `Play as ${character.name}`;
    button.addEventListener("click", () => startGame(character.id));

    card.append(preview, copy, button);
    characterGrid.appendChild(card);
  });
}

function bindInput() {
  window.addEventListener("keydown", (event) => {
    const { code } = event;

    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(code)) {
      event.preventDefault();
    }

    if (code === "KeyW" || code === "ArrowUp") input.up = true;
    if (code === "KeyS" || code === "ArrowDown") input.down = true;
    if (code === "KeyA" || code === "ArrowLeft") input.left = true;
    if (code === "KeyD" || code === "ArrowRight") input.right = true;
    if (code === "Space") input.fire = true;
  });

  window.addEventListener("keyup", (event) => {
    const { code } = event;
    if (code === "KeyW" || code === "ArrowUp") input.up = false;
    if (code === "KeyS" || code === "ArrowDown") input.down = false;
    if (code === "KeyA" || code === "ArrowLeft") input.left = false;
    if (code === "KeyD" || code === "ArrowRight") input.right = false;
    if (code === "Space") input.fire = false;
  });

  canvas.addEventListener("pointermove", (event) => {
    const pos = getCanvasPoint(event);
    pointer.x = pos.x;
    pointer.y = pos.y;
    pointer.active = true;
  });

  canvas.addEventListener("pointerdown", (event) => {
    const pos = getCanvasPoint(event);
    pointer.x = pos.x;
    pointer.y = pos.y;
    pointer.active = true;
    input.fire = true;
  });

  canvas.addEventListener("pointerup", () => {
    input.fire = false;
  });

  canvas.addEventListener("pointerleave", () => {
    input.fire = false;
  });

  document.querySelectorAll("[data-control]").forEach((button) => {
    const control = button.dataset.control;

    const activate = (event) => {
      event.preventDefault();
      if (control === "fire") {
        input.fire = true;
      } else {
        input[control] = true;
      }
    };

    const deactivate = (event) => {
      event.preventDefault();
      if (control === "fire") {
        input.fire = false;
      } else {
        input[control] = false;
      }
    };

    button.addEventListener("pointerdown", activate);
    button.addEventListener("pointerup", deactivate);
    button.addEventListener("pointercancel", deactivate);
    button.addEventListener("pointerleave", deactivate);
  });

  restartButton.addEventListener("click", () => {
    if (gameState.activeCharacterId) startGame(gameState.activeCharacterId);
  });

  backButton.addEventListener("click", () => {
    gameState.mode = "select";
    gameState.running = false;
    gameOverOverlay.classList.add("hidden");
    gameScreen.classList.add("hidden");
    selectScreen.classList.remove("hidden");
  });
}

function startGame(characterId) {
  const character = CHARACTERS[characterId];
  if (!character) return;

  gameState.activeCharacterId = characterId;
  gameState.mode = "playing";
  gameState.running = true;
  gameState.score = 0;
  gameState.wave = 1;
  gameState.waveTimer = 0;
  gameState.elapsed = 0;
  gameState.spawnTimer = 0.65;
  gameState.enemies = [];
  gameState.projectiles = [];
  gameState.particles = [];
  gameState.cameraShake = 0;
  gameState.beat = 0;
  gameState.bannerTimer = 0;
  gameState.boss.active = false;
  gameState.boss.spawned = false;
  gameState.boss.spawnDelay = 0;
  gameState.boss.wave = 0;
  gameState.player = {
    x: WIDTH / 2,
    y: HEIGHT / 2,
    radius: 20,
    hp: 100,
    invuln: 0,
    fireCooldown: 0,
    aimX: 1,
    aimY: 0,
    character,
  };

  hudName.textContent = character.name;
  hudHealth.textContent = "100";
  hudScore.textContent = "0";
  hudWave.textContent = "1";
  gameOverOverlay.classList.add("hidden");
  selectScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");
  showBanner("Wave 1", "Rennesy's Studio opens up.", character.accent);
}

function frame(timestamp) {
  const dt = Math.min((timestamp - (gameState.lastTime || timestamp)) / 1000, 0.033);
  gameState.lastTime = timestamp;

  if (gameState.mode === "playing" && gameState.running) {
    update(dt);
  }

  render(timestamp / 1000);
  requestAnimationFrame(frame);
}

function update(dt) {
  const { player } = gameState;
  if (!player) return;

  gameState.elapsed += dt;
  gameState.beat += dt * 2.7;
  gameState.bannerTimer = Math.max(0, gameState.bannerTimer - dt);

  player.invuln = Math.max(0, player.invuln - dt);
  player.fireCooldown = Math.max(0, player.fireCooldown - dt);
  gameState.cameraShake = Math.max(0, gameState.cameraShake - dt * 22);

  movePlayer(player, player.character.moveSpeed, dt);
  updateAim(player);
  maybeShoot(player);
  updateWaveState(dt);
  spawnEnemies(dt);

  gameState.projectiles.forEach((projectile) => {
    projectile.x += projectile.vx * dt;
    projectile.y += projectile.vy * dt;
    projectile.life -= dt;
  });

  updateEnemies(dt, player);

  gameState.particles.forEach((particle) => {
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.life -= dt;
    particle.vx *= 0.985;
    particle.vy *= 0.985;
  });

  handleProjectileHits();
  handleEnemyHits();

  gameState.projectiles = gameState.projectiles.filter((projectile) => {
    return (
      projectile.life > 0 &&
      projectile.x > -80 &&
      projectile.x < WIDTH + 80 &&
      projectile.y > -80 &&
      projectile.y < HEIGHT + 80
    );
  });

  gameState.enemies = gameState.enemies.filter((enemy) => enemy.hp > 0);
  gameState.particles = gameState.particles.filter((particle) => particle.life > 0);

  hudHealth.textContent = String(Math.max(0, Math.ceil(player.hp)));
  hudScore.textContent = String(gameState.score);
  hudWave.textContent = String(gameState.wave);

  if (player.hp <= 0) {
    endRun();
  }
}

function movePlayer(player, speed, dt) {
  const horizontal = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const vertical = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  const mag = Math.hypot(horizontal, vertical) || 1;

  if (horizontal || vertical) {
    player.x += (horizontal / mag) * speed * dt;
    player.y += (vertical / mag) * speed * dt;
  }

  player.x = clamp(player.x, 28, WIDTH - 28);
  player.y = clamp(player.y, 36, HEIGHT - 36);
}

function updateAim(player) {
  let dx = pointer.x - player.x;
  let dy = pointer.y - player.y;

  if (!pointer.active || (!input.fire && !canvas.matches(":hover"))) {
    const nearestEnemy = findNearestEnemy(player.x, player.y);
    if (nearestEnemy) {
      dx = nearestEnemy.x - player.x;
      dy = nearestEnemy.y - player.y;
    }
  }

  const distance = Math.hypot(dx, dy) || 1;
  player.aimX = dx / distance;
  player.aimY = dy / distance;
}

function maybeShoot(player) {
  const { character } = player;
  if (!input.fire || player.fireCooldown > 0) return;

  const shotCount = character.burst || 1;
  for (let i = 0; i < shotCount; i += 1) {
    const spreadOffset =
      shotCount === 1 ? 0 : (i - (shotCount - 1) / 2) * character.spread * 2.2;
    const angle = Math.atan2(player.aimY, player.aimX) + spreadOffset;
    const speed = character.projectileSpeed + random(-18, 18);
    const vx = Math.cos(angle) * speed;
    const vy = Math.sin(angle) * speed;
    const size = getProjectileSize(character.projectile);

    gameState.projectiles.push({
      x: player.x + Math.cos(angle) * 28,
      y: player.y + Math.sin(angle) * 28,
      vx,
      vy,
      size,
      kind: character.projectile,
      damage: character.projectileDamage,
      life: 1.8,
      wobble: Math.random() * Math.PI * 2,
      accent: character.accent,
    });
  }

  emitShotParticles(player.x, player.y, character.accent);
  player.fireCooldown = character.fireRate;
}

function updateWaveState(dt) {
  if (gameState.boss.active) {
    if (!findBoss() && gameState.boss.spawned) {
      clearBossWave();
    }
    return;
  }

  gameState.waveTimer += dt;
  if (gameState.waveTimer < WAVE_DURATION) return;

  gameState.waveTimer = 0;
  gameState.wave += 1;
  hudWave.textContent = String(gameState.wave);

  if (gameState.wave % 5 === 0) {
    startBossWave();
    return;
  }

  gameState.spawnTimer = Math.min(gameState.spawnTimer, 0.55);
  showBanner(`Wave ${gameState.wave}`, "The room keeps getting hotter.", getCurrentAccent());
}

function startBossWave() {
  gameState.boss.active = true;
  gameState.boss.spawned = false;
  gameState.boss.spawnDelay = 1;
  gameState.boss.wave = gameState.wave;
  showBanner("Boss Battle", "Rennesy is stepping into the studio.", BOSS_TEMPLATE.accent);
}

function clearBossWave() {
  gameState.boss.active = false;
  gameState.boss.spawned = false;
  gameState.boss.spawnDelay = 0;
  gameState.boss.wave = 0;
  gameState.waveTimer = 0;
  gameState.spawnTimer = 0.85;
  showBanner("Boss Cleared", "The room is yours again.", "#ffd166");
}

function spawnEnemies(dt) {
  if (gameState.boss.active) {
    if (!gameState.boss.spawned) {
      gameState.boss.spawnDelay -= dt;
      if (gameState.boss.spawnDelay <= 0) {
        spawnBoss();
      }
    }
    return;
  }

  gameState.spawnTimer -= dt;
  if (gameState.spawnTimer > 0) return;

  const spawnCount = gameState.wave >= 6 && Math.random() < 0.42 ? 2 : 1;

  for (let i = 0; i < spawnCount; i += 1) {
    const template = pickEnemyTemplate();
    const point = getSpawnPoint();
    gameState.enemies.push(createEnemy(template, point.x, point.y));
  }

  const fastSpawnFloor = Math.max(0.32, 0.98 - gameState.wave * 0.045);
  gameState.spawnTimer = fastSpawnFloor + Math.random() * 0.34;
}

function spawnBoss() {
  const bossHp = BOSS_TEMPLATE.hp + gameState.wave * 4.2;
  gameState.enemies.push(
    createEnemy(BOSS_TEMPLATE, WIDTH / 2, -60, {
      hp: bossHp,
      maxHp: bossHp,
      speed: BOSS_TEMPLATE.speed + gameState.wave * 0.35,
      size: BOSS_TEMPLATE.size,
      score: BOSS_TEMPLATE.score + gameState.wave * 16,
      contactDamage: BOSS_TEMPLATE.contactDamage + gameState.wave * 0.4,
      isBoss: true,
      summonCooldown: 2.4,
      phase: Math.random() * Math.PI * 2,
      name: BOSS_TEMPLATE.name,
    })
  );

  gameState.boss.spawned = true;
  gameState.cameraShake = 10;
  emitEnemyBurst(WIDTH / 2, 80, BOSS_TEMPLATE.accent);
}

function updateEnemies(dt, player) {
  gameState.enemies.forEach((enemy) => {
    const dx = player.x - enemy.x;
    const dy = player.y - enemy.y;
    const dist = Math.hypot(dx, dy) || 1;
    const aimX = dx / dist;
    const aimY = dy / dist;

    enemy.wobble += dt * enemy.wobbleSpeed;

    if (enemy.isBoss) {
      const sway = Math.sin(gameState.elapsed * 1.8 + enemy.phase) * 58;
      const perpX = -aimY;
      const perpY = aimX;
      const pull = enemy.y < 122 ? 0.86 : 0.66;

      enemy.x += aimX * enemy.speed * pull * dt + perpX * sway * dt;
      enemy.y += aimY * enemy.speed * pull * dt + perpY * sway * dt;
      enemy.summonCooldown -= dt;

      if (enemy.summonCooldown <= 0) {
        summonBossMinions(enemy);
        enemy.summonCooldown = Math.max(1.9, 3.6 - gameState.wave * 0.08);
      }
      return;
    }

    const waveBoost = 1 + gameState.wave * 0.04;
    enemy.x += aimX * enemy.speed * waveBoost * dt;
    enemy.y += aimY * enemy.speed * waveBoost * dt;
  });
}

function summonBossMinions(boss) {
  const spawnTotal = gameState.wave >= 10 ? 3 : 2;
  emitEnemyBurst(boss.x, boss.y, boss.accent);

  for (let i = 0; i < spawnTotal; i += 1) {
    const angle = (Math.PI * 2 * i) / spawnTotal + random(-0.25, 0.25);
    const radius = 52;
    const pointX = boss.x + Math.cos(angle) * radius;
    const pointY = boss.y + Math.sin(angle) * radius;
    const template = i % 2 === 0 ? ENEMY_TYPES[2] : ENEMY_TYPES[0];
    gameState.enemies.push(
      createEnemy(template, pointX, pointY, {
        hp: template.hp + gameState.wave * 0.4,
        maxHp: template.hp + gameState.wave * 0.4,
        speed: template.speed + 12,
        score: template.score + 4,
      })
    );
  }
}

function handleProjectileHits() {
  for (const projectile of gameState.projectiles) {
    for (const enemy of gameState.enemies) {
      const dx = projectile.x - enemy.x;
      const dy = projectile.y - enemy.y;
      const hitDistance = projectile.size + enemy.size;

      if (dx * dx + dy * dy > hitDistance * hitDistance) continue;

      enemy.hp -= projectile.damage;
      projectile.life = 0;
      emitHitParticles(projectile.x, projectile.y, projectile.kind, projectile.accent);

      if (enemy.hp <= 0) {
        gameState.score += enemy.score;
        emitEnemyBurst(enemy.x, enemy.y, enemy.tint);
        gameState.cameraShake = Math.max(gameState.cameraShake, enemy.isBoss ? 16 : 7);

        if (enemy.isBoss) {
          clearBossWave();
        }
      }

      break;
    }
  }
}

function handleEnemyHits() {
  const { player } = gameState;
  if (!player || player.invuln > 0) return;

  for (const enemy of gameState.enemies) {
    const dx = enemy.x - player.x;
    const dy = enemy.y - player.y;
    const hitDistance = enemy.size + player.radius;

    if (dx * dx + dy * dy > hitDistance * hitDistance) continue;

    player.hp -= enemy.contactDamage ?? 10 + gameState.wave * 1.5;
    player.invuln = enemy.isBoss ? 1 : 0.8;

    const knockback = enemy.isBoss ? 42 : 26;
    const distance = Math.hypot(dx, dy) || 1;
    enemy.x += (dx / distance) * knockback;
    enemy.y += (dy / distance) * knockback;

    emitEnemyBurst(player.x, player.y, "#ffffff");
    gameState.cameraShake = enemy.isBoss ? 16 : 12;
    break;
  }
}

function endRun() {
  if (!gameState.running) return;
  gameState.running = false;
  gameState.mode = "gameover";

  if (gameState.score > gameState.best) {
    gameState.best = gameState.score;
    localStorage.setItem("basementBarrageBest", String(gameState.best));
    hudBest.textContent = String(gameState.best);
  }

  gameOverTitle.textContent = `${CHARACTERS[gameState.activeCharacterId].name} got shut down.`;
  gameOverStats.textContent = `Score ${gameState.score} | Wave ${gameState.wave} | Best ${gameState.best}`;
  gameOverOverlay.classList.remove("hidden");
}

function render(time) {
  ctx.save();
  ctx.clearRect(0, 0, WIDTH, HEIGHT);

  const shakeX = gameState.cameraShake > 0 ? random(-gameState.cameraShake, gameState.cameraShake) : 0;
  const shakeY = gameState.cameraShake > 0 ? random(-gameState.cameraShake, gameState.cameraShake) : 0;
  ctx.translate(shakeX, shakeY);

  ctx.drawImage(backgroundCanvas, 0, 0);
  drawAmbientLights(time);

  gameState.projectiles.forEach((projectile) => drawProjectile(ctx, projectile, time));
  gameState.enemies.forEach((enemy) => drawEnemy(ctx, enemy));

  if (gameState.player) {
    drawShadow(ctx, gameState.player.x, gameState.player.y + 20, 22, 8, "rgba(0,0,0,0.32)");
    drawCharacterBody(ctx, gameState.player);
    drawCharacterPortrait(
      ctx,
      gameState.player.character,
      gameState.player.x,
      gameState.player.y - 6,
      2.2,
      gameState.player.invuln > 0 && Math.floor(time * 18) % 2 === 0
    );
    drawAimLine(ctx, gameState.player);
  }

  gameState.particles.forEach((particle) => {
    ctx.globalAlpha = clamp(particle.life / particle.maxLife, 0, 1);
    ctx.fillStyle = particle.color;
    ctx.fillRect(particle.x, particle.y, particle.size, particle.size);
    ctx.globalAlpha = 1;
  });

  drawStageOverlay(time);
  ctx.restore();
}

function drawCharacterBody(context, player) {
  const { x, y, character } = player;
  const pulse = Math.sin(gameState.beat * 3) * 1.5;
  drawShadow(context, x, y + 20, 16, 6, "rgba(0,0,0,0.26)");
  context.fillStyle = character.body;
  context.fillRect(x - 10, y + 12 + pulse, 20, 16);
  context.fillStyle = character.accent;
  context.fillRect(x - 10, y + 22 + pulse, 20, 4);
  context.fillStyle = "#1f111f";
  context.fillRect(x - 12, y + 9 + pulse, 24, 4);
}

function drawCharacterPortrait(context, character, x, y, scale, flash = false) {
  const px = scale;
  const ox = Math.round(x - 12 * px);
  const oy = Math.round(y - 13 * px);
  const hairColor = flash ? "#ffffff" : character.hairColor || "#191118";
  const skin = flash ? "#f4f4f4" : character.skin;
  const shirtOutline = flash ? "#ffffff" : "#12090f";

  const fill = (cx, cy, w, h, color) => {
    context.fillStyle = color;
    context.fillRect(ox + cx * px, oy + cy * px, w * px, h * px);
  };

  fill(9, 18, 6, 3, skin);
  fill(7, 20, 10, 4, flash ? "#d5d5d5" : character.body);
  fill(6, 19, 12, 1, shirtOutline);
  fill(7, 9, 10, 10, skin);
  fill(8, 7, 8, 2, skin);
  fill(6, 11, 1, 5, skin);
  fill(17, 11, 1, 5, skin);

  if (character.hair === "dreads") {
    fill(6, 4, 12, 3, hairColor);
    fill(5, 6, 2, 2, hairColor);
    fill(17, 6, 2, 2, hairColor);
    fill(4, 8, 2, 8, hairColor);
    fill(18, 8, 2, 8, hairColor);
    fill(6, 8, 1, 8, hairColor);
    fill(17, 8, 1, 8, hairColor);
    fill(9, 6, 1, 4, hairColor);
    fill(13, 6, 1, 4, hairColor);
  } else if (character.hair === "afro") {
    fill(5, 3, 14, 4, hairColor);
    fill(4, 5, 16, 4, hairColor);
    fill(5, 8, 2, 2, hairColor);
    fill(17, 8, 2, 2, hairColor);
  } else if (character.hair === "curly") {
    fill(6, 4, 12, 3, hairColor);
    fill(5, 6, 14, 2, hairColor);
    fill(6, 8, 2, 2, hairColor);
    fill(16, 8, 2, 2, hairColor);
    fill(8, 3, 2, 1, hairColor);
    fill(13, 3, 2, 1, hairColor);
  } else if (character.hair === "shortStraight") {
    fill(6, 4, 12, 2, hairColor);
    fill(6, 6, 12, 2, hairColor);
    fill(7, 8, 10, 1, hairColor);
    fill(6, 9, 2, 1, hairColor);
    fill(16, 9, 2, 1, hairColor);
  }

  fill(9, 12, 2, 1, flash ? "#222222" : "#080808");
  fill(13, 12, 2, 1, flash ? "#222222" : "#080808");
  fill(10, 15, 4, 1, "#643d2d");
  fill(8, 20, 8, 1, flash ? "#f6f6f6" : character.accent);
}

function drawEnemy(context, enemy) {
  if (enemy.isBoss) {
    drawShadow(context, enemy.x, enemy.y + enemy.size, enemy.size * 0.92, 11, "rgba(0,0,0,0.36)");
    context.fillStyle = enemy.tint;
    context.fillRect(enemy.x - enemy.size * 0.68, enemy.y - enemy.size * 0.58, enemy.size * 1.36, enemy.size * 1.24);
    context.fillStyle = enemy.accent;
    context.fillRect(enemy.x - enemy.size * 0.82, enemy.y - enemy.size * 0.78, enemy.size * 1.64, enemy.size * 0.22);
    context.fillRect(enemy.x - enemy.size * 0.48, enemy.y - enemy.size * 0.92, enemy.size * 0.22, enemy.size * 0.22);
    context.fillRect(enemy.x + enemy.size * 0.26, enemy.y - enemy.size * 0.92, enemy.size * 0.22, enemy.size * 0.22);
    context.fillStyle = "#110910";
    context.fillRect(enemy.x - enemy.size * 0.36, enemy.y - enemy.size * 0.1, enemy.size * 0.24, enemy.size * 0.12);
    context.fillRect(enemy.x + enemy.size * 0.12, enemy.y - enemy.size * 0.1, enemy.size * 0.24, enemy.size * 0.12);
    context.fillRect(enemy.x - enemy.size * 0.12, enemy.y + enemy.size * 0.28, enemy.size * 0.24, enemy.size * 0.12);
    return;
  }

  drawShadow(context, enemy.x, enemy.y + enemy.size * 0.9, enemy.size, 8, "rgba(0,0,0,0.28)");
  context.fillStyle = enemy.tint;
  context.fillRect(enemy.x - enemy.size * 0.6, enemy.y - enemy.size * 0.55, enemy.size * 1.2, enemy.size * 1.15);
  context.fillStyle = enemy.accent;
  context.fillRect(enemy.x - enemy.size * 0.8, enemy.y - enemy.size * 0.7, enemy.size * 1.6, enemy.size * 0.38);
  context.fillRect(enemy.x - enemy.size * 0.25, enemy.y + enemy.size * 0.18, enemy.size * 0.5, enemy.size * 0.2);
  context.fillStyle = "#111111";
  context.fillRect(enemy.x - enemy.size * 0.35, enemy.y - enemy.size * 0.08, enemy.size * 0.22, enemy.size * 0.12);
  context.fillRect(enemy.x + enemy.size * 0.13, enemy.y - enemy.size * 0.08, enemy.size * 0.22, enemy.size * 0.12);
}

function drawProjectile(context, projectile, time) {
  const bob = Math.sin(time * 14 + projectile.wobble) * 1.4;

  if (projectile.kind === "dot") {
    context.beginPath();
    context.fillStyle = "#ffffff";
    context.strokeStyle = "#111111";
    context.lineWidth = 3;
    context.arc(projectile.x, projectile.y + bob, projectile.size, 0, Math.PI * 2);
    context.fill();
    context.stroke();
    return;
  }

  const maps = {
    cup: {
      colors: {
        W: "#f6f2f2",
        O: "#140c18",
        P: "#a74df8",
        G: "#d0b7ff",
      },
      rows: ["..OOO..", ".OWWWO.", ".OPPWO.", ".OWWWO.", ".OWWWO.", "..OWO..", "..OGO.."],
      scale: 3,
    },
    bunny: {
      colors: {
        W: "#ffffff",
        O: "#111111",
        P: "#ffb4d9",
      },
      rows: ["..WO.W..", "..WO.W..", ".WWWWWW.", "WWWPWWWW", "WWWWWWWW", ".WWWWWW.", "..W..W.."],
      scale: 2.6,
    },
    burger: {
      colors: {
        B: "#7e4a1f",
        T: "#f5b15c",
        L: "#6dd45b",
        C: "#f9d64a",
        O: "#111111",
      },
      rows: ["..TTTT..", ".TTOOTT.", ".LLLLLL.", ".CCCCCC.", ".BBBBBB.", "..BBBB.."],
      scale: 3.1,
    },
    bill: {
      colors: {
        G: "#86d857",
        D: "#315f1f",
        L: "#d8f6bc",
        O: "#10210f",
      },
      rows: ["..GGGGGG..", ".GLLLLLLG.", ".GLDOODLG.", ".GLLLLLLG.", ".GLLLLLLG.", "..GGGGGG.."],
      scale: 2.7,
    },
    disc: {
      colors: {
        B: "#111111",
        W: "#f4f4f4",
        C: "#73f1ff",
        P: "#ff79c6",
      },
      rows: ["..BBBB..", ".BBCCBB.", "BBPWWPBB", "BBPWWPBB", ".BBCCBB.", "..BBBB.."],
      scale: 3,
    },
  };

  const map = maps[projectile.kind];
  if (!map) return;

  const px = map.scale;
  const width = map.rows[0].length * px;
  const height = map.rows.length * px;
  const startX = projectile.x - width / 2;
  const startY = projectile.y - height / 2 + bob;

  map.rows.forEach((row, rowIndex) => {
    [...row].forEach((cell, columnIndex) => {
      if (cell === ".") return;
      context.fillStyle = map.colors[cell];
      context.fillRect(startX + columnIndex * px, startY + rowIndex * px, px, px);
    });
  });
}

function drawAimLine(context, player) {
  context.save();
  context.globalAlpha = 0.24;
  context.strokeStyle = player.character.accent;
  context.lineWidth = 2;
  context.setLineDash([8, 8]);
  context.beginPath();
  context.moveTo(player.x, player.y);
  context.lineTo(player.x + player.aimX * 48, player.y + player.aimY * 48);
  context.stroke();
  context.restore();
}

function drawAmbientLights(time) {
  const pulseA = (Math.sin(time * 2.2) + 1) / 2;
  const pulseB = (Math.sin(time * 1.4 + 2.3) + 1) / 2;

  const leftLight = ctx.createRadialGradient(160, 110, 0, 160, 110, 150);
  leftLight.addColorStop(0, `rgba(255, 79, 116, ${0.16 + pulseA * 0.08})`);
  leftLight.addColorStop(1, "rgba(255,79,116,0)");
  ctx.fillStyle = leftLight;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const rightLight = ctx.createRadialGradient(WIDTH - 180, 130, 0, WIDTH - 180, 130, 170);
  rightLight.addColorStop(0, `rgba(110, 243, 214, ${0.14 + pulseB * 0.08})`);
  rightLight.addColorStop(1, "rgba(110,243,214,0)");
  ctx.fillStyle = rightLight;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
}

function drawStageOverlay(time) {
  ctx.save();
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = "#ffffff";
  for (let i = 0; i < 18; i += 1) {
    const x = ((i * 57 + time * 28) % (WIDTH + 40)) - 20;
    const y = 72 + ((i * 23) % 120);
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.restore();

  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.fillRect(24, 24, 180, 10);
  ctx.fillStyle = getCurrentAccent();
  ctx.fillRect(24, 24, Math.max(0, (gameState.player?.hp || 0) * 1.8), 10);
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.font = '700 14px "Lucida Console", "Courier New", monospace';
  ctx.fillText("Studio Energy", 24, 18);

  const boss = findBoss();
  if (boss) {
    const barWidth = 280;
    const barX = WIDTH / 2 - barWidth / 2;
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.fillRect(barX, 24, barWidth, 12);
    ctx.fillStyle = boss.accent;
    ctx.fillRect(barX, 24, barWidth * clamp(boss.hp / boss.maxHp, 0, 1), 12);
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.fillText(`${boss.name} Boss`, barX, 18);
  }

  if (!boss) {
    const timerWidth = 170;
    const progress = clamp(gameState.waveTimer / WAVE_DURATION, 0, 1);
    const timerX = WIDTH - timerWidth - 24;
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.fillRect(timerX, 24, timerWidth, 10);
    ctx.fillStyle = "#ff7a18";
    ctx.fillRect(timerX, 24, timerWidth * progress, 10);
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    ctx.fillText("Next Wave", timerX, 18);
  }

  if (gameState.bannerTimer > 0) {
    const alpha = clamp(gameState.bannerTimer / 1.2, 0, 1);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "rgba(10,5,17,0.78)";
    ctx.fillRect(WIDTH / 2 - 190, 54, 380, 72);
    ctx.strokeStyle = gameState.bannerAccent;
    ctx.lineWidth = 2;
    ctx.strokeRect(WIDTH / 2 - 190, 54, 380, 72);
    ctx.textAlign = "center";
    ctx.fillStyle = gameState.bannerAccent;
    ctx.font = '700 14px "Lucida Console", "Courier New", monospace';
    ctx.fillText(gameState.bannerText, WIDTH / 2, 82);
    ctx.fillStyle = "#fef7ff";
    ctx.font = '700 26px Impact, Haettenschweiler, "Arial Narrow Bold", sans-serif';
    ctx.fillText(gameState.bannerSubtext, WIDTH / 2, 108);
    ctx.restore();
  }
}

function buildBackground() {
  const gradient = backgroundCtx.createLinearGradient(0, 0, 0, HEIGHT);
  gradient.addColorStop(0, "#160814");
  gradient.addColorStop(0.55, "#261127");
  gradient.addColorStop(1, "#09090d");
  backgroundCtx.fillStyle = gradient;
  backgroundCtx.fillRect(0, 0, WIDTH, HEIGHT);

  backgroundCtx.fillStyle = "rgba(255,255,255,0.04)";
  for (let row = 0; row < 10; row += 1) {
    for (let column = 0; column < 15; column += 1) {
      const brickW = 68;
      const brickH = 24;
      const offset = row % 2 === 0 ? 0 : brickW / 2;
      backgroundCtx.fillRect(column * brickW - offset, 70 + row * brickH, brickW - 4, brickH - 3);
    }
  }

  backgroundCtx.fillStyle = "#0d0914";
  backgroundCtx.fillRect(0, 340, WIDTH, 200);
  backgroundCtx.strokeStyle = "rgba(255,255,255,0.05)";
  backgroundCtx.lineWidth = 2;
  for (let x = 0; x < WIDTH; x += 36) {
    backgroundCtx.beginPath();
    backgroundCtx.moveTo(x, 340);
    backgroundCtx.lineTo(x, HEIGHT);
    backgroundCtx.stroke();
  }

  drawSpeaker(backgroundCtx, 44, 250, 88, 150);
  drawSpeaker(backgroundCtx, WIDTH - 132, 250, 88, 150);

  backgroundCtx.save();
  backgroundCtx.shadowBlur = 18;
  backgroundCtx.shadowColor = "#ff4365";
  backgroundCtx.fillStyle = "#ff7f68";
  backgroundCtx.font = 'bold 54px Impact, Haettenschweiler, "Arial Narrow Bold", sans-serif';
  backgroundCtx.fillText("RENNESY'S", 280, 148);
  backgroundCtx.shadowColor = "#00d8b3";
  backgroundCtx.fillStyle = "#fef7ff";
  backgroundCtx.font = 'bold 44px Impact, Haettenschweiler, "Arial Narrow Bold", sans-serif';
  backgroundCtx.fillText("STUDIO", 365, 190);
  backgroundCtx.restore();

  backgroundCtx.fillStyle = "rgba(255,255,255,0.08)";
  backgroundCtx.fillRect(0, 332, WIDTH, 8);
}

function drawSpeaker(context, x, y, w, h) {
  context.fillStyle = "#111117";
  context.fillRect(x, y, w, h);
  context.fillStyle = "#1e1c28";
  context.fillRect(x + 6, y + 6, w - 12, h - 12);

  [32, 96].forEach((offset) => {
    context.beginPath();
    context.fillStyle = "#0a090d";
    context.arc(x + w / 2, y + offset, 20, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.strokeStyle = "rgba(255,255,255,0.16)";
    context.lineWidth = 3;
    context.arc(x + w / 2, y + offset, 28, 0, Math.PI * 2);
    context.stroke();
  });
}

function emitShotParticles(x, y, color) {
  for (let i = 0; i < 6; i += 1) {
    gameState.particles.push({
      x,
      y,
      vx: random(-60, 60),
      vy: random(-60, 60),
      life: 0.24,
      maxLife: 0.24,
      color,
      size: random(2, 4),
    });
  }
}

function emitHitParticles(x, y, kind, color) {
  const particleColor = kind === "dot" ? "#ffffff" : color;
  for (let i = 0; i < 8; i += 1) {
    gameState.particles.push({
      x,
      y,
      vx: random(-110, 110),
      vy: random(-110, 110),
      life: 0.38,
      maxLife: 0.38,
      color: particleColor,
      size: random(2, 5),
    });
  }
}

function emitEnemyBurst(x, y, color) {
  for (let i = 0; i < 18; i += 1) {
    gameState.particles.push({
      x,
      y,
      vx: random(-180, 180),
      vy: random(-180, 180),
      life: 0.7,
      maxLife: 0.7,
      color,
      size: random(2, 5),
    });
  }
}

function findNearestEnemy(x, y) {
  let bestEnemy = null;
  let bestDistance = Infinity;

  for (const enemy of gameState.enemies) {
    const dx = enemy.x - x;
    const dy = enemy.y - y;
    const distance = dx * dx + dy * dy;
    if (distance >= bestDistance) continue;
    bestDistance = distance;
    bestEnemy = enemy;
  }

  return bestEnemy;
}

function findBoss() {
  return gameState.enemies.find((enemy) => enemy.isBoss) || null;
}

function getCanvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = WIDTH / rect.width;
  const scaleY = HEIGHT / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

function drawShadow(context, x, y, rx, ry, color) {
  context.fillStyle = color;
  context.beginPath();
  context.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  context.fill();
}

function pickEnemyTemplate() {
  const roll = Math.random();
  if (gameState.wave > 4 && roll > 0.72) return ENEMY_TYPES[1];
  if (roll < 0.34) return ENEMY_TYPES[2];
  return ENEMY_TYPES[0];
}

function createEnemy(template, x, y, overrides = {}) {
  const hp = overrides.hp ?? template.hp + gameState.wave * 0.25;
  return {
    x,
    y,
    hp,
    maxHp: overrides.maxHp ?? hp,
    speed: overrides.speed ?? template.speed,
    size: overrides.size ?? template.size,
    score: overrides.score ?? template.score,
    tint: overrides.tint ?? template.tint,
    accent: overrides.accent ?? template.accent,
    wobble: overrides.wobble ?? Math.random() * Math.PI * 2,
    wobbleSpeed: overrides.wobbleSpeed ?? random(2.4, 4.8),
    contactDamage: overrides.contactDamage ?? template.contactDamage ?? 10,
    isBoss: overrides.isBoss ?? false,
    summonCooldown: overrides.summonCooldown ?? 0,
    phase: overrides.phase ?? Math.random() * Math.PI * 2,
    name: overrides.name ?? template.name,
  };
}

function getSpawnPoint() {
  const edge = Math.floor(Math.random() * 4);

  if (edge === 0) return { x: random(0, WIDTH), y: -40 };
  if (edge === 1) return { x: WIDTH + 40, y: random(0, HEIGHT) };
  if (edge === 2) return { x: random(0, WIDTH), y: HEIGHT + 40 };
  return { x: -40, y: random(0, HEIGHT) };
}

function showBanner(text, subtext, accent = "#ffffff") {
  gameState.bannerText = text;
  gameState.bannerSubtext = subtext;
  gameState.bannerAccent = accent;
  gameState.bannerTimer = 1.8;
}

function getCurrentAccent() {
  return CHARACTERS[gameState.activeCharacterId]?.accent || "#ffffff";
}

function getProjectileSize(kind) {
  if (kind === "dot") return 6;
  if (kind === "bunny") return 9;
  if (kind === "burger") return 11;
  if (kind === "disc") return 10;
  return 10;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function random(min, max) {
  return Math.random() * (max - min) + min;
}\
