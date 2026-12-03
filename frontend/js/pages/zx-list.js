// =======================================================
// 姓名：张雪  学号：24001010727  日期：2026-12-03
// 列表页脚本：分类筛选、排序、分页、URL 参数同步
// =======================================================

(function () {
  'use strict';

  var ZX_PAGE_SIZE = 5;

  var zxListState = {
    page: 1,
    size: ZX_PAGE_SIZE,
    total: 0,
    category: '',
    sort: 'new',
    categories: [],
    cateSlugIndex: {}
  };

  function zxReadQuery() {
    var params = new URLSearchParams(location.search);
    zxListState.category = params.get('category') || '';
    zxListState.page = parseInt(params.get('page')) || 1;
    zxListState.sort = params.get('sort') === 'hot' ? 'hot' : 'new';
  }

  function zxSyncUrl() {
    var params = new URLSearchParams();
    if (zxListState.category) params.set('category', zxListState.category);
    if (zxListState.page > 1) params.set('page', zxListState.page);
    if (zxListState.sort !== 'new') params.set('sort', zxListState.sort);
    var query = params.toString();
    history.replaceState(null, '', location.pathname + (query ? '?' + query : ''));
  }

  function zxArticleCard(item) {
    var coverIdx = zxListState.cateSlugIndex[item.zx_category_slug] || item.zx_id;
    var tags = (item.zx_tags || '').split(',').filter(Boolean).slice(0, 3).map(function (t) {
      return '<span class="zx-tag">' + ZX.escape(t.trim()) + '</span>';
    }).join('');

    return '' +
      '<article class="zx-article-item">' +
      '  <a class="zx-article-cover ' + ZX.coverClassOf(item, coverIdx) + '" href="/detail.html?id=' + item.zx_id + '"' + ZX.coverStyle(item) + '>' +
      '    <span class="zx-cover-deco"></span>' +
      '    <span>' + ZX.escape(item.zx_category_name || '技术') + '</span>' +
      '  </a>' +
      '  <div class="zx-article-body">' +
      '    <a class="zx-article-title" href="/detail.html?id=' + item.zx_id + '">' +
      (item.zx_is_top ? '<span class="zx-badge-top">置顶</span>' : '') +
      ZX.escape(item.zx_title) + '</a>' +
      '    <p class="zx-article-summary">' + ZX.escape(item.zx_summary || '') + '</p>' +
      '    <div class="zx-article-meta">' +
      '      <span class="zx-meta-item">' + ZX.icon('user') + '<span class="zx-meta-author">' + ZX.escape(item.zx_author_name || '') + '</span></span>' +
      '      <span class="zx-meta-item">' + ZX.icon('clock') + ZX.formatDate(item.zx_created_at) + '</span>' +
      '      <span class="zx-meta-item">' + ZX.icon('eye') + ZX.formatNum(item.zx_views) + '</span>' +
      '      <span class="zx-meta-item">' + ZX.icon('comment') + ZX.formatNum(item.zx_comments_count) + '</span>' +
      '      <span class="zx-meta-item">' + tags + '</span>' +
      '    </div>' +
      '  </div>' +
      '</article>';
  }

  async function zxLoadList() {
    var box = document.getElementById('zxListBox');
    box.innerHTML = '<div class="zx-empty">加载中...</div>';
    try {
      var url = '/articles/list?page=' + zxListState.page + '&size=' + zxListState.size + '&sort=' + zxListState.sort;
      if (zxListState.category) {
        url += '&category=' + encodeURIComponent(zxListState.category);
      }
      var data = await ZX.api(url);
      zxListState.total = data.total;

      if (!data.list.length) {
        box.innerHTML = '<div class="zx-empty">' + ZX.icon('doc') + '<p>该分类下暂无文章</p></div>';
      } else {
        box.innerHTML = data.list.map(zxArticleCard).join('');
      }
      zxRenderPagination();
    } catch (e) {
      box.innerHTML = '<div class="zx-empty">加载失败：' + ZX.escape(e.message) + '</div>';
    }
  }

  function zxRenderPagination() {
    var box = document.getElementById('zxPagination');
    var totalPage = Math.ceil(zxListState.total / zxListState.size) || 1;
    if (zxListState.total <= zxListState.size) {
      box.innerHTML = '<span class="zx-page-info">共 ' + zxListState.total + ' 篇文章</span>';
      return;
    }

    var html = '<button class="zx-page-btn" data-page="' + (zxListState.page - 1) + '" ' +
      (zxListState.page <= 1 ? 'disabled' : '') + '>上一页</button>';

    for (var i = 1; i <= totalPage; i++) {
      html += '<button class="zx-page-btn' + (i === zxListState.page ? ' zx-active' : '') + '" data-page="' + i + '">' + i + '</button>';
    }

    html += '<button class="zx-page-btn" data-page="' + (zxListState.page + 1) + '" ' +
      (zxListState.page >= totalPage ? 'disabled' : '') + '>下一页</button>';
    html += '<span class="zx-page-info">共 ' + zxListState.total + ' 篇 / ' + totalPage + ' 页</span>';

    box.innerHTML = html;

    box.querySelectorAll('.zx-page-btn[data-page]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var page = Number(btn.dataset.page);
        if (page < 1 || page > totalPage || page === zxListState.page) return;
        zxListState.page = page;
        zxSyncUrl();
        zxLoadList();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
  }

  async function zxLoadCategories() {
    try {
      var list = await ZX.api('/categories/all');
      zxListState.categories = list || [];
      list.forEach(function (item, index) {
        zxListState.cateSlugIndex[item.zx_slug] = index;
      });

      var bar = document.getElementById('zxCateBar');
      var html = '<a class="zx-cate-item' + (zxListState.category ? '' : ' zx-active') + '" href="/list.html">' + ZX.icon('folder') + '<span>全部</span></a>';
      list.forEach(function (item) {
        var active = zxListState.category === item.zx_slug ? ' zx-active' : '';
        html += '<a class="zx-cate-item' + active + '" href="/list.html?category=' + encodeURIComponent(item.zx_slug) + '">' +
          '<span>' + ZX.escape(item.zx_name) + '</span>' +
          '<span class="zx-cate-count">' + item.zx_article_count + '</span></a>';
      });
      bar.innerHTML = html;

      // 标题与面包屑
      var current = list.find(function (item) { return item.zx_slug === zxListState.category; });
      var title = current ? current.zx_name : '全部文章';
      document.getElementById('zxListTitle').textContent = title;
      document.getElementById('zxCateCrumb').textContent = title;

      // 标签云
      document.getElementById('zxTagCloud').innerHTML = list.map(function (item) {
        return '<a class="zx-tech-item" href="/list.html?category=' + encodeURIComponent(item.zx_slug) + '">' +
          ZX.escape(item.zx_name) + ' · ' + item.zx_article_count + '</a>';
      }).join('');
    } catch (e) {
      ZX.toast(e.message, 'error');
    }
  }

  async function zxLoadHot() {
    var box = document.getElementById('zxHotList');
    try {
      var list = await ZX.api('/articles/hot?limit=6');
      box.innerHTML = list.map(function (item, index) {
        var rankClass = index === 0 ? 'zx-rank-1' : index === 1 ? 'zx-rank-2' : index === 2 ? 'zx-rank-3' : '';
        return '<a class="zx-side-item" href="/detail.html?id=' + item.zx_id + '">' +
          '<span class="zx-side-rank ' + rankClass + '">' + (index + 1) + '</span>' +
          '<span style="flex:1;min-width:0">' +
          '<span class="zx-side-title">' + ZX.escape(item.zx_title) + '</span>' +
          '<span class="zx-side-views">' + ZX.icon('eye') + ' ' + ZX.formatNum(item.zx_views) + ' 阅读</span>' +
          '</span></a>';
      }).join('');
    } catch (e) {
      box.innerHTML = '<div class="zx-empty">加载失败</div>';
    }
  }

  function zxBindSort() {
    var group = document.getElementById('zxSortGroup');
    // 初始化按钮状态
    group.querySelectorAll('button').forEach(function (btn) {
      btn.className = 'zx-btn zx-btn-sm ' + (btn.dataset.sort === zxListState.sort ? 'zx-btn-primary' : 'zx-btn-ghost');
    });

    group.addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      if (!btn || btn.dataset.sort === zxListState.sort) return;
      zxListState.sort = btn.dataset.sort;
      zxListState.page = 1;
      group.querySelectorAll('button').forEach(function (b) {
        b.className = 'zx-btn zx-btn-sm ' + (b.dataset.sort === zxListState.sort ? 'zx-btn-primary' : 'zx-btn-ghost');
      });
      zxSyncUrl();
      zxLoadList();
    });
  }

  async function zxInitList() {
    zxReadQuery();
    zxBindSort();
    await zxLoadCategories();
    zxLoadList();
    zxLoadHot();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', zxInitList);
  } else {
    zxInitList();
  }
})();
