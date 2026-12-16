/* 云科机救 · 电脑端配对面板：把连接页中间那块换成真能用的 6 位码 */
(function () {
  var tube = document.querySelector('.tube');
  if (!tube) return;
  var pill = document.querySelector('.phead .pill');
  var r1 = document.querySelector('.side .state .r1');
  var r2 = document.querySelector('.side .state .r2');
  var code = null, timer = null, lastState = '';

  tube.innerHTML =
    '<div style="text-align:center;position:relative;z-index:1">' +
    '  <div style="font-size:14px;color:#4F6E77;letter-spacing:1px">这台电脑的连接码</div>' +
    '  <div id="pair-code" style="display:flex;gap:8px;justify-content:center;margin:12px 0 0"></div>' +
    '  <div id="pair-msg" style="font-size:14px;color:#4F6E77;margin-top:8px;min-height:22px">正在生成…</div>' +
    '  <div id="pair-acts" style="display:none;gap:16px;justify-content:center;margin-top:16px">' +
    '    <span id="pair-allow" class="btn-main" style="height:44px;padding:0 32px;border-radius:12px;cursor:pointer">允许连接</span>' +
    '    <span id="pair-deny" class="btn-soft" style="height:44px;padding:0 32px;border-radius:12px;cursor:pointer">拒绝</span>' +
    '  </div>' +
    '  <div style="font-size:14px;color:#4F6E77;margin-top:16px">手机打开本站 <b style="color:#0B8478">/m</b>，把这 6 位数字输进去</div>' +
    '  <div style="font-size:14px;color:#4F6E77;margin-top:8px">数字只在这台电脑上显示，手机上只负责输入</div>' +
    '</div>';

  var elCode = document.getElementById('pair-code');
  var elMsg = document.getElementById('pair-msg');
  var elActs = document.getElementById('pair-acts');

  var CELL = 'width:52px;height:64px;border-radius:12px;background:#fff;' +
             'border:2px solid rgba(45,190,175,.35);display:flex;align-items:center;' +
             'justify-content:center;font-size:30px;font-weight:700;color:#0B8478;' +
             'font-family:Consolas,monospace;box-shadow:0 4px 12px rgba(9,66,74,.08)';

  function setCode(c) {
    c = String(c || '');
    var box = '';
    for (var i = 0; i < 6; i++) {
      box += '<div style="' + CELL + '">' + (c.charAt(i) || '') + '</div>';
    }
    elCode.innerHTML = box;
  }
  setCode('');

  function setState(s, text) {
    if (lastState === s + text) return;
    lastState = s + text;
    if (pill) pill.textContent = text;
    if (r1) r1.childNodes[1] && (r1.childNodes[1].nodeValue = text);
    if (r2) r2.textContent = s === 'allowed' ? '已接通 · 可以开始处置' : '客户机自跑 · 无需上门';
  }

  function post(url, body) {
    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {})
    }).then(function (r) { return r.json(); });
  }

  function newCode() {
    post('/api/pair/new').then(function (d) {
      code = d.code;
      setCode(code);
      elMsg.textContent = '等待手机输入 · 5 分钟内有效';
      setState('waiting', '等待确认');
      poll();
    }).catch(function () {
      elMsg.textContent = '连不上本机服务，确认服务窗口还开着';
    });
  }

  function poll() {
    clearInterval(timer);
    timer = setInterval(function () {
      if (!code) return;
      fetch('/api/pair/status?code=' + code).then(function (r) { return r.json(); }).then(function (d) {
        if (d.state === 'requested') {
          elMsg.textContent = '有手机请求连接 · 来自 ' + (d.guest || '未知');
          elActs.style.display = 'flex';
          setState('requested', '等待你点允许');
        } else if (d.state === 'allowed') {
          elActs.style.display = 'none';
          elMsg.textContent = '已接通 · 手机会自动进入功能区';
          setState('allowed', '已连接');
        } else if (d.state === 'expired' || d.state === 'gone') {
          elMsg.textContent = '连接码已过期，正在换一个新的…';
          setState('waiting', '等待确认');
          newCode();
        } else {
          setState('waiting', '等待确认');
        }
      }).catch(function () {});
    }, 1200);
  }

  document.getElementById('pair-allow').addEventListener('click', function () {
    post('/api/pair/allow', { code: code }).then(function () {
      elActs.style.display = 'none';
      elMsg.textContent = '已接通';
      setState('allowed', '已连接');
    });
  });
  document.getElementById('pair-deny').addEventListener('click', function () {
    post('/api/pair/deny', { code: code }).then(function () {
      elActs.style.display = 'none';
      elMsg.textContent = '已拒绝这次请求';
      setCode('');
      newCode();
    });
  });

  newCode();
})();