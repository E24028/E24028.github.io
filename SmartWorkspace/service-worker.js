let URLS_TO_CACHE = [
  '/SmartWorkspace/',
  '/SmartWorkspace/index.html',
  '/SmartWorkspace/home/',
  '/SmartWorkspace/home/index.html',
  '/SmartWorkspace/chat/',
  '/SmartWorkspace/chat/index.html',
  '/SmartWorkspace/user/',
  '/SmartWorkspace/user/index.html',
  '/SmartWorkspace/calc/',
  '/SmartWorkspace/calc/index.html',
  '/SmartWorkspace/quiz/',
  '/SmartWorkspace/quiz/index.html',
  '/SmartWorkspace/login/',
  '/SmartWorkspace/login/index.html',
  '/SmartWorkspace/oauth/',
  '/SmartWorkspace/oauth/index.html',
  '/SmartWorkspace/memo/',
  '/SmartWorkspace/memo/index.html',
  '/SmartWorkspace/mail-change/',
  '/SmartWorkspace/mail-change/index.html',
  '/SmartWorkspace/mail-oauth/',
  '/SmartWorkspace/mail-oauth/index.html',
  '/SmartWorkspace/manifest.json',
  '/SmartWorkspace/favicon.png',
  '/SmartWorkspace/qr.png',
  '/javascript.js'
];

let CACHE_PREFIX = 'smart-workspace-';
let CACHE_NAME = 'smart-workspace-v7';
let directory = 'SmartWorkspace';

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
