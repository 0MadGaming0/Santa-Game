import assert from 'node:assert/strict';
import {
  AUDIO_PATHS,
  checkNewMilestones,
  chimneyHit,
  CINEMATIC_SCENES,
  CINEMATIC_TOTAL_DURATION,
  clampSantaPosition,
  collectibleHit,
  ENDING_VOICE_CUES,
  GAMEPLAY_BOUNDS,
  GAMEPLAY_START,
  generateCloudForX,
  generateCollectibleForX,
  generateHouse,
  getCinematicFrame,
  getSecretEndingFrame,
  isNearMiss,
  obstacleHit,
  OPENING_VOICE_CUES,
  parseBestScore,
  routeOutcome,
  SECRET_ENDING_SCENES,
  SECRET_ENDING_THRESHOLD,
  SECRET_ENDING_TOTAL_DURATION,
  shouldSpawnGrinch,
  shouldTriggerSecretEnding,
} from '../src/rules.js';

export { chimneyHit, routeOutcome };

// Existing chimney delivery & route outcome tests (finite & endless mode)
assert.equal(chimneyHit({ x: 100, y: 80, w: 16, h: 18, vy: 200 }, { x: 108, y: 90, w: 24, h: 34 }), true);
assert.equal(chimneyHit({ x: 30, y: 80, w: 16, h: 18, vy: 200 }, { x: 108, y: 90, w: 24, h: 34 }), false);
assert.equal(routeOutcome({ endless: false, delivered: 10, missed: 0, presents: 8 }), 'win');
assert.equal(routeOutcome({ endless: false, delivered: 4, missed: 5, presents: 8 }), 'gameover');
assert.equal(routeOutcome({ endless: false, delivered: 4, missed: 2, presents: 4 }), 'playing');
// Endless mode: unlimited supplies, never ends from misses or 0 presents
assert.equal(routeOutcome({ endless: true, delivered: 0, missed: 99, presents: 0 }), 'playing');
assert.equal(routeOutcome({ endless: true, delivered: 10, missed: 0, presents: Infinity }), 'playing');

// Cinematic timeline ordering & determinism
assert.equal(CINEMATIC_SCENES.length, 5);
assert.deepEqual(
  CINEMATIC_SCENES.map((s) => s.id),
  ['firing', 'rock-bottom', 'repossession', 'comeback', 'flight']
);

const startFrame = getCinematicFrame(0);
assert.equal(startFrame.sceneIndex, 0);
assert.equal(startFrame.isComplete, false);

const scene1Fired = getCinematicFrame(6.2);
assert.equal(scene1Fired.sceneIndex, 0);
assert.equal(scene1Fired.subtitle?.speaker, 'SANTA');
assert.match(scene1Fired.subtitle?.text || '', /YOU’RE FIRED/);

const scene4Comeback = getCinematicFrame(35.0);
assert.equal(scene4Comeback.sceneIndex, 3);
assert.match(scene4Comeback.subtitle?.text || '', /GOING INDIE/);

const endFrame = getCinematicFrame(CINEMATIC_TOTAL_DURATION);
assert.equal(endFrame.sceneIndex, 4);
assert.equal(endFrame.isComplete, true);
assert.equal(endFrame.totalProgress, 1);

// Seamless gameplay start coordinates sanity
assert.equal(GAMEPLAY_START.x, 270);
assert.equal(GAMEPLAY_START.y, 155);
assert.equal(GAMEPLAY_START.cameraX, 0);

// New obstacle collision tests (storm cloud & Grinch)
const santa = { x: 500, y: 180 };
assert.equal(obstacleHit(santa, { x: 510, y: 190, hitW: 70, hitH: 34, hitCooldown: 0 }), true);
assert.equal(obstacleHit(santa, { x: 510, y: 190, hitW: 70, hitH: 34, hitCooldown: 0.5 }), false);
assert.equal(obstacleHit(santa, { x: 900, y: 190, hitW: 70, hitH: 34, hitCooldown: 0 }), false);

// Gradual Grinch introduction
assert.equal(shouldSpawnGrinch(0), false);
assert.equal(shouldSpawnGrinch(1), false);
assert.equal(shouldSpawnGrinch(2), true);

// Vertical & horizontal movement boundary clamping (supports infinite forward X)
assert.deepEqual(clampSantaPosition(10, 10, 4300), { x: GAMEPLAY_BOUNDS.minX, y: GAMEPLAY_BOUNDS.minY });
assert.deepEqual(clampSantaPosition(5000, 500, 4300), { x: 4300, y: GAMEPLAY_BOUNDS.maxY });
assert.deepEqual(clampSantaPosition(25000, 180, Infinity), { x: 25000, y: 180 });

