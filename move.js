/* 學測自然複習（702）搬家頁：2027 學測後併入「學測衝刺本」（705，https://gsat-review.pages.dev/）。
 * 讀這台裝置、這個網址留下的舊紀錄（同一網域的三個子站：biogsat_qb_v1、escgsat_qb_v1、fenke_qb_v1），
 * 壓成網址片段帶到學測衝刺本：<705>#import=<base64url(JSON)>&go=<畫面>，由對方確認後匯入。
 * 舊紀錄不刪，可以再搬一次（對方會辨認同一份資料、不重複加）。
 * 同一份檔案放在 github.io/gsat-science 與 ridgeline-english.pages.dev/gsat-science 都能用：只讀本網域的 localStorage，不寫死來源網域。
 * 讀不到（瀏覽器封鎖儲存、資料損壞）和「確定沒有紀錄」分開處理：讀不到時明講、請使用者先別清網站資料，不會說成「沒有紀錄」。
 * 不壓縮（紀錄最多幾百題，網址幾十 KB 以內），沒有壓縮器建立失敗的問題。舊版網址沒有 hub 等參數要轉交。
 * 本機測試可用 ?to=http://127.0.0.1:<埠>/app/index.html 改目的地（只接受本機位址）。
 */
(function () {
  'use strict';
  var TARGET = 'https://gsat-review.pages.dev/';
  try {
    var to = new URLSearchParams(location.search).get('to');
    if (to && /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//.test(to)) TARGET = to;
  } catch (e) { }
  var APPS = [
    { k: 'bio', key: 'biogsat_qb_v1', name: '學測生物', where: '學測衝刺本的自然科（「生物／地科分章練習」照章節練）' },
    { k: 'earth', key: 'escgsat_qb_v1', name: '學測地科', where: '學測衝刺本的自然科（「生物／地科分章練習」照章節練）' },
    { k: 'fenke', key: 'fenke_qb_v1', name: '分科生物', where: '學測衝刺本裡獨立的「分科生物」區（不算學測）' }
  ];
  var ID = /^[\w-]{1,20}$/;
  /* 回傳：null＝確定沒有；物件＝紀錄；{ _err: 1 }＝讀不到（封鎖或損壞） */
  function read(key) {
    var raw;
    try { raw = localStorage.getItem(key); } catch (e) { return { _err: 1 }; }
    if (raw == null || raw === '') return null;
    try { var s = JSON.parse(raw); return s && typeof s === 'object' ? s : { _err: 1 }; } catch (e) { return { _err: 1 }; }
  }
  function pack(s) {
    var out = { rec: {}, wrong: [], fav: [], days: [] }, n = 0;
    if (!s) return null;
    if (s.rec && typeof s.rec === 'object') Object.keys(s.rec).forEach(function (id) { var r = s.rec[id]; if (ID.test(id) && r && typeof r === 'object') { out.rec[id] = [r.correct ? 1 : 0, Math.max(1, +r.n || 1)]; n++; } });
    if (Array.isArray(s.wrong)) out.wrong = s.wrong.filter(function (x) { return typeof x === 'string' && ID.test(x); });
    if (Array.isArray(s.fav)) out.fav = s.fav.filter(function (x) { return typeof x === 'string' && ID.test(x); });
    if (s.daily && typeof s.daily === 'object') out.days = Object.keys(s.daily).filter(function (d) { return s.daily[d] && /^\d{4}-\d{2}-\d{2}$/.test(d); }).sort();
    out._n = n;
    return (n || out.wrong.length || out.fav.length) ? out : null;
  }
  function b64url(str) {
    var bytes = new TextEncoder().encode(str), bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var go = document.body.getAttribute('data-go') || '/today';
  var apps = {}, rows = [], errs = [];
  APPS.forEach(function (a) {
    var r = read(a.key);
    if (r && r._err) { errs.push(a.name); return; }
    var p = pack(r);
    if (!p) return;
    rows.push('<li><b>' + a.name + '</b>：寫過 ' + p._n + ' 題' + (p.wrong.length ? '、錯題 ' + p.wrong.length + ' 題' : '') + (p.fav.length ? '、收藏 ' + p.fav.length + ' 題' : '') + '<br><small>→ ' + a.where + '</small></li>');
    delete p._n; apps[a.k] = p;
  });
  var box = document.getElementById('found'), btn = document.getElementById('move');
  var url, enc = null;
  if (rows.length) { try { enc = b64url(JSON.stringify({ v: 1, from: '702', apps: apps })); } catch (e) { errs.push('打包'); } }
  var warn = errs.length ? '<p class="warn"><b>有些舊紀錄讀不出來' + (errs[0] === '打包' ? '' : '（' + errs.filter(function (x) { return x !== '打包'; }).join('、') + '）') + '。</b>可能是瀏覽器封鎖了網站資料（例如無痕模式、隱私設定），或資料損壞。紀錄可能還在，<b>請先不要清除這個網站的資料</b>，換回平常用的瀏覽器再打開這頁試試。</p>' : '';
  if (rows.length && enc) {
    url = TARGET + '#import=' + enc + '&go=' + encodeURIComponent(go);
    box.innerHTML = '<p>在這台裝置找到你的舊紀錄：</p><ul>' + rows.join('') + '</ul>' + warn + '<p class="small">按下面的按鈕會打開學測衝刺本，先讓你確認再匯入。舊紀錄不會被刪掉，之後也可以再搬一次（不會重複加）。</p>';
    btn.textContent = '把紀錄搬到學測衝刺本';
  } else if (errs.length) {
    url = TARGET + '#' + go;
    box.innerHTML = warn;
    btn.textContent = '先不帶紀錄，打開學測衝刺本';
  } else {
    url = TARGET + '#' + go;
    box.innerHTML = '<p>這台裝置、這個瀏覽器沒有舊的作答紀錄，直接到學測衝刺本開始就好。</p><p class="small">如果你在別支手機或別的瀏覽器用過舊版，請在那邊打開這個網址再按一次。</p>';
    btn.textContent = '打開學測衝刺本';
  }
  btn.href = url;
  document.documentElement.setAttribute('data-ready', rows.length && enc ? (errs.length ? 'records-partial' : 'records') : errs.length ? 'error' : 'empty');

  // 換掉舊版離線程式：新版 sw.js 會清掉舊快取（不然已安裝的 App 會繼續顯示舊畫面）
  if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) {
    navigator.serviceWorker.register('sw.js').then(function (r) { r.update().catch(function () { }); }).catch(function () { });
  }
})();
