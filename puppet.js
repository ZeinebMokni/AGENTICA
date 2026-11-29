// Dalila moves: her whole body sways, she waves hello and gestures towards the project choices.
// Two layers of the same picture: the body, and the forearm which turns at the elbow.
(() => {
  const box = document.querySelector('.magic');
  const still = box && box.querySelector('img.dalila');
  if (!still) return;

  const puppet = document.createElement('div');
  puppet.className = 'dalila puppet';
  puppet.setAttribute('role', 'img');
  puppet.setAttribute('aria-label', still.alt);
  const layer = (file, name) => Object.assign(document.createElement('img'), { src: file, className: name, alt: '' });
  const body = layer('dalila_body.png', 'puppet-body');
  const arm = layer('dalila_arm.png', 'puppet-arm');
  puppet.append(body, arm);
  still.replaceWith(puppet);

  // the pose follows what is on screen: greeting, choosing a project, or holding the factory
  let waveUntil = 0;
  function pose() {
    const next = Date.now() < waveUntil || box.querySelector('.orbit.on') ? 'hello'
      : box.querySelector('.palm .choices') ? 'present'
        : box.querySelector('.palm .factory') ? 'hold'
          : box.querySelector('.say .other') ? 'listen' : 'rest';
    if (puppet.dataset.pose !== next) puppet.dataset.pose = next;
  }
  new MutationObserver(pose).observe(box, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  pose();

  // she points towards the choice under the cursor
  box.addEventListener('pointerover', event => {
    const choice = event.target.closest('.choices button');
    if (!choice) return;
    const buttons = [...choice.parentNode.children];
    const row = Math.min(3, Math.floor(buttons.indexOf(choice) / 3));      // top rows: hand higher
    puppet.style.setProperty('--point', `${[-30, -18, -6, 8][row]}deg`);
    puppet.classList.add('pointing');
  });
  box.addEventListener('pointerout', event => {
    if (event.target.closest('.choices button')) puppet.classList.remove('pointing');
  });

  // clicking her makes her wave again
  puppet.addEventListener('click', () => {
    waveUntil = Date.now() + 2600;
    pose();
    setTimeout(pose, 2700);
  });

  // she leans a little towards the cursor
  let frame = 0;
  window.addEventListener('pointermove', event => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const rect = box.getBoundingClientRect();
      const side = Math.max(-1, Math.min(1, (event.clientX - rect.x - rect.width / 2) / 600));
      puppet.style.setProperty('--lean', `${(side * 1.8).toFixed(2)}deg`);
    });
  });
})();
