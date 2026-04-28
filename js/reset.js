var isGameStarted = false;

var reset = function () {
  isGameStarted = false;

  var xPosition = (canvas.width - ball.size) / 2,
      yPosition = (canvas.height - ball.size) / 2,
      xVelocity = Math.random() > 0.5 ? ball.speed : -ball.speed,
      yVelocity = Math.random() > 0.5 ? ball.speed : -ball.speed;

  ball.pos = new Vector2(xPosition, yPosition);
  ball.velocity = new Vector2(xVelocity, yVelocity);
  ball.velocity.setLength(ball.speed * Config.customRules.ballSpeedMultiplier);

  p1.pos.set(xPositionP1, yPositionP1);
  p2.pos.set(xPositionP2, yPositionP2);

  p1.resetPoints();
  p2.resetPoints();

  p1.updatePivot();
  p2.updatePivot();

  p1.direction.set(0, 1);
  p2.direction.set(-0, 1);
  
  p1.angle = 0;
  p2.angle = 0;
  p1.realignPoints();
  p2.realignPoints();
  
  if (Config.isSinglePlayer) {
    AIController.init(Config.currentDifficulty);
  }
};
