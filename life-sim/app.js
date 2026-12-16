(() => {
  'use strict';
  const scene = document.getElementById('scene');
  const lightNames = {soft:'Soft studio',violet:'Violet wash',amber:'Warm amber',blue:'Blue hour',dark:'Low light'};
  document.querySelectorAll('[data-light]').forEach(button => {
    if (!button.classList.contains('choice')) return;
    button.addEventListener('click', () => {
      const light = button.dataset.light;
      scene.dataset.light = light;
      document.querySelectorAll('.choice').forEach(item => item.classList.toggle('selected', item === button));
      document.getElementById('light-name').textContent = lightNames[light];
    });
  });
  document.querySelectorAll('[data-toggle-prop]').forEach(button => {
    button.addEventListener('click', () => {
      const name = button.dataset.toggleProp;
      const prop = document.querySelector('[data-prop="' + name + '"]');
      const active = button.classList.toggle('active');
      prop.hidden = !active;
      button.setAttribute('aria-pressed', String(active));
    });
  });
  const motion = document.getElementById('motion-toggle');
  motion.addEventListener('click', () => {
    const active = motion.classList.toggle('active');
    motion.textContent = active ? 'ON' : 'OFF';
    motion.setAttribute('aria-pressed', String(active));
    scene.dataset.motion = active ? 'on' : 'off';
  });
  document.getElementById('fullscreen').addEventListener('click', async () => {
    try {
      if (!document.fullscreenElement) await scene.requestFullscreen();
      else await document.exitFullscreen();
    } catch (_) {
      // Fullscreen is optional and may be unavailable in some mobile browsers.
    }
  });
})();