let CACHE_NAME = 'ai-quiz-studio-v1';
let URLS_TO_CACHE = [
  '/ai_quiz_studio/',
  '/ai_quiz_studio/index.html',
  '/ai_quiz_studio/manifest.json',
  '/ai_quiz_studio/service-worker.js',
  '/ai_quiz_studio/favicon.png',
  '/javascript.js'
];

// インストール時にキャッシュを保存
self.addEventListener('install',
  (event) => {
    event.waitUntil(
      caches.open(CACHE_NAME).then(
          (cache) => {
            return cache.addAll(URLS_TO_CACHE);
        }
      )
    );
  }
);

// リクエスト時にキャッシュを返す（ネットワークファーストまたはキャッシュファースト）
self.addEventListener('fetch',
  (event) => {
    event.respondWith(
      caches.match(event.request).then(
        (response) => {
          return response || fetch(event.request);
        }
      )
    );
  }
);

// 古いキャッシュの削除
self.addEventListener('activate',
  (event) => {
    event.waitUntil(
      caches.keys().then(
        (cacheNames) => {
          return Promise.all(
            cacheNames.map(
              (cache) => {
                if (cache !== CACHE_NAME && cache.startsWith('ai-quiz-studio-'))
                {
                  return caches.delete(cache);
                }
              }
            )
          );
        }
      )
    );
  }
);
