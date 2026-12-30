export const AUDIO_PATHS = {
  narratorStart: './public/narrator%20audio/Narrator%20Start.mp3',
  santaStart: './public/santa%20audio/Santa%20Start.mp3',
  narratorEnd: './public/narrator%20audio/Narrator%20End.mp3',
  santaEnd: './public/santa%20audio/Santa%20End.mp3',
  santaLaugh: './public/santa%20audio/Santa%20laugh.mp3',
};

// Tight audio-driven opening story cues (~44.2s total, inside 35-45s target)
export const OPENING_VOICE_CUES = [
  { id: 'op-0', sceneIndex: 0, label: 'SCENE 1 · NORTH POLE', track: 'narratorStart', start: 14.0, end: 19.2, speaker: 'NARRATOR', text: 'It all began at the North Pole, where snow was falling and bells were ringing.' },
  { id: 'op-1', sceneIndex: 0, label: 'SCENE 1 · NORTH POLE', track: 'santaStart', start: 0.0, end: 4.2, speaker: 'SANTA', text: 'Ho ho ho! Another wonderful Christmas is coming!' },
  { id: 'op-2', sceneIndex: 1, label: 'SCENE 2 · FIRED!', track: 'narratorStart', start: 53.0, end: 57.6, speaker: 'NARRATOR', text: 'In a shocking corporate decision, Santa was handed a pink slip.' },
  { id: 'op-3', sceneIndex: 1, label: 'SCENE 2 · FIRED!', track: 'santaStart', start: 5.0, end: 11.4, speaker: 'SANTA', text: 'Wait, what’s this? A pink slip? For me? What?! I’ve been fired?!' },
  { id: 'op-4', sceneIndex: 2, label: 'SCENE 3 · BROKE', track: 'narratorStart', start: 78.5, end: 84.5, speaker: 'NARRATOR', text: 'Instant noodles, an empty refrigerator, and unhappy reindeer.' },
  { id: 'op-5', sceneIndex: 3, label: 'SCENE 4 · REPOSSESSED', track: 'santaStart', start: 24.6, end: 29.2, speaker: 'SANTA', text: 'And now they’ve taken my sleigh too! Hey, that’s my sleigh!' },
  { id: 'op-6', sceneIndex: 4, label: 'SCENE 5 · GOING INDIE', track: 'santaStart', start: 57.0, end: 60.2, speaker: 'SANTA', text: 'That’s right — I’M GOING INDIE!' },
  { id: 'op-7', sceneIndex: 5, label: 'SCENE 6 · NEW BUSINESS', track: 'narratorStart', start: 145.0, end: 149.2, speaker: 'NARRATOR', text: 'With a rebuilt sleigh and loyal reindeer, he was ready!' },
  { id: 'op-8', sceneIndex: 6, label: 'SCENE 7 · TAKEOFF!', track: 'santaStart', start: 74.4, end: 80.2, speaker: 'SANTA', text: 'Are you ready, boys? On Dasher, on Dancer — let’s go!' },
];

// Tight audio-driven secret ending cues (~26.5s total, inside 20-30s target)
export const ENDING_VOICE_CUES = [
  { id: 'ed-0', sceneIndex: 0, label: 'SECRET ENDING · 10,000!', track: 'santaEnd', start: 0.0, end: 5.2, speaker: 'SANTA', text: 'Wait... ten thousand?! Ho ho ho! We actually did it!' },
  { id: 'ed-1', sceneIndex: 1, label: 'SECRET ENDING · SANTA INC.', track: 'narratorEnd', start: 22.0, end: 26.8, speaker: 'NARRATOR', text: 'It’s Santa Incorporated! Shocked by his incredible success!' },
  { id: 'ed-2', sceneIndex: 2, label: 'SECRET ENDING · THE GRINCH', track: 'santaEnd', start: 42.0, end: 47.4, speaker: 'SANTA', text: 'You, the Grinch? Wanted a job? Welcome aboard, buddy!' },
  { id: 'ed-3', sceneIndex: 3, label: 'SECRET ENDING · THE OFFER', track: 'santaEnd', start: 35.0, end: 39.8, speaker: 'SANTA', text: 'I’m my own boss now. Thanks, but I’m not coming back!' },
  { id: 'ed-4', sceneIndex: 4, label: 'SECRET ENDING · FINALE', track: 'narratorEnd', start: 102.0, end: 108.5, speaker: 'NARRATOR', text: 'Santa Goes Indie. Fired by corporate. Powered by Christmas. Merry Christmas!' },
];

