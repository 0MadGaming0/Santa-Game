import { AudioSystem } from './audio.js';
import {
  drawCollectible,
  drawGrinch,
  drawSantaInSleigh,
  drawStormCloud,
  renderCinematicScene,
} from './cartoon.js';
import {
  checkNewMilestones,
  chimneyHit,
  CINEMATIC_SCENES,
  clampSantaPosition,
  collectibleHit,
  ENDING_VOICE_CUES,
  GAMEPLAY_START,
  generateCloudForX,
  generateCollectibleForX,
  generateHouse,
  isNearMiss,
  obstacleHit,
  OPENING_VOICE_CUES,
  parseBestScore,
  PICKUP_SCORES,
  routeOutcome,
  SECRET_ENDING_SCENES,
  SECRET_ENDING_THRESHOLD,
  shouldSpawnGrinch,
  shouldTriggerSecretEnding,
} from './rules.js';
import { renderSecretEndingScene } from './secret-ending.js';

const BEST_SCORE_KEY = 'santa-goes-indie-best-score';

const canvas = document.querySelector('#game-canvas');
const ctx = canvas.getContext('2d');
const audio = new AudioSystem();
const VIEW = { w: 1280, h: 720 };

const levels = [
  { name: 'LAUNCH', speed: 1, cooldown: 0.55 },
  { name: 'TRACTION', speed: 1.15, cooldown: 0.48 },
  { name: 'SCRAPPY', speed: 1.32, cooldown: 0.42 },
  { name: 'LEGEND', speed: 1.5, cooldown: 0.36 },
];

const $ = (selector) => document.querySelector(selector);
const screens = {
  intro: $('#intro-screen'),
  menu: $('#menu-screen'),
  hud: $('#hud'),
  pause: $('#pause-screen'),
  result: $('#result-screen'),
  mobile: $('#mobile-controls'),
  settings: $('#settings-panel'),
};
const ui = {
  score: $('#score-value'),
  points: $('#points-value'),
  best: $('#best-value'),
  collected: $('#collected-value'),
  misses: $('#miss-value'),
  presents: $('#present-value'),
  level: $('#level-value'),
  levelName: $('#level-name'),
  powerBadge: $('#power-badge'),
  progress: $('#intro-progress-bar'),
  introBadge: $('#intro-scene-badge'),
  introSpeaker: $('#intro-speaker'),
  introSubtitle: $('#intro-subtitle'),
  introCaption: $('#intro-caption'),
  toast: $('#toast'),
};

// Scene SFX cues aligned to the 7-scene opening (voice playback owned by OPENING_VOICE_CUES)
const INTRO_SFX_CUES = [
  { scene: 0, at: 0.3, fn: () => audio.reindeerBells() },
  { scene: 1, at: 0.15, fn: () => audio.officeAmbience() },
  { scene: 1, at: 0.45, fn: () => audio.doorOpen() },
  { scene: 1, at: 2.75, fn: () => audio.paperShuffle() },
  { scene: 1, at: 5.75, fn: () => audio.firingSting() },
  { scene: 2, at: 1.0, fn: () => audio.emptyWallet() },
  { scene: 2, at: 3.5, fn: () => audio.noodleSlurp() },
  { scene: 2, at: 6.3, fn: () => audio.stomachGrowl() },
  { scene: 2, at: 7.4, fn: () => audio.santaSigh() },
  { scene: 3, at: 0.25, fn: () => audio.repoEngine() },
  { scene: 3, at: 0.65, fn: () => audio.repoHorn() },
  { scene: 3, at: 2.9, fn: () => audio.sleighDrag() },
  { scene: 3, at: 6.2, fn: () => audio.sadTrombone() },
  { scene: 4, at: 0.2, fn: () => audio.setMusicMood('silence') },
  { scene: 4, at: 5.2, fn: () => audio.ideaDing() },
  { scene: 4, at: 5.65, fn: () => audio.setMusicMood('adventure') },
  { scene: 4, at: 5.9, fn: () => audio.jumpWhoosh() },
  { scene: 5, at: 0.5, fn: () => audio.paperShuffle() },
  { scene: 5, at: 1.6, fn: () => audio.reindeerBells() },
  { scene: 6, at: 1.4, fn: () => audio.reindeerBells() },
  { scene: 6, at: 2.9, fn: () => audio.jumpWhoosh() },
  { scene: 6, at: 4.5, fn: () => audio.takeoffFanfare() },
  { scene: 6, at: 5.2, fn: () => audio.windRush() },
];

const SECRET_ENDING_SFX_CUES = [
  { scene: 0, at: 0.2, fn: () => audio.achievement() },
  { scene: 0, at: 3.5, fn: () => audio.firingSting() },
  { scene: 1, at: 0.2, fn: () => audio.helicopterRotor() },
  { scene: 1, at: 2.8, fn: () => audio.helicopterRotor() },
  { scene: 3, at: 3.85, fn: () => audio.contractTear() },
  { scene: 3, at: 4.1, fn: () => audio.setMusicMood('finale') },
  { scene: 4, at: 0.3, fn: () => audio.fireworkPop() },
  { scene: 4, at: 1.8, fn: () => audio.fireworkPop() },
  { scene: 4, at: 3.6, fn: () => audio.victory() },
  { scene: 4, at: 5.4, fn: () => audio.fireworkPop() },
];

class SantaHustle {
  constructor() {
    this.state = 'intro';
    this.lastTime = 0;
    this.rafId = null;
    this.introElapsed = 0;
    this.introScene = -1;
    this.introCueIndex = -1;
    this.introSceneTime = 0;
    this.introStarted = false;
    this.lastSubtitleKey = '';
    this.firedSfx = new Set();
    this.secretEndingTriggered = false;
    this.secretElapsed = 0;
    this.secretScene = -1;
    this.secretCueIndex = -1;
    this.secretSceneTime = 0;
    this.secretFiredSfx = new Set();
    this.streak = 0;
    this.endless = true;
    this.snow = [];
    this.stars = [];
    this.shootingStars = [];
    this.sparkles = [];
    this.houses = [];
    this.presents = [];
    this.collectibles = [];
    this.clouds = [];
    this.grinch = null;
    this.feedback = [];
    this.keys = { left: false, right: false, up: false, down: false };
    this.pointer = { x: 0, y: 0, down: false };
    this.toastTimer = 0;
    this.nextHouseIndex = 0;
    this.nextHouseX = 105;
    this.nextCloudIndex = 0;
    this.nextCloudX = 760;
    this.nextCollectibleIndex = 0;
    this.nextCollectibleX = 480;
    this.cameraX = GAMEPLAY_START.cameraX;
    this.player = null;
    this.score = 0;
    this.points = 0;
    this.bestScore = this.loadBestScore();
    this.collected = 0;
    this.starPicked = 0;
    this.dodges = 0;
    this.multiplierTimer = 0;
    this.shieldTimer = 0;
    this.speedBoostTimer = 0;
    this.magnetTimer = 0;
    this.slowMoTimer = 0;
    this.screenFlash = 0;
    this.screenFlashColor = '#ffc95c';
    this.unlockedMilestones = new Set();
    this.reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false;
    this.misses = 0;
    this.remaining = GAMEPLAY_START.startingPresents;
    this.nextTarget = 0;
    this.hudFadeIn = false;
    this.shootingStarTimer = 3.2;
    this.boundKeyDown = (event) => this.handleKeyDown(event);
    this.boundKeyUp = (event) => this.handleKeyUp(event);
    this.boundResize = () => this.resize();
    this.boundUnload = () => this.destroy();

    this.setupParticles();
    this.buildWorld();
    this.bindEvents();
    this.resize();
    this.rafId = window.requestAnimationFrame((time) => this.loop(time));
  }

