// Lantern Row — mouse and keyboard input.
// Clicks and hovers come in as canvas points; the game loop reads them
// as one-shot actions. Keys: H hint, R restart the scene, M mute,
// Space/Enter confirm (start, continue, play again), Esc deselects.

export const ACTION_CONFIRM = 1;
export const ACTION_HINT = 2;
export const ACTION_RESTART = 4;
export const ACTION_MUTE = 8;
export const ACTION_DESELECT = 16;

export function createInput(canvas) {
  let actions = 0;
  let click = null;
  let hover = null;

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  canvas.addEventListener('click', (event) => {
    click = canvasPoint(event);
  });
  canvas.addEventListener('mousemove', (event) => {
    hover = canvasPoint(event);
  });
  canvas.addEventListener('mouseleave', () => {
    hover = null;
  });
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (event.code === 'Space' || event.code === 'Enter') {
      actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (event.code === 'KeyH') actions |= ACTION_HINT;
    else if (event.code === 'KeyR') actions |= ACTION_RESTART;
    else if (event.code === 'KeyM') actions |= ACTION_MUTE;
    else if (event.code === 'Escape') actions |= ACTION_DESELECT;
  });

  return {
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    takeClick() {
      const taken = click;
      click = null;
      return taken;
    },
    /** The latest hover point, or null; not consumed. */
    hoverPoint() {
      return hover;
    },
  };
}
