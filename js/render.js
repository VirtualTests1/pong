var render = function () {
  ctx.fillStyle = bgPattern;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (Config.currentState === GameState.MENU ||
      Config.currentState === GameState.AI_DIFFICULTY ||
      Config.currentState === GameState.MODE_SELECT ||
      Config.currentState === GameState.OPTIONS ||
      Config.currentState === GameState.CUSTOM_RULES) {
    UI.renderMenu();
    return;
  }

  if (Config.currentState === GameState.GAME_OVER) {
    renderGameField();
    UI.renderGameOver(Config.winner);
    return;
  }

  if (Config.currentState === GameState.PAUSED) {
    renderGameField();
    UI.renderPauseOverlay();
    UI.renderMenu();
    return;
  }

  if (Config.currentState === GameState.PLAYING) {
    renderGameField();
  }
};

function renderGameField() {
  if (ballBgImage.loaded) {
    ctx.drawImage(ballBgImage, ball.x, ball.y);
  }

  for (var i = 0; i < GameData.balls.length; i++) {
    var extraBall = GameData.balls[i];
    if (ballBgImage.loaded) {
      ctx.save();
      ctx.globalAlpha = 0.7;
      ctx.drawImage(ballBgImage, extraBall.x, extraBall.y);
      ctx.restore();
    }
  }

  if (!blindP1) {
    p1.render();
  }
  
  if (!blindP2) {
    p2.render();
  }

  renderShields();

  PowerUpManager.render();

  ctx.fillStyle = "rgb(250, 250, 250)";
  ctx.font = "18px Helvetica";
  ctx.textAlign = "left";
  ctx.textBaseline = "top";

  if (Config.currentMode !== GameMode.SURVIVAL) {
    ctx.fillText(p1.score, 32, 32);
    ctx.fillText(p2.score, canvas.width - 32 - 10, 32);
  } else {
    ctx.fillText('得分: ' + p1.score, 32, 32);
  }

  UI.renderModeInfo();

  ctx.font = "36px Helvetica";

  if (!isGameStarted && Config.currentState === GameState.PLAYING) {
    ctx.textAlign = "center";
    
    var text = "按空格键开始";
    if (Config.currentMode === GameMode.SURVIVAL) {
      text += "\n生命: " + GameData.survivalLives;
    }
    
    var lines = text.split("\n");
    for (var i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], canvas.width / 2, canvas.height / 2 + i * 40);
    }
  }

  renderBlindEffects();
}

function renderShields() {
  if (p1.hasShield) {
    ctx.save();
    ctx.strokeStyle = 'rgba(0, 200, 255, 0.8)';
    ctx.lineWidth = 3;
    ctx.shadowColor = 'rgba(0, 200, 255, 0.5)';
    ctx.shadowBlur = 10;
    ctx.strokeRect(p1.x - 5, p1.y - 5, p1.width + 10, p1.height + 10);
    ctx.restore();
  }
  
  if (p2.hasShield) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 100, 100, 0.8)';
    ctx.lineWidth = 3;
    ctx.shadowColor = 'rgba(255, 100, 100, 0.5)';
    ctx.shadowBlur = 10;
    ctx.strokeRect(p2.x - 5, p2.y - 5, p2.width + 10, p2.height + 10);
    ctx.restore();
  }
}

function renderBlindEffects() {
  if (blindP1) {
    ctx.save();
    var gradient = ctx.createLinearGradient(0, 0, canvas.width / 2, 0);
    gradient.addColorStop(0, 'rgba(0, 0, 0, 0.9)');
    gradient.addColorStop(0.7, 'rgba(0, 0, 0, 0.7)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width / 2, canvas.height);
    ctx.restore();
  }
  
  if (blindP2) {
    ctx.save();
    var gradient = ctx.createLinearGradient(canvas.width, 0, canvas.width / 2, 0);
    gradient.addColorStop(0, 'rgba(0, 0, 0, 0.9)');
    gradient.addColorStop(0.3, 'rgba(0, 0, 0, 0.7)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(canvas.width / 2, 0, canvas.width / 2, canvas.height);
    ctx.restore();
  }
}
