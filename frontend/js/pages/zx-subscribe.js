// 姓名：张雪  学号：24001010727  日期：2026-12-03
// 订阅中心页逻辑：分类订阅（localStorage 持久化）

(function () {
  var ZX_SLUG_ICON = {
    frontend: 'code',
    backend: 'server',
    ai: 'brain',
    mobile: 'mobile',
    database: 'database',
    os: 'terminal',
    security: 'shield',
    misc: 'sparkles'
  };

  var grid = document.getElementById('zxSubGrid');
  var chips = document.getElementById('zxSubChips');
  var countEl = document.getElementById('zxSubCount');
  var categories = [];

  function zxRenderChips() {
    var list = ZX.subscribe.list();
    countEl.textContent = list.length;
    if (!list.length) {
      chips.innerHTML = '<p class="zx-sub-empty">还没有订阅任何分类，点击上方「订阅」按钮即可添加。</p>';
      return;
    }
    chips.innerHTML = list.map(function (item) {
      return '<a class="zx-sub-chip" href="/list.html?category=' + encodeURIComponent(item.zx_slug) + '">' +
        ZX.icon('folder') + '<span>' + ZX.escape(item.zx_name) + '</span><em>去看看 ›</em></a>';
    }).join('');
  }

  function zxRenderGrid() {
    grid.innerHTML = categories.map(function (item) {
      var on = ZX.subscribe.has(item.zx_slug);
      return '<div class="zx-sub-card' + (on ? ' zx-subscribed' : '') + '">' +
        '<div class="zx-sub-icon">' + ZX.icon(ZX_SLUG_ICON[item.zx_slug] || 'folder') + '</div>' +
        '<h3>' + ZX.escape(item.zx_name) + '</h3>' +
        '<p>' + ZX.escape(item.zx_description || '持续更新的原创技术文章') + '</p>' +
        '<button class="zx-btn zx-btn-sm ' + (on ? 'zx-btn-primary' : 'zx-btn-ghost') + '"' +
        ' data-slug="' + item.zx_slug + '" data-name="' + ZX.escape(item.zx_name) + '">' +
        (on ? '✓ 已订阅' : '+ 订阅') + '</button>' +
        '</div>';
    }).join('');
  }

  grid.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-slug]');
    if (!btn) return;
    var subscribed = ZX.subscribe.toggle({
      zx_slug: btn.getAttribute('data-slug'),
      zx_name: btn.getAttribute('data-name')
    });
    ZX.toast(subscribed ? '订阅成功，可在「我订阅的分类」查看' : '已取消订阅', subscribed ? 'success' : 'info');
    zxRenderGrid();
    zxRenderChips();
  });

  document.getElementById('zxSubClear').addEventListener('click', function () {
    if (!ZX.subscribe.count()) {
      ZX.toast('当前没有订阅的分类', 'info');
      return;
    }
    localStorage.removeItem('zx_subscriptions');
    ZX.toast('已清空订阅', 'success');
    zxRenderGrid();
    zxRenderChips();
  });

  ZX.api('/categories/all')
    .then(function (data) {
      categories = data || [];
      zxRenderGrid();
      zxRenderChips();
    })
    .catch(function (error) {
      grid.innerHTML = '<p class="zx-sub-empty">分类加载失败：' + ZX.escape(error.message) + '</p>';
    });
})();
