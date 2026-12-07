// =======================================================
// 姓名：张雪  学号：24001010727  日期：2026-12-03
// 首页脚本：轮播图、Tab 选项卡、分类导航、热门文章、Canvas 粒子动画
// =======================================================

(function () {
  'use strict';

  var zxHomeState = {
    slides: [],
    current: 0,
    timer: null,
    categories: [],
    cateSlugIndex: {}
  };

  /* ---------- 加载分类 ---------- */
  async function zxLoadCategories() {
    try {
      var list = await ZX.api('/categories/all');
      zxHomeState.categories = list || [];
      list.forEach(function (item, index) {
        zxHomeState.cateSlugIndex[item.zx_slug] = index;
      });

      // 分类导航条
      var bar = document.getElementById('zxCateBar');
      var html = '<a class="zx-cate-item zx-active" href="/list.html">' + ZX.icon('folder') + '<span>全部</span></a>';
      list.forEach(function (item) {
        html += '<a class="zx-cate-item" href="/list.html?category=' + encodeURIComponent(item.zx_slug) + '">' +
          '<span>' + ZX.escape(item.zx_name) + '</span>' +
          '<span class="zx-cate-count">' + item.zx_article_count + '</span>' +
          '</a>';
      });
      bar.innerHTML = html;

      // 右侧标签云
      var cloud = document.getElementById('zxTagCloud');
      cloud.innerHTML = list.map(function (item) {
        return '<a class="zx-tech-item" href="/list.html?category=' + encodeURIComponent(item.zx_slug) + '">' +
          ZX.escape(item.zx_name) + ' · ' + item.zx_article_count + '</a>';
      }).join('');
    } catch (e) {
      ZX.toast(e.message, 'error');
    }
  }

  /* ---------- 渲染文章卡片 ---------- */
  function zxArticleCard(item) {
    var coverIdx = zxHomeState.cateSlugIndex[item.zx_category_slug] || item.zx_id;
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

  function zxRenderSkeleton(container, count) {
    var html = '';
    for (var i = 0; i < count; i++) {
      html += '<div class="zx-skeleton">' +
        '<div class="zx-skeleton-cover"></div>' +
        '<div class="zx-skeleton-lines">' +
        '<div class="zx-skeleton-line" style="width:70%"></div>' +
        '<div class="zx-skeleton-line zx-w60"></div>' +
        '<div class="zx-skeleton-line" style="width:40%"></div>' +
        '</div></div>';
    }
    container.innerHTML = html;
  }

  /* ---------- 文章列表 + Tab ---------- */
  async function zxLoadArticles(sort) {
    var listBox = document.getElementById('zxHomeList');
    zxRenderSkeleton(listBox, 3);
    try {
      var data = await ZX.api('/articles/list?page=1&size=6&sort=' + sort);
      if (!data.list.length) {
        listBox.innerHTML = '<div class="zx-empty">' + ZX.icon('doc') + '<p>暂无文章</p></div>';
        return;
      }
      listBox.innerHTML = data.list.map(zxArticleCard).join('');
    } catch (e) {
      listBox.innerHTML = '<div class="zx-empty">加载失败：' + ZX.escape(e.message) + '</div>';
    }
  }

  function zxBindTabs() {
    var tabs = document.getElementById('zxHomeTabs');
    tabs.addEventListener('click', function (e) {
      var btn = e.target.closest('.zx-tab');
      if (!btn) return;
      tabs.querySelectorAll('.zx-tab').forEach(function (t) { t.classList.remove('zx-active'); });
      btn.classList.add('zx-active');
      zxLoadArticles(btn.dataset.sort);
    });
  }

  /* ---------- 侧边栏热门文章 ---------- */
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

  /* ---------- 轮播图 ---------- */
  function zxRenderBanner(slides) {
    var track = document.getElementById('zxBannerTrack');
    var dots = document.getElementById('zxBannerDots');

    var gradients = [
      'linear-gradient(120deg,#fc5531,#b32d0d)',
      'linear-gradient(120deg,#1e80ff,#0b3f8f)',
      'linear-gradient(120deg,#7b5cd6,#3b2a80)',
      'linear-gradient(120deg,#2bb673,#0f6b41)'
    ];

    track.innerHTML = slides.map(function (item, i) {
      // 有封面图时用“深色蒙层 + 封面图”，否则回退为纯渐变
      var bg = item.zx_cover
        ? 'linear-gradient(110deg, rgba(10,12,16,0.88), rgba(10,12,16,0.45)), url(' + item.zx_cover + ') center/cover'
        : gradients[i % gradients.length];
      return '<div class="zx-banner-slide" style="background:' + bg + '">' +
        '<span class="zx-banner-tag">' + ZX.icon('fire') + ' 编辑推荐</span>' +
        '<h2 class="zx-banner-title">' + ZX.escape(item.zx_title) + '</h2>' +
        '<p class="zx-banner-desc">' + ZX.escape(item.zx_summary || '') + '</p>' +
        '<a class="zx-banner-link" href="/detail.html?id=' + item.zx_id + '">阅读全文 →</a>' +
        '</div>';
    }).join('');

    dots.innerHTML = slides.map(function (_, i) {
      return '<button class="zx-banner-dot' + (i === 0 ? ' zx-active' : '') + '" data-index="' + i + '" aria-label="第' + (i + 1) + '张"></button>';
    }).join('');

    zxHomeState.current = 0;
    zxStartAutoPlay();
  }

  function zxGoSlide(index) {
    var slides = zxHomeState.slides;
    if (!slides.length) return;
    var total = slides.length;
    zxHomeState.current = (index + total) % total;
    var track = document.getElementById('zxBannerTrack');
    track.style.transform = 'translateX(-' + (zxHomeState.current * 100) + '%)';
    document.querySelectorAll('.zx-banner-dot').forEach(function (dot, i) {
      dot.classList.toggle('zx-active', i === zxHomeState.current);
    });
  }

  function zxStartAutoPlay() {
    clearInterval(zxHomeState.timer);
    if (zxHomeState.slides.length <= 1) return;
    zxHomeState.timer = setInterval(function () {
      zxGoSlide(zxHomeState.current + 1);
    }, 4500);
  }

  function zxBindBannerControls() {
    document.getElementById('zxBannerPrev').addEventListener('click', function () {
      zxGoSlide(zxHomeState.current - 1);
      zxStartAutoPlay();
    });
    document.getElementById('zxBannerNext').addEventListener('click', function () {
      zxGoSlide(zxHomeState.current + 1);
      zxStartAutoPlay();
    });
    document.getElementById('zxBannerDots').addEventListener('click', function (e) {
      var dot = e.target.closest('.zx-banner-dot');
      if (!dot) return;
      zxGoSlide(Number(dot.dataset.index));
      zxStartAutoPlay();
    });
    // 鼠标移入暂停，移出恢复
    var banner = document.getElementById('zxBanner');
    banner.addEventListener('mouseenter', function () { clearInterval(zxHomeState.timer); });
    banner.addEventListener('mouseleave', zxStartAutoPlay);
  }

  async function zxLoadBanner() {
    try {
      var data = await ZX.api('/articles/list?page=1&size=4&sort=top');
      zxHomeState.slides = data.list.slice(0, 4);
      zxRenderBanner(zxHomeState.slides);
    } catch (e) {
      ZX.toast('轮播加载失败', 'error');
    }
  }

  /* ---------- Canvas 粒子动画（首页背景） ---------- */
  function zxInitParticles() {
    var canvas = document.getElementById('zxParticleCanvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var particles = [];
    var w = 0;
    var h = 0;
    var mouse = { x: -999, y: -999 };
    var rafId = null;

    function resize() {
      var rect = canvas.parentElement.getBoundingClientRect();
      w = canvas.width = rect.width;
      h = canvas.height = rect.height;
    }

    function createParticles() {
      particles = [];
      var count = Math.min(70, Math.floor(w / 18));
      for (var i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          r: Math.random() * 2 + 1
        });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.fill();

        // 鼠标附近粒子连线
        var dxm = p.x - mouse.x;
        var dym = p.y - mouse.y;
        var distM = Math.sqrt(dxm * dxm + dym * dym);
        if (distM < 130) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = 'rgba(255,255,255,' + (1 - distM / 130) * 0.45 + ')';
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        // 粒子之间连线
        for (var j = i + 1; j < particles.length; j++) {
          var q = particles[j];
          var dx = p.x - q.x;
          var dy = p.y - q.y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 90) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = 'rgba(255,255,255,' + (1 - dist / 90) * 0.16 + ')';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      rafId = requestAnimationFrame(draw);
    }

    resize();
    createParticles();
    draw();

    window.addEventListener('resize', function () {
      resize();
      createParticles();
    });

    canvas.parentElement.addEventListener('mousemove', function (e) {
      var rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });
    canvas.parentElement.addEventListener('mouseleave', function () {
      mouse.x = -999;
      mouse.y = -999;
    });

    // 页面不可见时暂停动画，节省性能
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
      } else {
        draw();
      }
    });
  }

  /* ---------- 技术资讯（两列快讯） ---------- */
  async function zxLoadNews() {
    var box = document.getElementById('zxNewsGrid');
    if (!box) return;
    try {
      var data = await ZX.api('/articles/list?page=1&size=7&sort=new');
      box.innerHTML = data.list.map(function (item, index) {
        return '<a class="zx-news-item" href="/detail.html?id=' + item.zx_id + '" title="' + ZX.escape(item.zx_title) + '">' +
          '<span class="zx-news-thumb" style="background-image:url(\'/images/news/news-' + (index + 1) + '.jpg\')"></span>' +
          '<span class="zx-news-title">' + ZX.escape(item.zx_title) + '</span>' +
          '</a>';
      }).join('') +
        '<a class="zx-news-item zx-news-all" href="/list.html">' +
        '<span class="zx-news-all-text">查看全部资讯 ›</span></a>';
    } catch (e) {
      box.innerHTML = '<p class="zx-sub-empty">资讯加载失败</p>';
    }
  }

  /* ---------- 初始化 ---------- */
  async function zxInitHome() {
    zxBindTabs();
    zxBindBannerControls();
    zxInitParticles();

    await zxLoadCategories();
    zxLoadArticles('new');
    zxLoadHot();
    zxLoadBanner();
    zxLoadNews();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', zxInitHome);
  } else {
    zxInitHome();
  }
})();