export const CINEMATIC_SCENES = [
  {
    id: 'firing',
    index: 0,
    label: 'SCENE 1 · SANTA INC.',
    duration: 10.5,
    musicMood: 'office',
    subtitles: [
      { start: 0.4, end: 3.1, speaker: 'ELF EXEC', text: 'Santa! Corporate has made a final decision.' },
      { start: 3.3, end: 5.8, speaker: 'SANTA', text: 'Wait... what is this pink envelope?' },
      { start: 6.0, end: 8.6, speaker: 'SANTA', text: 'YOU’RE FIRED?! After 1,742 years?!' },
      { start: 8.8, end: 10.4, speaker: 'NARRATOR', text: 'With one stamp, the North Pole let him go.' },
    ],
  },
  {
    id: 'rock-bottom',
    index: 1,
    label: 'SCENE 2 · ROCK BOTTOM',
    duration: 9.5,
    musicMood: 'sad',
    subtitles: [
      { start: 0.4, end: 3.2, speaker: 'NARRATOR', text: 'No pension. No bonus. Just an empty wallet.' },
      { start: 3.4, end: 6.2, speaker: 'SANTA', text: 'Instant noodles again... at least the broth is warm.' },
      { start: 6.4, end: 9.3, speaker: 'NARRATOR', text: 'Even the reindeer were staring through the window.' },
    ],
  },
  {
    id: 'repossession',
    index: 2,
    label: 'SCENE 3 · REPOSSESSION',
    duration: 8.5,
    musicMood: 'repo',
    subtitles: [
      { start: 0.3, end: 2.9, speaker: 'REPO TEAM', text: 'Company property! Hook up the sleigh!' },
      { start: 3.1, end: 5.9, speaker: 'SANTA', text: 'Hey! Wait! Not the sleigh! Stop!' },
      { start: 6.1, end: 8.4, speaker: 'NARRATOR', text: 'They towed away the last piece of Christmas.' },
    ],
  },
  {
    id: 'comeback',
    index: 3,
    label: 'SCENE 4 · THE COMEBACK',
    duration: 9.0,
    musicMood: 'calm',
    subtitles: [
      { start: 0.3, end: 2.7, speaker: 'NARRATOR', text: 'Empty pockets. Quiet night. Almost over.' },
      { start: 2.9, end: 5.3, speaker: 'NARRATOR', text: 'Until he saw the kids still waiting below.' },
      { start: 5.5, end: 8.9, speaker: 'SANTA', text: 'WHO NEEDS CORPORATE FUNDING? I’M GOING INDIE!' },
    ],
  },
  {
    id: 'flight',
    index: 4,
    label: 'SCENE 5 · INDEPENDENT FLIGHT',
    duration: 9.0,
    musicMood: 'adventure',
    subtitles: [
      { start: 0.3, end: 2.8, speaker: 'SANTA', text: 'Scrap wood, string lights, and pure grit!' },
      { start: 3.0, end: 5.4, speaker: 'SANTA', text: 'Crew! Time to fly our own route!' },
      { start: 5.6, end: 8.8, speaker: 'NARRATOR', text: 'Take control — the last Christmas hustle begins!' },
    ],
  },
];

