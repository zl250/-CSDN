// =======================================================
// 姓名：张雪  学号：24001010727  日期：2026-12-03
// 后台分类管理：搜索、分页、新增、编辑、删除
// =======================================================

(function () {
  'use strict';

  var zxState = { page: 1, size: 8, total: 0, kw: '', all: [] };

  async function zxLoadCategories() {
    var tbody = document.getElementById('zxCateTbody');
    tbody.innerHTML = '<tr><td colspan="8" class="zx-text-center zx-text-muted" style="padding:40px">加载中...</td></tr>';

    try {
      var data = await ZX.api('/categories/admin/list?page=1&size=100');
      zxState.all = data.list || [];

      // 关键词过滤（后台分类数据量小，前端过滤）
      var filtered = zxState.all.filter(function (item) {
        return !zxState.kw || item.zx_name.indexOf(zxState.kw) > -1 || item.zx_slug.indexOf(zxState.kw) > -1;
      });
      zxState.total = filtered.length;

      var start = (zxState.page - 1) * zxState.size;
      var pageList = filtered.slice(start, start + zxState.size);

      if (!pageList.length) {
        tbody.innerHTML = '<tr><td colspan="8" class="zx-text-center zx-text-muted" style="padding:40px">暂无数据</td></tr>';
      } else {
        tbody.innerHTML = pageList.map(function (item) {
          return '<tr>' +
            '<td>' + item.zx_id + '</td>' +
            '<td style="font-weight:500;color:#222226">' + ZX.escape(item.zx_name) + '</td>' +
            '<td><code style="background:#f3f4f6;padding:1px 6px;border-radius:3px">' + ZX.escape(item.zx_slug) + '</code></td>' +
            '<td class="zx-col-title" title="' + ZX.escape(item.zx_description || '') + '">' + ZX.escape(item.zx_description || '-') + '</td>' +
            '<td>' + ZX.escape(item.zx_icon || '-') + '</td>' +
            '<td>' + item.zx_sort + '</td>' +
            '<td>' + item.zx_article_count + '</td>' +
            '<td><div class="zx-table-actions">' +
            '<button class="zx-link-btn" data-edit="' + item.zx_id + '">编辑</button>' +
            '<button class="zx-link-btn zx-danger" data-del="' + item.zx_id + '">删除</button>' +
            '</div></td>' +
            '</tr>';
        }).join('');

        tbody.querySelectorAll('[data-edit]').forEach(function (btn) {
          btn.addEventListener('click', function () { zxOpenEdit(Number(btn.dataset.edit)); });
        });
        tbody.querySelectorAll('[data-del]').forEach(function (btn) {
          btn.addEventListener('click', function () { zxDelete(Number(btn.dataset.del)); });
        });
      }

      ZXAdmin.pagination(document.getElementById('zxCatePager'), zxState.page, zxState.size, zxState.total, function (p) {
        zxState.page = p;
        zxLoadCategories();
      });
    } catch (e) {
      tbody.innerHTML = '<tr><td colspan="8" class="zx-text-center" style="padding:40px;color:#e74c3c">加载失败：' + ZX.escape(e.message) + '</td></tr>';
    }
  }

  function zxFormHtml(cate) {
    var c = cate || {};
    return '' +
      '<div class="zx-form-row">' +
      '  <div class="zx-form-group"><label class="zx-form-label">分类名称 <span style="color:#fc5531">*</span></label>' +
      '    <input class="zx-form-control" id="zxCateName" type="text" maxlength="50" value="' + ZX.escape(c.zx_name || '') + '" placeholder="如：前端开发"></div>' +
      '  <div class="zx-form-group"><label class="zx-form-label">标识 slug <span style="color:#fc5531">*</span></label>' +
      '    <input class="zx-form-control" id="zxCateSlug" type="text" maxlength="50" value="' + ZX.escape(c.zx_slug || '') + '" placeholder="如：frontend"></div>' +
      '</div>' +
      '<div class="zx-form-row">' +
      '  <div class="zx-form-group"><label class="zx-form-label">图标（iconfont class）</label>' +
      '    <input class="zx-form-control" id="zxCateIcon" type="text" value="' + ZX.escape(c.zx_icon || '') + '" placeholder="如：icon-code"></div>' +
      '  <div class="zx-form-group"><label class="zx-form-label">排序（数字越小越前）</label>' +
      '    <input class="zx-form-control" id="zxCateSort" type="number" value="' + (c.zx_sort || 0) + '"></div>' +
      '</div>' +
      '<div class="zx-form-group"><label class="zx-form-label">分类描述</label>' +
      '  <textarea class="zx-form-control" id="zxCateDesc" rows="2" maxlength="500" placeholder="简单描述该分类">' + ZX.escape(c.zx_description || '') + '</textarea></div>';
  }

  function zxCollect(mask) {
    return {
      zx_name: mask.querySelector('#zxCateName').value.trim(),
      zx_slug: mask.querySelector('#zxCateSlug').value.trim(),
      zx_icon: mask.querySelector('#zxCateIcon').value.trim(),
      zx_sort: Number(mask.querySelector('#zxCateSort').value) || 0,
      zx_description: mask.querySelector('#zxCateDesc').value.trim()
    };
  }

  function zxOpenAdd() {
    ZXAdmin.openModal('新增分类', zxFormHtml(null), async function (mask) {
      var body = zxCollect(mask);
      if (!body.zx_name || !body.zx_slug) {
        ZX.toast('分类名称和标识不能为空', 'error');
        return false;
      }
      if (!/^[a-z0-9-]+$/.test(body.zx_slug)) {
        ZX.toast('标识只能包含小写字母、数字和短横线', 'error');
        return false;
      }
      try {
        await ZX.api('/categories/admin/add', { method: 'POST', body: body });
        ZX.toast('新增成功', 'success');
        zxLoadCategories();
        return true;
      } catch (e) {
        ZX.toast(e.message, 'error');
        return false;
      }
    }, '保存');
  }

  function zxOpenEdit(id) {
    var cate = zxState.all.find(function (c) { return c.zx_id === id; });
    if (!cate) return;
    ZXAdmin.openModal('编辑分类 #' + id, zxFormHtml(cate), async function (mask) {
      var body = zxCollect(mask);
      if (!body.zx_name || !body.zx_slug) {
        ZX.toast('分类名称和标识不能为空', 'error');
        return false;
      }
      try {
        await ZX.api('/categories/admin/' + id, { method: 'PUT', body: body });
        ZX.toast('修改成功', 'success');
        zxLoadCategories();
        return true;
      } catch (e) {
        ZX.toast(e.message, 'error');
        return false;
      }
    }, '保存修改');
  }

  function zxDelete(id) {
    ZXAdmin.confirm('确定要删除分类 #' + id + ' 吗？该分类下的文章将变为未分类。', async function () {
      try {
        await ZX.api('/categories/admin/' + id, { method: 'DELETE' });
        ZX.toast('删除成功', 'success');
        zxLoadCategories();
      } catch (e) {
        ZX.toast(e.message, 'error');
      }
    });
  }

  function zxBindEvents() {
    document.getElementById('zxCateSearchBtn').addEventListener('click', function () {
      zxState.kw = document.getElementById('zxCateKw').value.trim();
      zxState.page = 1;
      zxLoadCategories();
    });
    document.getElementById('zxCateKw').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') document.getElementById('zxCateSearchBtn').click();
    });
    document.getElementById('zxCateResetBtn').addEventListener('click', function () {
      document.getElementById('zxCateKw').value = '';
      zxState.kw = ''; zxState.page = 1;
      zxLoadCategories();
    });
    document.getElementById('zxCateAddBtn').addEventListener('click', zxOpenAdd);
  }

  async function zxInitCategories() {
    var ok = await ZXAdmin.guard();
    if (!ok) return;
    zxBindEvents();
    zxLoadCategories();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', zxInitCategories);
  } else {
    zxInitCategories();
  }
})();
