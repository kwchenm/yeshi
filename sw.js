// 把整個遊戲存在手機裡：第二次打開很快，沒有網路也能玩。
// 版本、檔案和每個檔案的指紋由 tools/build.py pages 填進來；內容一變，手機就會在背後下載新版。
const CACHE = 'yeshi-da7212b890', FILES = {"./": "8c21afcb2b", "manifest.webmanifest": "e978829eb7", "icon-192.png": "9bcca998f0", "a/ch_ama.webp": "517002de49", "a/ch_bao.webp": "43e5054eab", "a/ch_bing.webp": "0766b12247", "a/ch_cai.webp": "4e150bced6", "a/ch_chief.webp": "da8e466256", "a/ch_emma.webp": "72d5990678", "a/ch_fen.webp": "b23e51dd40", "a/ch_fu.webp": "9bfc9a932c", "a/ch_guo.webp": "4ff0a99f78", "a/ch_haibo.webp": "dde0674b38", "a/ch_hao.webp": "e07f4e8ab6", "a/ch_ji.webp": "7da6855780", "a/ch_kai.webp": "8125874781", "a/ch_lang.webp": "826eafe99a", "a/ch_momo.webp": "e0c295b7ad", "a/ch_pai.webp": "393771e384", "a/ch_shan.webp": "77eba6b26b", "a/ch_tao.webp": "edb7b625d1", "a/ch_tian.webp": "ea22a00666", "a/ch_ting.webp": "bf3cc3bf01", "a/ch_wang.webp": "60026a387e", "a/ch_yun.webp": "571bf3b349", "a/ch_zhe.webp": "6475d12e39", "a/ch_zhu.webp": "64db6beee7", "a/cook.webp": "4a934cda01", "a/counter.webp": "a5051d3c8f", "a/counter_c.webp": "89f782c342", "a/counter_h.webp": "5c0ad18cdc", "a/counter_o.webp": "16c79d24a4", "a/counter_s.webp": "51ce04bff3", "a/frame.png": "b6c31c2cce", "a/items.webp": "35bd4d7410", "a/lose.mp3": "e8f2652a33", "a/p_ama.webp": "3c036a51d9", "a/p_bao.webp": "2da0a00357", "a/p_bing.webp": "4f5bce57cc", "a/p_cai.webp": "fc1146fbb9", "a/p_chief.webp": "ff7f1b67d5", "a/p_emma.webp": "1132b74249", "a/p_fen.webp": "8007a36709", "a/p_fu.webp": "864f8f08e2", "a/p_guo.webp": "d63960e297", "a/p_haibo.webp": "b23b40d627", "a/p_hao.webp": "95a77a300c", "a/p_ji.webp": "a4fba44766", "a/p_kai.webp": "365e1798d3", "a/p_lang.webp": "33798b2adc", "a/p_momo.webp": "201ea605b5", "a/p_pai.webp": "0d3b307252", "a/p_shan.webp": "490a185e8a", "a/p_tao.webp": "d2baaed529", "a/p_tian.webp": "707ea1e23b", "a/p_ting.webp": "293e7ef061", "a/p_wang.webp": "a64f155814", "a/p_yun.webp": "d5efe09cef", "a/p_zhe.webp": "e298ce5b74", "a/p_zhu.webp": "b7aaf21146", "a/rush.mp3": "8cbba8f761", "a/s1.webp": "012a7472a8", "a/s10.webp": "bbdb4746fd", "a/s2.webp": "9597e75223", "a/s3.webp": "058ec84b6f", "a/s4.webp": "7bd0324704", "a/s5.webp": "96023e5e69", "a/s6.webp": "d6d652ae71", "a/s7.webp": "513dca71dc", "a/s8.webp": "a2a1b4fe70", "a/s9.webp": "d6bb106b58", "a/sans.woff2": "053099065e", "a/serif.woff2": "aaf749dc02", "a/title.webp": "ae225f4460", "a/town.mp3": "ab65cda592", "a/town.webp": "7013211a83", "a/town_c.webp": "6d23c09524", "a/town_h.webp": "b31868010f", "a/town_o.webp": "c434bf3eae", "a/town_s.webp": "593ab19fa4", "a/ui.webp": "607a67b7ae", "a/win.mp3": "462ff59bfb"};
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
