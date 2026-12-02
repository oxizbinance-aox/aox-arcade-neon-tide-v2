// Keyboard + mouse, read in the same frame the game updates so steering
// answers instantly. Arrows/WASD thrust, Space fires, Shift surges, R
// restarts, M mutes, P pauses, 1/2/3 pick an upgrade card. The mouse steers
// toward the pointer and fires while held.

export function createInput(canvas) {
  const input = {
    keys: new Set(),
    pressed: new Set(),
    mouse: { x: canvas.width / 2, y: canvas.height / 2, down: false, inside: false },
    canvas,
  };

  const code = (event) => event.code;
  window.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code(event))) {
      event.preventDefault();
    }
    if (!event.repeat) input.pressed.add(code(event));
    input.keys.add(code(event));
  });
  window.addEventListener('keyup', (event) => input.keys.delete(code(event)));
  window.addEventListener('blur', () => {
    input.keys.clear();
    input.mouse.down = false;
  });

  const track = (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouse.x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    input.mouse.y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    input.mouse.inside = true;
  };
  canvas.addEventListener('mousemove', track);
  canvas.addEventListener('mousedown', (event) => {
    track(event);
    input.mouse.down = true;
    input.pressed.add('Mouse');
  });
  window.addEventListener('mouseup', () => {
    input.mouse.down = false;
  });
  return input;
}

export function keyDown(input, ...codes) {
  return codes.some((c) => input.keys.has(c));
}

export function keyPressed(input, ...codes) {
  return codes.some((c) => input.pressed.has(c));
}

export function endFrame(input) {
  input.pressed.clear();
}

// Steering axis from keys, -1..1 on each axis. Zero when the mouse is the
// active steerer (pointer held down steers toward the pointer instead).
export function steerAxis(input) {
  const x = (keyDown(input, 'ArrowRight', 'KeyD') ? 1 : 0) - (keyDown(input, 'ArrowLeft', 'KeyA') ? 1 : 0);
  const y = (keyDown(input, 'ArrowDown', 'KeyS') ? 1 : 0) - (keyDown(input, 'ArrowUp', 'KeyW') ? 1 : 0);
  return { x, y };
}

export function wantsFire(input) {
  return keyDown(input, 'Space') || input.mouse.down;
}
