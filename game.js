const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const leftScoreEl = document.getElementById("left-score");
const rightScoreEl = document.getElementById("right-score");

const paddle = {
  width: 16,
  height: 100,
  speed: 6,
};

const leftPaddle = {
  x: 24,
  y: canvas.height / 2 - paddle.height / 2,
  score: 0,
  velocity: 0,
};

const rightPaddle = {
  x: canvas.width - paddle.width - 24,
  y: canvas.height / 2 - paddle.height / 2,
  score: 0,
  velocity: 0,
};

const skullBall = {
  x: canvas.width / 2,
  y: canvas.height / 2,
  radius: 26,
  speed: 6,
  velocityX: 0,
  velocityY: 0,
  served: false,
};

const keys = new Set();

function resetBall(direction = 1) {
  skullBall.x = canvas.width / 2;
  skullBall.y = canvas.height / 2;
  skullBall.velocityX = 0;
  skullBall.velocityY = 0;
  skullBall.speed = 6;
  skullBall.served = false;
  skullBall.serveDirection = direction;
}

function serveBall() {
  const angle = (Math.random() * Math.PI) / 3 - Math.PI / 6;
  skullBall.velocityX = skullBall.speed * skullBall.serveDirection * Math.cos(angle);
  skullBall.velocityY = skullBall.speed * Math.sin(angle);
  skullBall.served = true;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function drawPaddle({ x, y }) {
  ctx.fillStyle = "#f7f2ff";
  ctx.fillRect(x, y, paddle.width, paddle.height);
}

function drawSkullBall() {
  const gradient = ctx.createLinearGradient(
    skullBall.x - skullBall.radius,
    skullBall.y - skullBall.radius,
    skullBall.x + skullBall.radius,
    skullBall.y + skullBall.radius
  );
  gradient.addColorStop(0, "#ff4d4d");
  gradient.addColorStop(0.2, "#ff9f1a");
  gradient.addColorStop(0.4, "#ffee55");
  gradient.addColorStop(0.6, "#3cff8c");
  gradient.addColorStop(0.8, "#4d9cff");
  gradient.addColorStop(1, "#b84dff");

  ctx.save();
  ctx.translate(skullBall.x, skullBall.y);

  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(0, -4, skullBall.radius, Math.PI, 0, false);
  ctx.lineTo(skullBall.radius, skullBall.radius * 0.55);
  ctx.quadraticCurveTo(0, skullBall.radius * 1.2, -skullBall.radius, skullBall.radius * 0.55);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "rgba(10, 6, 18, 0.8)";
  ctx.beginPath();
  ctx.arc(-10, -6, 5.5, 0, Math.PI * 2);
  ctx.arc(10, -6, 5.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-4, 4);
  ctx.lineTo(0, 12);
  ctx.lineTo(4, 4);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(10, 6, 18, 0.75)";
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 6, 18);
    ctx.lineTo(i * 6, 26);
    ctx.stroke();
  }

  ctx.restore();
}

function drawCenterLine() {
  ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
  ctx.setLineDash([12, 12]);
  ctx.beginPath();
  ctx.moveTo(canvas.width / 2, 20);
  ctx.lineTo(canvas.width / 2, canvas.height - 20);
  ctx.stroke();
  ctx.setLineDash([]);
}

function updatePaddles() {
  leftPaddle.velocity = 0;
  rightPaddle.velocity = 0;

  if (keys.has("w")) {
    leftPaddle.velocity = -paddle.speed;
  }
  if (keys.has("s")) {
    leftPaddle.velocity = paddle.speed;
  }
  if (keys.has("ArrowUp")) {
    rightPaddle.velocity = -paddle.speed;
  }
  if (keys.has("ArrowDown")) {
    rightPaddle.velocity = paddle.speed;
  }

  leftPaddle.y = clamp(leftPaddle.y + leftPaddle.velocity, 18, canvas.height - paddle.height - 18);
  rightPaddle.y = clamp(rightPaddle.y + rightPaddle.velocity, 18, canvas.height - paddle.height - 18);
}

function updateBall() {
  if (!skullBall.served) {
    return;
  }

  skullBall.x += skullBall.velocityX;
  skullBall.y += skullBall.velocityY;

  if (skullBall.y - skullBall.radius <= 14 || skullBall.y + skullBall.radius >= canvas.height - 14) {
    skullBall.velocityY *= -1;
  }

  const leftHit =
    skullBall.x - skullBall.radius <= leftPaddle.x + paddle.width &&
    skullBall.y >= leftPaddle.y &&
    skullBall.y <= leftPaddle.y + paddle.height;

  if (leftHit && skullBall.velocityX < 0) {
    const collidePoint = skullBall.y - (leftPaddle.y + paddle.height / 2);
    const normalized = collidePoint / (paddle.height / 2);
    const bounceAngle = (Math.PI / 4) * normalized;
    skullBall.velocityX = skullBall.speed * Math.cos(bounceAngle);
    skullBall.velocityY = skullBall.speed * Math.sin(bounceAngle);
    skullBall.speed += 0.25;
  }

  const rightHit =
    skullBall.x + skullBall.radius >= rightPaddle.x &&
    skullBall.y >= rightPaddle.y &&
    skullBall.y <= rightPaddle.y + paddle.height;

  if (rightHit && skullBall.velocityX > 0) {
    const collidePoint = skullBall.y - (rightPaddle.y + paddle.height / 2);
    const normalized = collidePoint / (paddle.height / 2);
    const bounceAngle = (Math.PI / 4) * normalized;
    skullBall.velocityX = -skullBall.speed * Math.cos(bounceAngle);
    skullBall.velocityY = skullBall.speed * Math.sin(bounceAngle);
    skullBall.speed += 0.25;
  }

  if (skullBall.x + skullBall.radius < 0) {
    rightPaddle.score += 1;
    rightScoreEl.textContent = rightPaddle.score;
    resetBall(-1);
  }

  if (skullBall.x - skullBall.radius > canvas.width) {
    leftPaddle.score += 1;
    leftScoreEl.textContent = leftPaddle.score;
    resetBall(1);
  }
}

function drawServeText() {
  if (!skullBall.served) {
    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    ctx.font = "18px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Press Space to serve", canvas.width / 2, canvas.height - 40);
  }
}

function gameLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawCenterLine();
  drawPaddle(leftPaddle);
  drawPaddle(rightPaddle);
  drawSkullBall();
  drawServeText();

  updatePaddles();
  updateBall();

  requestAnimationFrame(gameLoop);
}

window.addEventListener("keydown", (event) => {
  keys.add(event.key);
  if (event.key === " " && !skullBall.served) {
    serveBall();
  }
});

window.addEventListener("keyup", (event) => {
  keys.delete(event.key);
});

resetBall(1);
gameLoop();