export const CINEMATIC_TOTAL_DURATION = CINEMATIC_SCENES.reduce((sum, s) => sum + s.duration, 0);

export const GAMEPLAY_START = {
  x: 270,
  y: 155,
  cameraX: 0,
  targetDeliveries: 10,
  missLimit: 5,
  startingPresents: 18,
};

export const GAMEPLAY_BOUNDS = {
  minX: 85,
  maxXPadding: 180,
  minY: 68,
  maxY: 300,
};

export const PICKUP_SCORES = {
  present: 10,
  gold: 25,
  star: 15,
  delivery: 100,
};

export const MILESTONES = [
  { id: 'first-catch', label: 'FIRST CATCH', check: ({ collected }) => collected >= 1 },
  { id: 'star-power', label: 'STAR POWER 2×', check: ({ starPicked }) => starPicked >= 1 },
  { id: 'dodge-master', label: 'DODGE MASTER', check: ({ dodges }) => dodges >= 3 },
  { id: 'high-flyer', label: '500 CLUB', check: ({ points }) => points >= 500 },
  { id: 'indie-legend', label: 'INDIE LEGEND', check: ({ delivered }) => delivered >= 10 },
];

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function lerp(a, b, t) {
  return a + (b - a) * clamp(t, 0, 1);
}

