var AudioManager = {
  audioContext: null,
  masterGain: null,
  sfxGain: null,
  bgmGain: null,
  bgmOscillator: null,
  isInitialized: false,
  
  init: function() {
    if (this.isInitialized) return;
    
    try {
      var AudioContext = window.AudioContext || window.webkitAudioContext;
      this.audioContext = new AudioContext();
      
      this.masterGain = this.audioContext.createGain();
      this.sfxGain = this.audioContext.createGain();
      this.bgmGain = this.audioContext.createGain();
      
      this.sfxGain.connect(this.masterGain);
      this.bgmGain.connect(this.masterGain);
      this.masterGain.connect(this.audioContext.destination);
      
      this.updateVolumes();
      this.isInitialized = true;
    } catch (e) {
      console.warn('Web Audio API not supported:', e);
    }
  },
  
  updateVolumes: function() {
    if (!this.isInitialized) return;
    
    var masterVolume = Config.muteAll ? 0 : 1;
    this.masterGain.gain.setValueAtTime(masterVolume, this.audioContext.currentTime);
    this.sfxGain.gain.setValueAtTime(Config.sfxVolume, this.audioContext.currentTime);
    this.bgmGain.gain.setValueAtTime(Config.bgmVolume, this.audioContext.currentTime);
  },
  
  playTone: function(frequency, duration, type, volume) {
    if (!this.isInitialized) {
      this.init();
    }
    
    if (!this.isInitialized) return;
    
    var oscillator = this.audioContext.createOscillator();
    var gainNode = this.audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(this.sfxGain);
    
    oscillator.type = type || 'sine';
    oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
    
    var vol = volume || 0.3;
    gainNode.gain.setValueAtTime(vol, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
    
    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + duration);
  },
  
  playPaddleHit: function() {
    this.playTone(440, 0.1, 'square', 0.2);
  },
  
  playWallHit: function() {
    this.playTone(220, 0.1, 'sawtooth', 0.15);
  },
  
  playScore: function() {
    var ctx = this.audioContext;
    if (!ctx) return;
    
    this.playTone(523.25, 0.15, 'sine', 0.3);
    setTimeout(function() { AudioManager.playTone(659.25, 0.15, 'sine', 0.3); }, 100);
    setTimeout(function() { AudioManager.playTone(783.99, 0.2, 'sine', 0.3); }, 200);
  },
  
  playPowerUp: function() {
    this.playTone(880, 0.2, 'triangle', 0.25);
  },
  
  playPowerDown: function() {
    this.playTone(150, 0.3, 'sawtooth', 0.2);
  },
  
  playGameOver: function() {
    var ctx = this.audioContext;
    if (!ctx) return;
    
    this.playTone(392, 0.3, 'sine', 0.3);
    setTimeout(function() { AudioManager.playTone(349.23, 0.3, 'sine', 0.3); }, 300);
    setTimeout(function() { AudioManager.playTone(329.63, 0.4, 'sine', 0.3); }, 600);
  },
  
  playMenuSelect: function() {
    this.playTone(600, 0.08, 'sine', 0.15);
  },
  
  playMenuConfirm: function() {
    this.playTone(800, 0.1, 'sine', 0.2);
  },
  
  startBGM: function() {
    if (!this.isInitialized) {
      this.init();
    }
    
    if (!this.isInitialized || this.bgmOscillator) return;
    
    this.bgmOscillator = this.audioContext.createOscillator();
    var lfo = this.audioContext.createOscillator();
    var lfoGain = this.audioContext.createGain();
    
    this.bgmOscillator.type = 'sine';
    this.bgmOscillator.frequency.setValueAtTime(110, this.audioContext.currentTime);
    
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.5, this.audioContext.currentTime);
    lfoGain.gain.setValueAtTime(10, this.audioContext.currentTime);
    
    lfo.connect(lfoGain);
    lfoGain.connect(this.bgmOscillator.frequency);
    this.bgmOscillator.connect(this.bgmGain);
    
    this.bgmOscillator.start();
    lfo.start();
  },
  
  stopBGM: function() {
    if (this.bgmOscillator) {
      this.bgmOscillator.stop();
      this.bgmOscillator = null;
    }
  },
  
  toggleMute: function() {
    Config.muteAll = !Config.muteAll;
    this.updateVolumes();
  },
  
  setSfxVolume: function(volume) {
    Config.sfxVolume = Math.max(0, Math.min(1, volume));
    this.updateVolumes();
  },
  
  setBgmVolume: function(volume) {
    Config.bgmVolume = Math.max(0, Math.min(1, volume));
    this.updateVolumes();
  }
};
