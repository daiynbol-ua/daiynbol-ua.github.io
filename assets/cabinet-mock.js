/* Тестовые данные кабинета блогера: daiynbol.kz/cabinet/?mock=1 — проверка
   вёрстки без сервера. Формы ответов — как у API (ENT-backend src/bloggers/dtos.py).
   ?mock=1&as=new — аккаунт без кабинета: вход с галочкой → кабинет без промокода → промокод.
   ?mock=1&as=nocode — кабинет открыт, промокод ещё не придуман.
   &paused=1 — программа выключена (плашка «Программа на паузе»).
   &newoffer=1 — оферта обновилась: экран согласия с новой редакцией. */
(function () {
  'use strict';
  var as = (location.search.match(/[?&]as=(\w+)/) || [])[1];
  var isNew = as === 'new';
  var paused = /[?&]paused=1/.test(location.search);
  var pending = /[?&]pending=1/.test(location.search);
  var rejected = /[?&]rejected=1/.test(location.search);
  var currentOffer = /[?&]newoffer=1/.test(location.search) ? '2026-12-01' : '2026-11-11';
  var today = new Date('2026-11-12T12:00:00+05:00');
  function day(offset) { var d = new Date(today); d.setDate(d.getDate() + offset); return d.toISOString().slice(0, 10); }
  var profile = {
    number: 4567, code: as === 'new' || as === 'nocode' || rejected ? null : 'ASEL',
    // ?pending=1 — код ждёт проверки владельцем, ?rejected=1 — прошлый код отклонён (14.11.2026).
    code_status: as === 'new' || as === 'nocode' || rejected ? null : (pending ? 'pending' : 'approved'),
    code_rejected: rejected ? 'ASKAR' : null, status: 'active',
    offer_version: '2026-11-11', offer_accepted_at: '2026-11-01T10:00:00Z', payout_type: null, has_requisites: false
  };
  var counts = [9, 11, 8, 14, 12, 10, 7, 13, 16, 15, 12, 9, 18, 22, 25, 19, 14, 12, 16, 21, 24, 20, 17, 15, 13, 19, 23, 26, 22, 21];
  var requisites = { payout_type: null, tax_id_masked: null, holder_name: null, iban_masked: null, updated_at: null };

  // Без промокода переходов и покупок нет — бэкенд отдаёт нули.
  function overview(period) {
    var n = period === '7d' ? 7 : 30;
    var f = !profile.code ? 0 : period === '7d' ? 0.24 : period === 'all' ? 1.2 : 1;
    return {
      period: period, visits: Math.round(3412 * f), redeemed: Math.round(486 * f), purchased: Math.round(61 * f),
      conversion_from_code: f ? 12.6 : null, conversion_from_visits: f ? 1.8 : null, earned_kzt: String(Math.round(287912 * f)),
      visits_change_pct: period === 'all' || !f ? null : 18, redeemed_change_pct: period === 'all' || !f ? null : 9,
      daily_redeemed: counts.slice(30 - n).map(function (c, i) { return { day: day(i - n + 1), count: c * f }; }),
      tariffs: !f ? [] : [
        { product_id: 'kz.daiynbol.app.pro.1w', period_days: 7, purchases: 18, earned_kzt: '17082' },
        { product_id: 'kz.daiynbol.app.pro.1m', period_days: 30, purchases: 30, earned_kzt: '112710' },
        { product_id: 'kz.daiynbol.app.pro.3m', period_days: 90, purchases: 9, earned_kzt: '88452' },
        { product_id: 'kz.daiynbol.app.pro.6m', period_days: 180, purchases: 4, earned_kzt: '69668' }
      ],
      balance: { pending_kzt: String(164300 * f), available_kzt: String(157340 * f), paid_total_kzt: '0', next_payout_date: '2026-11-25', min_payout_kzt: 5000, price_pending_count: 0 }
    };
  }

  var earnings = {
    total: 6,
    items: [
      { id: 6, paid_at: '2026-11-10T09:00:00Z', subscriber_no: 61, product_id: 'kz.daiynbol.app.pro.1m', period_days: 30, share_kzt: '3757', status: 'pending', available_at: '2026-12-10T09:00:00Z', payout_paid_at: null },
      { id: 5, paid_at: '2026-11-09T09:00:00Z', subscriber_no: 60, product_id: 'kz.daiynbol.app.pro.3m', period_days: 90, share_kzt: '9828', status: 'pending', available_at: '2026-12-09T09:00:00Z', payout_paid_at: null },
      { id: 4, paid_at: '2026-11-08T09:00:00Z', subscriber_no: 59, product_id: 'kz.daiynbol.app.pro.1w', period_days: 7, share_kzt: null, status: 'pending', available_at: '2026-12-08T09:00:00Z', payout_paid_at: null },
      { id: 3, paid_at: '2026-10-20T09:00:00Z', subscriber_no: 41, product_id: 'kz.daiynbol.app.pro.6m', period_days: 180, share_kzt: '17417', status: 'available', available_at: '2026-11-19T09:00:00Z', payout_paid_at: null },
      { id: 2, paid_at: '2026-10-18T09:00:00Z', subscriber_no: 38, product_id: 'kz.daiynbol.app.pro.1m', period_days: 30, share_kzt: '3757', status: 'reversed', available_at: '2026-11-17T09:00:00Z', payout_paid_at: null },
      { id: 1, paid_at: '2026-09-14T09:00:00Z', subscriber_no: 12, product_id: 'kz.daiynbol.app.pro.1m', period_days: 30, share_kzt: '3757', status: 'available', available_at: '2026-10-14T09:00:00Z', payout_paid_at: null }
    ]
  };

  function reply(data) { return new Promise(function (ok) { setTimeout(function () { ok(JSON.parse(JSON.stringify(data))); }, 120); }); }
  function fail(status, code, detail) { return new Promise(function (_, no) { setTimeout(function () { no({ status: status, code: code, detail: detail }); }, 120); }); }
  function me() { return { is_blogger: !isNew, current_offer_version: currentOffer, bonus_days: 7, program_enabled: !paused, profile: isNew ? null : profile }; }
  // BUSY — занят, *DAIYN* — зарезервирован, как у бэкенда.
  function checkCode(raw) {
    var code = String(raw || '').trim().toUpperCase();
    if (!/^[A-Z0-9]{4,16}$/.test(code)) return { code: code, available: false, reason: 'invalid' };
    if (code.indexOf('DAIYN') >= 0) return { code: code, available: false, reason: 'reserved' };
    if (code === 'BUSY') return { code: code, available: false, reason: 'taken' };
    return { code: code, available: true, reason: null };
  }

  window.CABINET_MOCK = function (path, opts) {
    var method = (opts && opts.method) || 'GET';
    if (path === '/blogger/me') return reply(me());
    if (path.indexOf('/blogger/code-check') === 0) return reply(checkCode(decodeURIComponent(path.split('code=')[1] || '')));
    if (path === '/blogger/register') {
      if (!isNew) return fail(409, 'already_blogger', 'Кабинет блогера уже открыт');
      if (!opts.body || !opts.body.accept_offer) return fail(422, 'offer_not_accepted', 'Нужно принять условия партнёрской программы');
      isNew = false; return reply(me());
    }
    if (path === '/blogger/offer') {
      if (!opts.body || opts.body.offer_version !== currentOffer) return fail(409, 'offer_outdated', 'Условия программы обновились');
      profile.offer_version = currentOffer; return reply(me());
    }
    if (path === '/blogger/code') {
      if (profile.code) return fail(409, 'code_already_set', 'Промокод уже выбран. Сменить его можно через поддержку');
      var c = checkCode(opts.body.code);
      if (!c.available) return fail(c.reason === 'invalid' ? 422 : 409, 'code_' + c.reason, '');
      profile.code = c.code; profile.code_status = 'pending'; profile.code_rejected = null; return reply(me());
    }
    if (path.indexOf('/blogger/overview') === 0) return reply(overview((path.split('period=')[1] || '30d')));
    if (path.indexOf('/blogger/earnings') === 0) return reply(profile.code ? earnings : { total: 0, items: [] });
    if (path === '/blogger/requisites' && method === 'GET') return reply(requisites);
    if (path === '/blogger/requisites') {
      var b = opts.body;
      // Пароль от кабинета в демо — любой, кроме «wrong».
      if (!b.password || b.password === 'wrong') return fail(403, 'requisites_wrong_password', 'Неверный пароль');
      requisites = { payout_type: b.payout_type, tax_id_masked: '••••••••••' + b.tax_id.slice(-2), holder_name: b.holder_name, iban_masked: 'KZ•• •••• •••• •••• ' + b.iban.slice(-4), updated_at: new Date().toISOString() };
      return reply(requisites);
    }
    if (path === '/auth/login' || path.indexOf('/auth/') === 0) return reply({ access_token: 'mock', refresh_token: 'mock', verification_id: 'mock', valid: true, delivery_channel: 'manual' });
    return Promise.reject({ status: 404 });
  };
})();
