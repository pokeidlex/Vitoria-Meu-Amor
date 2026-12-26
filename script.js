
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const W = 360;
const H = 520;

let score = 0;
let objects = [];
let particles = [];
let running = true;
let lastTime = 0;
let spawnTimer = 0;
let elapsed = 0;

const player = {
  x: 160,
  y: 440,
  w: 32,
  h: 40,
  speed: 250,
  movingLeft: false,
  movingRight: false,
  invincible: 0
};

const keys = {};
const stars = Array.from({length:45}, () => ({
  x: Math.random()*W,
  y: Math.random()*H,
  size: Math.random() > .7 ? 3 : 2
}));

function rect(x,y,w,h,color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x),Math.round(y),w,h);
}

// Cenário pixel art
function drawBackground() {
  ctx.fillStyle = "#24183f";
  ctx.fillRect(0,0,W,H);

  // Céu estrelado
  stars.forEach((s,i) => {
    ctx.fillStyle =
      Math.sin(elapsed*2+i) > .5 ? "#fff0c8" : "#a58bbf";
    ctx.fillRect(s.x,s.y,s.size,s.size);
  });

  // Lua
  ctx.fillStyle = "#ffe5a5";
  ctx.fillRect(270,45,30,30);
  ctx.fillRect(264,51,42,18);
  rect(282,39,18,6,"#ffe5a5");

  // Montanhas
  rect(0,330,70,80,"#493461");
  rect(40,300,70,110,"#493461");
  rect(120,340,90,70,"#38274f");
  rect(240,310,80,100,"#493461");
  rect(300,340,60,70,"#38274f");

  // Chão
  rect(0,475,W,45,"#285c48");
  rect(0,475,W,6,"#8cc77d");

  for(let i=0;i<18;i++) {
    rect(i*23,490+(i%2)*10,5,5,"#a1d38b");
  }

  // Graminhas
  rect(35,465,5,10,"#a4d88c");
  rect(180,465,5,10,"#a4d88c");
  rect(310,465,5,10,"#a4d88c");
}

// Personagem da Vitória
function drawPlayer() {
  const x = player.x;
  const y = player.y;

  ctx.save();

  if(player.invincible > 0 &&
     Math.floor(elapsed*15)%2===0) {
    ctx.globalAlpha = .4;
  }

  // Cabelo
  rect(x+5,y,22,10,"#54243c");
  rect(x+2,y+7,28,9,"#54243c");

  // Rosto
  rect(x+7,y+8,18,16,"#ffc99f");
  rect(x+10,y+14,3,3,"#35203a");
  rect(x+20,y+14,3,3,"#35203a");

  // Corpo
  rect(x+6,y+25,21,12,"#f47da9");
  rect(x+12,y+28,9,5,"#fff0dc");

  // Pernas animadas
  const leg = Math.sin(elapsed*12)*3;
  rect(x+8,y+37,6,7+leg,"#f4c9aa");
  rect(x+21,y+37,6,7-leg,"#f4c9aa");

  ctx.restore();
}

// Objetos pixelados
function drawHeart(x,y) {
  const c = "#ff4e91";
  rect(x+5,y,10,5,c);
  rect(x+20,y,10,5,c);
  rect(x,y+5,35,10,c);
  rect(x+5,y+15,25,5,c);
  rect(x+10,y+20,15,5,c);
  rect(x+15,y+25,5,5,c);
  rect(x+7,y+5,5,5,"#ffc0d9");
}

function drawRock(x,y) {
  rect(x+7,y,16,5,"#aaa3bb");
  rect(x,y+5,30,15,"#817c99");
  rect(x+5,y+20,20,5,"#aaa3bb");
  rect(x+5,y+8,5,5,"#d3c8da");
}

function drawBomb(x,y) {
  rect(x+10,y,10,5,"#ffcb78");
  rect(x+7,y+5,18,5,"#252438");
  rect(x,y+10,30,20,"#252438");
  rect(x+5,y+30,20,5,"#252438");
  rect(x+5,y+15,5,5,"#77718a");
}

// Criar objetos que caem
function spawnObject() {
  let type;

  if(score < 3 && Math.random() < .40) {
    type = "heart";
  } else {
    type = Math.random() < .5 ? "rock" : "bomb";
  }

  objects.push({
    x: 10+Math.random()*(W-50),
    y: -40,
    type,
    speed: 135+Math.random()*85,
    size: 32
  });
}

// Partículas da coleta
function burst(x,y) {
  for(let i=0;i<12;i++) {
    particles.push({
      x:x+15,
      y:y+15,
      vx:(Math.random()-.5)*180,
      vy:(Math.random()-.5)*180,
      life:.6
    });
  }
}

