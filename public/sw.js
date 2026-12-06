// Service worker minimal : permet d'installer SlayPokeSpyre sur l'écran d'accueil (tout passe par le réseau).
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
