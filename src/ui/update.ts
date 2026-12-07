// Offline und Updates (Review A5): Service Worker anmelden, bei neuer Version unten einen Knopf zeigen.
// Nur im gebauten Spiel; im Dev-Server würde die Ablage Änderungen verdecken.
import { save } from './store';

let updateClicked = false;

export function initServiceWorker(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  // Neu laden nur nach Klick auf „Neue Version“ (bei der ersten Installation übernimmt der Worker still)
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!updateClicked) return;
    updateClicked = false;
    location.reload();
  });
  navigator.serviceWorker
    .register('/sw.js')
    .then((reg) => {
      const offer = (w: ServiceWorker | null) => {
        // Nur anbieten, wenn schon eine ältere Fassung läuft (erste Installation braucht kein Neuladen)
        if (w && navigator.serviceWorker.controller) showUpdate(w);
      };
      if (reg.waiting) offer(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const w = reg.installing;
        w?.addEventListener('statechange', () => {
          if (w.state === 'installed') offer(w);
        });
      });
      // Beim Zurückkehren in die App nach Updates schauen
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') reg.update().catch(() => {});
      });
    })
    .catch(() => {
      /* ohne Service Worker läuft das Spiel trotzdem, nur nicht offline */
    });
}

function showUpdate(w: ServiceWorker): void {
  if (document.getElementById('update-bar')) return;
  const b = document.createElement('button');
  b.id = 'update-bar';
  b.textContent = 'Neue Version – neu laden';
  b.addEventListener('click', () => {
    save();
    b.disabled = true;
    updateClicked = true;
    w.postMessage('SKIP_WAITING');
  });
  document.body.append(b);
}
