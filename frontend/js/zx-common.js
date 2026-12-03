// =======================================================
// 姓名：张雪  学号：24001010727  日期：2026-12-03
// 公共脚本：请求封装、登录态、页头交互、搜索建议、返回顶部、提示框
// =======================================================

(function (window) {
  'use strict';

  var ZX_API_BASE = '/api';
  var ZX_TOKEN_KEY = 'zx_token';
  var ZX_USER_KEY = 'zx_user';
  var ZX_HISTORY_KEY = 'zx_search_history';

  /* ---------- 1. 登录态管理 ---------- */
  var zxAuthStore = {
    getToken: function () {
      return localStorage.getItem(ZX_TOKEN_KEY) || '';
    },
    getUser: function () {
      try {
        return JSON.parse(localStorage.getItem(ZX_USER_KEY) || 'null');
      } catch (e) {
        return null;
      }
    },
    setAuth: function (token, user) {
      localStorage.setItem(ZX_TOKEN_KEY, token);
      localStorage.setItem(ZX_USER_KEY, JSON.stringify(user));
    },
    clear: function () {
      localStorage.removeItem(ZX_TOKEN_KEY);
      localStorage.removeItem(ZX_USER_KEY);
    },
    isLogin: function () {
      return !!this.getToken();
    },
    isAdmin: function () {
      var user = this.getUser();
      return !!(user && user.zx_role === 'admin');
    }
  };

  /* ---------- 2. 统一请求封装 ---------- */
  // 所有接口返回 { code, message, data }
  function zxRequest(path, options) {
    options = options || {};
    var headers = { 'Content-Type': 'application/json' };
    var token = zxAuthStore.getToken();
    if (token) {
      headers['Authorization'] = 'Bearer ' + token;
    }

    var config = {
      method: options.method || 'GET',
      headers: headers
    };
    if (options.body !== undefined && options.body !== null) {
      config.body = JSON.stringify(options.body);
    }

    return fetch(ZX_API_BASE + path, config)
      .then(function (res) {
        return res.json().catch(function () {
          throw new Error('服务器返回格式错误');
        });
      })
      .then(function (result) {
        // 401：登录失效，清理并跳转
        if (result.code === 401) {
          zxAuthStore.clear();
          zxToast('登录已过期，请重新登录', 'error');
          setTimeout(function () {
            location.href = '/login.html?redirect=' + encodeURIComponent(location.pathname + location.search);
          }, 800);
          throw new Error(result.message || '未登录');
        }
        if (result.code !== 0) {
          throw new Error(result.message || '请求失败');
        }
        return result.data;
      });
  }

  /* ---------- 3. 图标生成 ---------- */
  function zxIcon(name, extraClass) {
    return '<svg class="zx-icon ' + (extraClass || '') + '" aria-hidden="true"><use href="/images/icons.svg#icon-' + name + '"></use></svg>';
  }

  /* ---------- 4. 格式化工具 ---------- */
  function zxFormatDate(value) {
    if (!value) return '';
    var d = new Date(value);
    if (isNaN(d.getTime())) return '';
    var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function zxFormatNum(n) {
    n = Number(n) || 0;
    if (n >= 10000) {
      return (n / 10000).toFixed(1) + 'w';
    }
    return String(n);
  }

  // 根据分类生成封面渐变主题
  function zxCoverClass(seed) {
    var idx = Math.abs(Number(seed) || 0) % 8;
    return 'zx-cover-' + idx;
  }

  function zxEscape(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ---------- 5. 轻提示 ---------- */
  function zxToast(message, type) {
    var wrap = document.querySelector('.zx-toast-wrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'zx-toast-wrap';
      document.body.appendChild(wrap);
    }
    var el = document.createElement('div');
    el.className = 'zx-toast' + (type ? ' zx-toast-' + type : '');
    el.innerHTML = (type === 'success' ? zxIcon('check') : type === 'error' ? zxIcon('close') : '') + '<span>' + zxEscape(message) + '</span>';
    wrap.appendChild(el);
    setTimeout(function () {
      el.style.transition = 'opacity .3s, transform .3s';
      el.style.opacity = '0';
      el.style.transform = 'translateY(-8px)';
      setTimeout(function () { el.remove(); }, 300);
    }, 2200);
  }

  /* ---------- 6. 页头用户区渲染 ---------- */
  function zxRenderHeaderUser() {
    var box = document.getElementById('zxHeaderActions');
    if (!box) return;
    var user = zxAuthStore.getUser();

    if (!user) {
      box.innerHTML =
        '<a class="zx-btn zx-btn-ghost zx-btn-sm" href="/login.html">登录</a>' +
        '<a class="zx-btn zx-btn-primary zx-btn-sm" href="/register.html">注册</a>';
      return;
    }

    var initial = (user.zx_nickname || user.zx_username || 'Z').slice(0, 1).toUpperCase();
    var adminEntry = user.zx_role === 'admin'
      ? '<a class="zx-nav-link" href="/admin/index.html">管理后台</a>'
      : '';
    box.innerHTML =
      '<a class="zx-avatar" href="/profile.html" title="' + zxEscape(user.zx_nickname || user.zx_username) + '">' + zxEscape(initial) + '</a>' +
      adminEntry +
      '<button class="zx-btn zx-btn-ghost zx-btn-sm" id="zxLogoutBtn">' + zxIcon('logout') + '退出</button>';

    var logoutBtn = document.getElementById('zxLogoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', function () {
        zxAuthStore.clear();
        zxToast('已退出登录', 'success');
        setTimeout(function () { location.href = '/index.html'; }, 600);
      });
    }
  }

  /* ---------- 7. 搜索框：提交、建议、历史（本地存储 - JS效果之一） ---------- */
  function zxGetHistory() {
    try {
      return JSON.parse(localStorage.getItem(ZX_HISTORY_KEY) || '[]');
    } catch (e) {
      return [];
    }
  }

  function zxAddHistory(kw) {
    kw = String(kw || '').trim();
    if (!kw) return;
    var list = zxGetHistory().filter(function (item) { return item !== kw; });
    list.unshift(kw);
    localStorage.setItem(ZX_HISTORY_KEY, JSON.stringify(list.slice(0, 8)));
  }

  function zxClearHistory() {
    localStorage.removeItem(ZX_HISTORY_KEY);
  }

  var ZX_SUGGEST_POOL = [
    'HTML5 新特性', 'CSS3 Flexbox 布局', 'JavaScript ES6',
    'Node.js Express', 'MySQL 索引优化', '大模型 API 调用',
    'Git 工作流', 'Canvas 粒子动画', 'fetch 前后端交互', '个人博客搭建'
  ];

  function zxBindHeaderSearch() {
    var input = document.getElementById('zxHeaderSearchInput');
    var btn = document.getElementById('zxHeaderSearchBtn');
    var suggest = document.getElementById('zxSearchSuggest');
    if (!input) return;

    function go(kw) {
      kw = String(kw || '').trim();
      if (!kw) {
        zxToast('请输入搜索关键词');
        input.focus();
        return;
      }
      zxAddHistory(kw);
      location.href = '/search.html?kw=' + encodeURIComponent(kw);
    }

    if (btn) {
      btn.addEventListener('click', function () { go(input.value); });
    }

    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        go(input.value);
        if (suggest) suggest.classList.remove('zx-show');
      }
    });

    // 输入时展示建议（搜索过滤效果）
    if (suggest) {
      input.addEventListener('input', function () {
        var kw = input.value.trim();
        var history = zxGetHistory();
        var matched = ZX_SUGGEST_POOL.filter(function (item) {
          return !kw || item.toLowerCase().indexOf(kw.toLowerCase()) > -1;
        }).slice(0, 6);

        var html = '';
        if (history.length && !kw) {
          html += '<div class="zx-suggest-item" style="pointer-events:none;color:#999aaa;font-size:12px;">' + zxIcon('clock') + '搜索历史</div>';
          history.slice(0, 5).forEach(function (item) {
            html += '<div class="zx-suggest-item" data-kw="' + zxEscape(item) + '">' + zxIcon('search') + '<span>' + zxEscape(item) + '</span></div>';
          });
        }
        matched.forEach(function (item) {
          html += '<div class="zx-suggest-item" data-kw="' + zxEscape(item) + '">' + zxIcon('search') + '<span>' + zxEscape(item) + '</span></div>';
        });

        if (!html) {
          html = '<div class="zx-suggest-empty">没有匹配的搜索建议</div>';
        }
        suggest.innerHTML = html;
        suggest.classList.add('zx-show');

        suggest.querySelectorAll('.zx-suggest-item[data-kw]').forEach(function (node) {
          node.addEventListener('click', function () {
            input.value = node.dataset.kw;
            go(node.dataset.kw);
          });
        });
      });

      input.addEventListener('focus', function () {
        if (input.value.trim()) {
          input.dispatchEvent(new Event('input'));
        }
      });

      document.addEventListener('click', function (e) {
        if (!suggest.contains(e.target) && e.target !== input) {
          suggest.classList.remove('zx-show');
        }
      });
    }
  }

  /* ---------- 8. 滚动监听：页头阴影 + 返回顶部（JS效果之一） ---------- */
  function zxBindScroll() {
    var header = document.getElementById('zxHeader');
    var backTop = document.getElementById('zxBackTop');

    if (!backTop) {
      backTop = document.createElement('button');
      backTop.className = 'zx-back-top';
      backTop.id = 'zxBackTop';
      backTop.innerHTML = zxIcon('arrow-up', 'zx-icon-lg');
      backTop.title = '返回顶部';
      document.body.appendChild(backTop);
    }

    function onScroll() {
      var top = window.pageYOffset || document.documentElement.scrollTop;
      if (header) {
        header.classList.toggle('zx-header-scrolled', top > 10);
      }
      backTop.classList.toggle('zx-show', top > 400);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    backTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- 9. 导航高亮 ---------- */
  function zxMarkNav() {
    var path = location.pathname;
    document.querySelectorAll('.zx-nav-link').forEach(function (link) {
      var href = link.getAttribute('href') || '';
      if (href && href !== '/' && path.indexOf(href.replace('.html', '')) > -1) {
        link.classList.add('zx-active');
      }
    });
  }

  /* ---------- 10. 需登录页面守卫 ---------- */
  function zxRequireLogin() {
    if (!zxAuthStore.isLogin()) {
      zxToast('请先登录', 'error');
      setTimeout(function () {
        location.href = '/login.html?redirect=' + encodeURIComponent(location.pathname + location.search);
      }, 700);
      return false;
    }
    return true;
  }

  /* ---------- 11. 初始化 ---------- */
  function zxInitCommon() {
    zxRenderHeaderUser();
    zxBindHeaderSearch();
    zxBindScroll();
    zxMarkNav();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', zxInitCommon);
  } else {
    zxInitCommon();
  }

  /* ---------- 12. 对外暴露 ---------- */
  window.ZX = {
    api: zxRequest,
    auth: zxAuthStore,
    icon: zxIcon,
    toast: zxToast,
    formatDate: zxFormatDate,
    formatNum: zxFormatNum,
    coverClass: zxCoverClass,
    escape: zxEscape,
    history: { get: zxGetHistory, add: zxAddHistory, clear: zxClearHistory },
    requireLogin: zxRequireLogin,
    renderHeaderUser: zxRenderHeaderUser
  };
})(window);
