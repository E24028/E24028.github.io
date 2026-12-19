let URLS_TO_CACHE = [
  '/anki_sheet_editor/',
  '/anki_sheet_editor/login/',
  '/anki_sheet_editor/login/index.html',
  '/anki_sheet_editor/voton/callback/',
  '/anki_sheet_editor/voton/callback/index.html',
  '/anki_sheet_editor/index.html',
  '/anki_sheet_editor/manifest.json',
  '/anki_sheet_editor/favicon.png',
  '/javascript.js'
];

let CACHE_PREFIX = 'anki-sheet-editor-';
let CACHE_NAME = 'anki-sheet-editor-v4';
let directory = 'anki_sheet_editor';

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
