// =======================================================
// 姓名：张雪  学号：24001010727  日期：2026-12-03
// 详情页脚本：URL 传参取 id、详情渲染、AI 摘要、评论区
// =======================================================

(function () {
  'use strict';

  var zxDetailState = {
    id: 0,
    article: null
  };

  function zxGetId() {
    var params = new URLSearchParams(location.search);
    return parseInt(params.get('id')) || 0;
  }

  /* ---------- 渲染文章详情 ---------- */
  async function zxLoadDetail() {
    var id = zxGetId();
    if (!id) {
      document.getElementById('zxDetailBody').innerHTML = '<div class="zx-empty">缺少文章 id 参数，请从列表页进入</div>';
      document.getElementById('zxDetailTitle').textContent = '参数错误';
      return;
    }
    zxDetailState.id = id;

    try {
      var data = await ZX.api('/articles/detail/' + id);
      var article = data.article;
      zxDetailState.article = article;

      document.title = article.zx_title + ' - 张雪的CSDN';
      document.getElementById('zxDetailTitle').textContent = article.zx_title;
      document.getElementById('zxDetailCrumb').textContent = article.zx_category_name || '文章详情';
      var coverHtml = article.zx_cover
        ? '<img class="zx-detail-cover" src="' + article.zx_cover + '" alt="' + ZX.escape(article.zx_title) + '">'
        : '';
      document.getElementById('zxDetailBody').innerHTML = coverHtml + article.zx_content;

      // 记录浏览历史（本地存储，最多 20 条）
      ZX.history.save({
        zx_id: article.zx_id,
        zx_title: article.zx_title,
        zx_cover: article.zx_cover,
        zx_category_name: article.zx_category_name
      });

      var author = article.zx_author_name || article.zx_author_username || '张雪';
      document.getElementById('zxDetailAuthor').textContent = author;
      document.getElementById('zxDetailAvatar').textContent = author.slice(0, 1).toUpperCase();
      document.getElementById('zxDetailDate').textContent = ZX.formatDate(article.zx_created_at);
      document.getElementById('zxDetailViews').textContent = ZX.formatNum(article.zx_views) + ' 阅读';
      document.getElementById('zxDetailCategory').textContent = article.zx_category_name || '未分类';

      // 标签
      var tags = (article.zx_tags || '').split(',').filter(Boolean);
      document.getElementById('zxDetailTags').innerHTML = tags.map(function (t) {
        return '<a class="zx-tech-item" href="/search.html?kw=' + encodeURIComponent(t.trim()) + '">' + ZX.icon('tag') + ' ' + ZX.escape(t.trim()) + '</a>';
      }).join('');

      // 相关推荐
      var related = data.related || [];
      var relatedBox = document.getElementById('zxRelatedList');
      relatedBox.innerHTML = related.length
        ? related.map(function (item, index) {
          return '<a class="zx-side-item" href="/detail.html?id=' + item.zx_id + '">' +
            '<span class="zx-side-rank">' + (index + 1) + '</span>' +
            '<span style="flex:1;min-width:0">' +
            '<span class="zx-side-title">' + ZX.escape(item.zx_title) + '</span>' +
            '<span class="zx-side-views">' + ZX.icon('eye') + ' ' + ZX.formatNum(item.zx_views) + ' 阅读</span>' +
            '</span></a>';
        }).join('')
        : '<div class="zx-empty" style="padding:24px 0">暂无相关文章</div>';

      zxLoadComments(id);
      zxLoadHot();
      zxInitCommentAvatar();
      zxRefreshFavBtn();
    } catch (e) {
      document.getElementById('zxDetailBody').innerHTML = '<div class="zx-empty">加载失败：' + ZX.escape(e.message) + '</div>';
    }
  }

  async function zxLoadHot() {
    var box = document.getElementById('zxHotList');
    try {
      var list = await ZX.api('/articles/hot?limit=5');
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

  /* ---------- 收藏功能（localStorage 本地存储） ---------- */
  var ZX_FAV_KEY = 'zx_favorites';

  function zxGetFavorites() {
    try {
      return JSON.parse(localStorage.getItem(ZX_FAV_KEY) || '[]');
    } catch (e) {
      return [];
    }
  }

  function zxSaveFavorites(list) {
    localStorage.setItem(ZX_FAV_KEY, JSON.stringify(list));
  }

  function zxIsFavorite(id) {
    return zxGetFavorites().some(function (item) { return item.zx_id === id; });
  }

  function zxRefreshFavBtn() {
    var isFav = zxIsFavorite(zxDetailState.id);
    document.getElementById('zxFavText').textContent = isFav ? '已收藏' : '收藏文章';
    document.getElementById('zxFavBtn').classList.toggle('zx-btn-primary', isFav);
    document.getElementById('zxFavBtn').classList.toggle('zx-btn-ghost', !isFav);
  }

  function zxBindFavorite() {
    document.getElementById('zxFavBtn').addEventListener('click', function () {
      if (!ZX.auth.isLogin()) {
        ZX.toast('请先登录后再收藏', 'error');
        return;
      }
      var article = zxDetailState.article;
      if (!article) return;

      var list = zxGetFavorites();
      var exists = list.findIndex(function (item) { return item.zx_id === article.zx_id; });

      if (exists > -1) {
        list.splice(exists, 1);
        ZX.toast('已取消收藏', 'success');
      } else {
        list.unshift({
          zx_id: article.zx_id,
          zx_title: article.zx_title,
          zx_summary: article.zx_summary,
          zx_views: article.zx_views,
          zx_category_name: article.zx_category_name,
          zx_fav_at: Date.now()
        });
        ZX.toast('收藏成功，可在个人中心查看', 'success');
      }
      zxSaveFavorites(list);
      zxRefreshFavBtn();
    });
  }

  /* ---------- 评论区 ---------- */
  function zxInitCommentAvatar() {
    var user = ZX.auth.getUser();
    var box = document.getElementById('zxCommentAvatar');
    if (user && user.zx_avatar) {
      box.innerHTML = '<img class="zx-avatar-img" src="' + user.zx_avatar + '" alt="我的头像">';
    } else {
      var name = user ? (user.zx_nickname || user.zx_username) : '游';
      box.textContent = name.slice(0, 1).toUpperCase();
    }
  }

  async function zxLoadComments(articleId) {
    var box = document.getElementById('zxCommentList');
    box.innerHTML = '<div class="zx-empty" style="padding:20px 0">评论加载中...</div>';
    try {
      var data = await ZX.api('/comments/list/' + articleId + '?page=1&size=50');
      document.getElementById('zxCommentCount').textContent = '(' + data.total + ')';

      if (!data.list.length) {
        box.innerHTML = '<div class="zx-empty" style="padding:24px 0">还没有评论，来抢沙发吧～</div>';
        return;
      }

      box.innerHTML = data.list.map(function (item) {
        var name = item.zx_nickname || item.zx_username || '匿名用户';
        return '<div class="zx-comment-item">' +
          ZX.avatar(item, 'zx-avatar-sm') +
          '<div class="zx-comment-main">' +
          '<div class="zx-comment-head">' +
          '<span class="zx-comment-name">' + ZX.escape(name) + '</span>' +
          '<span class="zx-comment-time">' + ZX.formatDate(item.zx_created_at) + '</span>' +
          '</div>' +
          '<p class="zx-comment-text">' + ZX.escape(item.zx_content) + '</p>' +
          '</div></div>';
      }).join('');
    } catch (e) {
      box.innerHTML = '<div class="zx-empty">评论加载失败</div>';
    }
  }

  function zxBindComment() {
    var btn = document.getElementById('zxCommentSubmit');
    var input = document.getElementById('zxCommentInput');

    btn.addEventListener('click', async function () {
      if (!ZX.auth.isLogin()) {
        ZX.toast('请先登录后再评论', 'error');
        setTimeout(function () {
          location.href = '/login.html?redirect=' + encodeURIComponent(location.pathname + location.search);
        }, 700);
        return;
      }
      var content = input.value.trim();
      if (!content) {
        ZX.toast('评论内容不能为空', 'error');
        return;
      }
      if (content.length > 1000) {
        ZX.toast('评论不能超过 1000 字', 'error');
        return;
      }

      btn.disabled = true;
      try {
        await ZX.api('/comments/add', {
          method: 'POST',
          body: { zx_article_id: zxDetailState.id, zx_content: content }
        });
        ZX.toast('评论成功', 'success');
        input.value = '';
        zxLoadComments(zxDetailState.id);
      } catch (e) {
        ZX.toast(e.message, 'error');
      } finally {
        btn.disabled = false;
      }
    });
  }

  /* ---------- AI 摘要（LLM 调用） ---------- */
  function zxBindAiSummary() {
    var btn = document.getElementById('zxAiBtn');
    var textBox = document.getElementById('zxAiText');

    btn.addEventListener('click', async function () {
      if (!zxDetailState.article) {
        ZX.toast('文章尚未加载完成', 'error');
        return;
      }

      btn.disabled = true;
      btn.textContent = '生成中...';
      textBox.innerHTML = '<span class="zx-ai-loading">' +
        '<span class="zx-ai-dot"></span><span class="zx-ai-dot"></span><span class="zx-ai-dot"></span>' +
        ' 大模型正在阅读全文并提炼要点...</span>';

      try {
        var result = await ZX.api('/ai/summary', {
          method: 'POST',
          body: {
            zx_article_id: zxDetailState.id,
            zx_title: zxDetailState.article.zx_title,
            zx_content: zxDetailState.article.zx_content
          }
        });
        // 逐字打字机效果展示
        var full = result.summary || '暂无摘要';
        textBox.textContent = '';
        var i = 0;
        var timer = setInterval(function () {
          textBox.textContent = full.slice(0, i);
          i += 2;
          if (i > full.length) {
            textBox.textContent = full;
            clearInterval(timer);
          }
        }, 16);
        if (result.provider) {
          ZX.toast('摘要生成成功（' + result.provider + '）', 'success');
        }
      } catch (e) {
        textBox.textContent = '摘要生成失败：' + e.message;
        ZX.toast('摘要生成失败', 'error');
      } finally {
        btn.disabled = false;
        btn.textContent = '重新生成';
      }
    });
  }

  function zxInitDetail() {
    zxBindComment();
    zxBindAiSummary();
    zxBindFavorite();
    zxLoadDetail();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', zxInitDetail);
  } else {
    zxInitDetail();
  }
})();
