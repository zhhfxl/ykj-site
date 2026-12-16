/* 顶栏连接状态：向 /api/pair/latest 轮询，把静态的「远程未连接」换成真实状态。
   没有服务（file:// 直接打开）时静默失败，保持 HTML 里的原样。 */
(function () {
  var el = document.querySelector('.tb-pill, .tb-dot');
  if (!el) return;

  var MAP = {
    idle:      ['远程未连接', '#8A5A14', '#9AA9AD'],
    waiting:   ['等待对方输码', '#8A5A14', '#E8942A'],
    requested: ['等待你确认', '#8A5A14', '#E8942A'],
    allowed:   ['已连接', '#0F756C', '#22B27E'],
    denied:    ['已拒绝', '#8A3A14', '#D0553A'],
    expired:   ['配对码过期', '#8A5A14', '#9AA9AD']
  };

  function paint(state) {
    var m = MAP[state] || MAP.idle;
    el.style.color = m[1];
    if (el.classList.contains('tb-dot')) {
      el.innerHTML = '<i></i>' + m[0];
      var i = el.querySelector('i');
      if (i) i.style.background = m[2];
    } else {
      el.textContent = m[0];
    }
  }

  var busy = false;
  function poll() {
    if (busy) return;
    busy = true;
    fetch('/api/pair/latest', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { if (d && d.state) paint(d.state); })
      .catch(function () { })
      .then(function () { busy = false; });
  }

  poll();
  setInterval(poll, 2500);
})();