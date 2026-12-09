// Счётчик сайта для аналитики (вкладка «Привлечение», Б4): заход на страницу и
// нажатие «App Store» / «Google Play». Без cookies и без данных о человеке —
// сервер считает только число по дню и странице. Нажатие на кнопку магазина
// ведёт через ссылку с меткой /go/site (Б1): Android — в Google Play с меткой,
// iOS — в App Store.
(function () {
  var meta = document.querySelector('meta[name="api-base"]');
  // Свой сервер UA ещё не поднят: без адреса API счётчик молчит.
  var API = (meta && meta.content) || '';
  if (!API) return;
  var path = location.pathname;
  var page = /^\/b\//.test(path)
    ? 'b'
    : (path.split('/').pop() || 'index').replace(/\.html$/, '').toLowerCase().replace(/[^a-z0-9_-]/g, '_').slice(0, 32) || 'index';

  function hit(kind) {
    try {
      fetch(API + '/public/site/hit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ page: page, kind: kind }),
        keepalive: true,
      }).catch(function () {});
    } catch (e) {}
  }

  hit('view');

  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('.store') : null;
    if (!el) return;
    var store = el.getAttribute('data-store') || (/App Store/.test(el.textContent || '') ? 'ios' : 'android');
    hit(store === 'ios' ? 'store_ios' : 'store_android');
    // Google Play с Android-телефона — через /go (счёт перехода и метка в
    // Play, Б1). Остальное — прямая ссылка кнопки на магазин (03.12.2026).
    if (store === 'android' && /android/i.test(navigator.userAgent || '')) {
      e.preventDefault();
      location.href = API + '/go/' + (page === 'b' ? 'blogger' : 'site') + '?store=android';
    }
  });
})();
