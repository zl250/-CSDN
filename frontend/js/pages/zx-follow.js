// 姓名：张雪  学号：24001010727  日期：2026-12-03
// 关注页逻辑：作者列表 + 关注状态（localStorage 持久化）

(function () {
  var listEl = document.getElementById('zxAuthorList');
  var countEl = document.getElementById('zxFollowCount');
  var authors = [];

  function zxRenderList() {
    countEl.textContent = ZX.follow.count();
    if (!authors.length) {
      listEl.innerHTML = '<p class="zx-sub-empty">暂无作者数据</p>';
      return;
    }
    listEl.innerHTML = authors.map(function (item) {
      var followed = ZX.follow.has(item.zx_id);
      var isAdmin = item.zx_role === 'admin';
      return '<div class="zx-author-item">' +
        ZX.avatar({ zx_nickname: item.zx_nickname, zx_avatar: item.zx_avatar }, 'zx-avatar-md') +
        '<div class="zx-author-main">' +
        '<div class="zx-author-name">' + ZX.escape(item.zx_nickname) +
        (isAdmin ? '<span class="zx-author-badge">站长</span>' : '') +
        '</div>' +
        '<p class="zx-author-bio">' + ZX.escape(item.zx_bio || '这个人很懒，什么都没有留下') + '</p>' +
        '<div class="zx-author-stats">文章 ' + item.zx_article_count +
        ' 篇 · 累计阅读 ' + Number(item.zx_views || 0).toLocaleString() + ' 次</div>' +
        '</div>' +
        '<button class="zx-btn zx-btn-sm ' + (followed ? 'zx-btn-ghost' : 'zx-btn-primary') + '"' +
        ' data-id="' + item.zx_id + '">' + (followed ? '已关注' : '+ 关注') + '</button>' +
        '</div>';
    }).join('');
  }

  listEl.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-id]');
    if (!btn) return;
    var id = Number(btn.getAttribute('data-id'));
    var author = authors.filter(function (it) { return Number(it.zx_id) === id; })[0];
    if (!author) return;
    var followed = ZX.follow.toggle(author);
    ZX.toast(followed ? '已关注 ' + author.zx_nickname : '已取消关注', followed ? 'success' : 'info');
    zxRenderList();
  });

  document.getElementById('zxFollowClear').addEventListener('click', function () {
    if (!ZX.follow.count()) {
      ZX.toast('当前还没有关注任何作者', 'info');
      return;
    }
    ZX.follow.clear();
    ZX.toast('已清空关注', 'success');
    zxRenderList();
  });

  ZX.api('/articles/authors')
    .then(function (data) {
      authors = data || [];
      zxRenderList();
    })
    .catch(function (error) {
      listEl.innerHTML = '<p class="zx-sub-empty">作者加载失败：' + ZX.escape(error.message) + '</p>';
    });
})();
