// =======================================================
// 姓名：张雪  学号：24001010727  日期：2026-12-03
// 个人中心脚本：资料展示与修改、我的收藏（本地存储）
// =======================================================

(function () {
  'use strict';

  var ZX_FAV_KEY = 'zx_favorites';
  var zxProfileUser = null;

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

  /* ---------- 渲染左侧资料 ---------- */
  function zxRenderProfile(user) {
    var name = user.zx_nickname || user.zx_username || '用户';
    var avatarBox = document.getElementById('zxProfileAvatar');
    if (user.zx_avatar) {
      avatarBox.innerHTML = '<img class="zx-avatar-img" src="' + user.zx_avatar + '" alt="' + ZX.escape(name) + '">';
    } else {
      avatarBox.textContent = name.slice(0, 1).toUpperCase();
    }
    document.getElementById('zxProfileName').textContent = name;
    document.getElementById('zxProfileBio').textContent = user.zx_bio || '这个人很懒，还没有填写简介';

    document.getElementById('zxRoleText').textContent = user.zx_role === 'admin' ? '管理员' : '用户';
    document.getElementById('zxFavCount').textContent = zxGetFavorites().length;

    // 注册天数
    var join = new Date(user.zx_created_at || Date.now());
    var days = Math.max(1, Math.ceil((Date.now() - join.getTime()) / 86400000));
    document.getElementById('zxJoinDays').textContent = days;

    // 管理员入口
    if (user.zx_role === 'admin') {
      document.getElementById('zxAdminEntry').style.display = 'flex';
    }

    // 表单回填
    document.getElementById('zxPfUsername').value = user.zx_username;
    document.getElementById('zxPfNickname').value = user.zx_nickname || '';
    document.getElementById('zxPfEmail').value = user.zx_email || '';
    document.getElementById('zxPfBio').value = user.zx_bio || '';
    document.getElementById('zxPfBioCount').textContent = (user.zx_bio || '').length;
  }

  async function zxLoadUser() {
    try {
      var user = await ZX.api('/user/me');
      zxProfileUser = user;
      zxRenderProfile(user);
    } catch (e) {
      ZX.toast(e.message, 'error');
    }
  }

  /* ---------- 保存资料 ---------- */
  function zxBindProfileForm() {
    var bio = document.getElementById('zxPfBio');
    bio.addEventListener('input', function () {
      document.getElementById('zxPfBioCount').textContent = bio.value.length;
    });

    document.getElementById('zxProfileForm').addEventListener('submit', async function (e) {
      e.preventDefault();

      var nickname = document.getElementById('zxPfNickname').value.trim();
      var email = document.getElementById('zxPfEmail').value.trim();
      var bioVal = bio.value.trim();
      var ok = true;

      if (!nickname || nickname.length > 20) {
        document.getElementById('zxPfNickname').classList.add('zx-error');
        document.getElementById('zxPfNicknameErr').textContent = '昵称为 1-20 个字符';
        ok = false;
      } else {
        document.getElementById('zxPfNickname').classList.remove('zx-error');
        document.getElementById('zxPfNicknameErr').textContent = '';
      }

      if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)) {
        document.getElementById('zxPfEmail').classList.add('zx-error');
        document.getElementById('zxPfEmailErr').textContent = '请输入正确的邮箱地址';
        ok = false;
      } else {
        document.getElementById('zxPfEmail').classList.remove('zx-error');
        document.getElementById('zxPfEmailErr').textContent = '';
      }

      if (!ok) return;

      var btn = document.getElementById('zxPfSubmit');
      btn.disabled = true;
      btn.textContent = '保存中...';
      try {
        await ZX.api('/user/profile', {
          method: 'PUT',
          body: { zx_nickname: nickname, zx_email: email, zx_bio: bioVal }
        });
        ZX.toast('资料已保存', 'success');

        // 同步本地登录信息
        var localUser = ZX.auth.getUser() || {};
        localUser.zx_nickname = nickname;
        localUser.zx_email = email;
        localUser.zx_bio = bioVal;
        localStorage.setItem('zx_user', JSON.stringify(localUser));

        zxProfileUser = Object.assign({}, zxProfileUser, { zx_nickname: nickname, zx_email: email, zx_bio: bioVal });
        zxRenderProfile(zxProfileUser);
        ZX.renderHeaderUser();
      } catch (err) {
        ZX.toast(err.message, 'error');
      } finally {
        btn.disabled = false;
        btn.textContent = '保存修改';
      }
    });
  }

  /* ---------- 我的收藏 ---------- */
  function zxRenderFavorites() {
    var list = zxGetFavorites();
    var box = document.getElementById('zxFavList');
    document.getElementById('zxFavCount').textContent = list.length;
    document.getElementById('zxFavTip').textContent = '共 ' + list.length + ' 篇';

    if (!list.length) {
      box.innerHTML = '<div class="zx-empty">' + ZX.icon('heart') + '<p>还没有收藏文章，去详情页点击「收藏文章」试试</p></div>';
      return;
    }

    box.innerHTML = list.map(function (item) {
      return '<article class="zx-article-item">' +
        '<a class="zx-article-cover ' + ZX.coverClassOf(item, item.zx_id) + '" href="/detail.html?id=' + item.zx_id + '"' + ZX.coverStyle(item) + '>' +
        '<span class="zx-cover-deco"></span>' +
        '<span>' + ZX.escape(item.zx_category_name || '技术') + '</span>' +
        '</a>' +
        '<div class="zx-article-body">' +
        '<a class="zx-article-title" href="/detail.html?id=' + item.zx_id + '">' + ZX.escape(item.zx_title) + '</a>' +
        '<p class="zx-article-summary">' + ZX.escape(item.zx_summary || '') + '</p>' +
        '<div class="zx-article-meta">' +
        '<span class="zx-meta-item">' + ZX.icon('eye') + ZX.formatNum(item.zx_views) + '</span>' +
        '<span class="zx-meta-item">' + ZX.icon('clock') + ZX.formatDate(item.zx_fav_at) + ' 收藏</span>' +
        '<span class="zx-toolbar-spacer"></span>' +
        '<button class="zx-link-btn zx-danger" data-remove="' + item.zx_id + '">取消收藏</button>' +
        '</div>' +
        '</div></article>';
    }).join('');

    box.querySelectorAll('[data-remove]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = Number(btn.dataset.remove);
        var rest = zxGetFavorites().filter(function (item) { return item.zx_id !== id; });
        zxSaveFavorites(rest);
        zxRenderFavorites();
        ZX.toast('已取消收藏', 'success');
      });
    });
  }

  /* ---------- 面板切换 ---------- */
  function zxBindPanelTabs() {
    document.querySelectorAll('.zx-profile-menu-item[data-panel]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('.zx-profile-menu-item[data-panel]').forEach(function (b) {
          b.classList.remove('zx-active');
        });
        btn.classList.add('zx-active');

        var panel = btn.dataset.panel;
        document.getElementById('zxPanelInfo').classList.toggle('zx-hidden', panel !== 'info');
        document.getElementById('zxPanelFav').classList.toggle('zx-hidden', panel !== 'fav');
        if (panel === 'fav') zxRenderFavorites();
      });
    });
  }

  function zxInitProfile() {
    // 登录守卫
    if (!ZX.requireLogin()) return;
    zxBindPanelTabs();
    zxBindProfileForm();
    zxLoadUser();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', zxInitProfile);
  } else {
    zxInitProfile();
  }
})();
