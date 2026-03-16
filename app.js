const video = document.getElementById('inputVideo');
const canvas = document.getElementById('outputCanvas');
const ctx = canvas.getContext('2d');
const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const statusEl = document.getElementById('status');
const countEl = document.getElementById('fingerCount');
const labelEl = document.getElementById('fingerLabel');

let stream = null;
let hands = null;
let animId = null;

const TIPS = [4, 8, 12, 16, 20];
const JOINTS = [3, 6, 10, 14, 18];

function distancia(a, b) {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

function contarDedos(landmarks) {
  let count = 0;

  const wrist = landmarks[0];
  const thumbTip = landmarks[4];
  const thumbBase = landmarks[2];
  const indexMcp = landmarks[5];

  const thumbExtended = distancia(thumbTip, indexMcp) > distancia(thumbBase, indexMcp) * 0.9;
  if (thumbExtended) count++;

  const handSize = distancia(wrist, indexMcp);
  const threshold = handSize * 0.15;

  for (let i = 1; i < TIPS.length; i++) {
    const tip = landmarks[TIPS[i]];
    const joint = landmarks[JOINTS[i]];
    if ((joint.y - tip.y) > threshold) count++;
  }

  return count;
}

function textoLabel(n) {
  if (n === 0) return 'ningún dedo levantado';
  if (n === 1) return '1 dedo levantado';
  return `${n} dedos levantados`;
}

function onResults(results) {
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
    const landmarks = results.multiHandLandmarks[0];

    drawConnectors(ctx, landmarks, Hands.HAND_CONNECTIONS, {
      color: '#b0aba3',
      lineWidth: 1.5
    });
    drawLandmarks(ctx, landmarks, {
      color: '#1a1917',
      fillColor: '#ffffff',
      lineWidth: 1,
      radius: 3
    });

    const n = contarDedos(landmarks);
    countEl.textContent = n;
    labelEl.textContent = textoLabel(n);
  } else {
    countEl.textContent = '—';
    labelEl.textContent = '';
  }
}

async function iniciarCamara() {
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user' }
    });
    video.srcObject = stream;
    video.playsInline = true;
    video.muted = true;
    await video.play();

    statusEl.textContent = 'Cargando modelo…';

    hands = new Hands({
      locateFile: (file) =>
        `https://unpkg.com/@mediapipe/hands@0.4.1646424915/${file}`
    });

    hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 0,
      minDetectionConfidence: 0.7,
      minTrackingConfidence: 0.6
    });

    hands.onResults(onResults);

    statusEl.textContent = 'Detectando…';
    startBtn.disabled = true;
    stopBtn.disabled = false;

    async function loop() {
      await hands.send({ image: video });
      animId = requestAnimationFrame(loop);
    }
    loop();

  } catch (err) {
    statusEl.textContent = 'Error: ' + err.message;
  }
}

function detenerCamara() {
  if (animId) cancelAnimationFrame(animId);
  if (stream) stream.getTracks().forEach(t => t.stop());
  if (hands) hands.close();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  countEl.textContent = '—';
  labelEl.textContent = '';
  statusEl.textContent = 'Listo';
  startBtn.disabled = false;
  stopBtn.disabled = true;
}

startBtn.addEventListener('click', iniciarCamara);
stopBtn.addEventListener('click', detenerCamara);
