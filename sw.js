 // हर बार कोई बड़ा बदलाव करने पर यहाँ v1, v2, v3... नंबर बदलें
const CACHE_NAME = 'trip-book-v2';

self.addEventListener('install', (event) => {
  // नया अपडेट तुरंत एक्टिवेट करने के लिए
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  // पुराना कैश अपने आप डिलीट करने के लिए
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  // Google Apps Script / API कॉल को कभी कैश न करें
  if (event.request.url.includes('script.google.com')) {
    return;
  }

  // पहले इंटरनेट से नई फ़ाइल लाओ, फेल होने पर ही कैश दिखाओ
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const resClone = response.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, resClone);
        });
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
