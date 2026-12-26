// =====================================
// ELEMENTOS
// =====================================

const startScreen = document.getElementById("startScreen");
const gameScreen = document.getElementById("gameScreen");
const letterScreen = document.getElementById("letterScreen");

const yesButton = document.getElementById("yesButton");
const noButton = document.getElementById("noButton");

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreElement = document.getElementById("score");
const winMessage = document.getElementById("winMessage");
const surpriseButton = document.getElementById("surpriseButton");

const leftButton = document.getElementById("leftButton");
const rightButton = document.getElementById("rightButton");
const musicButton = document.getElementById("musicButton");

// =====================================
// ESTADO DO JOGO
// =====================================

let running = false;
let finished = false;
let score = 0;

let lastTime = 0;
let spawnTimer = 0;
let winningTimer = null;

const keys = {
  left: false,
  right: false
};

const player = {
  x: 180,
  y: 455,
  width: 28,
  height: 38,
  speed: 245,
  invincible: 0
};

let objects = [];
let particles = [];

const stars = Array.from({ length: 55 }, () => ({
  x: Math.random() * canvas.width,
  y: Math.random() * canvas.height,
  size: Math.random() * 2 + 1,
  phase: Math.random() * 6
}));

// =====================================
// TELA INICIAL
// =====================================

yesButton.addEventListener("click", () => {
  startScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");

  running = true;
  lastTime = performance.now();

  requestAnimationFrame(gameLoop);
});

noButton.addEventListener("click", () => {
  location.reload();
});

// =====================================
// CONTROLES DO TECLADO
// =====================================

document.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") {
    keys.left = true;
    event.preventDefault();
  }

  if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") {
    keys.right = true;
    event.preventDefault();
  }
});

document.addEventListener("keyup", (event) => {
  if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") {
    keys.left = false;
  }

  if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") {
    keys.right = false;
  }
});

// =====================================
// CONTROLES DO CELULAR
// =====================================

function setupControl(button, direction) {
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    keys[direction] = true;
    button.setPointerCapture(event.pointerId);
  });

  button.addEventListener("pointerup", () => {
    keys[direction] = false;
  });

  button.addEventListener("pointercancel", () => {
    keys[direction] = false;
  });

  button.addEventListener("lostpointercapture", () => {
    keys[direction] = false;
  });
}

setupControl(leftButton, "left");
setupControl(rightButton, "right");

// =====================================
// DESENHO DO CENÁRIO
// =====================================

function drawBackground(time) {
  const gradient = ctx.createLinearGradient(0, 0, 0, 520);

  gradient.addColorStop(0, "#171a43");
  gradient.addColorStop(0.55, "#493064");
  gradient.addColorStop(1, "#9c527f");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 360, 520);

  // Estrelas piscando
  stars.forEach((star) => {
    const brightness = 0.4 + Math.abs(Math.sin(time / 700 + star.phase)) * 0.6;

    ctx.globalAlpha = brightness;
    ctx.fillStyle = "#fff3d9";
    ctx.fillRect(star.x, star.y, star.size, star.size);
  });

  ctx.globalAlpha = 1;

  // Lua
  ctx.fillStyle = "#fff0c5";
  ctx.fillRect(275, 55, 30, 30);
  ctx.fillRect(267, 63, 46, 14);

  ctx.fillStyle = "#493064";
  ctx.fillRect(286, 49, 25, 25);

  // Nuvens
  drawCloud(35, 105);
  drawCloud(190, 155);

  // Chão
  ctx.fillStyle = "#34204b";
  ctx.fillRect(0, 490, 360, 30);

  ctx.fillStyle = "#67406d";
  ctx.fillRect(0, 490, 360, 5);

  for (let x = 0; x < 360; x += 25) {
    ctx.fillStyle = "#4b2b5d";
    ctx.fillRect(x, 505, 12, 3);
  }
}

function drawCloud(x, y) {
  ctx.fillStyle = "#a68ab9";
  ctx.fillRect(x, y, 42, 10);
  ctx.fillRect(x + 8, y - 8, 25, 18);
  ctx.fillRect(x + 30, y - 3, 15, 13);
}

// =====================================
// PERSONAGEM VITÓRIA
// =====================================