// Procedural infinite house, cloud & collectible generation
const h1 = generateHouse(0, 105);
const h2 = generateHouse(1, h1.x + h1.w + h1.gap);
assert.equal(h1.x, 105);
assert.ok(h2.x > h1.x + h1.w);
assert.ok(h1.chimneyX >= h1.x && h1.chimneyX <= h1.x + h1.w);
assert.ok(h2.roofY >= 414 && h2.roofY <= 458);
const c1 = generateCloudForX(0, 760);
const g1 = generateCollectibleForX(0, 480);
assert.equal(c1.x, 760);
assert.equal(g1.x, 480);

// Collectible pickup collision
assert.equal(collectibleHit({ x: 300, y: 150 }, { x: 310, y: 160, radius: 20, collected: false }), true);
assert.equal(collectibleHit({ x: 300, y: 150 }, { x: 310, y: 160, radius: 20, collected: true }), false);
assert.equal(collectibleHit({ x: 300, y: 150 }, { x: 700, y: 160, radius: 20, collected: false }), false);

// Near-miss dodge detection
assert.equal(isNearMiss({ x: 500, y: 140 }, { x: 520, y: 205, nearMissed: false, hitCooldown: 0 }), true);
assert.equal(isNearMiss({ x: 500, y: 140 }, { x: 520, y: 205, nearMissed: true, hitCooldown: 0 }), false);
assert.equal(isNearMiss({ x: 500, y: 140 }, { x: 800, y: 205, nearMissed: false, hitCooldown: 0 }), false);

// Milestones & best-score persistence parsing
const unlocked = new Set();
const newly = checkNewMilestones({ collected: 1, starPicked: 1, dodges: 3, points: 520, delivered: 2 }, unlocked);
assert.deepEqual(newly.map((m) => m.id), ['first-catch', 'star-power', 'dodge-master', 'high-flyer']);
assert.equal(parseBestScore('420'), 420);
assert.equal(parseBestScore('invalid'), 0);
assert.equal(parseBestScore('-15'), 0);

// Secret ending threshold, one-time triggering & timeline order
assert.equal(SECRET_ENDING_THRESHOLD, 10000);
assert.equal(shouldTriggerSecretEnding(9999, false), false);
assert.equal(shouldTriggerSecretEnding(10000, false), true);
assert.equal(shouldTriggerSecretEnding(15000, true), false);
// After restart (alreadyTriggered reset to false), it can trigger again
assert.equal(shouldTriggerSecretEnding(10000, false), true);

assert.equal(SECRET_ENDING_SCENES.length, 5);
assert.deepEqual(
  SECRET_ENDING_SCENES.map((s) => s.id),
  ['achievement', 'visitors', 'betrayal', 'offer', 'finale']
);
const seStart = getSecretEndingFrame(0);
assert.equal(seStart.sceneIndex, 0);
assert.equal(seStart.isComplete, false);
const seQuote = getSecretEndingFrame(4.2);
assert.match(seQuote.subtitle?.text || '', /TEN THOUSAND/);
const seGrinch = getSecretEndingFrame(19.5);
assert.equal(seGrinch.subtitle?.speaker, 'GRINCH');
assert.match(seGrinch.subtitle?.text || '', /NEEDED A JOB/);
const seEnd = getSecretEndingFrame(SECRET_ENDING_TOTAL_DURATION);
assert.equal(seEnd.isComplete, true);
assert.equal(seEnd.totalProgress, 1);

// Voice-synced cue tables reference all 5 real recordings and cover scenes 0..4
assert.ok(AUDIO_PATHS.narratorStart.includes('Narrator%20Start.mp3'));
assert.ok(AUDIO_PATHS.santaStart.includes('Santa%20Start.mp3'));
assert.ok(AUDIO_PATHS.narratorEnd.includes('Narrator%20End.mp3'));
assert.ok(AUDIO_PATHS.santaEnd.includes('Santa%20End.mp3'));
assert.ok(AUDIO_PATHS.santaLaugh.includes('Santa%20laugh.mp3'));
assert.equal(OPENING_VOICE_CUES.length, 9);
assert.equal(ENDING_VOICE_CUES.length, 5);
assert.deepEqual([...new Set(OPENING_VOICE_CUES.map((c) => c.sceneIndex))], [0, 1, 2, 3, 4, 5, 6]);
assert.deepEqual([...new Set(ENDING_VOICE_CUES.map((c) => c.sceneIndex))], [0, 1, 2, 3, 4]);

// Verify optimized target durations (opening: 35-45s, ending: 20-30s)
const openingDuration = OPENING_VOICE_CUES.reduce((sum, c) => sum + (c.end - c.start), 0);
const endingDuration = ENDING_VOICE_CUES.reduce((sum, c) => sum + (c.end - c.start), 0);
assert.ok(openingDuration >= 35 && openingDuration <= 45, `opening duration ${openingDuration}s out of 35-45s range`);
assert.ok(endingDuration >= 20 && endingDuration <= 30, `ending duration ${endingDuration}s out of 20-30s range`);

console.log('game-rules.test.js: all assertions passed');
