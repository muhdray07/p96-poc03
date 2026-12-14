
"use strict";

var CACHE_NAME = "agent096-poc03-v1";

var APP_FILES = [
  "./",
  "./index.html",
  "./manifest.json"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) {
        return cache.addAll(APP_FILES);
      })
      .then(function () {
        return self.skipWaiting();
      })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(
          keys.filter(function (key) {
            return key.indexOf("agent096-poc03-") === 0 &&
              key !== CACHE_NAME;
          }).map(function (key) {
            return caches.delete(key);
          })
        );
      })
      .then(function () {
        return self.clients.claim();
      })
  );
});

self.addEventListener("fetch", function (event) {
  var request = event.request;
  var url = new URL(request.url);

  if (request.method !== "GET") return;
  if (url.origin !== self.location.origin) return;
  if (url.href.indexOf(self.registration.scope) !== 0) return;

  event.respondWith(
    caches.open(CACHE_NAME).then(function (cache) {

      if (request.mode === "navigate") {
        return cache.match("./index.html")
          .then(function (cached) {
            return cached || fetch(request);
          });
      }

      return cache.match(request)
        .then(function (cached) {
          return cached || fetch(request);
        });

    })
  );
});
