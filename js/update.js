var update = function (modifier) {
  if (Config.currentState !== GameState.PLAYING) {
    return;
  }

  if (32 in keysDown) {
    isGameStarted = true;
  }

  if (!isGameStarted) {
    return false;
  }
  
  GameData.timeElapsed += modifier;

  var p1Up = invertedControlsP1 ? 83 : 87;
  var p1Down = invertedControlsP1 ? 87 : 83;
  
  if (p1Up in keysDown) {
    if (p1.y > 0) {
      var movementYaxis = p1.speed * modifier;
      p1.y -= movementYaxis;

      p1.updatePivot();
      p1.updatePoints(movementYaxis * -1);

      if (p1.y <= 0) {
        p1.y = 0;
      }
    }
  }

  if (p1Down in keysDown) {
    if (p1.y + p1.height < canvas.height) {
      var movementYaxis = p1.speed * modifier;
      p1.y += movementYaxis;

      p1.updatePivot();
      p1.updatePoints(movementYaxis);

      if (p1.y + p1.height > canvas.height) {
        p1.y = canvas.height - p1.height;
      }
    }
  }

  if (Config.isSinglePlayer) {
    AIController.update(p2, ball, true, modifier);
  } else {
    var p2Up = invertedControlsP2 ? 40 : 38;
    var p2Down = invertedControlsP2 ? 38 : 40;
    
    if (p2Up in keysDown) {
      if (p2.y > 0) {
        var movementYaxis = p2.speed * modifier;
        p2.y -= movementYaxis;

        p2.updatePivot();
        p2.updatePoints(movementYaxis * -1);

        if (p2.y <= 0) {
          p2.y = 0;
        }
      }
    }

    if (p2Down in keysDown) {
      if (p2.y + p2.height < canvas.height) {
        var movementYaxis = p2.speed * modifier;
        p2.y += movementYaxis;

        p2.updatePivot();
        p2.updatePoints(movementYaxis);

        if (p2.y + p2.height > canvas.height) {
          p2.y = canvas.height - p2.height;
        }
      }
    }
  }

  PowerUpManager.checkCollisions(1, p1);
  if (!Config.isSinglePlayer) {
    PowerUpManager.checkCollisions(2, p2);
  }
  PowerUpManager.update(modifier);

  updateBall(ball, modifier);
  
  for (var i = GameData.balls.length - 1; i >= 0; i--) {
    var extraBall = GameData.balls[i];
    var scored = updateBall(extraBall, modifier);
    if (scored) {
      GameData.balls.splice(i, 1);
    }
  }
};

function updateBall(currentBall, modifier) {
  var scored = false;
  
  if (currentBall.x <= 0) {
    if (Config.currentMode === GameMode.SURVIVAL) {
      GameData.survivalLives--;
      if (GameData.survivalLives <= 0) {
        endGame(2);
        return true;
      }
    } else {
      if (p2.hasShield) {
        p2.hasShield = false;
        currentBall.x = 1;
        currentBall.velocity.x = -currentBall.velocity.x;
        AudioManager.playPaddleHit();
      } else {
        p2.score++;
        AudioManager.playScore();
        
        if (Config.customRules.oneHitKill) {
          endGame(2);
          return true;
        }
        
        if (Config.currentMode === GameMode.CHALLENGE) {
          endGame(2);
          return true;
        }
        
        if (p2.score >= Config.winScore || Config.customRules.suddenDeath) {
          endGame(2);
          return true;
        }
        
        scored = true;
      }
    }
    
    if (!scored && Config.currentMode !== GameMode.SURVIVAL) {
      resetBall(currentBall);
    } else if (Config.currentMode === GameMode.SURVIVAL && !scored) {
      resetBall(currentBall);
    }
  }

  if (currentBall.x >= canvas.width - currentBall.size) {
    if (p1.hasShield) {
      p1.hasShield = false;
      currentBall.x = canvas.width - currentBall.size - 1;
      currentBall.velocity.x = -currentBall.velocity.x;
      AudioManager.playPaddleHit();
    } else {
      p1.score++;
      AudioManager.playScore();
      
      if (Config.currentMode === GameMode.CHALLENGE) {
        checkChallengeLevel();
      } else if (Config.customRules.oneHitKill) {
        endGame(1);
        return true;
      } else if (p1.score >= Config.winScore || Config.customRules.suddenDeath) {
        endGame(1);
        return true;
      }
      
      scored = true;
    }
    
    if (!scored || Config.currentMode === GameMode.SURVIVAL) {
      if (Config.currentMode !== GameMode.SURVIVAL) {
        resetBall(currentBall);
      } else {
        resetBall(currentBall);
      }
    }
  }

  if (
    currentBall.x <= (p1.x + p1.width)
    && p1.x <= (currentBall.x + currentBall.size)
    && currentBall.y <= (p1.y + p1.height)
    && p1.y <= (currentBall.y + currentBall.size)
  ) {
    handlePaddleCollision(currentBall, p1, 1);
  }

  if (
    currentBall.x <= (p2.x + p2.width)
    && p2.x <= (currentBall.x + currentBall.size)
    && currentBall.y <= (p2.y + p2.height)
    && p2.y <= (currentBall.y + currentBall.size)
  ) {
    handlePaddleCollision(currentBall, p2, 2);
  }

  if (currentBall.y <= 0) {
    currentBall.deflect(new Vector2(1, 0));
    currentBall.y = 0.1;
    AudioManager.playWallHit();
  }

  if (currentBall.y + currentBall.size >= canvas.height) {
    currentBall.deflect(new Vector2(1, 0));
    currentBall.y = canvas.height - currentBall.size - 1;
    AudioManager.playWallHit();
  }

  currentBall.x += currentBall.velocity.x * modifier;
  currentBall.y += currentBall.velocity.y * modifier;
  
  return scored;
}

