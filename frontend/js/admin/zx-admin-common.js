// =======================================================
// 姓名：张雪  学号：24001010727  日期：2026-12-03
// 后台公共脚本：登录守卫、管理员信息渲染、弹窗封装
// =======================================================

(function (window) {
  'use strict';

  /* ---------- 后台登录守卫（未登录或非管理员跳转） ---------- */
  async function zxAdminGuard() {
    if (!ZX.auth.isLogin()) {
      location.href = '/login.html?redirect=' + encodeURIComponent(location.pathname);
      return false;
    }
    try {
      var user = await ZX.api('/user/me');
      if (user.zx_role !== 'admin') {
        ZX.toast('需要管理员权限', 'error');
        setTimeout(function () { location.href = '/index.html'; }, 800);
        return false;
      }
      zxRenderAdminUser(user);
      return true;
    } catch (e) {
      // ZX.api 已处理 401 跳转
      return false;
    }
  }

  function zxRenderAdminUser(user) {
    var box = document.getElementById('zxAdminUser');
    if (!box) return;
    var name = user.zx_nickname || user.zx_username;
    box.innerHTML =
      '<span class="zx-avatar zx-avatar-sm">' + ZX.escape(name.slice(0, 1).toUpperCase()) + '</span>' +
      '<span>' + ZX.escape(name) + '（管理员）</span>' +
      '<button class="zx-btn zx-btn-ghost zx-btn-sm" id="zxAdminLogout">' + ZX.icon('logout') + '退出</button>';
    document.getElementById('zxAdminLogout').addEventListener('click', function () {
      ZX.auth.clear();
      location.href = '/login.html';
    });
  }

  /* ---------- 弹窗 ---------- */
  function zxOpenModal(title, bodyHtml, onConfirm, confirmText) {
    var mask = document.createElement('div');
    mask.className = 'zx-modal-mask zx-show';
    mask.innerHTML =
      '<div class="zx-modal">' +
      '  <div class="zx-modal-head">' +
      '    <h3 class="zx-modal-title">' + ZX.escape(title) + '</h3>' +
      '    <button class="zx-modal-close" data-close>' + ZX.icon('close') + '</button>' +
      '  </div>' +
      '  <div class="zx-modal-body">' + bodyHtml + '</div>' +
      '  <div class="zx-modal-foot">' +
      '    <button class="zx-btn zx-btn-ghost" data-close>取消</button>' +
      '    <button class="zx-btn zx-btn-primary" data-confirm>' + ZX.escape(confirmText || '确定') + '</button>' +
      '  </div>' +
      '</div>';
    document.body.appendChild(mask);
    document.body.style.overflow = 'hidden';

    function close() {
      mask.remove();
      document.body.style.overflow = '';
    }

    mask.querySelectorAll('[data-close]').forEach(function (btn) {
      btn.addEventListener('click', close);
    });
    mask.addEventListener('click', function (e) {
      if (e.target === mask) close();
    });

    var confirmBtn = mask.querySelector('[data-confirm]');
    confirmBtn.addEventListener('click', async function () {
      confirmBtn.disabled = true;
      try {
        var ok = await onConfirm(mask);
        if (ok !== false) close();
      } finally {
        confirmBtn.disabled = false;
      }
    });

    return { mask: mask, close: close };
  }

  function zxConfirm(message, onYes) {
    zxOpenModal('操作确认', '<p style="font-size:14px;color:#555666;line-height:1.8">' + ZX.escape(message) + '</p>', function () {
      onYes();
      return true;
    }, '确定');
  }

  /* ---------- 通用分页渲染 ---------- */
  function zxRenderAdminPagination(container, page, size, total, onJump) {
    var totalPage = Math.ceil(total / size) || 1;
    var html = '<div class="zx-pagination" style="padding:16px 0 4px">';
    html += '<button class="zx-page-btn" data-page="' + (page - 1) + '" ' + (page <= 1 ? 'disabled' : '') + '>上一页</button>';
    for (var i = 1; i <= totalPage; i++) {
      html += '<button class="zx-page-btn' + (i === page ? ' zx-active' : '') + '" data-page="' + i + '">' + i + '</button>';
    }
    html += '<button class="zx-page-btn" data-page="' + (page + 1) + '" ' + (page >= totalPage ? 'disabled' : '') + '>下一页</button>';
    html += '<span class="zx-page-info">共 ' + total + ' 条 / ' + totalPage + ' 页</span>';
    html += '</div>';

    container.innerHTML = html;
    container.querySelectorAll('.zx-page-btn[data-page]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var p = Number(btn.dataset.page);
        if (p < 1 || p > totalPage || p === page) return;
        onJump(p);
      });
    });
  }

  window.ZXAdmin = {
    guard: zxAdminGuard,
    openModal: zxOpenModal,
    confirm: zxConfirm,
    pagination: zxRenderAdminPagination
  };
})(window);
