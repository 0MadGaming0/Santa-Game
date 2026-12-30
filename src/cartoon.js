import { clamp, easeInOutCubic, easeOutCubic, lerp } from './rules.js';

const INK = '#181c36';

function roundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawSpeedLines(ctx, w, h, time, color = 'rgba(255, 224, 130, 0.25)', count = 18) {
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2 + Math.sin(time * 8 + i) * 0.04;
    const inner = 190 + ((i * 37 + time * 260) % 90);
    const outer = 680 + (i % 3) * 80;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
    ctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSteam(ctx, x, y, time, count = 4) {
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i += 1) {
    const phase = (time * 1.4 + i * 0.45) % 1;
    const sx = x + (i - (count - 1) / 2) * 11 + Math.sin(time * 4 + i * 1.9) * 5;
    const sy = y - phase * 42;
    ctx.strokeStyle = `rgba(255, 250, 240, ${(1 - phase) * 0.55})`;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(sx, sy + 12);
    ctx.quadraticCurveTo(sx + Math.sin(time * 6 + i) * 8, sy + 4, sx - 2, sy - 6);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawCartoonSanta(ctx, x, y, opts = {}) {
  const {
    facing = 1,
    scale = 1,
    time = 0,
    pose = 'standing',
    expression = 'neutral',
    blink = false,
    badge = false,
    hatTipOffset = 0,
    armOverride = null,
    speaking = false,
  } = opts;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const breath = Math.sin(time * 3.1) * 1.6;
  const isSitting = pose === 'sitting' || pose === 'eating' || pose === 'reading' || pose === 'seated';
  const bodyTilt =
    pose === 'devastated' ? 0.16 :
    pose === 'reaching' ? 0.22 :
    pose === 'idea' || pose === 'victory' ? -0.05 :
    pose === 'hurt' ? -0.14 :
    pose === 'eating' ? 0.08 :
    Math.sin(time * 2.4) * 0.02;

  // Arms angles relative to shoulder
  let leftArm = { x: -39, y: 20 };
  let rightArm = { x: 40, y: 20 };
  if (pose === 'reading') {
    leftArm = { x: -12, y: 12 };
    rightArm = { x: 24, y: 10 };
  } else if (pose === 'eating') {
    const bite = (Math.sin(time * 6.5) + 1) * 0.5;
    leftArm = { x: -16, y: 22 };
    rightArm = { x: 22, y: 8 - bite * 14 };
  } else if (pose === 'reaching') {
    leftArm = { x: -34, y: 24 };
    rightArm = { x: 64, y: -10 + Math.sin(time * 12) * 3 };
  } else if (pose === 'devastated') {
    leftArm = { x: -25, y: -22 };
    rightArm = { x: 25, y: -22 };
  } else if (pose === 'idea') {
    leftArm = { x: -40, y: 26 };
    rightArm = { x: 44, y: -44 + Math.sin(time * 10) * 3 };
  } else if (pose === 'jump') {
    leftArm = { x: -42, y: -26 };
    rightArm = { x: 46, y: -38 };
  } else if (pose === 'throwing') {
    leftArm = { x: -36, y: 22 };
    rightArm = { x: 42, y: 36 };
  } else if (pose === 'happy' || pose === 'victory') {
    leftArm = { x: -40, y: -28 + Math.sin(time * 8) * 5 };
    rightArm = { x: 42, y: -32 - Math.sin(time * 8) * 5 };
  } else if (pose === 'hurt') {
    leftArm = { x: -44, y: -12 };
    rightArm = { x: 44, y: -16 };
  } else if (pose === 'flying') {
    leftArm = { x: -30, y: 14 };
    rightArm = { x: 46, y: 6 };
  } else if (pose === 'badge') {
    leftArm = { x: -26, y: 24 };
    rightArm = { x: 18, y: 28 + Math.sin(time * 2) * 2 };
  }
  if (armOverride) {
    if (armOverride.left) leftArm = armOverride.left;
    if (armOverride.right) rightArm = armOverride.right;
  }

  ctx.rotate(bodyTilt);

  // Legs / boots (hidden nicely when seated inside sleigh)
  if (pose !== 'seated' && pose !== 'flying' && pose !== 'throwing') {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    if (isSitting) {
      // Bent seated legs
      roundedRect(ctx, -20, 38, 22, 16, 7);
      ctx.fillStyle = '#c83d47';
      ctx.fill();
      ctx.stroke();
      roundedRect(ctx, 4, 38, 22, 16, 7);
      ctx.fill();
      ctx.stroke();
      // Boots forward
      roundedRect(ctx, -22, 48, 21, 13, 5);
      ctx.fillStyle = '#242942';
      ctx.fill();
      ctx.stroke();
      roundedRect(ctx, 8, 48, 21, 13, 5);
      ctx.fill();
      ctx.stroke();
    } else {
      const legSwing = pose === 'jump' ? 10 : pose === 'reaching' ? Math.sin(time * 14) * 8 : 0;
      // Left leg
      ctx.fillStyle = '#c83d47';
      roundedRect(ctx, -20 - legSwing * 0.4, 36, 15, 25, 6);
      ctx.fill();
      ctx.stroke();
      // Right leg
      roundedRect(ctx, 6 + legSwing * 0.4, 36, 15, 25, 6);
      ctx.fill();
      ctx.stroke();
      // Boots
      ctx.fillStyle = '#242942';
      roundedRect(ctx, -27 - legSwing * 0.4, 54, 24, 13, 5);
      ctx.fill();
      ctx.stroke();
      roundedRect(ctx, 5 + legSwing * 0.4, 54, 25, 13, 5);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Left arm (behind torso)
  ctx.strokeStyle = INK;
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(-21, 6 + breath);
  ctx.lineTo(leftArm.x, leftArm.y + breath);
  ctx.stroke();
  ctx.strokeStyle = '#d84a54';
  ctx.lineWidth = 9.5;
  ctx.beginPath();
  ctx.moveTo(-21, 6 + breath);
  ctx.lineTo(leftArm.x, leftArm.y + breath);
  ctx.stroke();
  // Cuff + mitten
  ctx.fillStyle = '#fff6e8';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(leftArm.x, leftArm.y + breath, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#262d49';
  ctx.beginPath();
  ctx.arc(leftArm.x + (leftArm.x < 0 ? -3 : 3), leftArm.y + breath + 2, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Torso (plump classic Santa coat)
  ctx.fillStyle = '#d84a54';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.ellipse(0, 18 + breath, 31, 31, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Coat highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.beginPath();
  ctx.ellipse(-11, 10 + breath, 10, 16, -0.25, 0, Math.PI * 2);
  ctx.fill();

  // White fur trim down center and bottom
  ctx.fillStyle = '#fff7ed';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  roundedRect(ctx, -6, -4 + breath, 12, 46, 5);
  ctx.fill();
  ctx.stroke();

  // Belt & gold buckle
  ctx.fillStyle = '#222742';
  roundedRect(ctx, -30, 22 + breath, 60, 11, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffc95c';
  roundedRect(ctx, -10, 20 + breath, 20, 15, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#222742';
  ctx.fillRect(-5, 24 + breath, 10, 7);

  // Office badge if worn
  if (badge) {
    ctx.save();
    ctx.translate(15, 8 + breath);
    ctx.rotate(Math.sin(time * 2.5) * 0.08);
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    roundedRect(ctx, -8, -6, 16, 18, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d84a54';
    ctx.fillRect(-6, -4, 12, 4);
    ctx.fillStyle = '#536285';
    ctx.fillRect(-5, 2, 10, 2);
    ctx.fillRect(-5, 6, 7, 2);
    ctx.restore();
  }

  // Right arm (in front)
  ctx.strokeStyle = INK;
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(21, 6 + breath);
  ctx.lineTo(rightArm.x, rightArm.y + breath);
  ctx.stroke();
  ctx.strokeStyle = '#d84a54';
  ctx.lineWidth = 9.5;
  ctx.beginPath();
  ctx.moveTo(21, 6 + breath);
  ctx.lineTo(rightArm.x, rightArm.y + breath);
  ctx.stroke();
  ctx.fillStyle = '#fff6e8';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(rightArm.x, rightArm.y + breath, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#262d49';
  ctx.beginPath();
  ctx.arc(rightArm.x + (rightArm.x > 0 ? 3 : -3), rightArm.y + breath + 1, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head
  const headY = -20 + breath * 0.6;
  ctx.fillStyle = '#f5b890';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(0, headY, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Rosy cheeks
  ctx.fillStyle = 'rgba(232, 93, 93, 0.35)';
  ctx.beginPath();
  ctx.ellipse(-13, headY + 4, 6.5, 4.2, 0, 0, Math.PI * 2);
  ctx.ellipse(13, headY + 4, 6.5, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Fluffy beard
  ctx.fillStyle = '#fff9f1';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-25, headY + 4);
  ctx.quadraticCurveTo(-29, headY + 26, -12, headY + 31);
  ctx.quadraticCurveTo(0, headY + 36, 12, headY + 31);
  ctx.quadraticCurveTo(29, headY + 26, 25, headY + 4);
  ctx.quadraticCurveTo(10, headY + 14, 0, headY + 9);
  ctx.quadraticCurveTo(-10, headY + 14, -25, headY + 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Expressive Mouth (behind mustache)
  const talkOpen = speaking ? Math.abs(Math.sin(time * 16)) * 5 : 0;
  if (expression === 'shocked') {
    ctx.fillStyle = '#6e2334';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, headY + 14, 8, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff8a90';
    ctx.beginPath();
    ctx.ellipse(0, headY + 18, 5, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (expression === 'happy' || expression === 'excited' || expression === 'determined') {
    ctx.fillStyle = '#6e2334';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, headY + 10, expression === 'excited' ? 9.5 : 8, 0.1, Math.PI - 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (expression === 'sad' || expression === 'devastated') {
    ctx.strokeStyle = '#6e2334';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, headY + 20, 7, Math.PI + 0.35, -0.35);
    ctx.stroke();
  } else if (expression === 'hurt') {
    ctx.fillStyle = '#6e2334';
    ctx.beginPath();
    ctx.ellipse(0, headY + 13, 6.5, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (talkOpen > 1.2) {
    ctx.fillStyle = '#6e2334';
    ctx.beginPath();
    ctx.ellipse(0, headY + 12, 6, talkOpen, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mustache
  ctx.fillStyle = '#fff9f1';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, headY + 4);
  ctx.quadraticCurveTo(-11, headY + 1, -18, headY + 8);
  ctx.quadraticCurveTo(-9, headY + 12, 0, headY + 8);
  ctx.quadraticCurveTo(9, headY + 12, 18, headY + 8);
  ctx.quadraticCurveTo(11, headY + 1, 0, headY + 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Nose
  ctx.fillStyle = '#e56f64';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(0, headY + 2, 6.8, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Eyes & eyebrows
  const eyeY = headY - 7;
  if (blink && expression !== 'shocked') {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-14, eyeY);
    ctx.lineTo(-5, eyeY);
    ctx.moveTo(5, eyeY);
    ctx.lineTo(14, eyeY);
    ctx.stroke();
  } else if (expression === 'hurt') {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    [-9, 9].forEach((ex) => {
      ctx.beginPath();
      ctx.moveTo(ex - 4, eyeY - 3);
      ctx.lineTo(ex + 4, eyeY + 3);
      ctx.moveTo(ex + 4, eyeY - 3);
      ctx.lineTo(ex - 4, eyeY + 3);
      ctx.stroke();
    });
  } else {
    const whiteR = expression === 'shocked' ? 6.8 : 4.8;
    const pupilR = expression === 'shocked' ? 2.1 : 2.8;
    [-9.5, 9.5].forEach((ex) => {
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, whiteR, whiteR * 1.08, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(ex + (facing > 0 ? 0.6 : -0.6), eyeY, pupilR, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(ex - 1.2, eyeY - 1.5, 1.1, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // Eyebrows
  ctx.strokeStyle = '#fff9f1';
  ctx.lineWidth = 4.6;
  if (expression === 'shocked') {
    ctx.beginPath();
    ctx.moveTo(-16, eyeY - 12);
    ctx.lineTo(-5, eyeY - 15);
    ctx.moveTo(5, eyeY - 15);
    ctx.lineTo(16, eyeY - 12);
    ctx.stroke();
  } else if (expression === 'sad' || expression === 'devastated') {
    ctx.beginPath();
    ctx.moveTo(-15, eyeY - 6);
    ctx.lineTo(-5, eyeY - 12);
    ctx.moveTo(5, eyeY - 12);
    ctx.lineTo(15, eyeY - 6);
    ctx.stroke();
  } else if (expression === 'determined' || expression === 'excited') {
    ctx.beginPath();
    ctx.moveTo(-15, eyeY - 11);
    ctx.lineTo(-4, eyeY - 7);
    ctx.moveTo(4, eyeY - 7);
    ctx.lineTo(15, eyeY - 11);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-14, eyeY - 9);
    ctx.lineTo(-5, eyeY - 9.5);
    ctx.moveTo(5, eyeY - 9.5);
    ctx.lineTo(14, eyeY - 9);
    ctx.stroke();
  }

  // Sweat drop on shock
  if (expression === 'shocked') {
    ctx.fillStyle = '#8be4ff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(22, headY - 22);
    ctx.quadraticCurveTo(28, headY - 12, 22, headY - 7);
    ctx.quadraticCurveTo(16, headY - 12, 22, headY - 22);
    ctx.fill();
    ctx.stroke();
  }

  // Santa Hat (with floppy physics)
  const flop = Math.sin(time * 3.8) * 3 + hatTipOffset;
  ctx.fillStyle = '#d84a54';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-25, headY - 16);
  ctx.quadraticCurveTo(-18, headY - 49, -28 + flop, headY - 52);
  ctx.quadraticCurveTo(0, headY - 56, 25, headY - 16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hat fur brim
  ctx.fillStyle = '#fff9f1';
  roundedRect(ctx, -28, headY - 22, 56, 12, 6);
  ctx.fill();
  ctx.stroke();

  // Pom-pom
  ctx.beginPath();
  ctx.arc(-28 + flop, headY - 50, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawCartoonElf(ctx, x, y, opts = {}) {
  const { facing = 1, scale = 1, time = 0, walking = false, holdingLetter = false, pointing = false } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const walk = walking ? Math.sin(time * 13) : 0;
  const bob = walking ? Math.abs(Math.sin(time * 13)) * -5 : Math.sin(time * 3) * 1.2;

  // Legs
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.fillStyle = '#1f2b4d';
  roundedRect(ctx, -11 + walk * 7, 30, 10, 22, 4);
  ctx.fill();
  ctx.stroke();
  roundedRect(ctx, 2 - walk * 7, 30, 10, 22, 4);
  ctx.fill();
  ctx.stroke();
  // Pointy corporate shoes
  ctx.fillStyle = '#111629';
  roundedRect(ctx, -11 + walk * 7, 46, 17, 9, 4);
  ctx.fill();
  ctx.stroke();
  roundedRect(ctx, 2 - walk * 7, 46, 17, 9, 4);
  ctx.fill();
  ctx.stroke();

  ctx.translate(0, bob);

  // Sharp corporate suit body
  ctx.fillStyle = '#25355e';
  roundedRect(ctx, -19, -2, 38, 36, 9);
  ctx.fill();
  ctx.stroke();
  // Shirt & red tie
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(-7, -2);
  ctx.lineTo(7, -2);
  ctx.lineTo(0, 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e04856';
  ctx.beginPath();
  ctx.moveTo(-3, -2);
  ctx.lineTo(3, -2);
  ctx.lineTo(5, 19);
  ctx.lineTo(0, 25);
  ctx.lineTo(-5, 19);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Arm holding letter or pointing
  const armX = holdingLetter ? 34 : pointing ? 42 : 24;
  const armY = holdingLetter ? 10 : pointing ? -2 : 18;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(15, 6);
  ctx.lineTo(armX, armY);
  ctx.stroke();
  ctx.strokeStyle = '#25355e';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(15, 6);
  ctx.lineTo(armX, armY);
  ctx.stroke();
  ctx.fillStyle = '#f2c19c';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(armX, armY, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (holdingLetter) {
    ctx.save();
    ctx.translate(armX + 8, armY - 4);
    ctx.rotate(-0.18);
    ctx.fillStyle = '#ff98a8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    roundedRect(ctx, -12, -8, 24, 16, 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-12, -8);
    ctx.lineTo(0, 2);
    ctx.lineTo(12, -8);
    ctx.stroke();
    ctx.restore();
  }

  // Head & pointed ears
  ctx.fillStyle = '#f2c19c';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  // Ears
  ctx.beginPath();
  ctx.moveTo(-19, -22);
  ctx.lineTo(-34, -29);
  ctx.lineTo(-18, -12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(19, -22);
  ctx.lineTo(34, -29);
  ctx.lineTo(18, -12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Face
  ctx.beginPath();
  ctx.arc(0, -19, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Hair swoop
  ctx.fillStyle = '#2d4b44';
  ctx.beginPath();
  ctx.arc(0, -24, 19, Math.PI, 0);
  ctx.lineTo(19, -25);
  ctx.lineTo(4, -31);
  ctx.lineTo(-8, -24);
  ctx.lineTo(-19, -22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Angry glasses + eyes
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(-6, -20, 2.5, 0, Math.PI * 2);
  ctx.arc(7, -20, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1b2238';
  ctx.lineWidth = 2;
  ctx.strokeRect(-12, -25, 11, 9);
  ctx.strokeRect(2, -25, 11, 9);
  // Furrowed angry brows
  ctx.strokeStyle = '#2d4b44';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-13, -29);
  ctx.lineTo(-2, -24);
  ctx.moveTo(2, -24);
  ctx.lineTo(13, -29);
  ctx.stroke();
  // Scowl
  ctx.strokeStyle = '#7a2531';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-6, -9);
  ctx.quadraticCurveTo(0, -14, 7, -9);
  ctx.stroke();

  ctx.restore();
}

export function drawCartoonReindeer(ctx, x, y, opts = {}) {
  const { facing = 1, scale = 1, time = 0, running = false, sad = false, rudolph = false } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const gallop = running ? Math.sin(time * 16) : 0;
  const bounce = running ? Math.abs(Math.cos(time * 16)) * -5 : Math.sin(time * 2.5) * 1.2;
  ctx.translate(0, bounce);

  // Legs
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  const legPairs = [
    { x: -16, angle: gallop * 0.48 },
    { x: -8, angle: -gallop * 0.38 },
    { x: 10, angle: -gallop * 0.48 },
    { x: 17, angle: gallop * 0.38 },
  ];
  legPairs.forEach((leg) => {
    ctx.save();
    ctx.translate(leg.x, 8);
    ctx.rotate(leg.angle);
    ctx.fillStyle = '#8b573b';
    roundedRect(ctx, -3.5, 0, 7, 22, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2c2224';
    ctx.fillRect(-4, 18, 8, 5);
    ctx.restore();
  });

  // Tail
  ctx.fillStyle = '#fff3e2';
  ctx.beginPath();
  ctx.ellipse(-26, -2, 6, 4.5, -0.35 + Math.sin(time * 8) * 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Body
  ctx.fillStyle = '#9c6342';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Belly
  ctx.fillStyle = '#d9b08c';
  ctx.beginPath();
  ctx.ellipse(2, 9, 17, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Harness strap
  ctx.strokeStyle = '#d84a54';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(10, -11);
  ctx.quadraticCurveTo(4, 3, 12, 14);
  ctx.stroke();
  ctx.fillStyle = '#ffc95c';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(7, 2, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Neck & head
  ctx.fillStyle = '#9c6342';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.save();
  ctx.translate(21, -8);
  ctx.rotate(sad ? 0.35 : -0.15 + gallop * 0.08);
  roundedRect(ctx, -7, -14, 15, 22, 6);
  ctx.fill();
  ctx.stroke();

  // Antlers
  ctx.strokeStyle = '#5c3c28';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-2, -16);
  ctx.lineTo(-9, -32);
  ctx.moveTo(-5, -24);
  ctx.lineTo(-14, -26);
  ctx.moveTo(5, -16);
  ctx.lineTo(10, -33);
  ctx.moveTo(7, -25);
  ctx.lineTo(15, -28);
  ctx.stroke();

  // Head
  ctx.fillStyle = '#a56b49';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.ellipse(9, -12, 14, 10, 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Ear
  ctx.fillStyle = '#8b573b';
  ctx.beginPath();
  ctx.ellipse(-4, -14 + (sad ? 5 : 0), 7, 3.8, sad ? 0.65 : -0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Eye
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(8, -14, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(9, -14, 1.9, 0, Math.PI * 2);
  ctx.fill();

  // Nose
  ctx.fillStyle = rudolph ? '#ff4655' : '#4a2b25';
  if (rudolph) {
    ctx.save();
    ctx.shadowColor = '#ff4655';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(23, -10, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    ctx.beginPath();
    ctx.arc(22, -10, 4.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

export function drawCartoonSleigh(ctx, x, y, opts = {}) {
  const { scale = 1, time = 0, indie = false, repoTag = false, facing = 1, lights = true } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Runners
  ctx.strokeStyle = INK;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-78, 34);
  ctx.quadraticCurveTo(-24, 46, 58, 33);
  ctx.quadraticCurveTo(86, 28, 92, 8);
  ctx.stroke();
  ctx.strokeStyle = indie ? '#ff715b' : '#ffc95c';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(-78, 34);
  ctx.quadraticCurveTo(-24, 46, 58, 33);
  ctx.quadraticCurveTo(86, 28, 92, 8);
  ctx.stroke();

  // Struts
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-40, 21);
  ctx.lineTo(-40, 37);
  ctx.moveTo(28, 21);
  ctx.lineTo(28, 35);
  ctx.stroke();

  // Gift sack tucked in back
  ctx.fillStyle = '#c83d47';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(-42, -8, 24, 21, -0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffc95c';
  ctx.fillRect(-52, -24, 20, 6);
  ctx.strokeRect(-52, -24, 20, 6);

  // Sleigh body
  ctx.fillStyle = indie ? '#9e623f' : '#8e2839';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-64, -10);
  ctx.lineTo(-10, -8);
  ctx.lineTo(14, 5);
  ctx.lineTo(54, -2);
  ctx.quadraticCurveTo(66, 24, 44, 26);
  ctx.lineTo(-56, 26);
  ctx.quadraticCurveTo(-72, 18, -64, -10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Plank stripes for indie sleigh / gold trim for corporate sleigh
  if (indie) {
    ctx.strokeStyle = '#6c3e26';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-60, 4);
    ctx.lineTo(56, 6);
    ctx.moveTo(-58, 15);
    ctx.lineTo(52, 16);
    ctx.stroke();
    // Indie sign
    ctx.fillStyle = '#fff5d6';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    roundedRect(ctx, -38, 1, 56, 17, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d84a54';
    ctx.font = '900 9px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('INDIE #01', -10, 12.5);
    ctx.textAlign = 'left';
  } else {
    ctx.fillStyle = '#ffc95c';
    ctx.fillRect(-58, 15, 108, 7);
    ctx.fillStyle = '#fff6e0';
    ctx.font = '800 9px Inter, sans-serif';
    ctx.fillText('SANTA INC.', -32, 11);
  }

  // Twinkling string lights on indie sleigh
  if (indie && lights) {
    const colors = ['#ff715b', '#ffc95c', '#8ee3c0', '#8cd4ff'];
    for (let i = 0; i < 4; i += 1) {
      const lx = -48 + i * 28;
      const ly = 24;
      const glow = 0.65 + 0.35 * Math.sin(time * 9 + i * 1.4);
      ctx.fillStyle = colors[i];
      ctx.globalAlpha = glow;
      ctx.beginPath();
      ctx.arc(lx, ly, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }

  if (repoTag) {
    ctx.save();
    ctx.translate(16, -24);
    ctx.rotate(-0.18);
    ctx.fillStyle = '#ff4f5e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    roundedRect(ctx, -28, -12, 56, 24, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff8e9';
    ctx.font = '900 12px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('REPO', 0, 4.5);
    ctx.textAlign = 'left';
    ctx.restore();
  }

  ctx.restore();
}

// Unified gameplay character: Santa seated on his Indie sleigh pulled by 2 galloping reindeer!
export function drawSantaInSleigh(ctx, x, y, opts = {}) {
  const {
    facing = 1,
    time = 0,
    state = 'flying',
    blink = false,
    scale = 1,
    tilt = 0,
    shield = false,
    magnet = false,
    speedBoost = false,
  } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);
  ctx.rotate(tilt);

  // Magnet aura rings
  if (magnet) {
    const pulse = (time * 2) % 1;
    ctx.strokeStyle = `rgba(142, 227, 192, ${(1 - pulse) * 0.55})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(10, 4, 52 + pulse * 48, 0, Math.PI * 2);
    ctx.stroke();
  }

  const running = true;
  // Reins
  ctx.strokeStyle = '#ffc95c';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(22, -6);
  ctx.quadraticCurveTo(60, 8, 95, -2);
  ctx.moveTo(22, -4);
  ctx.quadraticCurveTo(68, 12, 145, -1);
  ctx.stroke();

  // Two animated reindeer leading the sleigh
  drawCartoonReindeer(ctx, 102, 16, { facing: 1, scale: 0.72, time, running, rudolph: false });
  drawCartoonReindeer(ctx, 152, 12, { facing: 1, scale: 0.75, time: time + 0.35, running, rudolph: true });

  // Sleigh
  drawCartoonSleigh(ctx, 0, 12, { scale: 0.92, time, indie: true, lights: true });

  // Santa seated inside
  let expression = 'determined';
  let pose = 'flying';
  if (state === 'happy' || state === 'victory') { expression = 'happy'; pose = 'happy'; }
  if (state === 'disappointed') { expression = 'sad'; pose = 'seated'; }
  if (state === 'hurt') { expression = 'hurt'; pose = 'hurt'; }
  if (state === 'throwing') { expression = 'excited'; pose = 'throwing'; }

  drawCartoonSanta(ctx, -6, -8, {
    facing: 1,
    scale: 0.74,
    time,
    pose,
    expression,
    blink,
    hatTipOffset: -Math.abs(tilt) * 28 - 6,
  });

  // Subtle starlight speed trail (extra bright during Speed Boost)
  const trailCount = speedBoost ? 7 : 4;
  for (let i = 0; i < trailCount; i += 1) {
    const px = -76 - i * (speedBoost ? 19 : 16) - ((time * (speedBoost ? 160 : 90) + i * 20) % 18);
    const py = 30 + Math.sin(time * 9 + i) * (speedBoost ? 10 : 7);
    ctx.fillStyle = speedBoost ? (i % 2 ? '#ffe169' : '#7ae7ff') : (i % 2 ? '#ffc95c' : '#8ee3c0');
    ctx.globalAlpha = Math.max(0.15, (speedBoost ? 0.9 : 0.7) - i * 0.11);
    ctx.beginPath();
    ctx.arc(px, py, (speedBoost ? 5.2 : 3.8) - i * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Protective Shield Bubble
  if (shield) {
    ctx.save();
    ctx.strokeStyle = 'rgba(142, 227, 192, 0.9)';
    ctx.fillStyle = 'rgba(142, 227, 192, 0.14)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(24, 4, 140 + Math.sin(time * 8) * 3, 56 + Math.cos(time * 8) * 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

export function drawCollectible(ctx, item, time) {
  if (!item || item.collected) return;
  const bob = Math.sin(time * 4.2 + item.phase) * 7;
  const spin = Math.sin(time * 3 + item.phase) * 0.18;

  ctx.save();
  ctx.translate(item.x, item.y + bob);
  ctx.rotate(spin);

  // Soft festive glow halo
  const glowColors = {
    present: 'rgba(255, 113, 91, 0.28)',
    gold: 'rgba(255, 209, 102, 0.48)',
    star: 'rgba(255, 235, 120, 0.5)',
    shield: 'rgba(142, 227, 192, 0.45)',
    speed: 'rgba(122, 231, 255, 0.45)',
    magnet: 'rgba(255, 145, 192, 0.42)',
  };
  ctx.fillStyle = glowColors[item.type] || glowColors.present;
  ctx.beginPath();
  ctx.arc(0, 0, item.type === 'gold' || item.type === 'star' ? 28 : 23, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;

  if (item.type === 'present' || item.type === 'gold') {
    const isGold = item.type === 'gold';
    ctx.fillStyle = isGold ? '#ffc95c' : '#e84f5a';
    roundedRect(ctx, -13, -12, 26, 24, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isGold ? '#fff8d6' : '#ffc95c';
    ctx.fillRect(-3.5, -12, 7, 24);
    ctx.fillRect(-13, -3, 26, 6);
    // Cute ribbon bow
    ctx.beginPath();
    ctx.ellipse(-5, -14, 5, 3.5, -0.4, 0, Math.PI * 2);
    ctx.ellipse(5, -14, 5, 3.5, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (item.type === 'star') {
    ctx.fillStyle = '#ffe156';
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const r = i % 2 === 0 ? 17 : 8;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (item.type === 'shield') {
    ctx.fillStyle = '#8ee3c0';
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(13, -10);
    ctx.quadraticCurveTo(13, 8, 0, 17);
    ctx.quadraticCurveTo(-13, 8, -13, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-4, -5, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (item.type === 'speed') {
    ctx.fillStyle = '#7ae7ff';
    ctx.beginPath();
    ctx.moveTo(4, -17);
    ctx.lineTo(-10, 2);
    ctx.lineTo(-1, 2);
    ctx.lineTo(-4, 17);
    ctx.lineTo(10, -2);
    ctx.lineTo(1, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (item.type === 'magnet') {
    ctx.fillStyle = '#ff715b';
    ctx.beginPath();
    ctx.arc(0, -2, 13, Math.PI, 0);
    ctx.lineTo(13, 12);
    ctx.lineTo(6, 12);
    ctx.lineTo(6, -2);
    ctx.arc(0, -2, 6, 0, Math.PI, true);
    ctx.lineTo(-6, 12);
    ctx.lineTo(-13, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e9f3ff';
    ctx.fillRect(-13, 7, 7, 6);
    ctx.fillRect(6, 7, 7, 6);
  }

  ctx.restore();
}

export function drawStormCloud(ctx, cloud, time) {
  ctx.save();
  ctx.translate(cloud.x, cloud.y + Math.sin(time * 2.2 + cloud.phase) * 6);
  ctx.scale(cloud.scale || 1, cloud.scale || 1);
  ctx.lineJoin = 'round';

  // Soft shadow underneath
  ctx.fillStyle = 'rgba(18, 28, 62, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 22, 46, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Grumpy cloud body puffs
  ctx.fillStyle = cloud.hitCooldown > 0 ? '#ffd8a8' : '#7b8db0';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-28, 6, 20, 0, Math.PI * 2);
  ctx.arc(-8, -8, 24, 0, Math.PI * 2);
  ctx.arc(18, -4, 21, 0, Math.PI * 2);
  ctx.arc(32, 8, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(2, 10, 44, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Lighter top highlight
  ctx.fillStyle = '#aebfd9';
  ctx.beginPath();
  ctx.arc(-10, -11, 14, 0, Math.PI * 2);
  ctx.arc(15, -7, 12, 0, Math.PI * 2);
  ctx.fill();

  // Grumpy eyes
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(-12, 4, 3.2, 0, Math.PI * 2);
  ctx.arc(10, 4, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-20, -4);
  ctx.lineTo(-6, 0);
  ctx.moveTo(4, 0);
  ctx.lineTo(18, -4);
  ctx.stroke();
  // Little grumpy frown
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(-1, 16, 6, Math.PI + 0.3, -0.3);
  ctx.stroke();

  // Occasional static zap
  if (Math.sin(time * 5 + cloud.phase) > 0.9) {
    ctx.strokeStyle = '#ffc95c';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-4, 24);
    ctx.lineTo(-10, 35);
    ctx.lineTo(-2, 35);
    ctx.lineTo(-7, 46);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawGrinch(ctx, grinch, time) {
  ctx.save();
  ctx.translate(grinch.x, grinch.y + Math.sin(time * 5.2 + grinch.phase) * 9);
  ctx.scale(grinch.vx < 0 ? -1 : 1, 1);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Exhaust puff from rocket sled
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = i === 0 ? '#ffc95c' : 'rgba(255, 113, 91, 0.65)';
    ctx.beginPath();
    ctx.arc(-44 - i * 11, 15 + Math.sin(time * 22 + i) * 3, 8 - i * 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tiny rickety green rocket-sled
  ctx.fillStyle = '#4e5d4e';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  roundedRect(ctx, -38, 6, 72, 16, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ff715b';
  ctx.beginPath();
  ctx.moveTo(-42, 6);
  ctx.lineTo(-26, 14);
  ctx.lineTo(-42, 22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Grinch furry body
  ctx.fillStyle = '#6db843';
  ctx.beginPath();
  ctx.ellipse(-2, -10, 19, 21, 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Red scarf fluttering behind
  ctx.strokeStyle = '#d84a54';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(4, -22);
  ctx.quadraticCurveTo(-20, -28 + Math.sin(time * 12) * 6, -34, -20);
  ctx.stroke();

  // Waving mischievous arm
  ctx.strokeStyle = '#6db843';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(12, -12);
  ctx.lineTo(28, -24 + Math.sin(time * 14) * 8);
  ctx.stroke();

  // Head
  ctx.fillStyle = '#75c449';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.ellipse(2, -31, 16, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Yellow mischievous eyes
  ctx.fillStyle = '#ffe156';
  ctx.beginPath();
  ctx.ellipse(-3, -33, 4.2, 3.2, 0.25, 0, Math.PI * 2);
  ctx.ellipse(9, -33, 4.2, 3.2, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(-2, -33, 1.5, 0, Math.PI * 2);
  ctx.arc(8, -33, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Wide sneaky grin
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-7, -24);
  ctx.quadraticCurveTo(4, -17, 15, -26);
  ctx.stroke();

  // Slanted brows
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-10, -40);
  ctx.lineTo(1, -36);
  ctx.moveTo(5, -36);
  ctx.lineTo(15, -40);
  ctx.stroke();

  // Tiny stolen Santa-style hat
  ctx.fillStyle = '#d84a54';
  ctx.beginPath();
  ctx.moveTo(-11, -43);
  ctx.lineTo(1, -59);
  ctx.lineTo(14, -43);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawChild(ctx, x, y, time, color, phase = 0) {
  ctx.save();
  ctx.translate(x, y);
  const wave = Math.sin(time * 9 + phase);
  ctx.fillStyle = color;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  roundedRect(ctx, -10, -14, 20, 26, 6);
  ctx.fill();
  ctx.stroke();
  // Waving arm
  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(8, -6);
  ctx.lineTo(17, -20 + wave * 6);
  ctx.stroke();
  // Head & beanie
  ctx.fillStyle = '#f5c6a3';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, -23, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ff715b';
  ctx.beginPath();
  ctx.arc(0, -26, 10.5, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// ---------- SCENE 1: THE CORPORATE FIRING ----------
function renderSceneFiring(ctx, view, t, globalTime) {
  const { w, h } = view;
  // Camera zooms dramatically for the close-up beat (5.8s - 8.7s)
  let camZoom = 1;
  let camX = w / 2;
  let camY = h / 2;
  if (t > 5.7 && t < 8.6) {
    const z = easeInOutCubic(clamp((t - 5.7) / 0.45, 0, 1)) * (1 - easeInOutCubic(clamp((t - 8.1) / 0.5, 0, 1)));
    camZoom = lerp(1, 1.58, z);
    camX = lerp(w / 2, 415, z);
    camY = lerp(h / 2, 330, z);
  }

  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.scale(camZoom, camZoom);
  ctx.translate(-camX, -camY);

  // Warm illustrated corporate office backdrop
  ctx.fillStyle = '#24315e';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#2e3f73';
  ctx.fillRect(0, 0, w, 465);
  // Subtle wallpaper stripes
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  for (let i = 0; i < w; i += 64) ctx.fillRect(i, 0, 26, 465);
  // Wood wainscot floor
  ctx.fillStyle = '#3f2c42';
  ctx.fillRect(0, 465, w, h - 465);
  ctx.fillStyle = '#604155';
  ctx.fillRect(0, 458, w, 14);

  // Big arched North Pole window
  ctx.fillStyle = '#182452';
  ctx.strokeStyle = '#d9c6a3';
  ctx.lineWidth = 8;
  roundedRect(ctx, 110, 75, 360, 285, 22);
  ctx.fill();
  ctx.stroke();
  // Distant factory silhouettes & smoke puffs
  ctx.fillStyle = '#2e447d';
  ctx.fillRect(140, 260, 90, 96);
  ctx.fillRect(250, 225, 110, 131);
  ctx.fillRect(380, 275, 70, 81);
  ctx.fillStyle = '#ffc95c';
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) ctx.fillRect(268 + c * 28, 245 + r * 28, 14, 14);
  }
  drawSteam(ctx, 290, 220, globalTime, 3);
  // Window mullions
  ctx.strokeStyle = '#d9c6a3';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(290, 75);
  ctx.lineTo(290, 360);
  ctx.moveTo(110, 220);
  ctx.lineTo(470, 220);
  ctx.stroke();

  // Wall clock ticking
  ctx.fillStyle = '#fff8e9';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(680, 128, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(680, 128);
  ctx.lineTo(680 + Math.cos(globalTime * 0.5) * 20, 128 + Math.sin(globalTime * 0.5) * 20);
  ctx.moveTo(680, 128);
  ctx.lineTo(680 + Math.cos(Math.floor(globalTime) * 0.5) * 30, 128 + Math.sin(Math.floor(globalTime) * 0.5) * 30);
  ctx.stroke();

  // Framed plaque
  ctx.fillStyle = '#f8f0d8';
  ctx.strokeStyle = '#ffc95c';
  ctx.lineWidth = 5;
  roundedRect(ctx, 845, 98, 210, 118, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#24315e';
  ctx.font = '800 13px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SANTA INC. HQ', 950, 134);
  ctx.fillStyle = '#d84a54';
  ctx.font = '900 18px Inter, sans-serif';
  ctx.fillText('1,742 YEARS', 950, 165);
  ctx.fillStyle = '#5f6f94';
  ctx.font = '600 11px Inter, sans-serif';
  ctx.fillText('EMPLOYEE OF THE MILLENNIUM', 950, 190);
  ctx.textAlign = 'left';

  // Door on far right
  ctx.fillStyle = '#4c3245';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  roundedRect(ctx, 1110, 155, 135, 310, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffc95c';
  ctx.beginPath();
  ctx.arc(1134, 320, 7, 0, Math.PI * 2);
  ctx.fill();

  // Santa sitting behind executive desk
  let santaPose = 'sitting';
  let santaExpr = 'neutral';
  let showBadge = true;
  if (t >= 3.1 && t < 5.7) { santaPose = 'reading'; santaExpr = 'confused'; }
  if (t >= 5.7 && t < 8.5) { santaPose = 'reading'; santaExpr = 'shocked'; }
  if (t >= 8.5) { santaPose = 'badge'; santaExpr = 'sad'; showBadge = t < 9.3; }

  drawCartoonSanta(ctx, 415, 365, {
    facing: 1,
    scale: 1.42,
    time: globalTime,
    pose: santaPose,
    expression: santaExpr,
    badge: showBadge,
    blink: Math.sin(globalTime * 1.6) > 0.96,
    speaking: (t >= 3.3 && t < 5.8) || (t >= 6.0 && t < 8.6),
  });

  // Executive Desk
  ctx.fillStyle = '#73443a';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  roundedRect(ctx, 210, 415, 455, 145, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#995c48';
  roundedRect(ctx, 195, 405, 485, 28, 6);
  ctx.fill();
  ctx.stroke();
  // Desk nameplate
  ctx.fillStyle = '#ffc95c';
  roundedRect(ctx, 470, 384, 130, 24, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = '900 11px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BOSS SANTA', 535, 400);
  ctx.textAlign = 'left';

  // Badge laid on desk after removal
  if (t >= 9.3) {
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    roundedRect(ctx, 400, 396, 30, 16, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d84a54';
    ctx.fillRect(402, 398, 26, 4);
  }

  // Angry Corporate Executive Elf enters and slams pink letter
  const elfEnter = easeOutCubic(clamp((t - 0.15) / 1.9, 0, 1));
  const elfLeave = easeInOutCubic(clamp((t - 8.2) / 1.4, 0, 1));
  const elfX = lerp(1150, 745, elfEnter) + elfLeave * 360;
  const isWalking = t < 2.1 || t > 8.2;
  drawCartoonElf(ctx, elfX, 418, {
    facing: t > 8.2 ? 1 : -1,
    scale: 1.38,
    time: globalTime,
    walking: isWalking,
    holdingLetter: t < 2.7,
    pointing: t >= 2.7 && t < 5.5,
  });

  // Pink termination letter on desk
  if (t >= 2.7 && t < 3.4) {
    ctx.fillStyle = '#ff98a8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    roundedRect(ctx, 560, 392, 42, 22, 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();

  // Dramatic Letter Close-up Insert ("YOU'RE FIRED!")
  if (t >= 5.7 && t < 8.6) {
    drawSpeedLines(ctx, w, h, globalTime, 'rgba(255, 113, 91, 0.25)', 20);
    const pop = easeOutCubic(clamp((t - 5.7) / 0.35, 0, 1));
    ctx.save();
    ctx.translate(875, 290);
    ctx.rotate(lerp(0.28, -0.06, pop));
    ctx.scale(pop, pop);
    ctx.fillStyle = '#ff9fb0';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    roundedRect(ctx, -185, -135, 370, 270, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff3f5';
    roundedRect(ctx, -165, -115, 330, 230, 6);
    ctx.fill();
    ctx.fillStyle = '#24315e';
    ctx.font = '800 16px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SANTA INC. · PEOPLE OPS', 0, -76);
    ctx.fillStyle = '#c83d47';
    ctx.strokeStyle = '#c83d47';
    ctx.lineWidth = 5;
    ctx.strokeRect(-140, -34, 280, 74);
    ctx.font = '900 34px Inter, sans-serif';
    ctx.fillText("YOU'RE FIRED!", 0, 16);
    ctx.fillStyle = '#4f5f85';
    ctx.font = '700 14px Inter, sans-serif';
    ctx.fillText('Effective immediately. No severance.', 0, 74);
    ctx.textAlign = 'left';
    ctx.restore();
  }
}

// ---------- SCENE 2: ROCK BOTTOM ----------
function renderSceneRockBottom(ctx, view, t, globalTime) {
  const { w, h } = view;
  // Subtle moody push-in
  const camZoom = lerp(1, 1.07, easeInOutCubic(t / 9.5));
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.scale(camZoom, camZoom);
  ctx.translate(-w / 2, -h / 2);

  // Bare apartment interior
  ctx.fillStyle = '#1e284c';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#2c365e';
  ctx.fillRect(0, 0, w, 470);
  // Floor
  ctx.fillStyle = '#2f293c';
  ctx.fillRect(0, 470, w, h - 470);

  // Flickering bare bulb
  const flicker = Math.sin(globalTime * 23) > 0.86 ? 0.55 : 1;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(640, 0);
  ctx.lineTo(640, 115);
  ctx.stroke();
  ctx.fillStyle = `rgba(255, 224, 130, ${0.14 * flicker})`;
  ctx.beginPath();
  ctx.arc(640, 135, 190, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `rgba(255, 232, 150, ${flicker})`;
  ctx.beginPath();
  ctx.arc(640, 128, 16, 0, Math.PI * 2);
  ctx.fill();

  // Frosty window with hungry reindeer peeking in!
  ctx.fillStyle = '#121d42';
  ctx.strokeStyle = '#60729b';
  ctx.lineWidth = 9;
  roundedRect(ctx, 130, 130, 310, 230, 12);
  ctx.fill();
  ctx.stroke();
  // Snow outside
  ctx.fillStyle = 'rgba(240, 248, 255, 0.25)';
  ctx.fillRect(134, 305, 302, 51);
  // Hungry reindeer looking through window
  const shiver = t > 6.0 ? Math.sin(globalTime * 36) * 2.5 : 0;
  drawCartoonReindeer(ctx, 225 + shiver, 290, { facing: 1, scale: 1.05, time: globalTime, sad: true, rudolph: true });
  drawCartoonReindeer(ctx, 345 - shiver, 298, { facing: -1, scale: 0.92, time: globalTime + 0.5, sad: true, rudolph: false });
  // Thought bubble: carrot!
  if (t > 5.8) {
    ctx.fillStyle = '#fff8e9';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(278, 185, 42, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff7d3b';
    ctx.beginPath();
    ctx.moveTo(260, 186);
    ctx.lineTo(298, 178);
    ctx.lineTo(292, 194);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#5eb85b';
    ctx.beginPath();
    ctx.arc(298, 185, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Window mullions
  ctx.strokeStyle = '#60729b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(285, 130);
  ctx.lineTo(285, 360);
  ctx.moveTo(130, 245);
  ctx.lineTo(440, 245);
  ctx.stroke();

  // Cardboard box ("MEMORIES")
  ctx.fillStyle = '#a87d56';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  roundedRect(ctx, 945, 420, 125, 86, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#473021';
  ctx.font = '800 13px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MEMORIES', 1007, 468);
  ctx.textAlign = 'left';

  // Open EMPTY Refrigerator (with cobweb & single blinking interior bulb!)
  ctx.save();
  ctx.fillStyle = '#c8d6e8';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  roundedRect(ctx, 995, 195, 118, 225, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#526582';
  ctx.fillRect(1007, 212, 94, 196);
  // Empty shelves
  ctx.fillStyle = '#a7bad1';
  ctx.fillRect(1007, 275, 94, 6);
  ctx.fillRect(1007, 340, 94, 6);
  // Cobweb in corner
  ctx.strokeStyle = 'rgba(240, 245, 255, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(1007, 212); ctx.lineTo(1045, 250);
  ctx.moveTo(1007, 245); ctx.lineTo(1038, 212);
  ctx.stroke();
  // Open fridge door swinging right
  ctx.fillStyle = '#dce8f5';
  roundedRect(ctx, 1110, 195, 62, 225, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#6c809e';
  ctx.fillRect(1122, 265, 10, 44);
  ctx.restore();

  // Stack of red UNPAID BILLS on coffee table
  ctx.save();
  ctx.fillStyle = '#fff5f5';
  ctx.strokeStyle = '#d84a54';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 3; i += 1) {
    ctx.save();
    ctx.translate(765 + i * 3, 480 - i * 4);
    ctx.rotate(-0.12 + i * 0.08);
    roundedRect(ctx, -28, -11, 56, 22, 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = '#d84a54';
  ctx.font = '900 9px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAST DUE', 768, 474);
  ctx.textAlign = 'left';
  ctx.restore();

  // Worn sofa
  ctx.fillStyle = '#5c415c';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  roundedRect(ctx, 515, 365, 385, 118, 22);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#735370';
  roundedRect(ctx, 505, 420, 405, 76, 16);
  ctx.fill();
  ctx.stroke();

  const eating = t >= 3.3 && t < 6.4;
  const checkingWallet = t < 3.3 || t >= 6.4;
  drawCartoonSanta(ctx, 705, 395, {
    facing: 1,
    scale: 1.38,
    time: globalTime,
    pose: eating ? 'eating' : 'sitting',
    expression: eating ? 'sad' : 'devastated',
    speaking: t >= 3.4 && t < 6.2,
  });

  // Low coffee table
  ctx.fillStyle = '#6b473d';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  roundedRect(ctx, 580, 492, 250, 24, 5);
  ctx.fill();
  ctx.stroke();

  // Instant noodle cup + animated steam & chopsticks
  const cupX = 675;
  const cupY = 468;
  ctx.fillStyle = '#fff5dc';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(cupX - 18, cupY - 12);
  ctx.lineTo(cupX + 18, cupY - 12);
  ctx.lineTo(cupX + 13, cupY + 24);
  ctx.lineTo(cupX - 13, cupY + 24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#d84a54';
  ctx.fillRect(cupX - 15, cupY, 30, 10);
  drawSteam(ctx, cupX, cupY - 16, globalTime, 3);
  if (eating) {
    const lift = Math.sin(globalTime * 6.5) * 18;
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cupX - 4, cupY - 12);
    ctx.quadraticCurveTo(cupX + 16, cupY - 36 - lift, cupX + 34, cupY - 46 - lift);
    ctx.stroke();
  }

  // Empty wallet with fluttering moth!
  if (checkingWallet) {
    ctx.save();
    ctx.translate(772, 398);
    ctx.rotate(Math.sin(globalTime * 4) * 0.14);
    ctx.fillStyle = '#5c3a2c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    roundedRect(ctx, -22, -14, 44, 28, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1b161c';
    ctx.fillRect(-16, -9, 32, 16);
    ctx.restore();
    // Little fluttering moth
    const mt = (t % 3.2) / 3.2;
    const mx = 772 + Math.sin(mt * Math.PI * 6) * 18 + mt * 40;
    const my = 380 - mt * 85;
    const wing = Math.sin(globalTime * 30) * 6;
    ctx.fillStyle = '#e8dfc5';
    ctx.beginPath();
    ctx.ellipse(mx - 5, my, 6, 3 + wing * 0.3, -0.4, 0, Math.PI * 2);
    ctx.ellipse(mx + 5, my, 6, 3 + wing * 0.3, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

// ---------- SCENE 3: SLEIGH REPOSSESSION ----------
function renderSceneRepossession(ctx, view, t, globalTime) {
  const { w, h } = view;
  // Camera pans gently toward the fleeing sleigh
  const pan = easeInOutCubic(clamp((t - 2.4) / 4.2, 0, 1)) * 75;
  ctx.save();
  ctx.translate(-pan, 0);

  // Snowy twilight yard
  ctx.fillStyle = '#202e5e';
  ctx.fillRect(0, 320, w + 150, 260);
  // Cottage silhouette on left
  ctx.fillStyle = '#47334b';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.fillRect(75, 290, 240, 235);
  ctx.strokeRect(75, 290, 240, 235);
  ctx.fillStyle = '#d7e6f7';
  ctx.beginPath();
  ctx.moveTo(45, 292);
  ctx.lineTo(195, 200);
  ctx.lineTo(345, 292);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffc95c';
  ctx.fillRect(125, 360, 56, 62);
  // Snowy ground
  ctx.fillStyle = '#e9f3ff';
  ctx.fillRect(-20, 520, w + 200, 220);
  ctx.fillStyle = '#c2d8ee';
  ctx.fillRect(-20, 535, w + 200, 12);

  // Tow truck pulls in, hooks sleigh, drags it off screen right!
  const pullIn = easeOutCubic(clamp(t / 1.8, 0, 1));
  const towOut = easeInOutCubic(clamp((t - 2.8) / 4.6, 0, 1));
  const truckX = lerp(1360, 885, pullIn) + towOut * 690;
  const sleighX = t < 2.8 ? 555 : 555 + towOut * 690;

  // Winch cable
  if (t >= 1.8) {
    ctx.strokeStyle = '#ff9259';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(truckX - 110, 468);
    ctx.lineTo(sleighX + 74, 488);
    ctx.stroke();
  }

  // Corporate sleigh being towed away
  drawCartoonSleigh(ctx, sleighX, 475, { scale: 1.25, time: globalTime, indie: false, repoTag: true });

  // Tow truck body
  ctx.save();
  ctx.translate(truckX, 452);
  // Exhaust puff when accelerating away
  if (t > 2.8) {
    for (let i = 0; i < 3; i += 1) {
      ctx.fillStyle = `rgba(210, 225, 245, ${0.45 - i * 0.12})`;
      ctx.beginPath();
      ctx.arc(-115 - i * 22, 46 - i * 8, 12 + i * 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#e05348';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  roundedRect(ctx, -108, -44, 148, 86, 12);
  ctx.fill();
  ctx.stroke();
  // Cab window
  ctx.fillStyle = '#9fd8f5';
  roundedRect(ctx, -20, -32, 48, 36, 6);
  ctx.fill();
  ctx.stroke();
  // Flashing amber roof beacon
  const beaconOn = Math.sin(globalTime * 14) > 0;
  ctx.fillStyle = beaconOn ? '#ffde59' : '#c98826';
  if (beaconOn) {
    ctx.save();
    ctx.shadowColor = '#ffde59';
    ctx.shadowBlur = 22;
    ctx.beginPath();
    ctx.arc(-34, -52, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    ctx.beginPath();
    ctx.arc(-34, -52, 11, 0, Math.PI * 2);
    ctx.fill();
  }
  // Truck bed / label
  ctx.fillStyle = '#fff8e9';
  ctx.font = '900 18px Inter, sans-serif';
  ctx.fillText('REPO', -92, 12);
  // Spinning wheels
  const wheelAngle = (pullIn + towOut * 4) * 12;
  [-62, 10].forEach((wx) => {
    ctx.save();
    ctx.translate(wx, 44);
    ctx.rotate(wheelAngle);
    ctx.fillStyle = '#242942';
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffc95c';
    ctx.fillRect(-14, -4, 28, 8);
    ctx.restore();
  });
  ctx.restore();

  // Repo agent briefly visible attaching hook
  if (t >= 1.2 && t < 2.9) {
    drawCartoonElf(ctx, truckX - 155, 468, { facing: -1, scale: 1.08, time: globalTime, walking: t < 1.9, pointing: t >= 1.9 });
  }

  // Santa rushes out and reaches desperately!
  const rush = easeOutCubic(clamp((t - 2.6) / 1.5, 0, 1));
  const santaX = lerp(265, 495, rush);
  const santaPose = t < 2.8 ? 'standing' : t < 6.0 ? 'reaching' : 'devastated';
  const santaExpr = t < 2.8 ? 'shocked' : t < 6.0 ? 'shocked' : 'devastated';
  drawCartoonSanta(ctx, santaX, 462, {
    facing: 1,
    scale: 1.28,
    time: globalTime,
    pose: santaPose,
    expression: santaExpr,
    speaking: t >= 3.1 && t < 5.9,
  });

  ctx.restore();
}

// ---------- SCENE 4: THE COMEBACK ----------
function renderSceneComeback(ctx, view, t, globalTime) {
  const { w, h } = view;
  const isIdea = t >= 5.2;

  // Background glows warm & triumphant when the idea hits!
  const glowMix = easeOutCubic(clamp((t - 5.2) / 0.9, 0, 1));
  ctx.fillStyle = isIdea ? '#273873' : '#18224a';
  ctx.fillRect(0, 0, w, h);

  if (glowMix > 0.05) {
    ctx.save();
    ctx.globalAlpha = glowMix * 0.45;
    drawSpeedLines(ctx, w, h, globalTime, '#ffc95c', 22);
    ctx.restore();
  }

  // Big panoramic snowy window overlooking village children
  ctx.fillStyle = '#0e193d';
  ctx.strokeStyle = '#d9c6a3';
  ctx.lineWidth = 8;
  roundedRect(ctx, 130, 82, 540, 340, 18);
  ctx.fill();
  ctx.stroke();

  // Twinkling stars outside
  for (let i = 0; i < 16; i += 1) {
    ctx.fillStyle = '#fff6cf';
    ctx.globalAlpha = 0.45 + 0.5 * Math.sin(globalTime * 3 + i);
    ctx.beginPath();
    ctx.arc(170 + (i * 73) % 460, 110 + (i * 41) % 130, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Warm little houses below with waving kids!
  [215, 420, 565].forEach((hx, i) => {
    ctx.fillStyle = i === 1 ? '#b8545c' : '#588296';
    ctx.fillRect(hx - 48, 325, 96, 86);
    ctx.fillStyle = '#f5f9ff';
    ctx.beginPath();
    ctx.moveTo(hx - 58, 328);
    ctx.lineTo(hx, 286);
    ctx.lineTo(hx + 58, 328);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffc95c';
    ctx.fillRect(hx - 14, 344, 28, 28);
  });
  drawChild(ctx, 295, 398, globalTime, '#54b4d3', 0);
  drawChild(ctx, 355, 400, globalTime, '#ffc95c', 1.2);
  drawChild(ctx, 495, 398, globalTime, '#8ee3c0', 2.4);

  // Floor
  ctx.fillStyle = '#332944';
  ctx.fillRect(0, 488, w, h - 488);
  ctx.fillStyle = '#4f3a5b';
  ctx.fillRect(0, 480, w, 14);

  // Empty bench
  ctx.fillStyle = '#73443a';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  roundedRect(ctx, 790, 438, 220, 26, 5);
  ctx.fill();
  ctx.stroke();

  // Santa's emotional arc: sad -> looking outside -> lightbulb -> JUMP UP!
  let santaPose = 'sitting';
  let santaExpr = 'sad';
  let santaY = 410;
  let santaFacing = -1;
  if (t >= 2.6 && t < 5.2) {
    santaPose = 'sitting';
    santaExpr = 'determined';
    santaFacing = -1;
  } else if (t >= 5.2 && t < 5.9) {
    santaPose = 'idea';
    santaExpr = 'excited';
    santaFacing = 1;
  } else if (t >= 5.9) {
    const leap = easeOutCubic(clamp((t - 5.9) / 0.38, 0, 1));
    santaY = lerp(410, 352, leap) + Math.sin(globalTime * 11) * 6;
    santaPose = 'idea';
    santaExpr = 'excited';
    santaFacing = 1;
  }

  drawCartoonSanta(ctx, 900, santaY, {
    facing: santaFacing,
    scale: 1.5,
    time: globalTime,
    pose: santaPose,
    expression: santaExpr,
    speaking: t >= 5.5 && t < 8.9,
  });

  // Inside-out empty pockets hint (0-2.5s)
  if (t < 2.6) {
    ctx.fillStyle = '#fff5ea';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(865, 442, 10, 7, -0.3, 0, Math.PI * 2);
    ctx.ellipse(935, 442, 10, 7, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // GIANT LIGHTBULB MOMENT!
  if (t >= 5.15) {
    const pop = easeOutCubic(clamp((t - 5.15) / 0.3, 0, 1));
    ctx.save();
    ctx.translate(900, 165);
    ctx.scale(pop, pop);
    // Glow halo
    ctx.fillStyle = 'rgba(255, 220, 90, 0.38)';
    ctx.beginPath();
    ctx.arc(0, 0, 74, 0, Math.PI * 2);
    ctx.fill();
    // Rays
    ctx.strokeStyle = '#ffdf6b';
    ctx.lineWidth = 5;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2 + globalTime * 1.4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 44, Math.sin(a) * 44);
      ctx.lineTo(Math.cos(a) * 64, Math.sin(a) * 64);
      ctx.stroke();
    }
    // Bulb
    ctx.fillStyle = '#fff18f';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -6, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#6f7e9c';
    roundedRect(ctx, -14, 18, 28, 18, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Comic punch-line burst
  if (t >= 5.65) {
    const pop = easeOutCubic(clamp((t - 5.65) / 0.25, 0, 1));
    ctx.save();
    ctx.translate(455, 210);
    ctx.scale(pop, pop);
    ctx.rotate(-0.04);
    ctx.fillStyle = '#ffc95c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    roundedRect(ctx, -260, -56, 520, 112, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = '900 28px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText("I'M GOING INDIE!", 0, 10);
    ctx.textAlign = 'left';
    ctx.restore();
  }
}

// ---------- SCENE 5: THE INDEPENDENT FLIGHT & SEAMLESS GAMEPLAY ZOOM-OUT ----------
function renderSceneFlight(ctx, view, t, globalTime, renderGameplayBackdrop) {
  const { w, h } = view;

  // Phase A (0 - 4.4s): Building sleigh, reindeer gallop in, Santa jumps aboard
  if (t < 4.4) {
    // Starry snowy workshop yard
    ctx.fillStyle = '#182655';
    ctx.fillRect(0, 0, w, 520);
    ctx.fillStyle = '#eaf4ff';
    ctx.fillRect(0, 520, w, 200);
    ctx.fillStyle = '#c4daee';
    ctx.fillRect(0, 534, w, 12);

    // Indie sleigh being prepped
    drawCartoonSleigh(ctx, 490, 480, { scale: 1.38, time: globalTime, indie: true, lights: t > 1.2 });

    // Reindeer gallop in from the right and line up!
    const rdEnter = easeOutCubic(clamp((t - 1.2) / 1.9, 0, 1));
    const r1X = lerp(1280, 695, rdEnter);
    const r2X = lerp(1390, 815, rdEnter);
    drawCartoonReindeer(ctx, r1X, 495, { facing: 1, scale: 1.05, time: globalTime, running: t < 3.1, rudolph: false });
    drawCartoonReindeer(ctx, r2X, 488, { facing: 1, scale: 1.12, time: globalTime + 0.3, running: t < 3.1, rudolph: true });

    // Santa jumps onto the sleigh!
    if (t < 2.8) {
      const hammerBob = Math.sin(globalTime * 16) * 8;
      drawCartoonSanta(ctx, 375, 456 + hammerBob * 0.25, {
        facing: 1,
        scale: 1.26,
        time: globalTime,
        pose: 'idea',
        expression: 'determined',
      });
    } else {
      const jumpT = clamp((t - 2.8) / 0.85, 0, 1);
      const sx = lerp(375, 482, easeOutCubic(jumpT));
      const sy = lerp(456, 444, jumpT) - Math.sin(jumpT * Math.PI) * 115;
      drawCartoonSanta(ctx, sx, sy, {
        facing: 1,
        scale: 1.22,
        time: globalTime,
        pose: jumpT < 0.9 ? 'jump' : 'flying',
        expression: 'excited',
      });
    }

    // Little golden sparks while assembling
    if (t < 2.6) {
      for (let i = 0; i < 6; i += 1) {
        const sp = (globalTime * 3 + i * 0.3) % 1;
        ctx.fillStyle = '#ffc95c';
        ctx.globalAlpha = 1 - sp;
        ctx.beginPath();
        ctx.arc(435 + Math.cos(i) * 35 * sp, 465 - Math.sin(i * 1.5) * 45 * sp, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    return;
  }

  // Phase B (4.4 - 9.0s): SEAMLESS TAKEOFF INTO ACTUAL GAMEPLAY WORLD!
  // Zooms out from close-up on Santa's sleigh to the exact gameplay camera & start coords (270, 155)!
  const p = clamp((t - 4.4) / 4.6, 0, 1);
  const smooth = easeInOutCubic(p);

  const santaX = lerp(480, 270, smooth);
  const santaY = lerp(340, 155, smooth);
  const zoom = lerp(2.15, 1.0, smooth);
  const focusX = lerp(santaX + 20, w / 2, smooth);
  const focusY = lerp(santaY, h / 2, smooth);

  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-focusX, -focusY);

  if (renderGameplayBackdrop) {
    renderGameplayBackdrop(globalTime);
  }

  drawSantaInSleigh(ctx, santaX, santaY, {
    facing: 1,
    time: globalTime,
    state: p > 0.72 ? 'flying' : 'happy',
    tilt: lerp(-0.18, 0, smooth),
  });

  ctx.restore();
}

// ---------- NEW SCENE 0: CHRISTMAS AT THE NORTH POLE ----------
function renderSceneNorthPole(ctx, view, t, globalTime) {
  const { w, h } = view;
  // Warm magical twilight North Pole sky
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#102154');
  sky.addColorStop(0.58, '#284587');
  sky.addColorStop(1, '#79a4c9');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Twinkling stars
  for (let i = 0; i < 26; i += 1) {
    ctx.fillStyle = '#fff9d6';
    ctx.globalAlpha = 0.4 + 0.55 * Math.sin(globalTime * 3.1 + i * 1.4);
    ctx.beginPath();
    ctx.arc((i * 89 + 40) % w, 36 + ((i * 47) % 190), 1.8 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Giant glowing Moon
  ctx.fillStyle = '#fff1be';
  ctx.beginPath();
  ctx.arc(1060, 118, 52, 0, Math.PI * 2);
  ctx.fill();

  // Snowy hills
  ctx.fillStyle = '#dbeeff';
  ctx.fillRect(0, 495, w, 225);
  ctx.fillStyle = '#f2f8ff';
  ctx.beginPath();
  ctx.arc(280, 560, 320, Math.PI, 0);
  ctx.arc(980, 560, 360, Math.PI, 0);
  ctx.fill();

  // Cozy Santa's Workshop building
  ctx.fillStyle = '#8b3e48';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  roundedRect(ctx, 130, 225, 620, 305, 14);
  ctx.fill();
  ctx.stroke();
  // Snowy pitched roof
  ctx.fillStyle = '#f5faff';
  ctx.beginPath();
  ctx.moveTo(95, 232);
  ctx.lineTo(440, 112);
  ctx.lineTo(785, 232);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // North Pole banner
  ctx.fillStyle = '#ffc95c';
  roundedRect(ctx, 290, 178, 300, 36, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = '900 15px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SANTA INC. · NORTH POLE', 440, 202);
  ctx.textAlign = 'left';

  // Big warm workshop window showing conveyor belt + wrapped gifts!
  ctx.fillStyle = '#ffe5a3';
  roundedRect(ctx, 185, 265, 315, 165, 12);
  ctx.fill();
  ctx.stroke();
  // Conveyor belt inside window
  ctx.fillStyle = '#334066';
  ctx.fillRect(195, 378, 295, 22);
  const giftColors = ['#e84f5a', '#48b878', '#54a0ff', '#ffc95c'];
  for (let i = 0; i < 4; i += 1) {
    const gx = 205 + ((i * 78 + globalTime * 68) % 275);
    ctx.fillStyle = giftColors[i];
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.fillRect(gx, 344, 30, 32);
    ctx.strokeRect(gx, 344, 30, 32);
    ctx.fillStyle = '#fff5c0';
    ctx.fillRect(gx + 12, 344, 6, 32);
  }
  // Happy working elves inside workshop
  drawCartoonElf(ctx, 255, 336, { facing: 1, scale: 0.72, time: globalTime, walking: false, holdingLetter: false, pointing: true });
  drawCartoonElf(ctx, 415, 336, { facing: -1, scale: 0.72, time: globalTime + 1.2, walking: false, holdingLetter: false });

  // Glowing decorated Christmas tree outside
  ctx.save();
  ctx.translate(880, 465);
  ctx.fillStyle = '#5c3c28';
  ctx.fillRect(-14, 15, 28, 48);
  ctx.fillStyle = '#2d7a5e';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  [[0, -140, 88], [0, -80, 126], [0, -20, 164]].forEach(([tx, ty, tw]) => {
    ctx.beginPath();
    ctx.moveTo(tx, ty - 75);
    ctx.lineTo(tx - tw / 2, ty + 30);
    ctx.lineTo(tx + tw / 2, ty + 30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });
  // Twinkling ornaments & star
  const oColors = ['#ff715b', '#ffe156', '#8ee3c0', '#8cd4ff'];
  for (let i = 0; i < 6; i += 1) {
    ctx.fillStyle = oColors[i % oColors.length];
    ctx.globalAlpha = 0.7 + 0.3 * Math.sin(globalTime * 5 + i);
    ctx.beginPath();
    ctx.arc(-28 + (i % 3) * 28, -95 + Math.floor(i / 3) * 65, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#ffe156';
  ctx.beginPath();
  ctx.arc(0, -222, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Reindeer eagerly waiting outside in the snow!
  drawCartoonReindeer(ctx, 1020, 505, { facing: -1, scale: 0.96, time: globalTime, running: false, rudolph: true });
  drawCartoonReindeer(ctx, 1135, 512, { facing: -1, scale: 0.9, time: globalTime + 0.7, running: false, rudolph: false });

  // Cheerful Santa waving with Christmas spirit!
  drawCartoonSanta(ctx, 645, 456, {
    facing: 1,
    scale: 1.48,
    time: globalTime,
    pose: 'victory',
    expression: 'happy',
    badge: true,
    speaking: t > 1.0,
  });
}

// ---------- NEW SCENE 5: BUILDING A NEW BUSINESS ----------
function renderSceneBuildBusiness(ctx, view, t, globalTime) {
  const { w, h } = view;
  // Energetic cozy garage workshop backdrop
  ctx.fillStyle = '#222f5c';
  ctx.fillRect(0, 0, w, 510);
  ctx.fillStyle = '#3f2e3d';
  ctx.fillRect(0, 510, w, 210);
  ctx.fillStyle = '#5c4150';
  ctx.fillRect(0, 502, w, 14);

  // Chalkboard business plan on wall
  ctx.fillStyle = '#1f453b';
  ctx.strokeStyle = '#c8a074';
  ctx.lineWidth = 8;
  roundedRect(ctx, 110, 95, 360, 215, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff8e9';
  ctx.font = '900 24px Inter, sans-serif';
  ctx.fillText('INDIE PLAN #1', 145, 145);
  ctx.font = '700 16px Inter, sans-serif';
  ctx.fillStyle = '#8ee3c0';
  ctx.fillText('✓ REBUILD SLEIGH', 145, 185);
  ctx.fillText('✓ NO CORPORATE BOSS', 145, 220);
  ctx.fillStyle = '#ffe156';
  ctx.fillText('✓ ∞ PRESENTS FOR KIDS', 145, 255);

  // Piled wrapped presents ready to load
  const pColors = ['#e84f5a', '#ffc95c', '#54a0ff', '#8ee3c0'];
  for (let i = 0; i < 4; i += 1) {
    const px = 175 + i * 52;
    const py = 468 - (i % 2) * 18;
    ctx.fillStyle = pColors[i];
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.fillRect(px, py, 44, 44 + (i % 2) * 18);
    ctx.strokeRect(px, py, 44, 44 + (i % 2) * 18);
    ctx.fillStyle = '#fff5cf';
    ctx.fillRect(px + 18, py, 8, 44 + (i % 2) * 18);
  }

  // Indie sleigh gleaming with fresh lights
  drawCartoonSleigh(ctx, 645, 475, { scale: 1.42, time: globalTime, indie: true, lights: true });

  // Animated hammering / paint sparks!
  for (let i = 0; i < 7; i += 1) {
    const sp = (globalTime * 3.4 + i * 0.25) % 1;
    ctx.fillStyle = i % 2 ? '#ffe156' : '#ff9f43';
    ctx.globalAlpha = 1 - sp;
    ctx.beginPath();
    ctx.arc(575 + Math.cos(i * 1.1) * 65 * sp, 448 - Math.sin(i * 1.7) * 75 * sp, 5.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Energetic Santa hammering & grinning!
  drawCartoonSanta(ctx, 520, 452 + Math.sin(globalTime * 15) * 4, {
    facing: 1,
    scale: 1.38,
    time: globalTime,
    pose: 'idea',
    expression: 'excited',
    speaking: false,
  });

  // Reindeer harnessed & ready on right!
  drawCartoonReindeer(ctx, 880, 490, { facing: 1, scale: 1.0, time: globalTime, running: false, rudolph: false });
  drawCartoonReindeer(ctx, 1005, 486, { facing: 1, scale: 1.06, time: globalTime + 0.4, running: false, rudolph: true });
}

export function renderCinematicScene(ctx, view, frame, globalTime, renderGameplayBackdrop) {
  const { sceneIndex, sceneTime, localProgress } = frame;

  if (sceneIndex === 0) renderSceneNorthPole(ctx, view, sceneTime, globalTime);
  else if (sceneIndex === 1) renderSceneFiring(ctx, view, sceneTime, globalTime);
  else if (sceneIndex === 2) renderSceneRockBottom(ctx, view, sceneTime, globalTime);
  else if (sceneIndex === 3) renderSceneRepossession(ctx, view, sceneTime, globalTime);
  else if (sceneIndex === 4) renderSceneComeback(ctx, view, sceneTime, globalTime);
  else if (sceneIndex === 5) renderSceneBuildBusiness(ctx, view, sceneTime, globalTime);
  else renderSceneFlight(ctx, view, sceneTime, globalTime, renderGameplayBackdrop);

  // Smooth cinematic fade in/out between scenes (skip fade-out on Scene 6 for seamless handoff!)
  let fade = 0;
  if (sceneTime < 0.45 && sceneIndex > 0) fade = 1 - sceneTime / 0.45;
  if (sceneIndex < 6 && localProgress > 0.93) fade = Math.max(fade, (localProgress - 0.93) / 0.07);
  if (fade > 0.01) {
    ctx.fillStyle = `rgba(10, 16, 40, ${clamp(fade, 0, 1) * 0.92})`;
    ctx.fillRect(0, 0, view.w, view.h);
  }

  // Subtle festive twinkling top-edge Christmas lights garland
  if (sceneIndex < 6) {
    ctx.save();
    ctx.strokeStyle = 'rgba(24, 28, 54, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 10);
    for (let x = 0; x <= view.w; x += 80) {
      ctx.quadraticCurveTo(x + 40, 26, x + 80, 10);
    }
    ctx.stroke();
    const bulbColors = ['#ff715b', '#ffc95c', '#8ee3c0', '#8cd4ff'];
    for (let i = 0; i < 16; i += 1) {
      const bx = 40 + i * 80;
      const by = 18;
      const glow = 0.55 + 0.45 * Math.sin(globalTime * 4.5 + i * 0.9);
      ctx.globalAlpha = glow;
      ctx.fillStyle = bulbColors[i % bulbColors.length];
      ctx.beginPath();
      ctx.arc(bx, by, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
