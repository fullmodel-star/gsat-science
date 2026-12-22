/* 2027 學測後：702 學測自然複習併入「學測衝刺本」（gsat-review.pages.dev），這裡只剩搬家頁。
   這版 service worker 的工作：取代舊版、清掉舊版快取（biogsatqb-*、本範圍內的 rl-fresh 項目），之後頁面一律先拿線上最新的。
   只刪自己的東西：同一網域（fullmodel-star.github.io／ridgeline-english.pages.dev）還有其他 App，不能整個清。
   安裝：搬家頁本身（./、move.js）一定要快取成功才算裝好；沒裝好就不啟用、不清舊版（舊版繼續撐離線），下次再試。圖示等另外快取，失敗不影響。
   離線開頁一律回 ./（/index.html 在 pages.dev 會 308 轉址，轉址回應不能拿來當頁面）。 */
const C = 'biogsatqb-v28-move';
const MUST = ['./', '../move.js'];
const OPT = ['./manifest.json', './favicon.svg', '../rl-mark-denali-navy.png', '../rl-mark-denali-white.png'];
const SHELL = MUST.concat(OPT);
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(async c => { await c.addAll(MUST); await Promise.all(OPT.map(u => c.add(u).catch(() => {}))); })); });
self.addEventListener('activate', e => {
  const scope = self.registration.scope;
  e.waitUntil((async () => {
    const ks = await caches.keys();
    await Promise.all(ks.filter(k => k.startsWith('biogsatqb-') && k !== C).map(k => caches.delete(k)));
    if (ks.includes('rl-fresh')) { const c = await caches.open('rl-fresh'); const reqs = await c.keys(); await Promise.all(reqs.filter(r => r.url.startsWith(scope)).map(r => c.delete(r))); }
    await self.clients.claim();   // 舊版頁面本來就是「網頁先拿線上最新」（RL_FRESH），下次開就是搬家頁，不必強制重新載入
  })());
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(fetch(e.request).then(res => {
    if (res && res.ok && res.type === 'basic' && SHELL.some(p => new URL(p, self.registration.scope).href === e.request.url.split('#')[0])) { const cp = res.clone(); caches.open(C).then(c => c.put(e.request, cp)); }
    return res;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match(new URL('./', self.registration.scope).href) : Response.error()))));
});
self.addEventListener('message', e => { if (e.data === 'SKIP_WAITING' || (e.data && e.data.type === 'SKIP_WAITING')) self.skipWaiting(); });
