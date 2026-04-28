var PowerUpType = {
  SPEED_BOOST: 'speed_boost',
  SIZE_INCREASE: 'size_increase',
  MULTI_BALL: 'multi_ball',
  SHIELD: 'shield',
  BALL_FREEZE: 'ball_freeze',
  GHOST_BALL: 'ghost_ball',
  
  SPEED_SLOW: 'speed_slow',
  SIZE_DECREASE: 'size_decrease',
  INVERT_CONTROLS: 'invert_controls',
  BLIND: 'blind',
  STICKY_PADDLE: 'sticky_paddle'
};

var PowerUp = function(type, x, y) {
  this.type = type;
  this.x = x;
  this.y = y;
  this.size = 44;
  this.lifetime = 12000;
  this.createdAt = Date.now();
  this.isPositive = this.isPositiveType(type);
  this.color = this.isPositive ? '#00ff88' : '#ff4444';
  this.pulsePhase = 0;
  this.rotationPhase = 0;
  
  return this;
};

PowerUp.prototype.isPositiveType = function(type) {
  var positiveTypes = [
    PowerUpType.SPEED_BOOST,
    PowerUpType.SIZE_INCREASE,
    PowerUpType.MULTI_BALL,
    PowerUpType.SHIELD,
    PowerUpType.BALL_FREEZE,
    PowerUpType.GHOST_BALL
  ];
  return positiveTypes.indexOf(type) !== -1;
};

PowerUp.prototype.isExpired = function() {
  return Date.now() - this.createdAt > this.lifetime;
};

PowerUp.prototype.update = function(modifier) {
  this.pulsePhase += modifier * 4;
  this.rotationPhase += modifier * 2;
};

