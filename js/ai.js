var AIController = {
  targetY: 0,
  reactionTime: 0.3,
  errorMargin: 0,
  lastUpdate: 0,
  
  difficultySettings: {
    easy: {
      reactionTime: 0.5,
      errorMargin: 80,
      speedMultiplier: 0.6,
      predictAccuracy: 0.3
    },
    medium: {
      reactionTime: 0.3,
      errorMargin: 40,
      speedMultiplier: 0.85,
      predictAccuracy: 0.6
    },
    hard: {
      reactionTime: 0.1,
      errorMargin: 10,
      speedMultiplier: 1.0,
      predictAccuracy: 0.9
    }
  },
  
  init: function(difficulty) {
    var settings = this.difficultySettings[difficulty] || this.difficultySettings.medium;
    this.reactionTime = settings.reactionTime;
    this.errorMargin = settings.errorMargin;
    this.speedMultiplier = settings.speedMultiplier;
    this.predictAccuracy = settings.predictAccuracy;
    this.lastUpdate = Date.now();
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
    
    var predictedY = this.predictBallPosition(ball, paddleX);
    var error = (Math.random() - 0.5) * this.errorMargin * 2;
    
    if (Math.random() > this.predictAccuracy) {
      predictedY = ball.y + ball.size / 2;
    }
    
    this.targetY = predictedY + error;
    
    var diffY = this.targetY - paddleCenterY;
    var moveSpeed = paddle.speed * speedMultiplier * modifier;
    
    if (Math.abs(diffY) > 5) {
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
