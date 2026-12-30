import {
  drawCartoonElf,
  drawCartoonReindeer,
  drawCartoonSanta,
  drawCartoonSleigh,
  drawGrinch,
} from './cartoon.js';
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

function drawFirework(ctx, cx, cy, progress, color) {
  if (progress <= 0 || progress >= 1) return;
  ctx.save();
  ctx.translate(cx, cy);
  const rays = 14;
  const dist = easeOutCubic(progress) * 115;
  ctx.globalAlpha = Math.max(0, 1 - progress * 1.15);
  for (let i = 0; i < rays; i += 1) {
    const a = (i / rays) * Math.PI * 2;
    ctx.strokeStyle = i % 2 === 0 ? color : '#fff8d6';
    ctx.lineWidth = 4 - progress * 2.5;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * dist * 0.45, Math.sin(a) * dist * 0.45);
    ctx.lineTo(Math.cos(a) * dist, Math.sin(a) * dist);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * dist, Math.sin(a) * dist, 4.5 * (1 - progress), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCorporateHelicopter(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Spotlight cone
  ctx.save();
  ctx.fillStyle = 'rgba(255, 244, 180, 0.16)';
  ctx.beginPath();
  ctx.moveTo(10, 42);
  ctx.lineTo(-150, 430);
  ctx.lineTo(155, 430);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Tail boom
  ctx.fillStyle = '#25355e';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(65, -4);
  ctx.lineTo(195, -24);
  ctx.lineTo(205, -4);
  ctx.lineTo(68, 22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Tail rotor
  ctx.save();
  ctx.translate(198, -14);
  ctx.rotate(time * 28);
  ctx.strokeStyle = '#ff715b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, -28);
  ctx.lineTo(0, 28);
  ctx.stroke();
  ctx.restore();

  // Main fuselage
  ctx.fillStyle = '#2c3f73';
  ctx.beginPath();
  ctx.ellipse(0, 6, 98, 46, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Skids
  ctx.strokeStyle = '#1b2238';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-64, 58);
  ctx.lineTo(68, 58);
  ctx.moveTo(-36, 42);
  ctx.lineTo(-36, 58);
  ctx.moveTo(36, 42);
  ctx.lineTo(36, 58);
  ctx.stroke();

  // Corporate branding
  ctx.fillStyle = '#ffc95c';
  ctx.font = '900 15px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SANTA INC.', 22, 34);
  ctx.textAlign = 'left';

  // Glass cockpit showing shocked CEO Elf inside!
  ctx.fillStyle = '#8bd4f2';
  ctx.beginPath();
  ctx.arc(-40, 2, 36, Math.PI * 0.55, Math.PI * 1.9);
  ctx.lineTo(-38, 24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  drawCartoonElf(ctx, -36, 12, { facing: -1, scale: 0.72, time, pointing: true });

  // Main rotor mast & fast spinning blades
  ctx.fillStyle = '#1b2238';
  ctx.fillRect(-7, -56, 14, 18);
  const bladeSpan = 135 + Math.sin(time * 55) * 42;
  ctx.fillStyle = 'rgba(20, 26, 48, 0.8)';
  ctx.fillRect(-bladeSpan, -60, bladeSpan * 2, 8);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.fillRect(-bladeSpan * 0.85, -62, bladeSpan * 1.7, 3);

  ctx.restore();
}

function drawGlowingVillage(ctx, view, time) {
  const { w, h } = view;
  // Snowy ground
  ctx.fillStyle = '#e8f3ff';
  ctx.fillRect(0, h - 140, w, 140);
  // Row of lit-up cozy houses
  const colors = ['#c94f54', '#5f8e91', '#d98759', '#9b6b88', '#6e8eaa'];
  for (let i = 0; i < 8; i += 1) {
    const x = 45 + i * 155;
    const hw = 108;
    const hy = h - 220 - (i % 2) * 18;
    ctx.fillStyle = colors[i % colors.length];
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.fillRect(x, hy, hw, h - 140 - hy);
    ctx.strokeRect(x, hy, hw, h - 140 - hy);
    ctx.fillStyle = '#f5f9ff';
    ctx.beginPath();
    ctx.moveTo(x - 14, hy + 2);
    ctx.lineTo(x + hw / 2, hy - 42);
    ctx.lineTo(x + hw + 14, hy + 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Glowing golden windows
    ctx.fillStyle = Math.sin(time * 3 + i) > -0.5 ? '#ffe169' : '#ffc95c';
    ctx.fillRect(x + 18, hy + 24, 24, 26);
    ctx.fillRect(x + 64, hy + 24, 24, 26);
  }
}

// ---------- ENDING SCENE 1: THE ACHIEVEMENT (10,000!) ----------
function renderEndingAchievement(ctx, view, t, globalTime) {
  const { w, h } = view;
  const zoom = lerp(1, 1.38, easeInOutCubic(clamp((t - 2.6) / 1.4, 0, 1)));
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-w / 2, -h / 2);

  // Golden triumphant night sky
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#182458');
  g.addColorStop(0.55, '#4c4678');
  g.addColorStop(1, '#d49a57');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Radial golden burst
  ctx.save();
  ctx.translate(w / 2, 230);
  for (let i = 0; i < 16; i += 1) {
    ctx.rotate((Math.PI * 2) / 16);
    ctx.fillStyle = 'rgba(255, 225, 102, 0.14)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-26, -540);
    ctx.lineTo(26, -540);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  drawGlowingVillage(ctx, view, globalTime);

  // Giant floating 10,000 score banner
  const pop = easeOutCubic(clamp(t / 0.65, 0, 1));
  ctx.save();
  ctx.translate(w / 2, 215);
  ctx.scale(pop, pop);
  ctx.fillStyle = '#ffe156';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.font = '900 108px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.strokeText('10,000', 0, 20);
  ctx.fillText('10,000', 0, 20);
  ctx.font = '900 22px Inter, sans-serif';
  ctx.fillStyle = '#fff8e9';
  ctx.fillText('SCORE MILESTONE UNLOCKED!', 0, 62);
  ctx.textAlign = 'left';
  ctx.restore();

  // Santa looking up in pure disbelief!
  drawCartoonSanta(ctx, w / 2, 468, {
    facing: 1,
    scale: 1.55,
    time: globalTime,
    pose: t > 3.5 ? 'idea' : 'standing',
    expression: 'shocked',
    speaking: t >= 3.6 && t < 7.2,
  });

  ctx.restore();
}

// ---------- ENDING SCENE 2: UNEXPECTED VISITORS (SANTA INC. CHOPPER) ----------
function renderEndingVisitors(ctx, view, t, globalTime) {
  const { w, h } = view;
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#090f24');
  g.addColorStop(0.65, '#19264d');
  g.addColorStop(1, '#2f456e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  drawGlowingVillage(ctx, view, globalTime);

  const heliEnter = easeOutCubic(clamp(t / 2.2, 0, 1));
  const heliX = lerp(1480, 740, heliEnter);
  const heliY = 178 + Math.sin(globalTime * 4) * 10;
  drawCorporateHelicopter(ctx, heliX, heliY, globalTime);

  // Giant hologram stat screen projected from chopper
  if (t > 2.4) {
    const holo = easeOutCubic(clamp((t - 2.4) / 0.5, 0, 1));
    ctx.save();
    ctx.translate(310, 250);
    ctx.scale(holo, holo);
    ctx.fillStyle = 'rgba(20, 40, 78, 0.88)';
    ctx.strokeStyle = '#7ae7ff';
    ctx.lineWidth = 4;
    roundedRect(ctx, -185, -95, 370, 190, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#7ae7ff';
    ctx.font = '800 13px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SANTA INC. ANALYTICS', 0, -56);
    ctx.fillStyle = '#ffe156';
    ctx.font = '900 32px Inter, sans-serif';
    ctx.fillText('INDIE: 10,000', 0, -10);
    ctx.fillStyle = '#ff715b';
    ctx.font = '800 22px Inter, sans-serif';
    ctx.fillText('CORP: 14', 0, 32);
    ctx.fillStyle = '#8ee3c0';
    ctx.font = '700 13px Inter, sans-serif';
    ctx.fillText('STATUS: COMPLETELY COOKED', 0, 66);
    ctx.textAlign = 'left';
    ctx.restore();
  }

  drawCartoonSanta(ctx, 520, 470, {
    facing: 1,
    scale: 1.32,
    time: globalTime,
    pose: 'standing',
    expression: 'determined',
  });
}

// ---------- ENDING SCENE 3: THE GRINCH'S BETRAYAL (HE HELPED!) ----------
function renderEndingBetrayal(ctx, view, t, globalTime) {
  const { w, h } = view;
  ctx.fillStyle = '#182552';
  ctx.fillRect(0, 0, w, h);
  drawGlowingVillage(ctx, view, globalTime);

  const grinchDrop = easeOutCubic(clamp(t / 1.4, 0, 1));
  const grinchY = lerp(-120, 478, grinchDrop);

  // Grinch beside Santa wearing a red bow / friendly smirk
  drawGrinch(
    ctx,
    {
      x: 745,
      y: grinchY,
      vx: -10,
      phase: 0,
    },
    globalTime
  );

  // Little contractor badge near Grinch
  if (t > 1.5) {
    ctx.fillStyle = '#ffe156';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    roundedRect(ctx, 795, 420, 128, 32, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = '900 11px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CO-DELIVERY ELF', 859, 440);
    ctx.textAlign = 'left';
  }

  const laughing = t >= 6.0;
  drawCartoonSanta(ctx, 525, 468, {
    facing: 1,
    scale: 1.42,
    time: globalTime,
    pose: laughing ? 'happy' : 'standing',
    expression: laughing ? 'happy' : 'confused',
    speaking: laughing,
  });

  // Handshake sparkle burst at end
  if (laughing) {
    ctx.fillStyle = '#ffe156';
    ctx.font = '900 28px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HO! HO! HO!', 525, 330 + Math.sin(globalTime * 14) * 8);
    ctx.textAlign = 'left';
  }
}

// ---------- ENDING SCENE 4: THE ULTIMATE OFFER (CONTRACT TORN!) ----------
function renderEndingOffer(ctx, view, t, globalTime) {
  const { w, h } = view;
  ctx.fillStyle = '#1b2859';
  ctx.fillRect(0, 0, w, h);
  drawGlowingVillage(ctx, view, globalTime);

  const torn = t >= 3.85;
  const tearAmt = clamp((t - 3.85) / 1.4, 0, 1);

  drawCorporateHelicopter(ctx, 930, 155 + Math.sin(globalTime * 3) * 7, globalTime);

  // Giant golden contract floating in center
  ctx.save();
  ctx.translate(640, 290);
  if (!torn) {
    ctx.fillStyle = '#fff5d6';
    ctx.strokeStyle = '#ffc95c';
    ctx.lineWidth = 5;
    roundedRect(ctx, -110, -135, 220, 270, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#182552';
    ctx.font = '900 18px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('JOB OFFER', 0, -82);
    ctx.fillStyle = '#2d8a4e';
    ctx.font = '900 26px Inter, sans-serif';
    ctx.fillText('$999M', 0, -34);
    ctx.fillStyle = '#4a5a7f';
    ctx.font = '700 13px Inter, sans-serif';
    ctx.fillText('+ LUXURY OFFICE', 0, 6);
    ctx.fillText('+ PRIVATE JET', 0, 32);
    ctx.textAlign = 'left';
  } else {
    // Torn halves fluttering away!
    ctx.save();
    ctx.translate(-tearAmt * 95, tearAmt * 110);
    ctx.rotate(-tearAmt * 0.55);
    ctx.fillStyle = '#fff5d6';
    ctx.strokeStyle = '#ffc95c';
    ctx.lineWidth = 4;
    ctx.fillRect(-105, -130, 105, 250);
    ctx.strokeRect(-105, -130, 105, 250);
    ctx.restore();

    ctx.save();
    ctx.translate(tearAmt * 95, tearAmt * 115);
    ctx.rotate(tearAmt * 0.58);
    ctx.fillStyle = '#fff5d6';
    ctx.strokeStyle = '#ffc95c';
    ctx.lineWidth = 4;
    ctx.fillRect(0, -130, 105, 250);
    ctx.strokeRect(0, -130, 105, 250);
    ctx.restore();
  }
  ctx.restore();

  drawCartoonSanta(ctx, 430, 468, {
    facing: 1,
    scale: 1.48,
    time: globalTime,
    pose: torn ? 'idea' : 'reading',
    expression: torn ? 'excited' : 'neutral',
    speaking: t >= 3.8,
  });
}

// ---------- ENDING SCENE 5: THE GRAND FINALE ----------
function renderEndingFinale(ctx, view, t, globalTime) {
  const { w, h } = view;
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#0d173d');
  g.addColorStop(0.55, '#253978');
  g.addColorStop(1, '#5d7ba3');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Fireworks across the sky!
  drawFirework(ctx, 260, 180, ((t * 0.7) % 1), '#ff715b');
  drawFirework(ctx, 640, 130, (((t + 0.45) * 0.65) % 1), '#ffe156');
  drawFirework(ctx, 1010, 195, (((t + 0.85) * 0.7) % 1), '#8ee3c0');

  drawGlowingVillage(ctx, view, globalTime);

  // Santa & Grinch flying across the village together on the Indie Sleigh!
  const flyX = lerp(-260, w + 260, clamp(t / 7.5, 0, 1));
  const flyY = 335 + Math.sin(globalTime * 3.5) * 18;
  ctx.save();
  ctx.translate(flyX, flyY);
  ctx.strokeStyle = '#ffc95c';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(22, -6);
  ctx.lineTo(135, 0);
  ctx.stroke();
  drawCartoonReindeer(ctx, 118, 12, { facing: 1, scale: 0.78, time: globalTime, running: true, rudolph: true });
  drawCartoonSleigh(ctx, 0, 14, { scale: 1.0, time: globalTime, indie: true, lights: true });
  drawGrinch(ctx, { x: -42, y: -12, vx: 10, phase: 0.2 }, globalTime);
  drawCartoonSanta(ctx, 4, -8, { facing: 1, scale: 0.78, time: globalTime, pose: 'victory', expression: 'happy' });
  ctx.restore();

  // Grand Finale Cinematic Titles
  const titleAlpha = easeOutCubic(clamp((t - 0.6) / 0.8, 0, 1));
  ctx.save();
  ctx.globalAlpha = titleAlpha;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff8e9';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.font = '900 72px Inter, sans-serif';
  ctx.strokeText('SANTA GOES INDIE', w / 2, 215);
  ctx.fillText('SANTA GOES INDIE', w / 2, 215);

  if (t > 1.8) {
    ctx.fillStyle = '#ffe156';
    ctx.font = '800 22px Inter, sans-serif';
    ctx.fillText('FIRED BY CORPORATE. POWERED BY CHRISTMAS.', w / 2, 260);
  }
  if (t > 3.8) {
    ctx.fillStyle = '#8ee3c0';
    ctx.font = '900 28px Inter, sans-serif';
    ctx.fillText('MERRY CHRISTMAS, YOU ABSOLUTE LEGEND!', w / 2, 305);
  }
  ctx.textAlign = 'left';
  ctx.restore();
}

export function renderSecretEndingScene(ctx, view, frame, globalTime) {
  const { sceneIndex, sceneTime, localProgress } = frame;
  if (sceneIndex === 0) renderEndingAchievement(ctx, view, sceneTime, globalTime);
  else if (sceneIndex === 1) renderEndingVisitors(ctx, view, sceneTime, globalTime);
  else if (sceneIndex === 2) renderEndingBetrayal(ctx, view, sceneTime, globalTime);
  else if (sceneIndex === 3) renderEndingOffer(ctx, view, sceneTime, globalTime);
  else renderEndingFinale(ctx, view, sceneTime, globalTime);

  // Smooth fade transitions between scenes
  let fade = 0;
  if (sceneTime < 0.4 && sceneIndex > 0) fade = 1 - sceneTime / 0.4;
  if (sceneIndex < 4 && localProgress > 0.92) fade = Math.max(fade, (localProgress - 0.92) / 0.08);
  if (fade > 0.01) {
    ctx.fillStyle = `rgba(10, 16, 40, ${clamp(fade, 0, 1) * 0.9})`;
    ctx.fillRect(0, 0, view.w, view.h);
  }
}
