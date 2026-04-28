var AIController = {
  targetY: 0,
  reactionTime: 0.3,
  errorMargin: 0,
  lastUpdate: 0,
  lastDirectionChange: 0,
  currentDirection: 0,
  isIdle: false,
  idleUntil: 0,
  
  difficultySettings: {
    easy: {
      reactionTime: 1.2,
      errorMargin: 160,
      speedMultiplier: 0.45,
      predictAccuracy: 0.12,
      idleChance: 0.008,
      idleDuration: 800,
      oscillationAmount: 60
    },
    medium: {
      reactionTime: 0.35,
      errorMargin: 55,
      speedMultiplier: 0.75,
      predictAccuracy: 0.55,
      idleChance: 0.001,
      idleDuration: 300,
      oscillationAmount: 25
    },
    hard: {
      reactionTime: 0.05,
      errorMargin: 5,
      speedMultiplier: 1.15,
      predictAccuracy: 0.98,
      idleChance: 0,
      idleDuration: 0,
      oscillationAmount: 3
    }
  },
  
  init: function(difficulty) {
    var settings = this.difficultySettings[difficulty] || this.difficultySettings.medium;
    this.reactionTime = settings.reactionTime;
    this.errorMargin = settings.errorMargin;
    this.speedMultiplier = settings.speedMultiplier;
    this.predictAccuracy = settings.predictAccuracy;
    this.idleChance = settings.idleChance;
    this.idleDuration = settings.idleDuration;
    this.oscillationAmount = settings.oscillationAmount;
    this.lastUpdate = Date.now();
    this.lastDirectionChange = Date.now();
    this.isIdle = false;
    this.idleUntil = 0;
  },
  
  predictBallPosition: function(ball, paddleX) {
    var ballX = ball.x + ball.size / 2;
    var ballY = ball.y + ball.size / 2;
    var velX = ball.velocity.x;
    var velY = ball.velocity.y;
    
    if (velX < 0 && paddleX < canvas.width / 2) {
      return ballY;
    }
    if (velX > 0 && paddleX > canvas.width / 2) {
      return ballY;
    }
    
    var predictedY = ballY;
    var predictedX = ballX;
    var maxIterations = 100;
    
    while (
      ((velX > 0 && predictedX < paddleX) || (velX < 0 && predictedX > paddleX)) &&
      maxIterations > 0
    ) {
      var stepX = velX > 0 ? paddleX - predictedX : predictedX - paddleX;
      var timeToPaddle = stepX / Math.abs(velX);
      var predictedYMove = velY * timeToPaddle;
      
      predictedY += predictedYMove;
      predictedX += velX * timeToPaddle;
      
      if (predictedY <= 0 || predictedY >= canvas.height - ball.size) {
        velY = -velY;
        predictedY = predictedY <= 0 ? -predictedY : 2 * (canvas.height - ball.size) - predictedY;
      }
      
      maxIterations--;
    }
    
    return predictedY;
  },
  
  update: function(paddle, ball, isPlayer2, modifier) {
    var now = Date.now();
    var paddleCenterY = paddle.y + paddle.height / 2;
    var paddleX = isPlayer2 ? xPositionP2 : xPositionP1;
    
    var settings = this.difficultySettings[Config.currentDifficulty];
    var speedMultiplier = settings.speedMultiplier;
    
    if (Config.customRules && Config.customRules.paddleSizeMultiplier) {
      speedMultiplier /= Config.customRules.paddleSizeMultiplier;
    }
    
    if (this.isIdle && now < this.idleUntil) {
      return;
    }
    this.isIdle = false;
    
    if (this.idleChance > 0 && Math.random() < this.idleChance) {
      this.isIdle = true;
      this.idleUntil = now + this.idleDuration;
      return;
    }
    
    var ballComingTowardsAI = (isPlayer2 && ball.velocity.x > 0) || (!isPlayer2 && ball.velocity.x < 0);
    var predictedY;
    
    if (ballComingTowardsAI) {
      predictedY = this.predictBallPosition(ball, paddleX);
      
      if (Math.random() > this.predictAccuracy) {
        var randomError = (Math.random() - 0.5) * this.oscillationAmount * 3;
        predictedY = ball.y + ball.size / 2 + randomError;
      }
    } else {
      predictedY = canvas.height / 2 + (Math.random() - 0.5) * this.oscillationAmount * 2;
    }
    
    var error = (Math.random() - 0.5) * this.errorMargin * 2;
    var oscillation = 0;
    
    if (this.oscillationAmount > 0) {
      oscillation = Math.sin(now / 300) * this.oscillationAmount;
    }
    
    this.targetY = predictedY + error + oscillation;
    
    var diffY = this.targetY - paddleCenterY;
    var moveSpeed = paddle.speed * speedMultiplier * modifier;
    
    var deadZone = 8 + this.oscillationAmount / 2;
    
    if (Math.abs(diffY) > deadZone) {
      var movementYaxis = Math.min(Math.abs(diffY), moveSpeed);
      
      if (diffY > 0 && paddle.y + paddle.height < canvas.height) {
        paddle.y += movementYaxis;
        paddle.updatePivot();
        paddle.updatePoints(movementYaxis);
        
        if (paddle.y + paddle.height > canvas.height) {
          var excess = paddle.y + paddle.height - canvas.height;
          paddle.y -= excess;
          paddle.updatePivot();
          paddle.updatePoints(-excess);
        }
      } else if (diffY < 0 && paddle.y > 0) {
        paddle.y -= movementYaxis;
        paddle.updatePivot();
        paddle.updatePoints(-movementYaxis);
        
        if (paddle.y < 0) {
          var excess = -paddle.y;
          paddle.y += excess;
          paddle.updatePivot();
          paddle.updatePoints(excess);
        }
      }
    }
    
    this.lastUpdate = now;
  }
};
