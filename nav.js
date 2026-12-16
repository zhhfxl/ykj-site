/* 云科机救 · 测试站导航：给版面页补上可点的入口，不改原版面样式 */
(function () {
  var go = function (u) { location.href = u; };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var path = location.pathname;

  function bind(el, url) {
    el.style.cursor = 'pointer';
    el.addEventListener('click', function (e) { e.stopPropagation(); go(url); });
    el.setAttribute('tabindex', '0');
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(url); }
    });
  }

  /* 侧栏 12 项 → 二级页（手机端侧栏不存在，自动跳过） */
  var navs = document.querySelectorAll('.side .it');
  if (navs.length === 12) {
    for (var i = 0; i < 12; i++) bind(navs[i], 'p' + pad(i + 1) + '.html');
  }

  /* 主界面 12 张大卡 → 二级页 */
  var cards = document.querySelectorAll('.grid2 > .card');
  if (cards.length === 12) {
    for (var j = 0; j < 12; j++) bind(cards[j], 'p' + pad(j + 1) + '.html');
  }

  /* 手机版 12 条 → 手机二级页 */
  var rows = document.querySelectorAll('.cl');
  if (rows.length === 12) {
    for (var k = 0; k < 12; k++) bind(rows[k], 'pm' + pad(k + 1) + '.html');
  }

  /* 顶部「记录查看」 */
  var softs = document.querySelectorAll('.mhead .btn-soft');
  for (var s = 0; s < softs.length; s++) {
    if ((softs[s].textContent || '').indexOf('记录') > -1) bind(softs[s], 'records.html');
  }

  /* 主界面中间那个「连接远程协助」 */
  var mainBtn = document.querySelector('.tube .btn-main');
  if (mainBtn && (mainBtn.textContent || '').indexOf('连接远程协助') > -1) {
    bind(mainBtn, 'connect.html');
  }

  /* 二级页里的「进入」小按钮 → 统一跳到操作卡，说明还没接后端 */
  var gos = document.querySelectorAll('.item .go');
  for (var g = 0; g < gos.length; g++) {
    bind(gos[g], 'guide.html');
  }

  /* 页脚补全站入口；手机窄屏只放一个「电脑版」，不然会把 430 宽挤破 */
  var foot = document.querySelector('.foot');
  if (foot && !document.getElementById('nav-extra')) {
    var narrow = document.documentElement.clientWidth < 620;
    var box = document.createElement('span');
    box.id = 'nav-extra';
    if (narrow) {
      box.style.cssText = 'display:block;width:100%;margin-top:8px;font-size:13px';
      var a0 = document.createElement('a');
      a0.href = 'index.html';
      a0.textContent = '电脑版';
      a0.style.cssText = 'color:#0B8478;text-decoration:none;font-weight:700';
      box.appendChild(a0);
    } else {
      box.style.cssText = 'margin-left:auto;display:flex;gap:16px;font-size:14px';
      [['全站首页', 'index.html'], ['逐屏操作卡', 'guide.html'], ['全部功能', 'all.html'], ['手机版', 'm.html']].forEach(function (it) {
        var a = document.createElement('a');
        a.href = it[1];
        a.textContent = it[0];
        a.style.cssText = 'color:#0B8478;text-decoration:none;font-weight:700';
        box.appendChild(a);
      });
    }
    foot.appendChild(box);
  }
})();