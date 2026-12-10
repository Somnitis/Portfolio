/* Godot's web build needs SharedArrayBuffer. That only stays available
   inside the itch embed when this page is cross-origin isolated too.
   GitHub Pages cannot set the headers, so this worker adds them. */
self.addEventListener("install", function () {
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", function (event) {
  var request = event.request;
  if (request.cache === "only-if-cached" && request.mode !== "same-origin") return;
  if (request.mode !== "navigate") return;

  var url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf("/teamproject") === -1) return;

  event.respondWith(
    fetch(request).then(function (response) {
      var headers = new Headers(response.headers);
      headers.set("Cross-Origin-Embedder-Policy", "credentialless");
      headers.set("Cross-Origin-Opener-Policy", "same-origin");
      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: headers,
      });
    })
  );
});
