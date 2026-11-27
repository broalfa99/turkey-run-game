// Turkey Run — keyboard and mouse input.
// One clear job: turn raw events into the game's verbs (jump, duck, dash,
// move, restart, pause, mute) and remember what was pressed this frame.
export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set(); // edge-triggered: cleared each frame by main.js
  let mouseDown = false;
  let mousePressed = false;

  function codeOf(e) {
    return e.code;
  }

  function onKeyDown(e) {
    if (
      e.code === 'Space' ||
      e.code === 'ArrowUp' ||
      e.code === 'ArrowDown' ||
      e.code === 'ArrowLeft' ||
      e.code === 'ArrowRight'
    ) {
      e.preventDefault();
    }
    if (!e.repeat) pressed.add(codeOf(e));
    keys.add(codeOf(e));
  }

  function onKeyUp(e) {
    keys.delete(codeOf(e));
  }

  function onMouseDown(e) {
    e.preventDefault();
    mouseDown = true;
    mousePressed = true;
  }

  function onMouseUp() {
    mouseDown = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);
  canvas.addEventListener('touchstart', onMouseDown, { passive: false });
  canvas.addEventListener('touchend', onMouseUp);

  function held(code) {
    return keys.has(code);
  }

  function wasPressed(...codes) {
    return codes.some((c) => pressed.has(c));
  }

  return {
    // Held states.
    get left() {
      return held('ArrowLeft') || held('KeyA');
    },
    get right() {
      return held('ArrowRight') || held('KeyD');
    },
    get duck() {
      return held('ArrowDown') || held('KeyS');
    },
    get mouseDown() {
      return mouseDown;
    },
    // Edge-triggered verbs.
    get jumpPressed() {
      return wasPressed('Space', 'ArrowUp', 'KeyW') || mousePressed;
    },
    get dashPressed() {
      return wasPressed('ShiftLeft', 'ShiftRight', 'KeyX');
    },
    get restartPressed() {
      return wasPressed('KeyR', 'Enter') || mousePressed;
    },
    get pausePressed() {
      return wasPressed('KeyP');
    },
    get mutePressed() {
      return wasPressed('KeyM');
    },
    get anyPressed() {
      return pressed.size > 0 || mousePressed;
    },
    // Called by the main loop after each frame's logic.
    endFrame() {
      pressed.clear();
      mousePressed = false;
    },
  };
}
