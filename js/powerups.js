var PowerUpType = {
  SPEED_BOOST: 'speed_boost',
  SIZE_INCREASE: 'size_increase',
  MULTI_BALL: 'multi_ball',
  SHIELD: 'shield',
  
  SPEED_SLOW: 'speed_slow',
  SIZE_DECREASE: 'size_decrease',
  INVERT_CONTROLS: 'invert_controls',
  BLIND: 'blind'
};

var PowerUp = function(type, x, y) {
  this.type = type;
  this.x = x;
  this.y = y;
  this.size = 32;
  this.lifetime = 10000;
  this.createdAt = Date.now();
  this.isPositive = this.isPositiveType(type);
  this.color = this.isPositive ? '#00ff00' : '#ff0000';
  this.pulsePhase = 0;
  
  return this;
};

PowerUp.prototype.isPositiveType = function(type) {
  var positiveTypes = [
    PowerUpType.SPEED_BOOST,
    PowerUpType.SIZE_INCREASE,
    PowerUpType.MULTI_BALL,
    PowerUpType.SHIELD
  ];
  return positiveTypes.indexOf(type) !== -1;
};

PowerUp.prototype.isExpired = function() {
  return Date.now() - this.createdAt > this.lifetime;
};

PowerUp.prototype.update = function(modifier) {
  this.pulsePhase += modifier * 5;
};

PowerUp.prototype.render = function() {
  var pulse = Math.sin(this.pulsePhase) * 0.2 + 1;
  var size = this.size * pulse;
  var offset = (this.size - size) / 2;
  
  ctx.save();
  ctx.globalAlpha = 0.8;
  
  ctx.fillStyle = this.isPositive ? 'rgba(0, 255, 0, 0.3)' : 'rgba(255, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.arc(this.x + this.size / 2, this.y + this.size / 2, size / 2, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.strokeStyle = this.color;
  ctx.lineWidth = 2;
  ctx.stroke();
  
  ctx.fillStyle = this.color;
  ctx.font = '16px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  
  var symbol = this.getSymbol();
  ctx.fillText(symbol, this.x + this.size / 2, this.y + this.size / 2);
  
  ctx.restore();
};

PowerUp.prototype.getSymbol = function() {
  switch(this.type) {
    case PowerUpType.SPEED_BOOST: return '⚡';
    case PowerUpType.SIZE_INCREASE: return '▲';
    case PowerUpType.MULTI_BALL: return '●●';
    case PowerUpType.SHIELD: return '🛡';
    case PowerUpType.SPEED_SLOW: return '🐌';
    case PowerUpType.SIZE_DECREASE: return '▼';
    case PowerUpType.INVERT_CONTROLS: return '↕';
    case PowerUpType.BLIND: return '👁';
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
  
  init: function() {
    this.powerUps = [];
    this.activeEffects = [];
    this.lastSpawnTime = Date.now();
  },
  
  spawnPowerUp: function() {
    if (!Config.customRules.powerUpsEnabled) return;
    
    var type = this.availablePowerUps[Math.floor(Math.random() * this.availablePowerUps.length)];
    
    var margin = 100;
    var x = margin + Math.random() * (canvas.width - margin * 2 - 32);
    var y = margin + Math.random() * (canvas.height - margin * 2 - 32);
    
    var powerUp = new PowerUp(type, x, y);
    this.powerUps.push(powerUp);
    
    AudioManager.playPowerUp();
  },
  
  checkCollisions: function(player, paddle) {
    for (var i = this.powerUps.length - 1; i >= 0; i--) {
      var powerUp = this.powerUps[i];
      
      if (
        powerUp.x < paddle.x + paddle.width &&
        powerUp.x + powerUp.size > paddle.x &&
        powerUp.y < paddle.y + paddle.height &&
        powerUp.y + powerUp.size > paddle.y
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
      duration: Config.powerUpDuration,
      originalValues: {}
    };
    
    var paddle = player === 1 ? p1 : p2;
    
    switch(powerUp.type) {
      case PowerUpType.SPEED_BOOST:
        effect.originalValues.speed = paddle.speed;
        paddle.speed *= 1.5;
        break;
        
      case PowerUpType.SIZE_INCREASE:
        effect.originalValues.height = paddle.height;
        paddle.height *= 1.5;
        this.realignPaddle(paddle);
        break;
        
      case PowerUpType.MULTI_BALL:
        this.spawnExtraBalls();
        return;
        
      case PowerUpType.SHIELD:
        effect.originalValues.shield = false;
        paddle.hasShield = true;
        break;
        
      case PowerUpType.SPEED_SLOW:
        var otherPlayer = player === 1 ? 2 : 1;
        var otherPaddle = otherPlayer === 1 ? p1 : p2;
        effect.player = otherPlayer;
        effect.originalValues.speed = otherPaddle.speed;
        otherPaddle.speed *= 0.5;
        break;
        
      case PowerUpType.SIZE_DECREASE:
        var otherPlayer2 = player === 1 ? 2 : 1;
        var otherPaddle2 = otherPlayer2 === 1 ? p1 : p2;
        effect.player = otherPlayer2;
        effect.originalValues.height = otherPaddle2.height;
        otherPaddle2.height *= 0.5;
        this.realignPaddle(otherPaddle2);
        break;
        
      case PowerUpType.INVERT_CONTROLS:
        var otherPlayer3 = player === 1 ? 2 : 1;
        effect.player = otherPlayer3;
        effect.originalValues.inverted = false;
        if (otherPlayer3 === 1) invertedControlsP1 = true;
        else invertedControlsP2 = true;
        break;
        
      case PowerUpType.BLIND:
        var otherPlayer4 = player === 1 ? 2 : 1;
        effect.player = otherPlayer4;
        effect.originalValues.blind = false;
        if (otherPlayer4 === 1) blindP1 = true;
        else blindP2 = true;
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
    var count = 2;
    for (var i = 0; i < count; i++) {
      var newBall = new Ball();
      newBall.pos = ball.pos.clone();
      newBall.velocity = ball.velocity.clone();
      
      var angle = (Math.random() - 0.5) * 0.5;
      newBall.velocity.rotate(angle * 180 / Math.PI);
      
      GameData.balls.push(newBall);
    }
  },
  
  update: function(modifier) {
    var now = Date.now();
    
    if (now - this.lastSpawnTime > Config.powerUpInterval) {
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
      this.renderEffectIndicator(effect);
    }
  },
  
  renderEffectIndicator: function(effect) {
    var paddle = effect.player === 1 ? p1 : p2;
    var x = effect.player === 1 ? 10 : canvas.width - 100;
    var y = 60;
    
    var remaining = effect.duration - (Date.now() - effect.startTime);
    var progress = remaining / effect.duration;
    
    var powerUp = { type: effect.type };
    var tempPU = new PowerUp(effect.type, 0, 0);
    var symbol = tempPU.getSymbol();
    
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.font = '14px Arial';
    ctx.textAlign = 'left';
    
    ctx.fillText(symbol + ' ' + Math.ceil(remaining / 1000) + 's', x, y);
    
    ctx.fillStyle = 'rgba(100, 100, 100, 0.5)';
    ctx.fillRect(x, y + 5, 80, 5);
    
    ctx.fillStyle = tempPU.color;
    ctx.fillRect(x, y + 5, 80 * progress, 5);
    
    ctx.restore();
  }
};

var invertedControlsP1 = false;
var invertedControlsP2 = false;
var blindP1 = false;
var blindP2 = false;
