var GameState = {
  MENU: 'menu',
  PLAYING: 'playing',
  PAUSED: 'paused',
  GAME_OVER: 'gameover',
  OPTIONS: 'options',
  MODE_SELECT: 'modeselect',
  AI_DIFFICULTY: 'aidifficulty',
  CUSTOM_RULES: 'customrules'
};

var GameMode = {
  CLASSIC: 'classic',
  SURVIVAL: 'survival',
  CHALLENGE: 'challenge'
};

var AIDifficulty = {
  EASY: 'easy',
  MEDIUM: 'medium',
  HARD: 'hard'
};

var Config = {
  canvasWidth: 960,
  canvasHeight: 600,
  paddleWidth: 24,
  paddleHeight: 96,
  paddleSpeed: 600,
  ballSize: 48,
  ballSpeed: 300,
  winScore: 10,
  maxBalls: 3,
  powerUpInterval: 10000,
  powerUpDuration: 5000,
  survivalLives: 3,
  challengeLevels: 5,
  
  currentState: GameState.MENU,
  currentMode: GameMode.CLASSIC,
  currentDifficulty: AIDifficulty.MEDIUM,
  isSinglePlayer: true,
  
  sfxVolume: 0.5,
  bgmVolume: 0.3,
  muteAll: false,
  
  customRules: {
    ballSpeedMultiplier: 1.0,
    paddleSizeMultiplier: 1.0,
    powerUpsEnabled: true,
    curvedPaddles: true,
    oneHitKill: false,
    suddenDeath: false
  }
};

var GameData = {
  p1Score: 0,
  p2Score: 0,
  survivalLives: Config.survivalLives,
  challengeLevel: 1,
  combo: 0,
  timeElapsed: 0,
  powerUps: [],
  activePowerUps: [],
  balls: []
};
