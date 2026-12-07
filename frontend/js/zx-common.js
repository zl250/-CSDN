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

  // 文章封面样式：有封面图时返回内联 style，否则返回空字符串（回退为渐变）
  function zxCoverStyle(item) {
    if (item && item.zx_cover) {
      return ' style="background-image:linear-gradient(180deg,rgba(0,0,0,0.05),rgba(0,0,0,0.5)),url(\'' +
        item.zx_cover + '\');background-size:cover;background-position:center"';
    }
    return '';
  }

  function zxCoverClassOf(item, seed) {
    return zxCoverClass(seed) + (item && item.zx_cover ? ' zx-has-img' : '');
  }

  // 头像：有头像图时输出图片，否则输出昵称首字母
  function zxAvatarHtml(user, extraClass) {
    var name = (user && (user.zx_nickname || user.zx_username)) || 'Z';
    var cls = 'zx-avatar' + (extraClass ? ' ' + extraClass : '');
    if (user && user.zx_avatar) {
      return '<span class="' + cls + '"><img class="zx-avatar-img" src="' + user.zx_avatar + '" alt="' + zxEscape(name) + '"></span>';
    }
    return '<span class="' + cls + '">' + zxEscape(name.slice(0, 1).toUpperCase()) + '</span>';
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

    var adminEntry = user.zx_role === 'admin'
      ? '<a class="zx-nav-link" href="/admin/index.html">管理后台</a>'
      : '';
    box.innerHTML =
      '<a class="zx-header-avatar" href="/profile.html" title="' + zxEscape(user.zx_nickname || user.zx_username) + '">' + zxAvatarHtml(user) + '</a>' +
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

  /* ---------- 11. 浏览历史（localStorage） ---------- */
  var ZX_HISTORY_KEY = 'zx_history_v1';

  var zxHistory = {
    list: function () {
      try {
        return JSON.parse(localStorage.getItem(ZX_HISTORY_KEY)) || [];
      } catch (e) {
        return [];
      }
    },
    save: function (item) {
      if (!item || !item.zx_id) return;
      var arr = zxHistory.list().filter(function (it) {
        return Number(it.zx_id) !== Number(item.zx_id);
      });
      arr.unshift({
        zx_id: item.zx_id,
        zx_title: item.zx_title,
        zx_cover: item.zx_cover || '',
        zx_category_name: item.zx_category_name || '技术',
        t: Date.now()
      });
      localStorage.setItem(ZX_HISTORY_KEY, JSON.stringify(arr.slice(0, 20)));
    },
    clear: function () {
      localStorage.removeItem(ZX_HISTORY_KEY);
    }
  };

  function zxHistoryTime(ts) {
    var d = new Date(ts);
    var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
    return pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function zxOpenHistory() {
    var old = document.querySelector('.zx-history-mask');
    if (old) old.parentNode.removeChild(old);

    var list = zxHistory.list();
    var body = list.length
      ? list.map(function (it) {
          var thumb = it.zx_cover
            ? '<span class="zx-history-thumb" style="background-image:url(\'' + it.zx_cover + '\')"></span>'
            : '<span class="zx-history-thumb"></span>';
          return '<a class="zx-history-item" href="/detail.html?id=' + it.zx_id + '">' +
            thumb +
            '<span class="zx-history-info">' +
            '<span class="zx-history-title">' + zxEscape(it.zx_title) + '</span>' +
            '<span class="zx-history-meta">' + zxEscape(it.zx_category_name) + ' · ' + zxHistoryTime(it.t) + '</span>' +
            '</span>' +
            '</a>';
        }).join('')
      : '<div class="zx-history-empty">' + zxIcon('clock') + '<p>还没有浏览记录，先去看几篇文章吧</p></div>';

    var mask = document.createElement('div');
    mask.className = 'zx-history-mask';
    mask.innerHTML =
      '<div class="zx-history-dialog">' +
      '<div class="zx-history-head">' +
      '<strong>浏览历史</strong>' +
      '<div class="zx-history-actions">' +
      (list.length ? '<button class="zx-history-clear" id="zxHistoryClear">清空</button>' : '') +
      '<button class="zx-history-close" id="zxHistoryClose" aria-label="关闭">' + zxIcon('close') + '</button>' +
      '</div>' +
      '</div>' +
      '<div class="zx-history-list">' + body + '</div>' +
      '</div>';

    document.body.appendChild(mask);
    mask.addEventListener('click', function (e) {
      if (e.target === mask) mask.parentNode.removeChild(mask);
    });
    mask.querySelector('#zxHistoryClose').addEventListener('click', function () {
      mask.parentNode.removeChild(mask);
    });
    var clearBtn = mask.querySelector('#zxHistoryClear');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        zxHistory.clear();
        zxOpenHistory();
      });
    }
  }

  /* ---------- 12. 订阅与关注（localStorage） ---------- */
  var ZX_SUB_KEY = 'zx_subscriptions';
  var ZX_FOLLOW_KEY = 'zx_follows';

  function zxReadJSON(key, fallback) {
    try {
      var value = JSON.parse(localStorage.getItem(key));
      return value == null ? fallback : value;
    } catch (e) {
      return fallback;
    }
  }

  var zxSubscribe = {
    list: function () {
      return zxReadJSON(ZX_SUB_KEY, []);
    },
    has: function (slug) {
      return zxSubscribe.list().some(function (it) { return it.zx_slug === slug; });
    },
    // 返回 true 表示本次操作后为“已订阅”，false 表示已取消
    toggle: function (item) {
      var arr = zxSubscribe.list();
      var idx = -1;
      arr.forEach(function (it, i) {
        if (it.zx_slug === item.zx_slug) idx = i;
      });
      if (idx > -1) {
        arr.splice(idx, 1);
      } else {
        arr.push({ zx_slug: item.zx_slug, zx_name: item.zx_name });
      }
      localStorage.setItem(ZX_SUB_KEY, JSON.stringify(arr));
      return idx === -1;
    },
    count: function () {
      return zxSubscribe.list().length;
    }
  };

  var zxFollow = {
    list: function () {
      return zxReadJSON(ZX_FOLLOW_KEY, []);
    },
    has: function (id) {
      return zxFollow.list().some(function (it) { return Number(it.zx_id) === Number(id); });
    },
    toggle: function (user) {
      var arr = zxFollow.list();
      var idx = -1;
      arr.forEach(function (it, i) {
        if (Number(it.zx_id) === Number(user.zx_id)) idx = i;
      });
      if (idx > -1) {
        arr.splice(idx, 1);
      } else {
        arr.push({
          zx_id: user.zx_id,
          zx_nickname: user.zx_nickname,
          zx_username: user.zx_username,
          zx_avatar: user.zx_avatar || ''
        });
      }
      localStorage.setItem(ZX_FOLLOW_KEY, JSON.stringify(arr));
      return idx === -1;
    },
    clear: function () {
      localStorage.removeItem(ZX_FOLLOW_KEY);
    },
    count: function () {
      return zxFollow.list().length;
    }
  };

  /* ---------- 13. 频道标签栏 ---------- */
  var ZX_CHANNEL_CATS = [
    { slug: '', name: '全部' },
    { slug: 'frontend', name: '前端开发' },
    { slug: 'backend', name: '后端开发' },
    { slug: 'ai', name: '人工智能' },
    { slug: 'mobile', name: '移动开发' },
    { slug: 'database', name: '数据库' },
    { slug: 'os', name: '操作系统' },
    { slug: 'security', name: '网络安全' },
    { slug: 'misc', name: '技术杂谈' }
  ];

  var ZX_CHANNEL_TAGS = ['JavaScript', 'Java', 'Python', 'C++', 'HTML5', 'CSS3', 'Node.js', 'MySQL', 'Canvas', 'Git'];

  function zxMountChannelBar() {
    var header = document.querySelector('.zx-header');
    if (!header || document.querySelector('.zx-channel-bar')) return;
    var path = location.pathname;
    if (path.indexOf('login') > -1 || path.indexOf('register') > -1) return;

    var params = new URLSearchParams(location.search);
    var currentCat = params.get('category') || '';
    var currentKw = params.get('kw') || '';
    var isIndex = path === '/' || path.indexOf('index') > -1;
    var isList = path.indexOf('list') > -1;
    var isSearch = path.indexOf('search') > -1;

    var pills = ZX_CHANNEL_CATS.map(function (item) {
      var active = item.slug === ''
        ? (isIndex || (isList && !currentCat))
        : (isList && currentCat === item.slug);
      var href = item.slug ? '/list.html?category=' + item.slug : '/index.html';
      return '<a class="zx-channel-pill' + (active ? ' zx-active' : '') + '" href="' + href + '">' + item.name + '</a>';
    }).join('');

    var tagPills = ZX_CHANNEL_TAGS.map(function (tag) {
      var active = isSearch && currentKw === tag;
      return '<a class="zx-channel-pill' + (active ? ' zx-active' : '') + '" href="/search.html?kw=' +
        encodeURIComponent(tag) + '">' + tag + '</a>';
    }).join('');

    var bar = document.createElement('nav');
    bar.className = 'zx-channel-bar';
    bar.innerHTML =
      '<div class="zx-container zx-channel-wrap">' +
      '<button class="zx-channel-arrow zx-channel-arrow-left" type="button" aria-label="向左查看更多频道" hidden>' +
      zxIcon('arrow-left') + '</button>' +
      '<div class="zx-channel-inner" id="zxChannelInner">' + pills +
      '<span class="zx-channel-divider"></span>' + tagPills + '</div>' +
      '<button class="zx-channel-arrow zx-channel-arrow-right" type="button" aria-label="向右查看更多频道">' +
      zxIcon('arrow-right') + '</button>' +
      '</div>';
    header.parentNode.insertBefore(bar, header.nextSibling);

    // 单行横向滚动：箭头按钮翻页，滚到两端时对应箭头隐藏
    var scroller = bar.querySelector('#zxChannelInner');
    var leftBtn = bar.querySelector('.zx-channel-arrow-left');
    var rightBtn = bar.querySelector('.zx-channel-arrow-right');

    function zxSyncArrows() {
      var max = scroller.scrollWidth - scroller.clientWidth;
      leftBtn.hidden = scroller.scrollLeft <= 4;
      rightBtn.hidden = max <= 4 || scroller.scrollLeft >= max - 4;
    }

    leftBtn.addEventListener('click', function () {
      scroller.scrollBy({ left: -260, behavior: 'smooth' });
    });
    rightBtn.addEventListener('click', function () {
      scroller.scrollBy({ left: 260, behavior: 'smooth' });
    });
    scroller.addEventListener('scroll', zxSyncArrows);
    window.addEventListener('resize', zxSyncArrows);
    zxSyncArrows();
  }

  /* ---------- 14. 左侧导航栏 ---------- */
  function zxMountSidenav() {
    var main = document.querySelector('main.zx-main');
    if (!main) return;
    var container = main.querySelector('.zx-container');
    if (!container || container.classList.contains('zx-has-sidenav')) return;

    var path = location.pathname;
    var user = zxAuthStore.getUser();
    var inProfile = path.indexOf('profile') > -1;

    function zxNavItem(href, icon, label, active) {
      return '<a class="zx-sidenav-item' + (active ? ' zx-sidenav-active' : '') + '" href="' + href + '">' +
        zxIcon(icon) + '<span>' + label + '</span></a>';
    }

    function zxGroup(title, items) {
      return '<div class="zx-sidenav-card">' +
        '<div class="zx-sidenav-title">' + title + '</div>' +
        items.join('') +
        '</div>';
    }

    var contentNav = zxGroup('内容导航', [
      zxNavItem('/index.html', 'home', '首页', path === '/' || path.indexOf('index') > -1),
      zxNavItem('/list.html', 'doc', '技术博客', path.indexOf('list') > -1),
      zxNavItem('/search.html', 'search', '内容搜索', path.indexOf('search') > -1),
      zxNavItem('/about.html', 'sparkles', '关于本站', path.indexOf('about') > -1)
    ]);

    var cateNav = zxGroup('热门分类', [
      zxNavItem('/list.html?category=frontend', 'code', '前端开发', false),
      zxNavItem('/list.html?category=backend', 'server', '后端开发', false),
      zxNavItem('/list.html?category=ai', 'brain', '人工智能', false),
      zxNavItem('/list.html?category=database', 'database', '数据库', false)
    ]);

    var mineItems = [
      zxNavItem('/profile.html', 'user', '个人中心', inProfile)
    ];
    if (user) {
      if (user.zx_role === 'admin') {
        mineItems.push(zxNavItem('/admin/index.html', 'edit', '创作中心', path.indexOf('/admin/') > -1));
      }
      mineItems.push(zxNavItem('/profile.html#zxFavCount', 'heart', '我的收藏', false));
    } else {
      mineItems.push(zxNavItem('/login.html', 'user', '登录 / 注册', path.indexOf('login') > -1 || path.indexOf('register') > -1));
    }
    var mineNav = zxGroup('我的', mineItems);

    var serviceNav = zxGroup('服务', [
      zxNavItem('/subscribe.html', 'fire', '订阅', path.indexOf('subscribe') > -1),
      zxNavItem('/follow.html', 'users', '关注', path.indexOf('follow') > -1),
      '<button class="zx-sidenav-item zx-sidenav-btn" id="zxHistoryBtn">' + zxIcon('clock') + '<span>浏览历史</span></button>',
      zxNavItem('/member.html', 'crown', '会员中心', path.indexOf('member') > -1)
    ]);

    var contactCard =
      '<div class="zx-sidenav-contact">' +
      '<div class="zx-sidenav-contact-title">联系我们</div>' +
      '<div>工作时间：8:30 - 22:00</div>' +
      '<div>客服邮箱：zhangxue@example.com</div>' +
      '<div class="zx-sidenav-contact-links">' +
      '<a href="/about.html">关于本站</a>' +
      '<a href="/list.html">技术博客</a>' +
      '<a href="https://gitee.com/zzzzhangxue/advanced-web-projects---csdn" target="_blank" rel="noopener">项目仓库</a>' +
      '</div>' +
      '</div>';

    var aside = document.createElement('aside');
    aside.className = 'zx-sidenav';
    aside.innerHTML = contentNav + cateNav + mineNav + serviceNav + contactCard;

    // 把原有内容整体包进右侧内容区，再与左侧导航组成两栏网格
    var content = document.createElement('div');
    content.className = 'zx-sidenav-content';
    while (container.firstChild) {
      content.appendChild(container.firstChild);
    }
    container.appendChild(aside);
    container.appendChild(content);
    container.classList.add('zx-has-sidenav');

    var historyBtn = aside.querySelector('#zxHistoryBtn');
    if (historyBtn) {
      historyBtn.addEventListener('click', zxOpenHistory);
    }
  }

  /* ---------- 15. 需登录页面守卫 ---------- */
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

  /* ---------- 16. 初始化 ---------- */
  function zxInitCommon() {
    zxRenderHeaderUser();
    zxMountChannelBar();
    zxMountSidenav();
    zxBindHeaderSearch();
    zxBindScroll();
    zxMarkNav();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', zxInitCommon);
  } else {
    zxInitCommon();
  }

  /* ---------- 17. 对外暴露 ---------- */
  window.ZX = {
    api: zxRequest,
    auth: zxAuthStore,
    icon: zxIcon,
    toast: zxToast,
    formatDate: zxFormatDate,
    formatNum: zxFormatNum,
    coverClass: zxCoverClass,
    coverStyle: zxCoverStyle,
    coverClassOf: zxCoverClassOf,
    avatar: zxAvatarHtml,
    history: zxHistory,
    subscribe: zxSubscribe,
    follow: zxFollow,
    escape: zxEscape,
    searchHistory: { get: zxGetHistory, add: zxAddHistory, clear: zxClearHistory },
    requireLogin: zxRequireLogin,
    renderHeaderUser: zxRenderHeaderUser
  };
})(window);