PowerUp.prototype.render = function() {
  var pulse = Math.sin(this.pulsePhase) * 0.3 + 1.1;
  var size = this.size * pulse;
  var centerX = this.x + this.size / 2;
  var centerY = this.y + this.size / 2;
  
  ctx.save();
  
  ctx.translate(centerX, centerY);
  ctx.rotate(Math.sin(this.rotationPhase) * 0.2);
  ctx.translate(-centerX, -centerY);
  
  ctx.globalAlpha = 0.9;
  ctx.shadowColor = this.color;
  ctx.shadowBlur = 20;
  
  ctx.fillStyle = this.isPositive ? 'rgba(0, 255, 136, 0.25)' : 'rgba(255, 68, 68, 0.25)';
  ctx.beginPath();
  ctx.arc(centerX, centerY, size / 2 + 5, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.lineWidth = 3;
  ctx.strokeStyle = this.color;
  ctx.beginPath();
  ctx.arc(centerX, centerY, size / 2, 0, Math.PI * 2);
  ctx.stroke();
  
  ctx.shadowBlur = 0;
  ctx.fillStyle = this.color;
  ctx.font = 'bold 26px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  
  var symbol = this.getSymbol();
  ctx.fillText(symbol, centerX, centerY);
  
  ctx.restore();
};

PowerUp.prototype.getSymbol = function() {
  switch(this.type) {
    case PowerUpType.SPEED_BOOST: return '⚡';
    case PowerUpType.SIZE_INCREASE: return '▲▲';
    case PowerUpType.MULTI_BALL: return '●●●';
    case PowerUpType.SHIELD: return '🛡';
    case PowerUpType.BALL_FREEZE: return '❄';
    case PowerUpType.GHOST_BALL: return '👻';
    case PowerUpType.SPEED_SLOW: return '🐌';
    case PowerUpType.SIZE_DECREASE: return '▼▼';
    case PowerUpType.INVERT_CONTROLS: return '↕↔';
    case PowerUpType.BLIND: return '👁‍🗨';
    case PowerUpType.STICKY_PADDLE: return '🩹';
    default: return '?';
  }
};

var PowerUpManager = {
  powerUps: [],
  activeEffects: [],
  lastSpawnTime: 0,
  
  availablePowerUps: [
    PowerUpType.SPEED_BOOST,
    PowerUpType.SIZE_INCREASE,
    PowerUpType.MULTI_BALL,
    PowerUpType.SHIELD,
    PowerUpType.SPEED_SLOW,
    PowerUpType.SIZE_DECREASE,
    PowerUpType.INVERT_CONTROLS,
    PowerUpType.BLIND
  ],
  
  effectDuration: 8000,
  spawnInterval: 7000,
  
  init: function() {
    this.powerUps = [];
    this.activeEffects = [];
    this.lastSpawnTime = Date.now();
  },
  
  spawnPowerUp: function() {
    if (!Config.customRules.powerUpsEnabled) return;
    
    var type = this.availablePowerUps[Math.floor(Math.random() * this.availablePowerUps.length)];
    
    var margin = 120;
    var x = margin + Math.random() * (canvas.width - margin * 2 - 44);
    var y = margin + Math.random() * (canvas.height - margin * 2 - 44);
    
    var powerUp = new PowerUp(type, x, y);
    this.powerUps.push(powerUp);
    
    AudioManager.playPowerUp();
  },
  
  checkCollisions: function(player, paddle) {
    for (var i = this.powerUps.length - 1; i >= 0; i--) {
      var powerUp = this.powerUps[i];
      
      if (
        powerUp.x < paddle.x + paddle.width + 10 &&
        powerUp.x + powerUp.size > paddle.x - 10 &&
        powerUp.y < paddle.y + paddle.height + 10 &&
        powerUp.y + powerUp.size > paddle.y - 10
      ) {
        this.applyEffect(powerUp, player);
        this.powerUps.splice(i, 1);
      }
    }
  },
  
  applyEffect: function(powerUp, player) {
    var effect = {
      type: powerUp.type,
      player: player,
      startTime: Date.now(),
      duration: this.effectDuration,
      originalValues: {}
    };
    
    var paddle = player === 1 ? p1 : p2;
    var otherPlayer = player === 1 ? 2 : 1;
    var otherPaddle = otherPlayer === 1 ? p1 : p2;
    
    switch(powerUp.type) {
      case PowerUpType.SPEED_BOOST:
        effect.originalValues.speed = paddle.speed;
        paddle.speed *= 2.2;
        effect.duration = 6000;
        break;
        
      case PowerUpType.SIZE_INCREASE:
        effect.originalValues.height = paddle.height;
        paddle.height *= 2.0;
        effect.duration = 10000;
        this.realignPaddle(paddle);
        break;
        
      case PowerUpType.MULTI_BALL:
        this.spawnExtraBalls();
        return;
        
      case PowerUpType.SHIELD:
        effect.originalValues.shield = false;
        paddle.hasShield = true;
        effect.duration = 15000;
        break;
        
      case PowerUpType.SPEED_SLOW:
        effect.player = otherPlayer;
        effect.originalValues.speed = otherPaddle.speed;
        otherPaddle.speed *= 0.35;
        effect.duration = 5000;
        break;
        
      case PowerUpType.SIZE_DECREASE:
        effect.player = otherPlayer;
        effect.originalValues.height = otherPaddle.height;
        otherPaddle.height *= 0.35;
        effect.duration = 7000;
        this.realignPaddle(otherPaddle);
        break;
        
      case PowerUpType.INVERT_CONTROLS:
        effect.player = otherPlayer;
        effect.originalValues.inverted = false;
        if (otherPlayer === 1) invertedControlsP1 = true;
        else invertedControlsP2 = true;
        effect.duration = 6000;
        break;
        
      case PowerUpType.BLIND:
        effect.player = otherPlayer;
        effect.originalValues.blind = false;
        if (otherPlayer === 1) blindP1 = true;
        else blindP2 = true;
        effect.duration = 5000;
        break;
    }
    
    this.activeEffects.push(effect);
    
    if (powerUp.isPositive) {
      AudioManager.playPowerUp();
    } else {
      AudioManager.playPowerDown();
    }
  },
  
  realignPaddle: function(paddle) {
    var centerY = paddle.y + paddle.height / 2;
    paddle.y = centerY - paddle.height / 2;
    
    if (paddle.y < 0) paddle.y = 0;
    if (paddle.y + paddle.height > canvas.height) {
      paddle.y = canvas.height - paddle.height;
    }
    
    paddle.updatePivot();
    paddle.realignPoints();
  },
  
  spawnExtraBalls: function() {
    var count = 3;
    for (var i = 0; i < count; i++) {
      var newBall = new Ball();
      newBall.pos = ball.pos.clone();
      newBall.velocity = ball.velocity.clone();
      
      var angle = (Math.random() - 0.5) * 1.2;
      newBall.velocity.rotate(angle * 180 / Math.PI);
      newBall.velocity.multiplyScalar(0.9 + Math.random() * 0.3);
      
      GameData.balls.push(newBall);
    }
  },
  
  update: function(modifier) {
    var now = Date.now();
    
    if (now - this.lastSpawnTime > this.spawnInterval) {
      this.spawnPowerUp();
      this.lastSpawnTime = now;
    }
    
    for (var i = this.powerUps.length - 1; i >= 0; i--) {
      var powerUp = this.powerUps[i];
      powerUp.update(modifier);
      
      if (powerUp.isExpired()) {
        this.powerUps.splice(i, 1);
      }
    }
    
    for (var i = this.activeEffects.length - 1; i >= 0; i--) {
      var effect = this.activeEffects[i];
      
      if (now - effect.startTime > effect.duration) {
        this.removeEffect(effect);
        this.activeEffects.splice(i, 1);
      }
    }
  },
  
  removeEffect: function(effect) {
    var paddle = effect.player === 1 ? p1 : p2;
    
    switch(effect.type) {
      case PowerUpType.SPEED_BOOST:
      case PowerUpType.SPEED_SLOW:
        if (effect.originalValues.speed !== undefined) {
          paddle.speed = effect.originalValues.speed;
        }
        break;
        
      case PowerUpType.SIZE_INCREASE:
      case PowerUpType.SIZE_DECREASE:
        if (effect.originalValues.height !== undefined) {
          paddle.height = effect.originalValues.height;
          this.realignPaddle(paddle);
        }
        break;
        
      case PowerUpType.SHIELD:
        paddle.hasShield = false;
        break;
        
      case PowerUpType.INVERT_CONTROLS:
        if (effect.player === 1) invertedControlsP1 = false;
        else invertedControlsP2 = false;
        break;
        
      case PowerUpType.BLIND:
        if (effect.player === 1) blindP1 = false;
        else blindP2 = false;
        break;
    }
  },
  
  render: function() {
    for (var i = 0; i < this.powerUps.length; i++) {
      this.powerUps[i].render();
    }
    
    for (var i = 0; i < this.activeEffects.length; i++) {
      var effect = this.activeEffects[i];
      this.renderEffectIndicator(effect, i);
    }
  },
  
  renderEffectIndicator: function(effect, index) {
    var isPlayer1 = effect.player === 1;
    var powerUp = { type: effect.type };
    var tempPU = new PowerUp(effect.type, 0, 0);
    var symbol = tempPU.getSymbol();
    
    var remaining = effect.duration - (Date.now() - effect.startTime);
    if (remaining < 0) remaining = 0;
    var progress = remaining / effect.duration;
    
    var baseX = isPlayer1 ? 15 : canvas.width - 95;
    var baseY = 55 + index * 45;
    
    ctx.save();
    
    ctx.fillStyle = tempPU.isPositive ? 'rgba(0, 255, 136, 0.15)' : 'rgba(255, 68, 68, 0.15)';
    ctx.fillRect(baseX - 5, baseY - 10, 90, 40);
    
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.font = 'bold 15px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(symbol + ' ' + Math.ceil(remaining / 1000) + 's', baseX, baseY + 12);
    
    ctx.fillStyle = 'rgba(60, 60, 60, 0.8)';
    ctx.fillRect(baseX, baseY + 20, 80, 6);
    
    ctx.fillStyle = tempPU.color;
    ctx.fillRect(baseX, baseY + 20, 80 * progress, 6);
    
    ctx.restore();
  }
};

var invertedControlsP1 = false;
var invertedControlsP2 = false;
var blindP1 = false;
var blindP2 = false;
