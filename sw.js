// 把整個遊戲存在手機裡：第二次打開很快，沒有網路也能玩。
// 版本、檔案和每個檔案的指紋由 tools/build.py pages 填進來；內容一變，手機就會在背後下載新版。
const CACHE = 'yeshi-e12181d51d', FILES = {"./": "9dd0bfe236", "manifest.webmanifest": "e978829eb7", "icon-192.png": "9bcca998f0", "a/ch_ama.webp": "3a618c05c9", "a/ch_bao.webp": "1a3f194dd4", "a/ch_chief.webp": "74186ba8ae", "a/ch_emma.webp": "e3c9b72a8b", "a/ch_fen.webp": "5e1e9dd947", "a/ch_fu.webp": "e4a4ec1e1c", "a/ch_hao.webp": "d46127f7a9", "a/ch_ji.webp": "ec27a07aa3", "a/ch_kai.webp": "a29b3df7ef", "a/ch_tian.webp": "7e5db8d48e", "a/ch_wang.webp": "1ef354524e", "a/ch_yun.webp": "fc5806918b", "a/cook.webp": "c42e59f2fe", "a/counter.webp": "e7be7b43b0", "a/frame.png": "b6c31c2cce", "a/items.webp": "cb246906d3", "a/lose.mp3": "e8f2652a33", "a/p_ama.webp": "cfc2f6e8f8", "a/p_bao.webp": "b4da8366ce", "a/p_chief.webp": "b4b5a9f8e2", "a/p_emma.webp": "f033d2b45d", "a/p_fen.webp": "1d69c76fe4", "a/p_fu.webp": "fcb81b040c", "a/p_hao.webp": "9172ae0cf1", "a/p_ji.webp": "561c40c5b7", "a/p_kai.webp": "57cebc41d6", "a/p_tian.webp": "dfe9cfe215", "a/p_wang.webp": "e14cbfac00", "a/p_yun.webp": "cb3694ebd3", "a/rush.mp3": "8cbba8f761", "a/s1.webp": "98a97d32ea", "a/s2.webp": "933e61a91d", "a/s3.webp": "c3542152f9", "a/s4.webp": "65f8dbdb00", "a/s5.webp": "a2f7ae99d7", "a/s6.webp": "d6d652ae71", "a/sans.woff2": "0aa842841d", "a/serif.woff2": "dbc99669c7", "a/title.webp": "23da1e9bb9", "a/town.mp3": "ab65cda592", "a/town.webp": "762cb0666b", "a/ui.webp": "607a67b7ae", "a/win.mp3": "462ff59bfb"};
const mark = async r => [...new Uint8Array(await crypto.subtle.digest('SHA-1', await r.arrayBuffer()))].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 10);
const keep = async f => {   // 網站剛更新時可能還會拿到舊檔：指紋不對，就換個網址再拿一次
  for (const u of [f, f + '?' + FILES[f]]) {
    const r = await fetch(u, { cache: 'no-cache' });
    if (r.ok && await mark(r.clone()) === FILES[f]) return (await caches.open(CACHE)).put(f, r);
  }
  throw Error(f);
};
self.addEventListener('install', e => e.waitUntil(Promise.all(Object.keys(FILES).map(keep))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('yeshi-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'go') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), f = u.pathname.slice(new URL(registration.scope).pathname.length).replace(/^(index\.html)?$/, './');
  if (e.request.method !== 'GET' || u.origin !== location.origin || !FILES[f]) return;
  // 手機裡沒有這個檔（同一個網站的別的遊戲可能會清掉它），就重新存一份
  e.respondWith(caches.open(CACHE).then(async c => await c.match(f) || await keep(f).then(() => c.match(f)).catch(() => {}) || fetch(e.request)));
});