function updateParticles(dt) {
  particles.forEach(p => {
    p.x += p.vx*dt;
    p.y += p.vy*dt;
    p.life -= dt;
  });

  particles = particles.filter(p=>p.life>0);

  particles.forEach(p=>{
    ctx.globalAlpha=Math.max(0,p.life/.6);
    rect(p.x,p.y,4,4,"#ffb5d2");
  });

  ctx.globalAlpha=1;
}

function collide(a,b) {
  return a.x < b.x+b.size &&
         a.x+a.w > b.x &&
         a.y < b.y+b.size &&
         a.y+a.h > b.y;
}

function update(dt) {
  if(!running) return;

  elapsed += dt;

  if(player.movingLeft) player.x -= player.speed*dt;
  if(player.movingRight) player.x += player.speed*dt;

  player.x = Math.max(0,Math.min(W-player.w,player.x));

  if(player.invincible>0) {
    player.invincible -= dt;
  }

  spawnTimer += dt;

  if(spawnTimer > .65) {
    spawnObject();
    spawnTimer = 0;
  }

  objects.forEach(o=>{
    o.y += o.speed*dt;

    if(collide(player,o)) {
      if(o.type==="heart") {
        score++;
        document.getElementById("score").textContent=score;
        burst(o.x,o.y);
        o.remove=true;

        if(score>=3) {
          setTimeout(winGame,450);
        }
      } else if(player.invincible<=0) {
        player.invincible=1;
        o.remove=true;
      }
    }

    if(o.y>H+40) o.remove=true;
  });

  objects=objects.filter(o=>!o.remove);
}

function draw() {
  drawBackground();

  objects.forEach(o=>{
    if(o.type==="heart") drawHeart(o.x,o.y);
    if(o.type==="rock") drawRock(o.x,o.y);
    if(o.type==="bomb") drawBomb(o.x,o.y);
  });

  drawPlayer();
  updateParticles(0);
}

function loop(time) {
  const dt = Math.min((time-lastTime)/1000 || 0,.04);
  lastTime=time;

  update(dt);
  draw();

  requestAnimationFrame(loop);
}

// Vitória venceu!
function winGame() {
  if(!running) return;

  running=false;

  document.getElementById("surpriseButton")
    .classList.remove("hidden");
}

document.getElementById("openSurprise")
  .addEventListener("click",()=>{
    document.getElementById("surpriseButton")
      .classList.add("hidden");

    document.getElementById("loveLetter")
      .classList.remove("hidden");
  });

// Controles de teclado
document.addEventListener("keydown",e=>{
  if(e.key==="ArrowLeft" || e.key==="a") {
    player.movingLeft=true;
    e.preventDefault();
  }

  if(e.key==="ArrowRight" || e.key==="d") {
    player.movingRight=true;
    e.preventDefault();
  }
});

document.addEventListener("keyup",e=>{
  if(e.key==="ArrowLeft" || e.key==="a")
    player.movingLeft=false;

  if(e.key==="ArrowRight" || e.key==="d")
    player.movingRight=false;
});

// Controles de celular: segurar a seta
function control(id,direction) {
  const btn=document.getElementById(id);

  btn.addEventListener("pointerdown",e=>{
    e.preventDefault();
    player[direction]=true;
  });

  ["pointerup","pointerleave","pointercancel"].forEach(event=>{
    btn.addEventListener(event,()=>{
      player[direction]=false;
    });
  });
}

control("left","movingLeft");
control("right","movingRight");

// Música original simples
let audio=null;
let musicOn=false;
let musicTimer=null;
let musicNote=0;

const melody=[261.63,329.63,392,329.63,293.66,349.23,440,392];

function playNote() {
  if(!audio || !musicOn) return;

  const oscillator=audio.createOscillator();
  const gain=audio.createGain();

  oscillator.type="sine";
  oscillator.frequency.value=melody[musicNote%melody.length];

  gain.gain.setValueAtTime(.0001,audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(.045,audio.currentTime+.1);
  gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.65);

  oscillator.connect(gain);
  gain.connect(audio.destination);

  oscillator.start();
  oscillator.stop(audio.currentTime+.7);

  musicNote++;
}

document.getElementById("music").addEventListener("click",async()=>{
  if(!audio) {
    audio=new (window.AudioContext||window.webkitAudioContext)();
  }

  if(audio.state==="suspended") await audio.resume();

  musicOn=!musicOn;

  if(musicOn) {
    playNote();
    musicTimer=setInterval(playNote,650);
    document.getElementById("music").textContent="♫ DESLIGAR MÚSICA";
  } else {
    clearInterval(musicTimer);
    document.getElementById("music").textContent="♫ LIGAR MÚSICA";
  }
});

// Começar diretamente no jogo
requestAnimationFrame(loop);
