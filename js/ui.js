var UI = {
  selectedIndex: 0,
  menuItems: [],
  sliderValue: 50,
  activeSlider: null,
  
  menuStates: {
    main: [
      { text: '单人模式', action: 'singlePlayer' },
      { text: '双人模式', action: 'multiPlayer' },
      { text: '游戏模式', action: 'modeSelect' },
      { text: '设置', action: 'options' }
    ],
    difficulty: [
      { text: '简单', action: 'easy' },
      { text: '中等', action: 'medium' },
      { text: '困难', action: 'hard' },
      { text: '返回', action: 'back' }
    ],
    modeSelect: [
      { text: '经典模式', action: 'classic' },
      { text: '生存模式', action: 'survival' },
      { text: '闯关模式', action: 'challenge' },
      { text: '自定义规则', action: 'customRules' },
      { text: '返回', action: 'back' }
    ],
    pause: [
      { text: '继续游戏', action: 'resume' },
      { text: '重新开始', action: 'restart' },
      { text: '设置', action: 'optionsInGame' },
      { text: '返回主菜单', action: 'mainMenu' }
    ],
    options: [
      { text: '音效: ' + Math.round(Config.sfxVolume * 100) + '%', action: 'sfxVolume', isSlider: true },
      { text: 'BGM: ' + Math.round(Config.bgmVolume * 100) + '%', action: 'bgmVolume', isSlider: true },
      { text: Config.muteAll ? '静音: 开' : '静音: 关', action: 'toggleMute' },
      { text: '返回', action: 'back' }
    ],
    customRules: [
      { text: '球速: ' + (Config.customRules.ballSpeedMultiplier * 100) + '%', action: 'ballSpeed', isSlider: true },
      { text: '球拍大小: ' + (Config.customRules.paddleSizeMultiplier * 100) + '%', action: 'paddleSize', isSlider: true },
      { text: '道具: ' + (Config.customRules.powerUpsEnabled ? '开' : '关'), action: 'togglePowerUps' },
      { text: '弯曲球拍: ' + (Config.customRules.curvedPaddles ? '开' : '关'), action: 'toggleCurved' },
      { text: '一击必杀: ' + (Config.customRules.oneHitKill ? '开' : '关'), action: 'toggleOneHit' },
      { text: '突然死亡: ' + (Config.customRules.suddenDeath ? '开' : '关'), action: 'toggleSuddenDeath' },
      { text: '返回', action: 'back' }
    ]
  },
  
  init: function() {
    this.selectedIndex = 0;
    this.menuItems = this.menuStates.main;
  },
  
  getCurrentMenu: function() {
    switch(Config.currentState) {
      case GameState.MENU:
        return this.menuStates.main;
      case GameState.AI_DIFFICULTY:
        return this.menuStates.difficulty;
      case GameState.MODE_SELECT:
        return this.menuStates.modeSelect;
      case GameState.PAUSED:
        return this.menuStates.pause;
      case GameState.OPTIONS:
        return this.menuStates.options;
      case GameState.CUSTOM_RULES:
        return this.menuStates.customRules;
      default:
        return this.menuStates.main;
    }
  },
  
  updateMenuText: function() {
    var options = this.menuStates.options;
    options[0].text = '音效: ' + Math.round(Config.sfxVolume * 100) + '%';
    options[1].text = 'BGM: ' + Math.round(Config.bgmVolume * 100) + '%';
    options[2].text = Config.muteAll ? '静音: 开' : '静音: 关';
    
    var custom = this.menuStates.customRules;
    custom[0].text = '球速: ' + (Config.customRules.ballSpeedMultiplier * 100) + '%';
    custom[1].text = '球拍大小: ' + (Config.customRules.paddleSizeMultiplier * 100) + '%';
    custom[2].text = '道具: ' + (Config.customRules.powerUpsEnabled ? '开' : '关');
    custom[3].text = '弯曲球拍: ' + (Config.customRules.curvedPaddles ? '开' : '关');
    custom[4].text = '一击必杀: ' + (Config.customRules.oneHitKill ? '开' : '关');
    custom[5].text = '突然死亡: ' + (Config.customRules.suddenDeath ? '开' : '关');
  },
  
  navigateUp: function() {
    AudioManager.playMenuSelect();
    this.selectedIndex = (this.selectedIndex - 1 + this.getCurrentMenu().length) % this.getCurrentMenu().length;
  },
  
  navigateDown: function() {
    AudioManager.playMenuSelect();
    this.selectedIndex = (this.selectedIndex + 1) % this.getCurrentMenu().length;
  },
  
  navigateLeft: function() {
    var menu = this.getCurrentMenu();
    var item = menu[this.selectedIndex];
    
    if (item && item.isSlider) {
      AudioManager.playMenuSelect();
      if (item.action === 'sfxVolume') {
        Config.sfxVolume = Math.max(0, Config.sfxVolume - 0.1);
        AudioManager.setSfxVolume(Config.sfxVolume);
      } else if (item.action === 'bgmVolume') {
        Config.bgmVolume = Math.max(0, Config.bgmVolume - 0.1);
        AudioManager.setBgmVolume(Config.bgmVolume);
      } else if (item.action === 'ballSpeed') {
        Config.customRules.ballSpeedMultiplier = Math.max(0.5, Config.customRules.ballSpeedMultiplier - 0.1);
      } else if (item.action === 'paddleSize') {
        Config.customRules.paddleSizeMultiplier = Math.max(0.5, Config.customRules.paddleSizeMultiplier - 0.1);
      }
      this.updateMenuText();
    }
  },
  
  navigateRight: function() {
    var menu = this.getCurrentMenu();
    var item = menu[this.selectedIndex];
    
    if (item && item.isSlider) {
      AudioManager.playMenuSelect();
      if (item.action === 'sfxVolume') {
        Config.sfxVolume = Math.min(1, Config.sfxVolume + 0.1);
        AudioManager.setSfxVolume(Config.sfxVolume);
      } else if (item.action === 'bgmVolume') {
        Config.bgmVolume = Math.min(1, Config.bgmVolume + 0.1);
        AudioManager.setBgmVolume(Config.bgmVolume);
      } else if (item.action === 'ballSpeed') {
        Config.customRules.ballSpeedMultiplier = Math.min(2, Config.customRules.ballSpeedMultiplier + 0.1);
      } else if (item.action === 'paddleSize') {
        Config.customRules.paddleSizeMultiplier = Math.min(2, Config.customRules.paddleSizeMultiplier + 0.1);
      }
      this.updateMenuText();
    }
  },
  
  select: function() {
    AudioManager.playMenuConfirm();
    var menu = this.getCurrentMenu();
    var item = menu[this.selectedIndex];
    
    if (!item) return;
    
    switch(item.action) {
      case 'singlePlayer':
        Config.isSinglePlayer = true;
        this.selectedIndex = 0;
        Config.currentState = GameState.AI_DIFFICULTY;
        break;
        
      case 'multiPlayer':
        Config.isSinglePlayer = false;
        this.selectedIndex = 0;
        Config.currentState = GameState.MODE_SELECT;
        break;
        
      case 'modeSelect':
        this.selectedIndex = 0;
        Config.currentState = GameState.MODE_SELECT;
        break;
        
      case 'easy':
        Config.currentDifficulty = AIDifficulty.EASY;
        AIController.init(AIDifficulty.EASY);
        this.selectedIndex = 0;
        Config.currentState = GameState.MODE_SELECT;
        break;
        
      case 'medium':
        Config.currentDifficulty = AIDifficulty.MEDIUM;
        AIController.init(AIDifficulty.MEDIUM);
        this.selectedIndex = 0;
        Config.currentState = GameState.MODE_SELECT;
        break;
        
      case 'hard':
        Config.currentDifficulty = AIDifficulty.HARD;
        AIController.init(AIDifficulty.HARD);
        this.selectedIndex = 0;
        Config.currentState = GameState.MODE_SELECT;
        break;
        
      case 'classic':
        Config.currentMode = GameMode.CLASSIC;
        this.startGame();
        break;
        
      case 'survival':
        Config.currentMode = GameMode.SURVIVAL;
        GameData.survivalLives = Config.survivalLives;
        this.startGame();
        break;
        
      case 'challenge':
        Config.currentMode = GameMode.CHALLENGE;
        GameData.challengeLevel = 1;
        this.startGame();
        break;
        
      case 'customRules':
        this.selectedIndex = 0;
        Config.currentState = GameState.CUSTOM_RULES;
        break;
        
      case 'resume':
        Config.currentState = GameState.PLAYING;
        this.selectedIndex = 0;
        break;
        
      case 'restart':
        this.resetGameData();
        reset();
        Config.currentState = GameState.PLAYING;
        this.selectedIndex = 0;
        break;
        
      case 'options':
      case 'optionsInGame':
        this.selectedIndex = 0;
        this.previousState = Config.currentState;
        Config.currentState = GameState.OPTIONS;
        break;
        
      case 'mainMenu':
        this.resetGameData();
        this.selectedIndex = 0;
        Config.currentState = GameState.MENU;
        AudioManager.stopBGM();
        break;
        
      case 'toggleMute':
        AudioManager.toggleMute();
        this.updateMenuText();
        break;
        
      case 'togglePowerUps':
        Config.customRules.powerUpsEnabled = !Config.customRules.powerUpsEnabled;
        this.updateMenuText();
        break;
        
      case 'toggleCurved':
        Config.customRules.curvedPaddles = !Config.customRules.curvedPaddles;
        this.updateMenuText();
        break;
        
      case 'toggleOneHit':
        Config.customRules.oneHitKill = !Config.customRules.oneHitKill;
        this.updateMenuText();
        break;
        
      case 'toggleSuddenDeath':
        Config.customRules.suddenDeath = !Config.customRules.suddenDeath;
        this.updateMenuText();
        break;
        
      case 'back':
        this.selectedIndex = 0;
        if (Config.currentState === GameState.OPTIONS) {
          if (this.previousState === GameState.PAUSED) {
            Config.currentState = GameState.PAUSED;
          } else {
            Config.currentState = GameState.MENU;
          }
        } else if (Config.currentState === GameState.CUSTOM_RULES) {
          Config.currentState = GameState.MODE_SELECT;
        } else if (Config.currentState === GameState.AI_DIFFICULTY) {
          Config.currentState = GameState.MENU;
        } else if (Config.currentState === GameState.MODE_SELECT) {
          if (Config.isSinglePlayer) {
            Config.currentState = GameState.AI_DIFFICULTY;
          } else {
            Config.currentState = GameState.MENU;
          }
        }
        break;
    }
  },
  
  startGame: function() {
    this.resetGameData();
    this.applyCustomRules();
    reset();
    Config.currentState = GameState.PLAYING;
    AudioManager.init();
    AudioManager.startBGM();
  },
  
  resetGameData: function() {
    p1.score = 0;
    p2.score = 0;
    GameData.p1Score = 0;
    GameData.p2Score = 0;
    GameData.survivalLives = Config.survivalLives;
    GameData.challengeLevel = 1;
    GameData.combo = 0;
    GameData.timeElapsed = 0;
    GameData.balls = [];
    PowerUpManager.init();
    
    invertedControlsP1 = false;
    invertedControlsP2 = false;
    blindP1 = false;
    blindP2 = false;
  },
  
  applyCustomRules: function() {
    ball.speed = Config.ballSpeed * Config.customRules.ballSpeedMultiplier;
    
    p1.height = Config.paddleHeight * Config.customRules.paddleSizeMultiplier;
    p2.height = Config.paddleHeight * Config.customRules.paddleSizeMultiplier;
    
    p1.hasShield = false;
    p2.hasShield = false;
  },
  
  renderMenu: function() {
    var menu = this.getCurrentMenu();
    var centerX = canvas.width / 2;
    var itemSpacing = 65;
    var totalMenuHeight = menu.length * itemSpacing;
    var startY = 140;
    
    if (startY + totalMenuHeight > canvas.height - 80) {
      startY = (canvas.height - totalMenuHeight - 80) / 2 + 60;
    }
    
    ctx.save();
    
    ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    var title = this.getTitle();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 56px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(title, centerX, 75);
    
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(centerX - 150, 95);
    ctx.lineTo(centerX + 150, 95);
    ctx.stroke();
    
    for (var i = 0; i < menu.length; i++) {
      var item = menu[i];
      var y = startY + i * itemSpacing;
      
      if (i === this.selectedIndex) {
        ctx.fillStyle = 'rgba(255, 255, 0, 0.1)';
        ctx.fillRect(centerX - 200, y - 30, 400, 50);
        
        ctx.fillStyle = '#ffff00';
        ctx.font = 'bold 26px Arial';
        
        ctx.fillText('►  ' + item.text + '  ◄', centerX, y);
        
        if (item.isSlider) {
          var sliderX = centerX - 100;
          var sliderY = y + 12;
          var sliderWidth = 200;
          var value = this.getSliderValue(item.action);
          
          ctx.fillStyle = 'rgba(80, 80, 80, 0.8)';
          ctx.fillRect(sliderX, sliderY, sliderWidth, 10);
          
          ctx.fillStyle = '#ffff00';
          ctx.fillRect(sliderX, sliderY, sliderWidth * value, 10);
          
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(sliderX + sliderWidth * value, sliderY + 5, 6, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.fillStyle = '#cccccc';
        ctx.font = '22px Arial';
        ctx.fillText(item.text, centerX, y);
      }
    }
    
    ctx.fillStyle = '#888888';
    ctx.font = '14px Arial';
    ctx.fillText('↑↓ 选择  |  Enter 确认  |  ←→ 调节滑块  |  ESC 返回', centerX, canvas.height - 35);
    
    ctx.restore();
  },
  
  getTitle: function() {
    switch(Config.currentState) {
      case GameState.MENU:
        return 'PONG';
      case GameState.AI_DIFFICULTY:
        return '选择难度';
      case GameState.MODE_SELECT:
        return '选择模式';
      case GameState.PAUSED:
        return '游戏暂停';
      case GameState.OPTIONS:
        return '设置';
      case GameState.CUSTOM_RULES:
        return '自定义规则';
      default:
        return 'PONG';
    }
  },
  
  getSliderValue: function(action) {
    switch(action) {
      case 'sfxVolume':
        return Config.sfxVolume;
      case 'bgmVolume':
        return Config.bgmVolume;
      case 'ballSpeed':
        return (Config.customRules.ballSpeedMultiplier - 0.5) / 1.5;
      case 'paddleSize':
        return (Config.customRules.paddleSizeMultiplier - 0.5) / 1.5;
      default:
        return 0.5;
    }
  },
  
  renderPauseOverlay: function() {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  },
  
  renderGameOver: function(winner) {
    var centerX = canvas.width / 2;
    
    ctx.save();
    
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = '#ffff00';
    ctx.font = '48px Arial';
    ctx.textAlign = 'center';
    
    var title = '';
    if (Config.currentMode === GameMode.SURVIVAL) {
      title = '游戏结束';
    } else if (Config.currentMode === GameMode.CHALLENGE) {
      if (winner === 'player') {
        title = '恭喜通关!';
      } else {
        title = '挑战失败';
      }
    } else {
      title = (winner === 1 ? '玩家1' : (Config.isSinglePlayer ? 'AI' : '玩家2')) + ' 获胜!';
    }
    
    ctx.fillText(title, centerX, canvas.height / 2 - 60);
    
    ctx.fillStyle = '#ffffff';
    ctx.font = '24px Arial';
    
    if (Config.currentMode === GameMode.SURVIVAL) {
      ctx.fillText('得分: ' + p1.score, centerX, canvas.height / 2);
      ctx.fillText('存活时间: ' + Math.floor(GameData.timeElapsed) + '秒', centerX, canvas.height / 2 + 30);
    } else if (Config.currentMode === GameMode.CHALLENGE) {
      ctx.fillText('到达关卡: ' + GameData.challengeLevel, centerX, canvas.height / 2);
    } else {
      ctx.fillText('最终比分 - ' + p1.score + ' : ' + p2.score, centerX, canvas.height / 2);
    }
    
    ctx.fillStyle = '#888888';
    ctx.font = '18px Arial';
    ctx.fillText('按空格键返回主菜单', centerX, canvas.height - 60);
    ctx.fillText('按回车键重新开始', centerX, canvas.height - 30);
    
    ctx.restore();
  },
  
  renderModeInfo: function() {
    ctx.save();
    
    var infoX = canvas.width / 2;
    var infoY = 32;
    
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.font = '14px Arial';
    ctx.textAlign = 'center';
    
    var modeText = '';
    switch(Config.currentMode) {
      case GameMode.SURVIVAL:
        modeText = '生存模式 - 生命: ' + GameData.survivalLives;
        break;
      case GameMode.CHALLENGE:
        modeText = '闯关模式 - 关卡: ' + GameData.challengeLevel + '/' + Config.challengeLevels;
        break;
      default:
        if (Config.customRules.suddenDeath) {
          modeText = '突然死亡模式';
        } else {
          modeText = '经典模式 - 先得' + Config.winScore + '分获胜';
        }
    }
    
    if (Config.isSinglePlayer && Config.currentMode !== GameMode.SURVIVAL) {
      var diffText = '';
      switch(Config.currentDifficulty) {
        case AIDifficulty.EASY: diffText = '简单'; break;
        case AIDifficulty.MEDIUM: diffText = '中等'; break;
        case AIDifficulty.HARD: diffText = '困难'; break;
      }
      modeText += ' | AI难度: ' + diffText;
    }
    
    ctx.fillText(modeText, infoX, infoY);
    
    ctx.restore();
  }
};
