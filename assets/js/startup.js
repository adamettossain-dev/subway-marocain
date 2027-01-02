// Keep the menu inactive until the browser can draw the 3D scene.
(() => {
  'use strict';

  const panel = document.getElementById('startup');
  const canvas = document.getElementById('view');
  const settings = {
    alpha: true,
    antialias: true,
    stencil: true,
    powerPreference: 'high-performance'
  };

  function showError(message) {
    document.getElementById('statusText').textContent = message;
    const retry = document.getElementById('retry');
    retry.hidden = false;
    retry.onclick = () => location.reload();
  }

  // Three.js reuses this context on the same canvas.
  function supportsGraphics() {
    try {
      return ['webgl2', 'webgl', 'experimental-webgl'].some(type => canvas.getContext(type, settings));
    } catch {
      return false;
    }
  }

  if (!supportsGraphics()) {
    showError('Medina Rush needs WebGL for its 3D streets. Try a browser with hardware acceleration enabled or another device.');
    return;
  }

  // Download in parallel, execute in dependency order.
  const files = document.getElementById('scripts').content.querySelectorAll('script');
  let failed = false;
  for (const file of files) {
    const script = document.createElement('script');
    script.async = false;
    script.src = file.src;
    script.onerror = () => {
      failed = true;
      showError('A game file could not load. Check your connection and try again.');
    };
    if (file === files[files.length - 1]) {
      script.onload = () => {
        if (!failed) {
          panel.remove();
          document.getElementById('menu').inert = false;
          document.getElementById('tools').inert = false;
        }
      };
    }
    document.body.appendChild(script);
  }
})();
