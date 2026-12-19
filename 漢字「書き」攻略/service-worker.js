let URLS_TO_CACHE = [
  '/漢字「書き」攻略/',
  '/漢字「書き」攻略/index.html',
  '/漢字「書き」攻略/index2.html',
  '/漢字「書き」攻略/favicon.png',
  '/漢字「書き」攻略/manifest.json',
  '/漢字コンクールデータベース.js',
  '/javascript.js'
];

let CACHE_PREFIX = 'kanji-writing-';
let CACHE_NAME = 'kanji-writing-v3';
let directory = '漢字「書き」攻略';

// インストール時：新キャッシュへ保存
self.addEventListener('install',
  (event) => {
    event.waitUntil(
      caches.open(CACHE_NAME).then(
        (cache) => cache.addAll(URLS_TO_CACHE)
      )
    );
    self.skipWaiting();
  }
);

// 有効化時：関連キャッシュを現行以外すべて削除
self.addEventListener('activate',
  (event) => {
    event.waitUntil(
      caches.keys().then(
        (cacheNames) => Promise.all(
          cacheNames.filter(
            (name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME
          ).map(
            (name) => caches.delete(name)
          )
        )
      ).then(
        () => self.clients.claim()
      )
    );
  }
);

// フェッチ時：ネットワークファースト（失敗時のみキャッシュへフォールバック）
self.addEventListener('fetch',
  (event) => {
    let { request } = event;

    // GET以外・別オリジンはSWで奪わない
    if (request.method !== 'GET') return;
    let url = new URL(request.url);
    if (url.origin !== self.location.origin) return;

    // service-worker.js 自体はSWキャッシュを通さない
    if (url.pathname === `/${directory}/service-worker.js`) return;

    event.respondWith(
      fetch(request).then(
        (networkResponse) => {
          // 正常レスポンスのみクローンして現行キャッシュを更新
          if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic')
          {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then(
              (cache) => {
                cache.put(request, responseClone);
              }
            );
          }
          return networkResponse;
        }
      ).catch(
        async () => {
          // オフライン／通信断時のみキャッシュから返す
          const cached = await caches.match(request);
          if (cached) return cached;

          // 画面遷移（HTML）なら index.html にフォールバック
          if (request.mode === 'navigate')
          {
            return (await caches.match(request)) || (await caches.match(`/${directory}/index.html`));
          }

          throw new Error('キャッシュが作動してないｗ');
        }
      )
    );
  }
);