function drawPlayer(time) {
  ctx.save();

  if (player.invincible > 0 && Math.floor(time / 100) % 2 === 0) {
    ctx.globalAlpha = 0.35;
  }

  const x = Math.round(player.x);
  const y = Math.round(player.y);

  // Cabelo
  ctx.fillStyle = "#542b36";
  ctx.fillRect(x - 4, y - 5, 36, 13);
  ctx.fillRect(x - 4, y + 2, 8, 24);
  ctx.fillRect(x + 24, y + 2, 8, 24);

  // Rosto
  ctx.fillStyle = "#f4bb9b";
  ctx.fillRect(x + 3, y + 5, 22, 19);

  // Olhos
  ctx.fillStyle = "#38202a";
  ctx.fillRect(x + 8, y + 12, 3, 3);
  ctx.fillRect(x + 19, y + 12, 3, 3);

  // Sorriso
  ctx.fillRect(x + 12, y + 19, 7, 2);

  // Vestido
  ctx.fillStyle = "#ff73ad";
  ctx.fillRect(x + 2, y + 25, 24, 12);
  ctx.fillRect(x - 2, y + 29, 32, 7);

  // Braços
  ctx.fillStyle = "#f4bb9b";
  ctx.fillRect(x - 5, y + 26, 6, 10);
  ctx.fillRect(x + 27, y + 26, 6, 10);

  // Pernas
  ctx.fillStyle = "#f4bb9b";
  ctx.fillRect(x + 5, y + 36, 6, 5);
  ctx.fillRect(x + 18, y + 36, 6, 5);

  // Sapatos
  ctx.fillStyle = "#65345f";
  ctx.fillRect(x + 3, y + 40, 10, 4);
  ctx.fillRect(x + 17, y + 40, 10, 4);

  // Laço
  ctx.fillStyle = "#ffb8dd";
  ctx.fillRect(x + 22, y - 6, 8, 6);
  ctx.fillRect(x + 26, y - 9, 5, 5);

  ctx.restore();
}

// =====================================
// OBJETOS QUE CAEM
// =====================================

function spawnObject() {
  const roll = Math.random();

  let type;

  if (roll < 0.48) {
    type = "heart";
  } else if (roll < 0.76) {
    type = "rock";
  } else {
    type = "bomb";
  }

  objects.push({
    x: 18 + Math.random() * 324,
    y: -25,
    size: type === "heart" ? 24 : 27,
    speed: 115 + Math.random() * 85,
    type,
    rotation: 0
  });
}

function drawHeart(x, y, size) {
  ctx.fillStyle = "#ff4e9b";

  ctx.fillRect(x + 5, y, 7, 7);
  ctx.fillRect(x + 16, y, 7, 7);
  ctx.fillRect(x, y + 6, 28, 7);
  ctx.fillRect(x + 4, y + 13, 20, 6);
  ctx.fillRect(x + 8, y + 19, 12, 6);
  ctx.fillRect(x + 12, y + 25, 4, 5);

  ctx.fillStyle = "#ffb0d3";
  ctx.fillRect(x + 5, y + 4, 5, 4);
}

function drawRock(x, y) {
  ctx.fillStyle = "#9696b1";
  ctx.fillRect(x + 5, y, 16, 7);
  ctx.fillRect(x, y + 7, 27, 14);
  ctx.fillRect(x + 5, y + 21, 18, 5);

  ctx.fillStyle = "#c4c3d1";
  ctx.fillRect(x + 7, y + 5, 6, 5);
}

function drawBomb(x, y, time) {
  ctx.fillStyle = "#282433";
  ctx.fillRect(x + 4, y + 7, 20, 20);
  ctx.fillRect(x, y + 12, 28, 11);

  ctx.fillStyle = "#f7a84a";
  ctx.fillRect(x + 11, y + 1, 8, 8);

  if (Math.floor(time / 130) % 2 === 0) {
    ctx.fillStyle = "#fff2a6";
    ctx.fillRect(x + 19, y, 5, 5);
  }

  ctx.fillStyle = "#ff6a47";
  ctx.fillRect(x + 7, y + 12, 5, 5);
}

function drawObjects(time) {
  objects.forEach((object) => {
    if (object.type === "heart") {
      drawHeart(object.x, object.y, object.size);
    }

    if (object.type === "rock") {
      drawRock(object.x, object.y);
    }

    if (object.type === "bomb") {
      drawBomb(object.x, object.y, time);
    }
  });
}

// =====================================
// PARTÍCULAS
// =====================================

function createParticles(x, y, color) {
  for (let i = 0; i < 12; i++) {
    particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 150,
      vy: (Math.random() - 0.8) * 150,
      life: 0.7,
      color
    });
  }
}

function updateParticles(dt) {
  particles.forEach((particle) => {
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.life -= dt;
  });

  particles = particles.filter((particle) => particle.life > 0);
}

