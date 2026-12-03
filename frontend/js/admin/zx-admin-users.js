// =======================================================
// 姓名：张雪  学号：24001010727  日期：2026-12-03
// 后台用户管理：搜索、分页、删除
// =======================================================

(function () {
  'use strict';

  var zxState = { page: 1, size: 8, total: 0, kw: '' };

  async function zxLoadUsers() {
    var tbody = document.getElementById('zxUserTbody');
    tbody.innerHTML = '<tr><td colspan="7" class="zx-text-center zx-text-muted" style="padding:40px">加载中...</td></tr>';

    try {
      var url = '/user/admin/list?page=' + zxState.page + '&size=' + zxState.size;
      if (zxState.kw) url += '&kw=' + encodeURIComponent(zxState.kw);

      var data = await ZX.api(url);
      zxState.total = data.total;

      if (!data.list.length) {
        tbody.innerHTML = '<tr><td colspan="7" class="zx-text-center zx-text-muted" style="padding:40px">暂无数据</td></tr>';
      } else {
        tbody.innerHTML = data.list.map(function (item) {
          var name = item.zx_nickname || item.zx_username;
          return '<tr>' +
            '<td>' + item.zx_id + '</td>' +
            '<td style="font-weight:500;color:#222226">' + ZX.escape(item.zx_username) + '</td>' +
            '<td><span style="display:inline-flex;align-items:center;gap:6px">' +
            '<span class="zx-avatar zx-avatar-sm">' + ZX.escape(name.slice(0, 1).toUpperCase()) + '</span>' +
            ZX.escape(item.zx_nickname || '-') + '</span></td>' +
            '<td>' + ZX.escape(item.zx_email) + '</td>' +
            '<td>' + (item.zx_role === 'admin'
              ? '<span class="zx-status zx-status-published">管理员</span>'
              : '<span class="zx-status zx-status-draft">普通用户</span>') + '</td>' +
            '<td>' + ZX.formatDate(item.zx_created_at) + '</td>' +
            '<td><div class="zx-table-actions">' +
            '<button class="zx-link-btn zx-danger" data-del="' + item.zx_id + '" data-name="' + ZX.escape(item.zx_username) + '">删除</button>' +
            '</div></td>' +
            '</tr>';
        }).join('');

        tbody.querySelectorAll('[data-del]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            zxDeleteUser(Number(btn.dataset.del), btn.dataset.name);
          });
        });
      }

      ZXAdmin.pagination(document.getElementById('zxUserPager'), zxState.page, zxState.size, zxState.total, function (p) {
        zxState.page = p;
        zxLoadUsers();
      });
    } catch (e) {
      tbody.innerHTML = '<tr><td colspan="7" class="zx-text-center" style="padding:40px;color:#e74c3c">加载失败：' + ZX.escape(e.message) + '</td></tr>';
    }
  }

  function zxDeleteUser(id, username) {
    if (username === 'admin') {
      ZX.toast('管理员账号不可删除', 'error');
      return;
    }
    ZXAdmin.confirm('确定要删除用户「' + username + '」吗？该用户发布的文章与评论将一并删除。', async function () {
      try {
        await ZX.api('/user/admin/' + id, { method: 'DELETE' });
        ZX.toast('删除成功', 'success');
        if (zxState.page > 1) zxState.page--;
        zxLoadUsers();
      } catch (e) {
        ZX.toast(e.message, 'error');
      }
    });
  }

  function zxBindEvents() {
    document.getElementById('zxUserSearchBtn').addEventListener('click', function () {
      zxState.kw = document.getElementById('zxUserKw').value.trim();
      zxState.page = 1;
      zxLoadUsers();
    });
    document.getElementById('zxUserKw').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') document.getElementById('zxUserSearchBtn').click();
    });
    document.getElementById('zxUserResetBtn').addEventListener('click', function () {
      document.getElementById('zxUserKw').value = '';
      zxState.kw = ''; zxState.page = 1;
      zxLoadUsers();
    });
  }

  async function zxInitUsers() {
    var ok = await ZXAdmin.guard();
    if (!ok) return;
    zxBindEvents();
    zxLoadUsers();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', zxInitUsers);
  } else {
    zxInitUsers();
  }
})();
