var keysDown = {};
var ROTATION_ANGLE = 5;

addEventListener("keydown", function (e) {
  e.preventDefault();
  
  if (Config.currentState === GameState.MENU || 
      Config.currentState === GameState.AI_DIFFICULTY ||
      Config.currentState === GameState.MODE_SELECT ||
      Config.currentState === GameState.OPTIONS ||
      Config.currentState === GameState.CUSTOM_RULES) {
    handleMenuInput(e.keyCode);
    return;
  }
  
  if (Config.currentState === GameState.PAUSED) {
    handleMenuInput(e.keyCode);
    return;
  }
  
  if (Config.currentState === GameState.GAME_OVER) {
    handleGameOverInput(e.keyCode);
    return;
  }
  
  if (Config.currentState === GameState.PLAYING) {
    if (e.keyCode === 27) {
      Config.currentState = GameState.PAUSED;
      UI.selectedIndex = 0;
      AudioManager.playMenuSelect();
      return;
    }
    
    if (32 in keysDown) {
      return;
    }
    
    if (e.keyCode === 87) {
      if (!keysDown[87]) {
        p1.angle = invertedControlsP1 ? -ROTATION_ANGLE : ROTATION_ANGLE;
        p1.rotatePoints(p1.angle);
      }
    }
    
    if (e.keyCode === 83) {
      if (!keysDown[83]) {
        p1.angle = invertedControlsP1 ? ROTATION_ANGLE : -ROTATION_ANGLE;
        p1.rotatePoints(p1.angle);
      }
    }
    
    if (!Config.isSinglePlayer) {
      if (e.keyCode === 38) {
        if (!keysDown[38]) {
          p2.angle = invertedControlsP2 ? -ROTATION_ANGLE : ROTATION_ANGLE;
          p2.rotatePoints(p2.angle);
        }
      }
      
      if (e.keyCode === 40) {
        if (!keysDown[40]) {
          p2.angle = invertedControlsP2 ? ROTATION_ANGLE : -ROTATION_ANGLE;
          p2.rotatePoints(p2.angle);
        }
      }
    }
  }
  
  keysDown[e.keyCode] = true;

}, false);

addEventListener("keyup", function (e) {
  if (Config.currentState !== GameState.PLAYING) {
    delete keysDown[e.keyCode];
    return;
  }
  
  if (e.keyCode == 87) {
    p1.angle = 0;
    p1.realignPoints();
  }
  
  if (e.keyCode == 83) {
    p1.angle = 0;
    p1.realignPoints();
  }
  
  if (!Config.isSinglePlayer) {
    if (e.keyCode == 38) {
      p2.angle = 0;
      p2.realignPoints();
    }
    
    if (e.keyCode == 40) {
      p2.angle = 0;
      p2.realignPoints();
    }
  }
  
  delete keysDown[e.keyCode];

}, false);

function handleMenuInput(keyCode) {
  switch(keyCode) {
    case 38:
      UI.navigateUp();
      break;
    case 40:
      UI.navigateDown();
      break;
    case 37:
      UI.navigateLeft();
      break;
    case 39:
      UI.navigateRight();
      break;
    case 13:
      UI.select();
      break;
    case 27:
      if (Config.currentState === GameState.PAUSED) {
        Config.currentState = GameState.PLAYING;
        AudioManager.playMenuSelect();
      } else if (Config.currentState === GameState.OPTIONS) {
        UI.selectedIndex = 0;
        if (UI.previousState === GameState.PAUSED) {
          Config.currentState = GameState.PAUSED;
        } else {
          Config.currentState = GameState.MENU;
        }
      } else if (Config.currentState === GameState.CUSTOM_RULES) {
        UI.selectedIndex = 0;
        Config.currentState = GameState.MODE_SELECT;
      } else if (Config.currentState === GameState.AI_DIFFICULTY) {
        UI.selectedIndex = 0;
        Config.currentState = GameState.MENU;
      } else if (Config.currentState === GameState.MODE_SELECT) {
        UI.selectedIndex = 0;
        if (Config.isSinglePlayer) {
          Config.currentState = GameState.AI_DIFFICULTY;
        } else {
          Config.currentState = GameState.MENU;
        }
      }
      break;
  }
}

function handleGameOverInput(keyCode) {
  if (keyCode === 32) {
    UI.resetGameData();
    UI.selectedIndex = 0;
    Config.currentState = GameState.MENU;
    AudioManager.stopBGM();
    AudioManager.playMenuConfirm();
  } else if (keyCode === 13) {
    UI.resetGameData();
    UI.applyCustomRules();
    reset();
    Config.currentState = GameState.PLAYING;
    AudioManager.startBGM();
    AudioManager.playMenuConfirm();
  }
}
