// Installation sur l'écran d'accueil, lue par lib/core/web_app_browser.dart.
(() => {
  let offer = null;
  const changed = () => { if (api.onchange) api.onchange(); };
  const api = window.kitwaInstall = {
    onchange: null,
    get installed() {
      return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    },
    ios: /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1),
    get canPrompt() { return offer !== null; },
    async prompt() {
      if (!offer) return;
      const o = offer;
      offer = null; // une offre ne sert qu'une fois
      try { await o.prompt(); await o.userChoice; } finally { changed(); }
    },
  };
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); offer = e; changed(); });
  addEventListener('appinstalled', () => { offer = null; changed(); });

  if ('serviceWorker' in navigator) {
    addEventListener('load', () => navigator.serviceWorker.register('kitwa_sw.js').catch(() => {}));
  }
})();