export function easeOutCubic(t) {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

export function easeInOutCubic(t) {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function getCinematicFrame(elapsed) {
  const safeElapsed = Math.max(0, elapsed);
  if (safeElapsed >= CINEMATIC_TOTAL_DURATION) {
    const last = CINEMATIC_SCENES[CINEMATIC_SCENES.length - 1];
    return {
      sceneIndex: last.index,
      scene: last,
      sceneTime: last.duration,
      localProgress: 1,
      totalProgress: 1,
      isComplete: true,
      subtitle: null,
    };
  }

  let acc = 0;
  for (let i = 0; i < CINEMATIC_SCENES.length; i += 1) {
    const scene = CINEMATIC_SCENES[i];
    if (safeElapsed < acc + scene.duration) {
      const sceneTime = safeElapsed - acc;
      const subtitle = scene.subtitles.find((line) => sceneTime >= line.start && sceneTime < line.end) || null;
      return {
        sceneIndex: i,
        scene,
        sceneTime,
        localProgress: clamp(sceneTime / scene.duration, 0, 1),
        totalProgress: clamp(safeElapsed / CINEMATIC_TOTAL_DURATION, 0, 1),
        isComplete: false,
        subtitle,
      };
    }
    acc += scene.duration;
  }

  const fallback = CINEMATIC_SCENES[0];
  return {
    sceneIndex: 0,
    scene: fallback,
    sceneTime: 0,
    localProgress: 0,
    totalProgress: 0,
    isComplete: false,
    subtitle: null,
  };
}

export function chimneyHit(present, chimney) {
  return (
    present.vy > 0 &&
    present.x + present.w > chimney.x &&
    present.x < chimney.x + chimney.w &&
    present.y + present.h >= chimney.y &&
    present.y <= chimney.y + chimney.h
  );
}

export function rectOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function santaHitbox(player) {
  return {
    x: player.x - 42,
    y: player.y - 16,
    w: 94,
    h: 58,
  };
}

export function obstacleHit(player, obstacle) {
  if (!player || !obstacle || obstacle.hitCooldown > 0) return false;
  return rectOverlap(santaHitbox(player), {
    x: obstacle.x - obstacle.hitW / 2,
    y: obstacle.y - obstacle.hitH / 2,
    w: obstacle.hitW,
    h: obstacle.hitH,
  });
}

export const SECRET_ENDING_THRESHOLD = 10000;

export const SECRET_ENDING_SCENES = [
  {
    id: 'achievement',
    index: 0,
    label: 'SECRET ENDING · 10,000!',
    duration: 7.5,
    musicMood: 'calm',
    subtitles: [
      { start: 0.5, end: 3.4, speaker: 'NARRATOR', text: 'Wait a minute... look at that score!' },
      { start: 3.6, end: 7.2, speaker: 'SANTA', text: 'WAIT... TEN THOUSAND?!' },
    ],
  },
  {
    id: 'visitors',
    index: 1,
    label: 'SECRET ENDING · UNEXPECTED VISITORS',
    duration: 8.0,
    musicMood: 'repo',
    subtitles: [
      { start: 0.4, end: 3.2, speaker: 'NARRATOR', text: 'Suddenly, a Santa Inc. chopper darkened the sky!' },
      { start: 3.4, end: 7.6, speaker: 'ELF CEO', text: 'THAT’S IMPOSSIBLE! HE’S OUTPERFORMING THE ENTIRE COMPANY!' },
    ],
  },
  {
    id: 'betrayal',
    index: 2,
    label: 'SECRET ENDING · PLOT TWIST',
    duration: 7.5,
    musicMood: 'office',
    subtitles: [
      { start: 0.4, end: 3.1, speaker: 'NARRATOR', text: 'Turns out Santa wasn’t flying entirely solo...' },
      { start: 3.3, end: 6.2, speaker: 'GRINCH', text: 'WHAT? I NEEDED A JOB TOO!' },
      { start: 6.3, end: 7.4, speaker: 'SANTA', text: 'HO HO HO! Pull up a seat!' },
    ],
  },
  {
    id: 'offer',
    index: 3,
    label: 'SECRET ENDING · THE ULTIMATE OFFER',
    duration: 7.5,
    musicMood: 'silence',
    subtitles: [
      { start: 0.4, end: 3.4, speaker: 'ELF CEO', text: 'Come back! Huge salary! Luxury office!' },
      { start: 3.8, end: 7.3, speaker: 'SANTA', text: 'THANKS, BUT I’M THE BOSS NOW!' },
    ],
  },
  {
    id: 'finale',
    index: 4,
    label: 'SECRET ENDING · THE GRAND FINALE',
    duration: 9.5,
    musicMood: 'finale',
    subtitles: [
      { start: 0.5, end: 3.4, speaker: 'NARRATOR', text: 'Fired by corporate. Powered by Christmas.' },
      { start: 3.6, end: 9.0, speaker: 'SANTA', text: 'MERRY CHRISTMAS, YOU ABSOLUTE LEGEND!' },
    ],
  },
];

export const SECRET_ENDING_TOTAL_DURATION = SECRET_ENDING_SCENES.reduce((sum, s) => sum + s.duration, 0);

export function getSecretEndingFrame(elapsed) {
  const safeElapsed = Math.max(0, elapsed);
  if (safeElapsed >= SECRET_ENDING_TOTAL_DURATION) {
    const last = SECRET_ENDING_SCENES[SECRET_ENDING_SCENES.length - 1];
    return {
      sceneIndex: last.index,
      scene: last,
      sceneTime: last.duration,
      localProgress: 1,
      totalProgress: 1,
      isComplete: true,
      subtitle: null,
    };
  }
  let acc = 0;
  for (let i = 0; i < SECRET_ENDING_SCENES.length; i += 1) {
    const scene = SECRET_ENDING_SCENES[i];
    if (safeElapsed < acc + scene.duration) {
      const sceneTime = safeElapsed - acc;
      const subtitle = scene.subtitles.find((line) => sceneTime >= line.start && sceneTime < line.end) || null;
      return {
        sceneIndex: i,
        scene,
        sceneTime,
        localProgress: clamp(sceneTime / scene.duration, 0, 1),
        totalProgress: clamp(safeElapsed / SECRET_ENDING_TOTAL_DURATION, 0, 1),
        isComplete: false,
        subtitle,
      };
    }
    acc += scene.duration;
  }
  return { sceneIndex: 0, scene: SECRET_ENDING_SCENES[0], sceneTime: 0, localProgress: 0, totalProgress: 0, isComplete: false, subtitle: null };
}

export function shouldTriggerSecretEnding(points, alreadyTriggered = false) {
  return !alreadyTriggered && points >= SECRET_ENDING_THRESHOLD;
}

export function routeOutcome({ endless = true, delivered = 0, missed = 0, presents = Infinity, target = GAMEPLAY_START.targetDeliveries, missLimit = GAMEPLAY_START.missLimit }) {
  if (endless) return 'playing';
  if (delivered >= target) return 'win';
  if (missed >= missLimit || (presents <= 0 && delivered < target)) return 'gameover';
  return 'playing';
}

export function shouldSpawnGrinch(delivered) {
  return delivered >= 2;
}

export function clampSantaPosition(x, y, maxX = Infinity) {
  return {
    x: clamp(x, GAMEPLAY_BOUNDS.minX, maxX),
    y: clamp(y, GAMEPLAY_BOUNDS.minY, GAMEPLAY_BOUNDS.maxY),
  };
}

const HOUSE_COLORS = ['#c94f54', '#d98759', '#5f8e91', '#9b6b88', '#c26a55', '#6e8eaa', '#4f7c6b', '#a85b6c'];

export function generateHouse(index, startX = 105) {
  const seed = Math.abs(index * 16807) % 2147483647;
  const w = 148 + (seed % 34);
  const gap = 64 + ((seed >> 3) % 48);
  const roofY = 414 + ((seed >> 5) % 44);
  const chimneyOffset = 46 + ((seed >> 7) % Math.max(24, w - 92));
  return {
    id: index,
    x: startX,
    w,
    gap,
    roofY,
    chimneyX: startX + chimneyOffset,
    color: HOUSE_COLORS[index % HOUSE_COLORS.length],
    delivered: false,
    lights: (index % 4) + 2,
    roofStyle: index % 3,
  };
}

export function generateCollectibleForX(index, x) {
  const cycle = ['present', 'gold', 'present', 'star', 'shield', 'present', 'magnet', 'gold', 'speed', 'present'];
  const type = cycle[index % cycle.length];
  const y = 102 + ((index * 53) % 148);
  return {
    id: index,
    x,
    y,
    type,
    radius: 20,
    phase: index * 0.65,
    collected: false,
  };
}

export function generateCloudForX(index, x) {
  const baseY = 105 + ((index * 67) % 130);
  const dir = index % 2 === 0 ? -1 : 1;
  return {
    id: index,
    x,
    y: baseY,
    baseY,
    vx: dir * (26 + (index % 4) * 8),
    hitW: 72 + (index % 3) * 6,
    hitH: 34,
    scale: 0.86 + (index % 3) * 0.08,
    phase: index * 1.13,
    hitCooldown: 0,
    nearMissed: false,
    waveAmp: 12 + (index % 4) * 6,
  };
}

export function collectibleHit(player, item) {
  if (!player || !item || item.collected) return false;
  const r = item.radius || 18;
  return rectOverlap(santaHitbox(player), {
    x: item.x - r,
    y: item.y - r,
    w: r * 2,
    h: r * 2,
  });
}

export function isNearMiss(player, obstacle) {
  if (!player || !obstacle || obstacle.nearMissed || obstacle.hitCooldown > 0) return false;
  const dx = Math.abs(player.x - obstacle.x);
  const dy = Math.abs(player.y - obstacle.y);
  return dx < 95 && dy > 44 && dy < 92;
}

export function checkNewMilestones(stats, unlockedIds = new Set()) {
  const newlyUnlocked = [];
  for (let i = 0; i < MILESTONES.length; i += 1) {
    const m = MILESTONES[i];
    if (!unlockedIds.has(m.id) && m.check(stats)) {
      newlyUnlocked.push(m);
    }
  }
  return newlyUnlocked;
}

export function parseBestScore(raw) {
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
}
