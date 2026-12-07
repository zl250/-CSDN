// =======================================================
// 姓名：张雪  学号：24001010727  日期：2026-12-03
// 搜索页脚本：关键词搜索、结果渲染、搜索历史（本地存储）
// =======================================================

(function () {
  'use strict';

  var ZX_PAGE_SIZE = 5;
  var zxSearchState = {
    kw: '',
    page: 1,
    total: 0,
    categories: []
  };

  function zxArticleCard(item) {
    var index = zxSearchState.categories.findIndex(function (c) { return c.zx_name === item.zx_category_name; });
    var tags = (item.zx_tags || '').split(',').filter(Boolean).slice(0, 3).map(function (t) {
      return '<span class="zx-tag">' + ZX.escape(t.trim()) + '</span>';
    }).join('');

    // 高亮关键词
    function highlight(text) {
      var safe = ZX.escape(text || '');
      if (!zxSearchState.kw) return safe;
      var kw = ZX.escape(zxSearchState.kw);
      return safe.replace(new RegExp(kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), function (m) {
        return '<mark style="background:#fff1ed;color:#fc5531;padding:0 2px;border-radius:2px">' + m + '</mark>';
      });
    }

    return '' +
      '<article class="zx-article-item">' +
      '  <a class="zx-article-cover ' + ZX.coverClassOf(item, index < 0 ? item.zx_id : index) + '" href="/detail.html?id=' + item.zx_id + '"' + ZX.coverStyle(item) + '>' +
      '    <span class="zx-cover-deco"></span>' +
      '    <span>' + ZX.escape(item.zx_category_name || '技术') + '</span>' +
      '  </a>' +
      '  <div class="zx-article-body">' +
      '    <a class="zx-article-title" href="/detail.html?id=' + item.zx_id + '">' + highlight(item.zx_title) + '</a>' +
      '    <p class="zx-article-summary">' + highlight(item.zx_summary) + '</p>' +
      '    <div class="zx-article-meta">' +
      '      <span class="zx-meta-item">' + ZX.icon('user') + '<span class="zx-meta-author">' + ZX.escape(item.zx_author_name || '') + '</span></span>' +
      '      <span class="zx-meta-item">' + ZX.icon('clock') + ZX.formatDate(item.zx_created_at) + '</span>' +
      '      <span class="zx-meta-item">' + ZX.icon('eye') + ZX.formatNum(item.zx_views) + '</span>' +
      '      <span class="zx-meta-item">' + tags + '</span>' +
      '    </div>' +
      '  </div>' +
      '</article>';
  }

  async function zxDoSearch() {
    var box = document.getElementById('zxSearchList');
    var countEl = document.getElementById('zxSearchCount');
    var titleEl = document.getElementById('zxSearchTitle');

    if (!zxSearchState.kw) {
      titleEl.textContent = '搜索结果';
      countEl.textContent = '';
      box.innerHTML = '<div class="zx-empty">' + ZX.icon('search') + '<p>请输入关键词开始搜索</p></div>';
      zxRenderPagination(0);
      return;
    }

    titleEl.textContent = '搜索「' + zxSearchState.kw + '」';
    box.innerHTML = '<div class="zx-empty">搜索中...</div>';

    try {
      var data = await ZX.api('/articles/search?kw=' + encodeURIComponent(zxSearchState.kw) +
        '&page=' + zxSearchState.page + '&size=' + ZX_PAGE_SIZE);
      zxSearchState.total = data.total;
      countEl.textContent = '找到 ' + data.total + ' 条结果';

      if (!data.list.length) {
        box.innerHTML = '<div class="zx-empty">' + ZX.icon('search') +
          '<p>没有找到与「' + ZX.escape(zxSearchState.kw) + '」相关的文章</p>' +
          '<p style="font-size:12px;margin-top:6px">试试更换关键词，或浏览技术分类</p></div>';
      } else {
        box.innerHTML = data.list.map(zxArticleCard).join('');
      }
      zxRenderPagination(zxSearchState.total);
    } catch (e) {
      box.innerHTML = '<div class="zx-empty">搜索失败：' + ZX.escape(e.message) + '</div>';
    }
  }

  function zxRenderPagination(total) {
    var box = document.getElementById('zxSearchPagination');
    var totalPage = Math.ceil(total / ZX_PAGE_SIZE);
    if (totalPage <= 1) {
      box.innerHTML = total ? '<span class="zx-page-info">共 ' + total + ' 篇文章</span>' : '';
      return;
    }

    var html = '<button class="zx-page-btn" data-page="' + (zxSearchState.page - 1) + '" ' +
      (zxSearchState.page <= 1 ? 'disabled' : '') + '>上一页</button>';
    for (var i = 1; i <= totalPage; i++) {
      html += '<button class="zx-page-btn' + (i === zxSearchState.page ? ' zx-active' : '') + '" data-page="' + i + '">' + i + '</button>';
    }
    html += '<button class="zx-page-btn" data-page="' + (zxSearchState.page + 1) + '" ' +
      (zxSearchState.page >= totalPage ? 'disabled' : '') + '>下一页</button>';
    html += '<span class="zx-page-info">共 ' + total + ' 篇 / ' + totalPage + ' 页</span>';
    box.innerHTML = html;

    box.querySelectorAll('.zx-page-btn[data-page]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var page = Number(btn.dataset.page);
        if (page < 1 || page > totalPage || page === zxSearchState.page) return;
        zxSearchState.page = page;
        zxDoSearch();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
  }

  /* ---------- 搜索历史（本地存储） ---------- */
  function zxRenderHistory() {
    var list = ZX.searchHistory.get();
    var box = document.getElementById('zxHistoryList');
    var card = document.getElementById('zxHistoryCard');

    if (!list.length) {
      card.classList.add('zx-hidden');
      return;
    }
    card.classList.remove('zx-hidden');
    box.innerHTML = list.map(function (item) {
      return '<a class="zx-tech-item" href="/search.html?kw=' + encodeURIComponent(item) + '">' + ZX.escape(item) + '</a>';
    }).join('');
  }

  async function zxLoadSidebar() {
    try {
      zxSearchState.categories = await ZX.api('/categories/all');
      document.getElementById('zxTagCloud').innerHTML = zxSearchState.categories.map(function (item) {
        return '<a class="zx-tech-item" href="/list.html?category=' + encodeURIComponent(item.zx_slug) + '">' +
          ZX.escape(item.zx_name) + ' · ' + item.zx_article_count + '</a>';
      }).join('');
    } catch (e) { /* ignore */ }

    try {
      var hot = await ZX.api('/articles/hot?limit=5');
      document.getElementById('zxHotList').innerHTML = hot.map(function (item, index) {
        var rankClass = index === 0 ? 'zx-rank-1' : index === 1 ? 'zx-rank-2' : index === 2 ? 'zx-rank-3' : '';
        return '<a class="zx-side-item" href="/detail.html?id=' + item.zx_id + '">' +
          '<span class="zx-side-rank ' + rankClass + '">' + (index + 1) + '</span>' +
          '<span style="flex:1;min-width:0">' +
          '<span class="zx-side-title">' + ZX.escape(item.zx_title) + '</span>' +
          '<span class="zx-side-views">' + ZX.icon('eye') + ' ' + ZX.formatNum(item.zx_views) + '</span>' +
          '</span></a>';
      }).join('');
    } catch (e) { /* ignore */ }
  }

  function zxInitSearch() {
    var params = new URLSearchParams(location.search);
    zxSearchState.kw = params.get('kw') || '';
    document.getElementById('zxHeaderSearchInput').value = zxSearchState.kw;

    document.getElementById('zxClearHistory').addEventListener('click', function () {
      ZX.searchHistory.clear();
      zxRenderHistory();
      ZX.toast('搜索历史已清空', 'success');
    });

    zxRenderHistory();
    zxLoadSidebar();
    zxDoSearch();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', zxInitSearch);
  } else {
    zxInitSearch();
  }
})();