  setupParticles() {
    this.snow = [];
    this.stars = [];
    for (let i = 0; i < 120; i += 1) {
      this.snow.push({
        x: Math.random() * VIEW.w,
        y: Math.random() * VIEW.h,
        r: Math.random() * 2.8 + 0.5,
        speed: Math.random() * 30 + 18,
        drift: Math.random() * 16 - 8,
        phase: Math.random() * Math.PI * 2,
      });
    }
    for (let i = 0; i < 70; i += 1) {
      this.stars.push({
        x: Math.random() * VIEW.w,
        y: Math.random() * 330,
        r: Math.random() * 1.7 + 0.35,
        twinkle: Math.random() * Math.PI * 2,
      });
    }
  }

  loadBestScore() {
    try {
      return parseBestScore(window.localStorage.getItem(BEST_SCORE_KEY));
    } catch {
      return 0;
    }
  }

  saveBestScore(value) {
    try {
      window.localStorage.setItem(BEST_SCORE_KEY, String(Math.floor(value)));
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }

  spawnSparkles(x, y, color = '#ffc95c', count = 10) {
    if (this.reducedMotion) return;
    for (let i = 0; i < count; i += 1) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 45 + Math.random() * 110;
      this.sparkles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 20,
        r: 2.5 + Math.random() * 3,
        color,
        life: 0.45 + Math.random() * 0.35,
      });
    }
  }

  triggerFlash(color = '#ffc95c', strength = 0.22) {
    if (this.reducedMotion) return;
    this.screenFlashColor = color;
    this.screenFlash = Math.max(this.screenFlash, strength);
  }

  buildObstacles() {
    this.clouds = [];
    this.nextCloudIndex = 0;
    this.nextCloudX = 760;
    this.grinch = {
      active: false,
      x: 1180,
      y: 165,
      vx: -185,
      hitW: 66,
      hitH: 52,
      phase: 0,
      hitCooldown: 0,
      nearMissed: false,
      respawnTimer: 3.5,
      laughPlayed: false,
    };
    this.buildCollectibles();
    this.ensureWorldAhead();
  }

  buildCollectibles() {
    this.collectibles = [];
    this.nextCollectibleIndex = 0;
    this.nextCollectibleX = 480;
  }

  ensureWorldAhead() {
    const horizon = this.cameraX + VIEW.w + 950;
    while (this.nextHouseX < horizon) {
      const house = generateHouse(this.nextHouseIndex, this.nextHouseX);
      this.houses.push(house);
      this.nextHouseX += house.w + house.gap;
      this.nextHouseIndex += 1;
    }
    while (this.nextCloudX < horizon) {
      this.clouds.push(generateCloudForX(this.nextCloudIndex, this.nextCloudX));
      this.nextCloudX += 560 + (this.nextCloudIndex % 3) * 130;
      this.nextCloudIndex += 1;
    }
    while (this.nextCollectibleX < horizon) {
      this.collectibles.push(generateCollectibleForX(this.nextCollectibleIndex, this.nextCollectibleX));
      this.nextCollectibleX += 240 + (this.nextCollectibleIndex % 3) * 55;
      this.nextCollectibleIndex += 1;
    }
  }

  pruneBehindCamera() {
    const cutoff = this.cameraX - 650;
    if (this.houses.length > 0 && this.houses[0].x + this.houses[0].w < cutoff) {
      this.houses = this.houses.filter((h) => h.x + h.w >= cutoff);
    }
    this.clouds = this.clouds.filter((c) => c.x >= cutoff);
    this.collectibles = this.collectibles.filter((item) => !item.collected && item.x >= cutoff);
  }

  handleKeyDown(event) {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'a', 'd', 'w', 's', 'A', 'D', 'W', 'S', 'p', 'P', 'Escape', 'Enter'].includes(event.key)) {
      event.preventDefault();
    }
    // During intro cinematic: only Skip actions are allowed!
    if (this.state === 'intro') {
      if (event.key === 'Escape' || event.key === 'Enter') {
        this.skipIntro();
      }
      return;
    }

    // Secret ending cannot be interrupted accidentally
    if (this.state === 'SECRET_ENDING') {
      return;
    }

    if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') this.keys.left = true;
    if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') this.keys.right = true;
    if (event.key === 'ArrowUp' || event.key === 'w' || event.key === 'W') this.keys.up = true;
    if (event.key === 'ArrowDown' || event.key === 's' || event.key === 'S') this.keys.down = true;
    if (event.key === ' ' && this.state === 'game') this.dropPresent();
    if ((event.key === 'p' || event.key === 'P' || event.key === 'Escape') && (this.state === 'game' || this.state === 'paused')) {
      this.togglePause();
    }
    if (event.key === 'Enter' && this.state === 'menu') this.startGame();
  }

  handleKeyUp(event) {
    if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') this.keys.left = false;
    if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') this.keys.right = false;
    if (event.key === 'ArrowUp' || event.key === 'w' || event.key === 'W') this.keys.up = false;
    if (event.key === 'ArrowDown' || event.key === 's' || event.key === 'S') this.keys.down = false;
  }

  bindEvents() {
    window.addEventListener('keydown', this.boundKeyDown);
    window.addEventListener('keyup', this.boundKeyUp);
    window.addEventListener('resize', this.boundResize);
    window.addEventListener('orientationchange', this.boundResize);
    window.addEventListener('beforeunload', this.boundUnload);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', this.boundResize);
      window.visualViewport.addEventListener('scroll', this.boundResize);
    }

    canvas.addEventListener('pointermove', (event) => {
      this.pointer = this.toCanvasPoint(event);
    });
    canvas.addEventListener('pointerdown', (event) => {
      audio.ensure();
      if (this.state === 'intro' || this.state === 'SECRET_ENDING') {
        audio.resumeVoice();
      }
      this.pointer = this.toCanvasPoint(event);
      this.pointer.down = true;
    });
    canvas.addEventListener('pointerup', () => {
      this.pointer.down = false;
    });

    $('#skip-intro').addEventListener('click', () => this.skipIntro());
    $('#start-button').addEventListener('click', () => this.startGame());
    $('#replay-intro-button').addEventListener('click', () => {
      audio.ensure();
      this.showIntro();
    });
    $('#pause-button').addEventListener('click', () => this.togglePause());
    $('#resume-button').addEventListener('click', () => this.togglePause());
    $('#restart-button').addEventListener('click', () => this.startGame());
    $('#pause-menu-button').addEventListener('click', () => this.showMenu());
    $('#play-again-button').addEventListener('click', () => this.startGame());
    $('#result-menu-button').addEventListener('click', () => this.showMenu());
    $('#mute-button').addEventListener('click', () => this.toggleMute());
    $('#settings-mute').addEventListener('click', () => this.toggleMute());
    $('#close-settings').addEventListener('click', () => screens.settings.classList.add('hidden'));
    $('#volume-slider').addEventListener('input', (event) => {
      audio.ensure();
      audio.setVolume(event.target.value);
    });
    $('#mute-button').addEventListener('contextmenu', (event) => {
      event.preventDefault();
      screens.settings.classList.toggle('hidden');
    });

    this.bindHoldButton($('#left-control'), 'left');
    this.bindHoldButton($('#right-control'), 'right');
    const upBtn = $('#up-control');
    const downBtn = $('#down-control');
    if (upBtn) this.bindHoldButton(upBtn, 'up');
    if (downBtn) this.bindHoldButton(downBtn, 'down');
    $('#drop-control').addEventListener('pointerdown', (event) => {
      event.preventDefault();
      audio.ensure();
      this.dropPresent();
    });
  }

  bindHoldButton(button, direction) {
    let activePointerId = null;
    const start = (event) => {
      event.preventDefault();
      if (activePointerId !== null) return;
      activePointerId = event.pointerId;
      try { button.setPointerCapture?.(event.pointerId); } catch { /* ignore */ }
      audio.ensure();
      this.keys[direction] = true;
    };
    const end = (event) => {
      event.preventDefault();
      if (activePointerId !== null && event.pointerId !== activePointerId) return;
      activePointerId = null;
      this.keys[direction] = false;
    };
    button.addEventListener('pointerdown', start);
    button.addEventListener('pointerup', end);
    button.addEventListener('pointercancel', end);
    button.addEventListener('lostpointercapture', end);
  }

  destroy() {
    if (this.rafId) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    window.removeEventListener('keydown', this.boundKeyDown);
    window.removeEventListener('keyup', this.boundKeyUp);
    window.removeEventListener('resize', this.boundResize);
    window.removeEventListener('orientationchange', this.boundResize);
    window.removeEventListener('beforeunload', this.boundUnload);
    if (window.visualViewport) {
      window.visualViewport.removeEventListener('resize', this.boundResize);
      window.visualViewport.removeEventListener('scroll', this.boundResize);
    }
    audio.cleanup();
  }

  syncViewportHeight() {
    const vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    if (vh > 0) {
      document.documentElement.style.setProperty('--app-height', `${Math.round(vh)}px`);
    }
  }

  resize() {
    this.syncViewportHeight();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = VIEW.w * dpr;
    canvas.height = VIEW.h * dpr;
    canvas.style.aspectRatio = `${VIEW.w} / ${VIEW.h}`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  toCanvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW.w,
      y: ((event.clientY - rect.top) / rect.height) * VIEW.h,
      down: this.pointer.down,
    };
  }

  loop(time) {
    const dt = Math.min(0.035, (time - this.lastTime) / 1000 || 0);
    this.lastTime = time;
    this.update(dt);
    this.render(time / 1000);
    this.rafId = window.requestAnimationFrame((nextTime) => this.loop(nextTime));
  }

  update(dt) {
    this.updateSnow(dt);
    this.updateShootingStars(dt);
    this.updateSparkles(dt);
    if (this.screenFlash > 0) this.screenFlash = Math.max(0, this.screenFlash - dt * 1.4);
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) ui.toast.classList.remove('show');
    }
    if (this.state === 'intro') this.updateIntro(dt);
    if (this.state === 'SECRET_ENDING') this.updateSecretEnding(dt);
    if (this.state === 'game') this.updateGame(dt);
    this.feedback = this.feedback.filter((item) => {
      item.y -= dt * 28;
      item.life -= dt;
      return item.life > 0;
    });
  }

  updateShootingStars(dt) {
    if (this.reducedMotion) return;
    this.shootingStarTimer -= dt;
    if (this.shootingStarTimer <= 0) {
      this.shootingStarTimer = 4.8 + Math.random() * 6.5;
      this.shootingStars.push({
        x: Math.random() * VIEW.w * 0.75 + 120,
        y: Math.random() * 140 + 25,
        vx: -280 - Math.random() * 140,
        vy: 90 + Math.random() * 65,
        life: 0.9,
      });
    }
    this.shootingStars = this.shootingStars.filter((s) => {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
      return s.life > 0;
    });
  }

  updateSparkles(dt) {
    this.sparkles = this.sparkles.filter((p) => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 120 * dt;
      p.life -= dt;
      return p.life > 0;
    });
  }

  updateSnow(dt) {
    const driftTime = performance.now() / 1000;
    this.snow.forEach((flake) => {
      flake.y += flake.speed * dt;
      flake.x += Math.sin(driftTime + flake.phase) * flake.drift * dt;
      if (flake.y > VIEW.h + 5) {
        flake.y = -5;
        flake.x = Math.random() * VIEW.w;
      }
      if (flake.x < -10) flake.x = VIEW.w + 10;
      if (flake.x > VIEW.w + 10) flake.x = -10;
    });
  }

  updateIntro(dt) {
    // Wait gracefully for first user gesture if autoplay was blocked, or start when ready
    if (!this.introStarted) {
      this.introStarted = true;
      this.playIntroCue(0);
    }

    audio.updateVoiceCue();
    this.introElapsed += dt;
    this.introSceneTime += dt;

    const cue = OPENING_VOICE_CUES[this.introCueIndex];
    if (!cue) return;

    INTRO_SFX_CUES.forEach((sfx, idx) => {
      if (sfx.scene === cue.sceneIndex && this.introSceneTime >= sfx.at && !this.firedSfx.has(idx)) {
        this.firedSfx.add(idx);
        sfx.fn();
      }
    });

    const cueProg = audio.getActiveCueProgress();
    const overall = (this.introCueIndex + cueProg) / OPENING_VOICE_CUES.length;
    if (ui.progress) ui.progress.style.width = `${Math.min(100, overall * 100)}%`;

    // Fade HUD in during final Santa launch cue
    if (this.introCueIndex === OPENING_VOICE_CUES.length - 1 && cueProg > 0.72 && !this.hudFadeIn) {
      this.hudFadeIn = true;
      this.syncHUD();
      screens.hud.classList.remove('hidden');
      screens.hud.classList.add('hud-fade-in');
    }
  }

  playIntroCue(index) {
    if (index >= OPENING_VOICE_CUES.length) {
      this.enterGameplay({ fromCinematic: true });
      return;
    }
    this.introCueIndex = index;
    const cue = OPENING_VOICE_CUES[index];
    if (cue.sceneIndex !== this.introScene) {
      this.introScene = cue.sceneIndex;
      this.introSceneTime = 0;
      const sceneMeta = CINEMATIC_SCENES[cue.sceneIndex];
      if (sceneMeta) audio.setMusicMood(sceneMeta.musicMood);
    }
    if (ui.introBadge) ui.introBadge.textContent = cue.label;
    if (ui.introCaption) ui.introCaption.classList.add('visible');
    if (ui.introSpeaker) ui.introSpeaker.textContent = cue.speaker;
    if (ui.introSubtitle) ui.introSubtitle.textContent = cue.text;

    audio.playVoiceCue(cue, () => {
      if (this.state === 'intro' && this.introCueIndex === index) {
        this.playIntroCue(index + 1);
      }
    });
  }

  skipIntro() {
    audio.ensure();
    audio.ui();
    audio.stopSpeech();
    this.enterGameplay({ fromCinematic: false });
  }

  showIntro() {
    this.state = 'intro';
    this.introElapsed = 0;
    this.introScene = -1;
    this.introCueIndex = -1;
    this.introSceneTime = 0;
    this.introStarted = false;
    this.lastSubtitleKey = '';
    this.firedSfx.clear();
    this.hudFadeIn = false;
    audio.stopSpeech();
    this.keys.left = false;
    this.keys.right = false;
    this.keys.up = false;
    this.keys.down = false;
    this.cameraX = GAMEPLAY_START.cameraX;
    this.buildWorld();
    this.nextTarget = this.findNextTarget();

    screens.intro.classList.remove('hidden');
    screens.menu.classList.add('hidden');
    screens.hud.classList.add('hidden');
    screens.hud.classList.remove('hud-fade-in');
    screens.pause.classList.add('hidden');
    screens.result.classList.add('hidden');
    screens.mobile.classList.add('hidden');
    screens.settings.classList.add('hidden');
    $('#skip-intro')?.classList.remove('hidden');
    if (ui.progress) ui.progress.style.width = '0%';
    if (ui.introCaption) ui.introCaption.classList.remove('visible');
    audio.setMusicMood(CINEMATIC_SCENES[0].musicMood);
  }

  showMenu() {
    this.state = 'menu';
    audio.stopSpeech();
    audio.setMusicMood('calm');
    screens.intro.classList.add('hidden');
    screens.menu.classList.remove('hidden');
    screens.hud.classList.add('hidden');
    screens.pause.classList.add('hidden');
    screens.result.classList.add('hidden');
    screens.mobile.classList.add('hidden');
    screens.settings.classList.add('hidden');
    $('#skip-intro')?.classList.remove('hidden');
  }

  enterGameplay({ fromCinematic = false } = {}) {
    audio.ensure();
    audio.stopSpeech();
    audio.setMusicMood('gameplay');
    this.state = 'game';
    this.score = 0;
    this.points = 0;
    this.streak = 0;
    this.collected = 0;
    this.starPicked = 0;
    this.dodges = 0;
    this.multiplierTimer = 0;
    this.shieldTimer = 0;
    this.speedBoostTimer = 0;
    this.magnetTimer = 0;
    this.slowMoTimer = 0;
    this.screenFlash = 0;
    this.sparkles = [];
    this.unlockedMilestones.clear();
    this.secretEndingTriggered = false;
    this.secretElapsed = 0;
    this.secretScene = -1;
    this.secretFiredSfx.clear();
    this.misses = 0;
    this.remaining = Infinity;
    this.cameraX = GAMEPLAY_START.cameraX;
    this.presents = [];
    this.feedback = [];
    this.keys.left = false;
    this.keys.right = false;
    this.keys.up = false;
    this.keys.down = false;
    this.buildWorld();
    this.buildObstacles();
    this.player = {
      x: GAMEPLAY_START.x,
      y: GAMEPLAY_START.y,
      vx: fromCinematic ? 120 : 0,
      vy: 0,
      state: 'flying',
      stateTimer: 0,
      cooldown: 0,
      invulnTimer: 0,
      dizzyTimer: 0,
      blink: 1.8,
      facing: 1,
      bob: 0,
    };
    this.nextTarget = this.findNextTarget();

    screens.intro.classList.add('hidden');
    screens.menu.classList.add('hidden');
    screens.pause.classList.add('hidden');
    screens.result.classList.add('hidden');
    screens.hud.classList.remove('hidden');
    screens.hud.classList.toggle('hud-fade-in', fromCinematic);
    if (window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 720) {
      screens.mobile.classList.remove('hidden');
    }
    this.syncHUD();
    this.sayToast(fromCinematic ? 'YOU’RE IN CONTROL · DROP ON GOLD CHIMNEY!' : 'ROUTE LIVE · FIND THE GOLD CHIMNEY');
  }

  startGame() {
    audio.ensure();
    audio.ui();
    this.enterGameplay({ fromCinematic: false });
  }

  buildWorld() {
    this.houses = [];
    this.nextHouseIndex = 0;
    this.nextHouseX = 105;
    this.ensureWorldAhead();
  }

  togglePause() {
    if (this.state === 'game') {
      this.state = 'paused';
      screens.pause.classList.remove('hidden');
      screens.mobile.classList.add('hidden');
      audio.ui();
    } else if (this.state === 'paused') {
      this.state = 'game';
      screens.pause.classList.add('hidden');
      if (window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 720) {
        screens.mobile.classList.remove('hidden');
      }
      audio.ui();
    }
  }

  toggleMute() {
    audio.ensure();
    const muted = audio.toggleMute();
    $('#mute-button').textContent = muted ? '×' : '♫';
    $('#mute-button').setAttribute('aria-label', muted ? 'Unmute audio' : 'Mute audio');
    $('#settings-mute').textContent = muted ? 'Unmute music & effects' : 'Mute music & effects';
  }

  addPoints(base) {
    const mult = this.multiplierTimer > 0 ? 2 : 1;
    const gained = base * mult;
    this.points += gained;
    if (this.points > this.bestScore) {
      this.bestScore = this.points;
      this.saveBestScore(this.bestScore);
    }
    if (this.state === 'game' && shouldTriggerSecretEnding(this.points, this.secretEndingTriggered)) {
      this.triggerSecretEnding();
    }
    return gained;
  }

  triggerSecretEnding() {
    if (this.secretEndingTriggered) return;
    this.secretEndingTriggered = true;
    this.state = 'SECRET_ENDING';
    this.secretElapsed = 0;
    this.secretScene = -1;
    this.secretCueIndex = -1;
    this.secretSceneTime = 0;
    this.secretFiredSfx.clear();
    this.lastSubtitleKey = '';
    this.keys.left = false;
    this.keys.right = false;
    this.keys.up = false;
    this.keys.down = false;
    this.presents = [];
    audio.stopSpeech();
    screens.hud.classList.add('hidden');
    screens.mobile.classList.add('hidden');
    screens.pause.classList.add('hidden');
    screens.intro.classList.remove('hidden');
    if (ui.progress) ui.progress.style.width = '0%';
    if (ui.introCaption) ui.introCaption.classList.remove('visible');
    const skipBtn = $('#skip-intro');
    if (skipBtn) skipBtn.classList.add('hidden');
    this.triggerFlash('#ffe156', 0.35);
    this.playEndingCue(0);
  }

  playEndingCue(index) {
    if (index >= ENDING_VOICE_CUES.length) {
      this.finishSecretEnding();
      return;
    }
    this.secretCueIndex = index;
    const cue = ENDING_VOICE_CUES[index];
    if (cue.sceneIndex !== this.secretScene) {
      this.secretScene = cue.sceneIndex;
      this.secretSceneTime = 0;
      const sceneMeta = SECRET_ENDING_SCENES[cue.sceneIndex];
      if (sceneMeta) audio.setMusicMood(sceneMeta.musicMood);
    }
    if (ui.introBadge) ui.introBadge.textContent = cue.label;
    if (ui.introCaption) ui.introCaption.classList.add('visible');
    if (ui.introSpeaker) ui.introSpeaker.textContent = cue.speaker;
    if (ui.introSubtitle) ui.introSubtitle.textContent = cue.text;

    audio.playVoiceCue(cue, () => {
      if (this.state === 'SECRET_ENDING' && this.secretCueIndex === index) {
        this.playEndingCue(index + 1);
      }
    });
  }

  updateSecretEnding(dt) {
    audio.updateVoiceCue();
    this.secretElapsed += dt;
    this.secretSceneTime += dt;

    const cue = ENDING_VOICE_CUES[this.secretCueIndex];
    if (!cue) return;

    SECRET_ENDING_SFX_CUES.forEach((sfx, idx) => {
      if (sfx.scene === cue.sceneIndex && this.secretSceneTime >= sfx.at && !this.secretFiredSfx.has(idx)) {
        this.secretFiredSfx.add(idx);
        sfx.fn();
      }
    });

    const cueProg = audio.getActiveCueProgress();
    const overall = (this.secretCueIndex + cueProg) / ENDING_VOICE_CUES.length;
    if (ui.progress) ui.progress.style.width = `${Math.min(100, overall * 100)}%`;
  }

  finishSecretEnding() {
    this.state = 'win';
    audio.stopSpeech();
    screens.intro.classList.add('hidden');
    const skipBtn = $('#skip-intro');
    if (skipBtn) skipBtn.classList.remove('hidden');
    screens.hud.classList.add('hidden');
    screens.mobile.classList.add('hidden');
    screens.result.classList.remove('hidden');
    $('#result-stamp').textContent = 'SECRET ENDING UNLOCKED ★';
    $('#result-stamp').style.background = '#ffe156';
    $('#result-kicker').textContent = 'THE CLAUS THAT BEAT CORPORATE';
    $('#result-title').textContent = 'Merry Christmas, Legend!';
    $('#result-copy').textContent = 'Fired by corporate. Powered by Christmas. You hit 10,000 points and won the whole North Pole.';
    $('#result-score').textContent = String(this.points);
    $('#result-score').nextElementSibling.textContent = `final score · ${this.score} delivered · ${this.collected} gifts · best ${this.bestScore}`;
    audio.victory();
  }

  evaluateMilestones() {
    const newly = checkNewMilestones(
      {
        delivered: this.score,
        collected: this.collected,
        starPicked: this.starPicked,
        dodges: this.dodges,
        points: this.points,
      },
      this.unlockedMilestones
    );
    newly.forEach((m) => {
      this.unlockedMilestones.add(m.id);
      this.feedback.push({ text: `★ ${m.label}!`, x: this.player.x, y: this.player.y - 68, color: '#ffe156', life: 1.5 });
      this.spawnSparkles(this.player.x, this.player.y, '#ffe156', 14);
      this.triggerFlash('#ffe156', 0.14);
      audio.achievement();
      this.sayToast(`ACHIEVEMENT · ${m.label}`);
    });
  }

  updateGame(dt) {
    const levelIndex = Math.min(levels.length - 1, Math.floor(this.score / 3));
    const level = levels[levelIndex];
    const boostFactor = this.speedBoostTimer > 0 ? 1.42 : 1;
    const dizzyFactor = this.player.dizzyTimer > 0 ? 0.58 : 1;
    const speedFactor = boostFactor * dizzyFactor;

    const dirX = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
    const dirY = (this.keys.down ? 1 : 0) - (this.keys.up ? 1 : 0);
    const accelX = 1150 * level.speed * speedFactor;
    const accelY = 980 * speedFactor;

    this.player.vx += dirX * accelX * dt;
    this.player.vy += dirY * accelY * dt;
    if (!dirX) this.player.vx *= Math.pow(0.0007, dt);
    if (!dirY) this.player.vy *= Math.pow(0.0004, dt);

    const maxVx = 390 * level.speed * speedFactor;
    const maxVy = 260 * speedFactor;
    this.player.vx = Math.max(-maxVx, Math.min(maxVx, this.player.vx));
    this.player.vy = Math.max(-maxVy, Math.min(maxVy, this.player.vy));

    const clamped = clampSantaPosition(this.player.x + this.player.vx * dt, this.player.y + this.player.vy * dt, Infinity);
    if (clamped.y !== this.player.y + this.player.vy * dt) this.player.vy = 0;
    this.player.x = clamped.x;
    this.player.y = clamped.y;

    this.player.facing = this.player.vx < -20 ? -1 : this.player.vx > 20 ? 1 : this.player.facing;
    this.player.bob += dt * (4.4 + Math.abs(this.player.vx) * 0.008);
    this.player.cooldown = Math.max(0, this.player.cooldown - dt);
    this.player.invulnTimer = Math.max(0, this.player.invulnTimer - dt);
    this.player.dizzyTimer = Math.max(0, this.player.dizzyTimer - dt);
    this.multiplierTimer = Math.max(0, this.multiplierTimer - dt);
    this.shieldTimer = Math.max(0, this.shieldTimer - dt);
    this.speedBoostTimer = Math.max(0, this.speedBoostTimer - dt);
    this.magnetTimer = Math.max(0, this.magnetTimer - dt);
    this.slowMoTimer = Math.max(0, this.slowMoTimer - dt);
    this.player.blink -= dt;
    if (this.player.blink <= 0) this.player.blink = 2.1 + Math.random() * 3.5;
    this.player.stateTimer = Math.max(0, this.player.stateTimer - dt);
    if (this.player.stateTimer === 0 && ['happy', 'disappointed', 'throwing', 'hurt'].includes(this.player.state)) {
      this.player.state = 'flying';
    }

    const targetScreenX = Math.max(0, this.player.x - 430);
    this.cameraX += (targetScreenX - this.cameraX) * Math.min(1, dt * 3.2);
    this.ensureWorldAhead();
    this.pruneBehindCamera();
    this.nextTarget = this.findNextTarget();

    const worldDt = this.slowMoTimer > 0 ? dt * 0.55 : dt;
    this.updateObstacles(worldDt, level);
    this.updateCollectibles(dt);

    this.presents.forEach((present) => {
      present.vy += 870 * dt;
      present.y += present.vy * dt;
      present.spin += dt * 10;
      present.x += present.drift * dt;
      let hit = false;
      if (present.vy > 0) {
        for (let i = 0; i < this.houses.length; i += 1) {
          const house = this.houses[i];
          const chimney = this.chimneyRect(house);
          if (!house.delivered && chimneyHit(present, chimney)) {
            house.delivered = true;
            this.score += 1;
            this.streak += 1;
            const streakBonus = Math.min(this.streak * 25, 250);
            const gained = this.addPoints(PICKUP_SCORES.delivery + streakBonus);
            this.nextTarget = this.findNextTarget();
            this.sayToast(this.streak > 1 ? `STREAK ×${this.streak}! +${gained}` : `CHIMNEY HIT · +${gained}`);
            this.player.state = 'happy';
            this.player.stateTimer = 0.7;
            this.feedback.push({ text: this.streak > 1 ? `+${gained} (${this.streak}×)` : `+${gained} PTS`, x: chimney.x + chimney.w / 2, y: chimney.y - 5, color: '#8ee3c0', life: 1.2 });
            this.spawnSparkles(chimney.x + chimney.w / 2, chimney.y, '#8ee3c0', 12);
            this.triggerFlash('#8ee3c0', 0.12);
            audio.success();
            audio.playSantaHoHoHo();
            this.evaluateMilestones();
            hit = true;
            break;
          }
        }
      }
      if (hit) present.dead = true;
      if (present.y > 710) {
        present.dead = true;
        if (!hit) this.registerMiss(present.x);
      }
    });
    this.presents = this.presents.filter((present) => !present.dead);

    const outcome = routeOutcome({ endless: this.endless, delivered: this.score, missed: this.misses, presents: this.remaining });
    if (outcome === 'win') this.finish(true);
    else if (outcome === 'gameover' && this.presents.length === 0) this.finish(false);
    this.syncHUD();
  }

  updateCollectibles(dt) {
    this.collectibles.forEach((item) => {
      if (item.collected) return;
      if (this.magnetTimer > 0 && ['present', 'gold', 'star'].includes(item.type)) {
        const dx = this.player.x - item.x;
        const dy = this.player.y - item.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 260 && dist > 1) {
          const pull = 360 * dt;
          item.x += (dx / dist) * pull;
          item.y += (dy / dist) * pull;
        }
      }
      if (!collectibleHit(this.player, item)) return;
      item.collected = true;
      this.collected += 1;

      if (item.type === 'present') {
        this.remaining += 1;
        const gained = this.addPoints(PICKUP_SCORES.present);
        this.feedback.push({ text: `+1 GIFT · +${gained}`, x: item.x, y: item.y - 12, color: '#ff9e8f', life: 1.05 });
        this.spawnSparkles(item.x, item.y, '#ff715b', 8);
        audio.collect(false);
      } else if (item.type === 'gold') {
        this.remaining += 2;
        const gained = this.addPoints(PICKUP_SCORES.gold);
        this.feedback.push({ text: `GOLD! +${gained}`, x: item.x, y: item.y - 14, color: '#ffc95c', life: 1.25 });
        this.spawnSparkles(item.x, item.y, '#ffc95c', 14);
        this.triggerFlash('#ffc95c', 0.14);
        audio.collect(true);
        this.sayToast('BONUS GOLDEN PRESENT! +2 AMMO');
      } else if (item.type === 'star') {
        this.starPicked += 1;
        this.multiplierTimer = 8;
        const gained = this.addPoints(PICKUP_SCORES.star);
        this.feedback.push({ text: `2× STAR! +${gained}`, x: item.x, y: item.y - 14, color: '#ffe156', life: 1.3 });
        this.spawnSparkles(item.x, item.y, '#ffe156', 14);
        this.triggerFlash('#ffe156', 0.15);
        audio.powerup();
        this.sayToast('STAR MULTIPLIER · 2× SCORE FOR 8s');
      } else if (item.type === 'shield') {
        this.shieldTimer = 7.5;
        this.feedback.push({ text: 'SHIELD!', x: item.x, y: item.y - 14, color: '#8ee3c0', life: 1.2 });
        this.spawnSparkles(item.x, item.y, '#8ee3c0', 12);
        audio.powerup();
        this.sayToast('SHIELD ACTIVE');
      } else if (item.type === 'speed') {
        this.speedBoostTimer = 6;
        this.feedback.push({ text: 'TURBO!', x: item.x, y: item.y - 14, color: '#7ae7ff', life: 1.2 });
        this.spawnSparkles(item.x, item.y, '#7ae7ff', 12);
        audio.powerup();
        this.sayToast('SLEIGH SPEED BOOST!');
      } else if (item.type === 'magnet') {
        this.magnetTimer = 7.5;
        this.feedback.push({ text: 'MAGNET!', x: item.x, y: item.y - 14, color: '#ff91c0', life: 1.2 });
        this.spawnSparkles(item.x, item.y, '#ff91c0', 12);
        audio.powerup();
        this.sayToast('PRESENT MAGNET ACTIVE');
      }
      this.evaluateMilestones();
    });
  }

  updateObstacles(dt, level) {
    const nowSec = performance.now() / 1000;
    // Moving Storm Clouds (with gentle sinusoidal wave patterns)
    this.clouds.forEach((cloud) => {
      cloud.hitCooldown = Math.max(0, cloud.hitCooldown - dt);
      cloud.x += cloud.vx * level.speed * dt;
      cloud.y = cloud.baseY + Math.sin(nowSec * 1.15 + cloud.phase) * cloud.waveAmp;
      if (cloud.x < Math.max(200, this.cameraX - 200)) cloud.vx = Math.abs(cloud.vx);
      if (cloud.x > this.cameraX + VIEW.w + 900) cloud.vx = -Math.abs(cloud.vx);

      if (this.player.invulnTimer <= 0 && obstacleHit(this.player, cloud)) {
        cloud.hitCooldown = 1.6;
        if (this.shieldTimer > 0) {
          this.shieldTimer = 0;
          this.player.invulnTimer = 1.0;
          this.feedback.push({ text: 'SHIELD BLOCKED!', x: this.player.x, y: this.player.y - 48, color: '#8ee3c0', life: 1.1 });
          this.spawnSparkles(this.player.x, this.player.y, '#8ee3c0', 12);
          audio.shieldBlock();
          this.sayToast('SHIELD ABSORBED THE HIT!');
          return;
        }
        this.player.invulnTimer = 1.1;
        this.player.dizzyTimer = 1.05;
        this.player.vx *= -0.45;
        this.player.state = 'hurt';
        this.player.stateTimer = 0.7;
        if (this.remaining > 3) {
          this.remaining -= 1;
        }
        this.feedback.push({ text: 'CLOUD BUMP!', x: this.player.x, y: this.player.y - 44, color: '#ffc95c', life: 1.1 });
        audio.cloudBump();
        this.sayToast('STORM CLOUD! DODGE WITH ↑/↓');
      } else if (isNearMiss(this.player, cloud)) {
        cloud.nearMissed = true;
        this.dodges += 1;
        this.slowMoTimer = 0.55;
        this.addPoints(15);
        this.feedback.push({ text: 'CLOSE DODGE +15', x: this.player.x, y: this.player.y - 42, color: '#7ae7ff', life: 1.0 });
        audio.nearMiss();
        this.evaluateMilestones();
      }
    });

    // Animated Grinch Enemy (introduced gradually after 2 deliveries)
    if (!this.grinch || !shouldSpawnGrinch(this.score)) return;
    const g = this.grinch;
    g.hitCooldown = Math.max(0, g.hitCooldown - dt);

    if (!g.active) {
      g.respawnTimer -= dt;
      if (g.respawnTimer <= 0) {
        g.active = true;
        g.laughPlayed = false;
        g.nearMissed = false;
        const fromRight = Math.random() > 0.35;
        g.x = fromRight ? this.cameraX + VIEW.w + 90 : Math.max(40, this.cameraX - 90);
        g.y = 100 + Math.random() * 145;
        g.vx = (fromRight ? -1 : 1) * (175 + level.speed * 42);
      }
      return;
    }

    g.x += g.vx * dt;
    if (!g.laughPlayed && g.x > this.cameraX && g.x < this.cameraX + VIEW.w) {
      g.laughPlayed = true;
      audio.grinchLaugh();
    }

    if (this.player.invulnTimer <= 0 && obstacleHit(this.player, g)) {
      g.hitCooldown = 2.0;
      if (this.shieldTimer > 0) {
        this.shieldTimer = 0;
        this.player.invulnTimer = 1.2;
        this.feedback.push({ text: 'BLOCKED GRINCH!', x: this.player.x, y: this.player.y - 52, color: '#8ee3c0', life: 1.2 });
        this.spawnSparkles(this.player.x, this.player.y, '#8ee3c0', 14);
        audio.shieldBlock();
        this.sayToast('SHIELD BLOCKED THE GRINCH!');
        return;
      }
      this.player.invulnTimer = 1.5;
      this.player.state = 'hurt';
      this.player.stateTimer = 0.85;
      this.player.vx = g.vx * 0.4;
      this.misses += 1;
      this.streak = 0;
      this.points = Math.max(0, this.points - 40);
      this.feedback.push({ text: 'GRINCH HIT! -40', x: this.player.x, y: this.player.y - 52, color: '#ff8f7d', life: 1.25 });
      audio.grinchLaugh();
      this.sayToast('GRINCH SABOTAGE · STREAK RESET!');
    } else if (isNearMiss(this.player, g)) {
      g.nearMissed = true;
      this.dodges += 1;
      this.slowMoTimer = 0.65;
      this.addPoints(30);
      this.feedback.push({ text: 'DODGED GRINCH! +30', x: this.player.x, y: this.player.y - 50, color: '#ffe156', life: 1.15 });
      audio.nearMiss();
      this.evaluateMilestones();
    }

    if (g.x < this.cameraX - 240 || g.x > this.cameraX + VIEW.w + 240) {
      g.active = false;
      g.respawnTimer = Math.max(2.6, 4.4 - level.speed * 0.5) + Math.random() * 1.8;
    }
  }

  chimneyRect(house) {
    return { x: house.chimneyX - 11, y: house.roofY - 48, w: 22, h: 41 };
  }

  registerMiss(x) {
    this.misses += 1;
    this.streak = 0;
    this.points = Math.max(0, this.points - 25);
    this.player.state = 'disappointed';
    this.player.stateTimer = 0.75;
    this.feedback.push({ text: 'MISSED -25', x, y: 610, color: '#ff8f7d', life: 1.05 });
    audio.miss();
    this.sayToast('MISSED · STREAK RESET — KEEP FLYING!');
  }

  findNextTarget() {
    const index = this.houses.findIndex((house) => !house.delivered && house.x + house.w >= this.cameraX + 40);
    return index < 0 ? 0 : index;
  }

  dropPresent() {
    if (this.state !== 'game' || !this.player || this.player.cooldown > 0) return;
    const levelIndex = Math.min(levels.length - 1, Math.floor(this.score / 3));
    this.player.cooldown = levels[levelIndex].cooldown;
    this.player.state = 'throwing';
    this.player.stateTimer = 0.42;
    this.presents.push({
      x: this.player.x - 10,
      y: this.player.y + 42,
      w: 18,
      h: 18,
      vy: 80,
      drift: this.player.vx * 0.1,
      spin: 0,
      dead: false,
    });
    audio.drop();
    this.syncHUD();
  }

  finish(won) {
    if (this.state === 'win' || this.state === 'gameover') return;
    this.state = won ? 'win' : 'gameover';
    this.player.state = won ? 'victory' : 'disappointed';
    this.player.stateTimer = 999;
    const isNewBest = this.points > 0 && this.points >= this.bestScore;
    if (isNewBest) {
      this.saveBestScore(this.bestScore);
      this.spawnSparkles(this.player.x, this.player.y, '#ffe156', 24);
      this.triggerFlash('#ffe156', 0.25);
    }
    screens.mobile.classList.add('hidden');
    screens.hud.classList.add('hidden');
    screens.result.classList.remove('hidden');
    $('#result-stamp').textContent = isNewBest ? 'NEW HIGH SCORE ★' : won ? 'ROUTE COMPLETE' : 'ROUTE INTERRUPTED';
    $('#result-stamp').style.background = isNewBest ? '#ffe156' : won ? '#8ee3c0' : '#ff8f7d';
    $('#result-kicker').textContent = won ? 'THE NORTH POLE HAS A NEW MVP' : 'THE REINDEER ARE REQUESTING A RETRO';
    $('#result-title').textContent = won ? 'You made it work.' : 'The route got away.';
    $('#result-copy').textContent = won
      ? 'Turns out a little grit beats a giant payroll.'
      : 'Every indie founder has a rough first night. Refuel, reload, run it back.';
    $('#result-score').textContent = String(this.points);
    $('#result-score').nextElementSibling.textContent = `points · ${this.score} delivered · ${this.collected} gifts · best ${this.bestScore}`;
    if (won) audio.victory();
    else audio.miss();
  }

  syncHUD() {
    ui.score.textContent = String(this.score);
    if (ui.points) ui.points.textContent = String(this.points);
    if (ui.best) ui.best.textContent = String(Math.max(this.bestScore, SECRET_ENDING_THRESHOLD));
    if (ui.collected) ui.collected.textContent = String(this.collected);
    ui.misses.textContent = String(this.misses);
    ui.presents.textContent = '∞';
    const levelIndex = Math.min(levels.length - 1, Math.floor(this.score / 3));
    ui.level.textContent = String(levelIndex + 1).padStart(2, '0');
    ui.levelName.textContent = levels[levelIndex].name;
    if (ui.powerBadge) {
      const badges = [];
      if (this.streak > 1) badges.push(`STREAK ×${this.streak}`);
      if (this.multiplierTimer > 0) badges.push(`2× ${Math.ceil(this.multiplierTimer)}s`);
      if (this.shieldTimer > 0) badges.push(`SHIELD ${Math.ceil(this.shieldTimer)}s`);
      if (this.speedBoostTimer > 0) badges.push(`TURBO ${Math.ceil(this.speedBoostTimer)}s`);
      if (this.magnetTimer > 0) badges.push(`MAGNET ${Math.ceil(this.magnetTimer)}s`);
      ui.powerBadge.textContent = badges.join(' · ');
      ui.powerBadge.classList.toggle('hidden', badges.length === 0);
    }
  }

  sayToast(message) {
    ui.toast.textContent = message;
    ui.toast.classList.add('show');
    this.toastTimer = 2.2;
  }

  render(time) {
    ctx.clearRect(0, 0, VIEW.w, VIEW.h);
    if (this.state === 'intro') {
      const idx = Math.max(0, this.introScene);
      const moodIdx = Math.min(CINEMATIC_SCENES.length - 1, Math.max(0, idx - 1));
      const dur = idx === 0 ? 12 : idx === 5 ? 12 : (CINEMATIC_SCENES[moodIdx]?.duration || 9);
      const frame = {
        sceneIndex: idx,
        sceneTime: Math.min(dur - 0.1, this.introSceneTime),
        localProgress: Math.min(0.9, this.introSceneTime / dur),
      };
      renderCinematicScene(ctx, VIEW, frame, time, (t) => {
        this.drawSky(t, 1);
        this.drawParallax(t, 0);
        this.drawVillage(t);
      });
      this.drawSnow(0.55);
    } else if (this.state === 'SECRET_ENDING') {
      const idx = Math.max(0, this.secretScene);
      const dur = SECRET_ENDING_SCENES[idx]?.duration || 9;
      const frame = {
        sceneIndex: idx,
        sceneTime: Math.min(dur - 0.1, this.secretSceneTime),
        localProgress: Math.min(0.9, this.secretSceneTime / dur),
      };
      renderSecretEndingScene(ctx, VIEW, frame, time);
      this.drawSnow(0.45);
    } else if (['game', 'paused', 'win', 'gameover'].includes(this.state)) {
      this.renderWorld(time);
    } else {
      this.renderMenuBackdrop(time);
    }
  }

  drawSky(time, intensity = 1) {
    const gradient = ctx.createLinearGradient(0, 0, 0, VIEW.h);
    gradient.addColorStop(0, '#101a3c');
    gradient.addColorStop(0.58, '#28386f');
    gradient.addColorStop(1, '#6a87a8');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    this.stars.forEach((star) => {
      const alpha = 0.33 + (Math.sin(time * 1.8 + star.twinkle) + 1) * 0.22;
      ctx.globalAlpha = alpha * intensity;
      ctx.fillStyle = '#fff9dc';
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = intensity;
    ctx.fillStyle = '#ffefbb';
    ctx.beginPath();
    ctx.arc(1034, 117, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#dfe9f9';
    ctx.beginPath();
    ctx.arc(1056, 96, 49, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Shooting stars streaking across the winter sky
    this.shootingStars.forEach((s) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, s.life);
      ctx.strokeStyle = '#fff5cf';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - s.vx * 0.14, s.y - s.vy * 0.14);
      ctx.stroke();
      ctx.restore();
    });
  }

  renderMenuBackdrop(time) {
    this.drawSky(time, 0.95);
    this.drawParallax(time, 0);
    drawSantaInSleigh(ctx, 690 + Math.sin(time * 0.7) * 80, 210 + Math.sin(time * 1.8) * 14, {
      facing: 1,
      time,
      state: 'flying',
      scale: 0.92,
    });
    this.drawSnow(0.72);
  }

  renderWorld(time) {
    this.drawSky(time, 1);
    this.drawParallax(time, this.cameraX);
    ctx.save();
    ctx.translate(-this.cameraX, 0);
    this.drawVillage(time);
    this.collectibles.forEach((item) => drawCollectible(ctx, item, time));
    this.clouds.forEach((cloud) => drawStormCloud(ctx, cloud, time));
    if (this.grinch && this.grinch.active) drawGrinch(ctx, this.grinch, time);
    this.presents.forEach((present) => this.drawPresent(present));
    if (this.player) {
      const invulnFlash = this.player.invulnTimer > 0 && Math.floor(time * 14) % 2 === 0;
      if (!invulnFlash) {
        const pitch = (this.player.vy / 280) * 0.18 + (this.player.vx / 420) * 0.08 * this.player.facing;
        drawSantaInSleigh(ctx, this.player.x, this.player.y + Math.sin(this.player.bob) * 5, {
          facing: this.player.facing,
          time,
          state: this.player.state,
          blink: this.player.blink < 0.17,
          tilt: pitch,
          shield: this.shieldTimer > 0,
          magnet: this.magnetTimer > 0,
          speedBoost: this.speedBoostTimer > 0,
        });
      }
    }
    this.sparkles.forEach((p) => {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    this.feedback.forEach((item) => {
      ctx.globalAlpha = Math.max(0, item.life);
      ctx.fillStyle = item.color;
      ctx.font = '900 14px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(item.text, item.x, item.y);
      ctx.textAlign = 'left';
      ctx.globalAlpha = 1;
    });
    ctx.restore();
    this.drawSnow(0.62);
    if (this.screenFlash > 0.01) {
      ctx.save();
      ctx.globalAlpha = this.screenFlash;
      ctx.fillStyle = this.screenFlashColor;
      ctx.fillRect(0, 0, VIEW.w, VIEW.h);
      ctx.restore();
    }
    if (this.state === 'paused') this.drawDimmer();
  }

  drawParallax(time, cameraX) {
    const ground = 620;
    ctx.fillStyle = '#13204a';
    ctx.beginPath();
    ctx.moveTo(0, 438);
    for (let x = -50; x <= VIEW.w + 50; x += 100) {
      ctx.lineTo(x, 438 + Math.sin(x * 0.014 + cameraX * 0.001) * 28);
    }
    ctx.lineTo(VIEW.w, ground);
    ctx.lineTo(0, ground);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#1b2b5a';
    ctx.beginPath();
    ctx.moveTo(0, 487);
    for (let x = -50; x <= VIEW.w + 50; x += 130) {
      ctx.lineTo(x, 487 + Math.sin(x * 0.011 + cameraX * 0.0015 + 2) * 30);
    }
    ctx.lineTo(VIEW.w, ground);
    ctx.lineTo(0, ground);
    ctx.closePath();
    ctx.fill();

    for (let i = 0; i < 9; i += 1) {
      const x = ((i * 187 - cameraX * 0.18) % (VIEW.w + 260)) - 130;
      this.drawPine(x, 535 + (i % 2) * 12, 0.85 + (i % 3) * 0.1, '#263a6b');
    }
  }

  drawVillage(time) {
    const startX = this.cameraX - 100;
    const spanW = VIEW.w + 200;
    ctx.fillStyle = '#e9f4ff';
    ctx.fillRect(startX, 620, spanW, 120);
    ctx.fillStyle = '#c5d9ed';
    ctx.fillRect(startX, 635, spanW, 6);
    this.houses.forEach((house, index) => {
      if (house.x + house.w < this.cameraX - 120 || house.x > this.cameraX + VIEW.w + 120) return;
      this.drawHouse(house, index);
      if (house.id % 3 === 0) this.drawPine(house.x - 34, 568, 0.66, '#203664');
      if (house.id % 4 === 1) this.drawTree(house.x + house.w + 22, 572, 0.8, time);
    });
    const target = this.houses[this.nextTarget];
    if (target && !target.delivered) {
      const chimney = this.chimneyRect(target);
      const pulse = 1 + Math.sin(time * 4) * 0.12;
      ctx.strokeStyle = '#ffc95c';
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.arc(chimney.x + chimney.w / 2, chimney.y - 13, 15 * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#ffc95c';
      ctx.font = '900 11px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('DROP HERE', chimney.x + chimney.w / 2, chimney.y - 37);
      ctx.textAlign = 'left';
    }
  }

  drawHouse(house, index) {
    const { x, w, roofY } = house;
    ctx.fillStyle = house.color;
    ctx.fillRect(x, roofY, w, 210);
    ctx.fillStyle = '#a6c1d9';
    ctx.beginPath();
    ctx.moveTo(x - 22, roofY + 2);
    ctx.lineTo(x + w / 2, roofY - 68);
    ctx.lineTo(x + w + 22, roofY + 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f5f9ff';
    ctx.beginPath();
    ctx.moveTo(x - 22, roofY + 2);
    ctx.lineTo(x + w / 2, roofY - 68);
    ctx.lineTo(x + w + 22, roofY + 2);
    ctx.lineTo(x + w + 10, roofY + 7);
    ctx.lineTo(x + w / 2, roofY - 53);
    ctx.lineTo(x - 10, roofY + 7);
    ctx.closePath();
    ctx.fill();
    const chimney = this.chimneyRect(house);
    ctx.fillStyle = '#733f50';
    ctx.fillRect(chimney.x, chimney.y, chimney.w, chimney.h);
    ctx.fillStyle = '#a6535e';
    ctx.fillRect(chimney.x - 4, chimney.y, chimney.w + 8, 7);
    for (let i = 0; i < house.lights; i += 1) {
      const wx = x + 20 + (i % 3) * 40;
      const wy = roofY + 50 + Math.floor(i / 3) * 61;
      ctx.fillStyle = '#172958';
      ctx.fillRect(wx, wy, 26, 35);
      ctx.fillStyle = house.delivered ? '#8ee3c0' : '#ffc95c';
      ctx.globalAlpha = 0.74 + Math.sin(performance.now() * 0.002 + i) * 0.1;
      ctx.fillRect(wx + 5, wy + 5, 16, 25);
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = '#5d3448';
    ctx.fillRect(x + w / 2 - 19, roofY + 135, 38, 75);
    ctx.fillStyle = '#ffc95c';
    ctx.beginPath();
    ctx.arc(x + w / 2 + 9, roofY + 171, 3, 0, Math.PI * 2);
    ctx.fill();
    if (house.delivered) {
      ctx.fillStyle = '#8ee3c0';
      ctx.font = '900 12px Inter, sans-serif';
      ctx.fillText('✓', chimney.x + 4, chimney.y - 8);
    }
    if (index % 2 === 0) {
      ctx.strokeStyle = '#ffc95c';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 18, roofY + 17);
      ctx.lineTo(x + w - 18, roofY + 17);
      ctx.stroke();
    }
  }

  drawPine(x, y, scale, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#533e49';
    ctx.fillRect(-7, 38, 14, 46);
    ctx.fillStyle = color;
    [[0, -35, 40], [0, -2, 54], [0, 34, 68]].forEach(([cx, cy, width]) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - 54);
      ctx.lineTo(cx - width / 2, cy + 25);
      ctx.lineTo(cx + width / 2, cy + 25);
      ctx.closePath();
      ctx.fill();
    });
    ctx.fillStyle = '#eaf4ff';
    ctx.beginPath();
    ctx.moveTo(-17, -18);
    ctx.lineTo(0, -54);
    ctx.lineTo(18, -18);
    ctx.lineTo(10, -22);
    ctx.lineTo(0, -38);
    ctx.lineTo(-10, -21);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawTree(x, y, scale, time) {
    this.drawPine(x, y, scale, '#2f6a66');
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.strokeStyle = '#ffc95c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-22, -28);
    ctx.quadraticCurveTo(2, -10, 21, 11);
    ctx.stroke();
    ctx.fillStyle = Math.sin(time * 4) > 0 ? '#ff715b' : '#ffe169';
    ctx.beginPath();
    ctx.arc(-11, -28, 4, 0, Math.PI * 2);
    ctx.arc(8, -6, 4, 0, Math.PI * 2);
    ctx.arc(19, 12, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawPresent(present) {
    ctx.save();
    ctx.translate(present.x + present.w / 2, present.y + present.h / 2);
    ctx.rotate(present.spin);
    ctx.fillStyle = '#ff715b';
    ctx.fillRect(-9, -9, 18, 18);
    ctx.fillStyle = '#ffc95c';
    ctx.fillRect(-2, -9, 4, 18);
    ctx.fillRect(-9, -2, 18, 4);
    ctx.strokeStyle = '#f7e8c4';
    ctx.lineWidth = 2;
    ctx.strokeRect(-9, -9, 18, 18);
    ctx.restore();
  }

  drawSnow(alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#f4f8ff';
    this.snow.forEach((flake) => {
      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  drawDimmer() {
    ctx.fillStyle = 'rgba(8, 15, 39, .34)';
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  }
}

new SantaHustle();
