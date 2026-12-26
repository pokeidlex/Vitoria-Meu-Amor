
let x = 10;
let y = 75;
let score = 0;
let collected = [];
let audioContext = null;
let musicTimer = null;
let musicOn = false;

const positions = [
  [25,75],
  [48,55],
  [75,75],
  [25,25],
  [65,30]
];

function show(id) {
  document.querySelectorAll('.screen').forEach(s => {
    s.classList.remove('active');
  });
  document.getElementById(id).classList.add('active');
}

function startGame() {
  x = 10;
  y = 75;
  score = 0;
  collected = [];

  document.getElementById('score').textContent = 0;
  document.getElementById('player').style.left = x + '%';
  document.getElementById('player').style.top = y + '%';

  createHearts();
  show('gameScreen');
}

function createHearts() {
  const container = document.getElementById('hearts');
  container.innerHTML = '';

  positions.forEach((pos,i) => {
    const heart = document.createElement('span');
    heart.className = 'heart-item';
    heart.textContent = '❤️';
    heart.style.left = pos[0] + '%';
    heart.style.top = pos[1] + '%';
    heart.id = 'heart' + i;
    container.appendChild(heart);
  });
}

function move(direction) {
  if (!document.getElementById('gameScreen').classList.contains('active')) return;

  const step = 5;

  if (direction === 'up') y -= step;
  if (direction === 'down') y += step;
  if (direction === 'left') x -= step;
  if (direction === 'right') x += step;

  x = Math.max(3,Math.min(92,x));
  y = Math.max(3,Math.min(88,y));

  const player = document.getElementById('player');
  player.style.left = x + '%';
  player.style.top = y + '%';

  checkHearts();
}

function checkHearts() {
  positions.forEach((pos,i) => {
    if (collected.includes(i)) return;

    const distance = Math.hypot(x-pos[0],y-pos[1]);

    if (distance < 10) {
      collected.push(i);
      document.getElementById('heart'+i).remove();

      score++;
      document.getElementById('score').textContent = score;

      if (score === 5) {
        setTimeout(() => show('reunion'),700);
      }
    }
  });
}

document.addEventListener('keydown',e => {
  const keys = {
    ArrowUp:'up',
    ArrowDown:'down',
    ArrowLeft:'left',
    ArrowRight:'right',
    w:'up',s:'down',a:'left',d:'right'
  };

  if (keys[e.key]) {
    e.preventDefault();
    move(keys[e.key]);
  }
});

function showFinal() {
  show('final');
}

// Música romântica original gerada pelo navegador
const melody = [261.63,329.63,392,329.63,293.66,349.23,440,349.23];
let note = 0;

function playNote() {
  if (!audioContext || !musicOn) return;

  const oscillator = audioContext.createOscillator();
  const volume = audioContext.createGain();

  oscillator.type = 'sine';
  oscillator.frequency.value = melody[note % melody.length];

  volume.gain.setValueAtTime(0.0001,audioContext.currentTime);
  volume.gain.exponentialRampToValueAtTime(0.06,audioContext.currentTime+0.1);
  volume.gain.exponentialRampToValueAtTime(0.0001,audioContext.currentTime+0.8);

  oscillator.connect(volume);
  volume.connect(audioContext.destination);

  oscillator.start();
  oscillator.stop(audioContext.currentTime+0.9);

  note++;
}

document.getElementById('music').addEventListener('click',async () => {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }

  if (audioContext.state === 'suspended') {
    await audioContext.resume();
  }

  musicOn = !musicOn;

  if (musicOn) {
    playNote();
    musicTimer = setInterval(playNote,650);
    document.getElementById('music').textContent = '♫ DESLIGAR MÚSICA';
  } else {
    clearInterval(musicTimer);
    document.getElementById('music').textContent = '♫ LIGAR MÚSICA';
  }
});