function handlePaddleCollision(currentBall, paddle, playerNum) {
  var a, b;
  
  if (playerNum === 1) {
    a = paddle.points[1].clone();
    b = paddle.points[2].clone();
  } else {
    a = paddle.points[0].clone();
    b = paddle.points[3].clone();
  }

  if (Config.customRules.curvedPaddles) {
    paddle.direction = b.subSelf(a).normalize();
  } else {
    paddle.direction = playerNum === 1 ? new Vector2(0, 1) : new Vector2(0, 1);
  }

  currentBall.deflect(paddle.direction);

  var ballCenterY = currentBall.y + currentBall.size / 2;
  var paddleCenterY = paddle.y + paddle.height / 2;
  var diff = ballCenterY - paddleCenterY;
  var angle = (diff / (paddle.height / 2)) * 0.5;
  
  var currentSpeed = currentBall.velocity.length();
  currentBall.velocity.normalize();
  currentBall.velocity.rotate(angle * 180 / Math.PI);
  currentBall.velocity.multiplyScalar(currentSpeed * 1.02);

  if (playerNum === 1) {
    currentBall.x = p1.x + p1.width + 1;
  } else {
    currentBall.x = p2.x - currentBall.size - 1;
  }
  
  GameData.combo++;
  AudioManager.playPaddleHit();
}

function resetBall(currentBall) {
  var xPosition = (canvas.width - currentBall.size) / 2;
  var yPosition = (canvas.height - currentBall.size) / 2;
  var xVelocity = Math.random() > 0.5 ? currentBall.speed : -currentBall.speed;
  var yVelocity = Math.random() > 0.5 ? currentBall.speed : -currentBall.speed;

  currentBall.pos = new Vector2(xPosition, yPosition);
  currentBall.velocity = new Vector2(xVelocity, yVelocity);
  currentBall.velocity.setLength(currentBall.speed * Config.customRules.ballSpeedMultiplier);
  
  isGameStarted = false;
}

function endGame(winner) {
  Config.currentState = GameState.GAME_OVER;
  Config.winner = winner;
  AudioManager.playGameOver();
  AudioManager.stopBGM();
}

function checkChallengeLevel() {
  if (p1.score >= 5 * GameData.challengeLevel) {
    GameData.challengeLevel++;
    
    if (GameData.challengeLevel > Config.challengeLevels) {
      endGame(1);
      return;
    }
    
    ball.speed *= 1.2;
    p2.height *= 0.9;
    
    if (p2.height < 48) p2.height = 48;
    
    reset();
    isGameStarted = false;
  }
}
