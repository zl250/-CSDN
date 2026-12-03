// =======================================================
// 姓名：张雪  学号：24001010727  日期：2026-12-03
// 后台文章管理：搜索、筛选、分页、新增、编辑、删除
// =======================================================

(function () {
  'use strict';

  var zxState = {
    page: 1,
    size: 8,
    total: 0,
    kw: '',
    category: '',
    status: '',
    categories: []
  };

  /* ---------- 加载分类下拉 ---------- */
  async function zxLoadCategories() {
    try {
      var data = await ZX.api('/categories/admin/list?page=1&size=100');
      zxState.categories = data.list || [];
      var select = document.getElementById('zxArticleCategory');
      select.innerHTML = '<option value="">全部分类</option>' + zxState.categories.map(function (c) {
        return '<option value="' + c.zx_id + '">' + ZX.escape(c.zx_name) + '</option>';
      }).join('');
    } catch (e) { /* ignore */ }
  }

  /* ---------- 加载列表 ---------- */
  async function zxLoadArticles() {
    var tbody = document.getElementById('zxArticleTbody');
    tbody.innerHTML = '<tr><td colspan="9" class="zx-text-center zx-text-muted" style="padding:40px">加载中...</td></tr>';

    try {
      var url = '/articles/admin/list?page=' + zxState.page + '&size=' + zxState.size;
      if (zxState.kw) url += '&kw=' + encodeURIComponent(zxState.kw);
      if (zxState.category) url += '&category=' + zxState.category;
      if (zxState.status) url += '&status=' + zxState.status;

      var data = await ZX.api(url);
      zxState.total = data.total;

      if (!data.list.length) {
        tbody.innerHTML = '<tr><td colspan="9" class="zx-text-center zx-text-muted" style="padding:40px">暂无数据</td></tr>';
      } else {
        tbody.innerHTML = data.list.map(function (item) {
          return '<tr>' +
            '<td>' + item.zx_id + '</td>' +
            '<td class="zx-col-title" title="' + ZX.escape(item.zx_title) + '">' + ZX.escape(item.zx_title) + '</td>' +
            '<td>' + ZX.escape(item.zx_category_name || '-') + '</td>' +
            '<td>' + ZX.escape(item.zx_author_name || '-') + '</td>' +
            '<td><span class="zx-status zx-status-' + item.zx_status + '">' + (item.zx_status === 'published' ? '已发布' : '草稿') + '</span></td>' +
            '<td>' + (item.zx_is_top ? '<span class="zx-status zx-status-published">置顶</span>' : '-') + '</td>' +
            '<td>' + ZX.formatNum(item.zx_views) + '</td>' +
            '<td>' + ZX.formatDate(item.zx_created_at) + '</td>' +
            '<td><div class="zx-table-actions">' +
            '<button class="zx-link-btn" data-edit="' + item.zx_id + '">编辑</button>' +
            '<button class="zx-link-btn zx-danger" data-del="' + item.zx_id + '">删除</button>' +
            '</div></td>' +
            '</tr>';
        }).join('');

        tbody.querySelectorAll('[data-edit]').forEach(function (btn) {
          btn.addEventListener('click', function () { zxOpenEditModal(Number(btn.dataset.edit)); });
        });
        tbody.querySelectorAll('[data-del]').forEach(function (btn) {
          btn.addEventListener('click', function () { zxDeleteArticle(Number(btn.dataset.del)); });
        });
      }

      ZXAdmin.pagination(document.getElementById('zxArticlePager'), zxState.page, zxState.size, zxState.total, function (p) {
        zxState.page = p;
        zxLoadArticles();
      });
    } catch (e) {
      tbody.innerHTML = '<tr><td colspan="9" class="zx-text-center" style="padding:40px;color:#e74c3c">加载失败：' + ZX.escape(e.message) + '</td></tr>';
    }
  }

  /* ---------- 表单 HTML ---------- */
  function zxFormHtml(article) {
    var a = article || {};
    var options = zxState.categories.map(function (c) {
      return '<option value="' + c.zx_id + '"' + (Number(a.zx_category_id) === c.zx_id ? ' selected' : '') + '>' + ZX.escape(c.zx_name) + '</option>';
    }).join('');

    return '' +
      '<div class="zx-form-group">' +
      '  <label class="zx-form-label">标题 <span style="color:#fc5531">*</span></label>' +
      '  <input class="zx-form-control" id="zxFormTitle" type="text" maxlength="200" value="' + ZX.escape(a.zx_title || '') + '" placeholder="请输入文章标题">' +
      '</div>' +
      '<div class="zx-form-row">' +
      '  <div class="zx-form-group"><label class="zx-form-label">分类</label>' +
      '    <select class="zx-form-control" id="zxFormCategory">' + options + '</select></div>' +
      '  <div class="zx-form-group"><label class="zx-form-label">状态</label>' +
      '    <select class="zx-form-control" id="zxFormStatus">' +
      '      <option value="published"' + (a.zx_status === 'draft' ? '' : ' selected') + '>已发布</option>' +
      '      <option value="draft"' + (a.zx_status === 'draft' ? ' selected' : '') + '>草稿</option>' +
      '    </select></div>' +
      '</div>' +
      '<div class="zx-form-group"><label class="zx-form-label">标签（英文逗号分隔）</label>' +
      '  <input class="zx-form-control" id="zxFormTags" type="text" value="' + ZX.escape(a.zx_tags || '') + '" placeholder="如：JavaScript,ES6"></div>' +
      '<div class="zx-form-group"><label class="zx-form-label">封面图路径</label>' +
      '  <input class="zx-form-control" id="zxFormCover" type="text" value="' + ZX.escape(a.zx_cover || '') + '" placeholder="如：/images/covers/frontend.jpg，留空则使用渐变封面"></div>' +
      '<div class="zx-form-group"><label class="zx-form-label">摘要</label>' +
      '  <textarea class="zx-form-control" id="zxFormSummary" rows="2" maxlength="500" placeholder="用于列表页展示">' + ZX.escape(a.zx_summary || '') + '</textarea></div>' +
      '<div class="zx-form-group"><label class="zx-form-label">正文（支持 HTML）<span style="color:#fc5531">*</span></label>' +
      '  <textarea class="zx-form-control" id="zxFormContent" rows="8" placeholder="<h2>小标题</h2><p>正文内容</p>">' + ZX.escape(a.zx_content || '') + '</textarea></div>' +
      '<div class="zx-form-group"><label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer">' +
      '  <input type="checkbox" id="zxFormTop"' + (a.zx_is_top ? ' checked' : '') + '> 设为置顶文章</label></div>';
  }

  function zxCollectForm(mask) {
    return {
      zx_title: mask.querySelector('#zxFormTitle').value.trim(),
      zx_category_id: Number(mask.querySelector('#zxFormCategory').value) || null,
      zx_status: mask.querySelector('#zxFormStatus').value,
      zx_tags: mask.querySelector('#zxFormTags').value.trim(),
      zx_cover: mask.querySelector('#zxFormCover').value.trim(),
      zx_summary: mask.querySelector('#zxFormSummary').value.trim(),
      zx_content: mask.querySelector('#zxFormContent').value.trim(),
      zx_is_top: mask.querySelector('#zxFormTop').checked ? 1 : 0
    };
  }

  /* ---------- 新增 / 编辑 ---------- */
  function zxOpenAddModal() {
    ZXAdmin.openModal('新增文章', zxFormHtml(null), async function (mask) {
      var body = zxCollectForm(mask);
      if (!body.zx_title) {
        ZX.toast('请填写文章标题', 'error');
        return false;
      }
      if (!body.zx_content) {
        ZX.toast('请填写文章正文', 'error');
        return false;
      }
      try {
        await ZX.api('/articles/admin/add', { method: 'POST', body: body });
        ZX.toast('新增成功', 'success');
        zxState.page = 1;
        zxLoadArticles();
        return true;
      } catch (e) {
        ZX.toast(e.message, 'error');
        return false;
      }
    }, '保存');
  }

  async function zxOpenEditModal(id) {
    try {
      var article = await ZX.api('/articles/admin/detail/' + id);
      ZXAdmin.openModal('编辑文章 #' + id, zxFormHtml(article), async function (mask) {
        var body = zxCollectForm(mask);
        if (!body.zx_title) {
          ZX.toast('请填写文章标题', 'error');
          return false;
        }
        if (!body.zx_content) {
          ZX.toast('请填写文章正文', 'error');
          return false;
        }
        try {
          await ZX.api('/articles/admin/' + id, { method: 'PUT', body: body });
          ZX.toast('修改成功', 'success');
          zxLoadArticles();
          return true;
        } catch (e) {
          ZX.toast(e.message, 'error');
          return false;
        }
      }, '保存修改');
    } catch (e) {
      ZX.toast(e.message, 'error');
    }
  }

  function zxDeleteArticle(id) {
    ZXAdmin.confirm('确定要删除文章 #' + id + ' 吗？删除后不可恢复，相关评论也会一并删除。', async function () {
      try {
        await ZX.api('/articles/admin/' + id, { method: 'DELETE' });
        ZX.toast('删除成功', 'success');
        if (zxState.page > 1) zxState.page--;
        zxLoadArticles();
      } catch (e) {
        ZX.toast(e.message, 'error');
      }
    });
  }

  /* ---------- 事件绑定 ---------- */
  function zxBindEvents() {
    document.getElementById('zxArticleSearchBtn').addEventListener('click', function () {
      zxState.kw = document.getElementById('zxArticleKw').value.trim();
      zxState.category = document.getElementById('zxArticleCategory').value;
      zxState.status = document.getElementById('zxArticleStatus').value;
      zxState.page = 1;
      zxLoadArticles();
    });

    document.getElementById('zxArticleKw').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') document.getElementById('zxArticleSearchBtn').click();
    });

    document.getElementById('zxArticleResetBtn').addEventListener('click', function () {
      document.getElementById('zxArticleKw').value = '';
      document.getElementById('zxArticleCategory').value = '';
      document.getElementById('zxArticleStatus').value = '';
      zxState.kw = ''; zxState.category = ''; zxState.status = ''; zxState.page = 1;
      zxLoadArticles();
    });

    document.getElementById('zxArticleAddBtn').addEventListener('click', zxOpenAddModal);
  }

  async function zxInitArticles() {
    var ok = await ZXAdmin.guard();
    if (!ok) return;
    await zxLoadCategories();
    zxBindEvents();
    zxLoadArticles();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', zxInitArticles);
  } else {
    zxInitArticles();
  }
})();
