(() => {
  let pending,
    installed = false;
  const standalone = matchMedia('(display-mode: standalone)');
  function sync() {
    const button = document.getElementById('install');
    if (button)
      button.hidden = installed || standalone.matches || !!navigator.standalone;
  }
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    pending = event;
    sync();
  });
  window.addEventListener('appinstalled', () => {
    installed = true;
    pending = null;
    document.getElementById('install-help')?.close();
    sync();
  });
  standalone.addEventListener?.('change', sync);
  document.addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('install');
    function help() {
      const ios =
        /iPhone|iPad|iPod/.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      document.getElementById('instructions').textContent = ios
        ? 'In Safari, tap Share, then Add to Home Screen. Turn on Open as Web App if shown, then tap Add.'
        : /Android/.test(navigator.userAgent)
          ? 'In Chrome, tap ⋮ and choose Add to Home screen or Install and create shortcut. Select Install if available. If you see only Create shortcut, it adds a link to your home screen.'
          : 'Look for Install in your browser’s address bar or menu. On a Mac using Safari, choose File, then Add to Dock.';
      document.getElementById('install-help').showModal();
    }
    button.addEventListener('click', async () => {
      if (!pending) return help();
      const event = pending;
      pending = null;
      button.disabled = true;
      try {
        await event.prompt();
        if ((await event.userChoice)?.outcome === 'accepted') installed = true;
      } catch {
        if (!installed) help();
      } finally {
        button.disabled = false;
        sync();
      }
    });
    sync();
  });
})();