function drawParticles() {
  particles.forEach((particle) => {
    ctx.globalAlpha = Math.max(0, particle.life / 0.7);
    ctx.fillStyle = particle.color;
    ctx.fillRect(particle.x, particle.y, 5, 5);
  });

  ctx.globalAlpha = 1;
}

// =====================================
// COLISÃO
// =====================================

function isColliding(object) {
  const playerLeft = player.x - 2;
  const playerRight = player.x + player.width + 2;
  const playerTop = player.y;
  const playerBottom = player.y + player.height;

  const objectLeft = object.x;
  const objectRight = object.x + object.size;
  const objectTop = object.y;
  const objectBottom = object.y + object.size;

  return (
    playerLeft < objectRight &&
    playerRight > objectLeft &&
    playerTop < objectBottom &&
    playerBottom > objectTop
  );
}

// =====================================
// ATUALIZAÇÃO DO JOGO
// =====================================

function update(dt) {
  if (keys.left) {
    player.x -= player.speed * dt;
  }

  if (keys.right) {
    player.x += player.speed * dt;
  }

  player.x = Math.max(5, Math.min(327, player.x));

  if (player.invincible > 0) {
    player.invincible -= dt;
  }

  spawnTimer += dt;

  if (spawnTimer >= 0.85) {
    spawnObject();
    spawnTimer = 0;
  }

  objects.forEach((object) => {
    object.y += object.speed * dt;

    if (isColliding(object)) {
      if (object.type === "heart") {
        score++;
        scoreElement.textContent = `${Math.min(score, 3)} / 3`;

        createParticles(object.x + 12, object.y + 12, "#ff7eb7");
        object.remove = true;

        if (score >= 3) {
          finishGame();
        }
      } else {
        if (player.invincible <= 0) {
          player.invincible = 1;
          createParticles(player.x + 14, player.y + 15, "#d4d0e9");
        }

        object.remove = true;
      }
    }

    if (object.y > 540) {
      object.remove = true;
    }
  });

  objects = objects.filter((object) => !object.remove);

  updateParticles(dt);
}

// =====================================
// FINAL DO JOGO
// =====================================

function finishGame() {
  if (finished) return;

  finished = true;
  running = false;

  keys.left = false;
  keys.right = false;

  winningTimer = setTimeout(() => {
    winMessage.classList.remove("hidden");
  }, 450);
}

surpriseButton.addEventListener("click", () => {
  winMessage.classList.add("hidden");
  gameScreen.classList.add("hidden");
  letterScreen.classList.remove("hidden");

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
});

// =====================================
// DESENHO PRINCIPAL
// =====================================

function draw(time) {
  drawBackground(time);
  drawObjects(time);
  drawParticles();
  drawPlayer(time);
}

// =====================================
// LOOP DO JOGO
// =====================================

function gameLoop(time) {
  if (!running) return;

  const dt = Math.min((time - lastTime) / 1000, 0.035);
  lastTime = time;

  update(dt);
  draw(time);

  if (running) {
    requestAnimationFrame(gameLoop);
  }
}

// =====================================
// MÚSICA
// =====================================

let audioContext = null;
let musicInterval = null;
let musicPlaying = false;
let noteIndex = 0;

const melody = [
  523.25, 659.25, 783.99, 659.25,
  587.33, 698.46, 783.99, 698.46,
  523.25, 659.25, 880.00, 783.99
];

function playNote(frequency) {
  if (!audioContext) return;

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = "sine";
  oscillator.frequency.value = frequency;

  gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(
    0.07,
    audioContext.currentTime + 0.05
  );
  gain.gain.exponentialRampToValueAtTime(
    0.0001,
    audioContext.currentTime + 0.5
  );

  oscillator.connect(gain);
  gain.connect(audioContext.destination);

  oscillator.start();
  oscillator.stop(audioContext.currentTime + 0.55);
}

function startMusic() {
  if (musicPlaying) return;

  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) {
    musicButton.textContent = "MÚSICA INDISPONÍVEL";
    return;
  }

  audioContext = audioContext || new AudioContextClass();
  audioContext.resume();

  musicPlaying = true;
  musicButton.textContent = "♫ DESLIGAR MÚSICA";

  playNote(melody[noteIndex]);
  noteIndex = (noteIndex + 1) % melody.length;

  musicInterval = setInterval(() => {
    playNote(melody[noteIndex]);
    noteIndex = (noteIndex + 1) % melody.length;
  }, 420);
}

function stopMusic() {
  musicPlaying = false;
  clearInterval(musicInterval);
  musicButton.textContent = "♫ LIGAR MÚSICA";
}

musicButton.addEventListener("click", () => {
  if (musicPlaying) {
    stopMusic();
  } else {
    startMusic();
  }
});
