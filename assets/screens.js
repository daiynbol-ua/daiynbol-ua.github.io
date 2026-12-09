// Подменяет скриншоты в моках телефонов на загруженные в админке
// («Лендинг → Экраны в телефонах»). Манифест: { "<слот>": "<адрес картинки>" }.
(function () {
  var script = document.currentScript;
  var url = script && script.dataset.manifest;
  if (!url || !window.fetch) return;
  fetch(url, { cache: 'no-cache' })
    .then(function (r) { return r.ok ? r.json() : {}; })
    .then(function (map) {
      document.querySelectorAll('img[data-screen]').forEach(function (img) {
        var src = map[img.dataset.screen];
        if (typeof src === 'string' && src.indexOf('https://') === 0) img.src = src;
      });
    })
    .catch(function () {});
})();
