// 姓名：张雪 学号：24001010727 日期：2026-11-30
// 分类相关路由 - 前台获取 + 后台管理

const express = require('express');
const { zxPool } = require('../config/db');
const { zxAuth, zxAdminAuth } = require('../middleware/zx-auth');

const router = express.Router();

// ==================== 前台 - 获取所有分类 ====================
// GET /api/categories/all
router.get('/all', async (req, res) => {
  try {
    const [categories] = await zxPool.query(
      `SELECT c.zx_id, c.zx_name, c.zx_slug, c.zx_description, c.zx_icon, c.zx_sort,
              COUNT(a.zx_id) as zx_article_count
       FROM zx_categories c
       LEFT JOIN zx_articles a ON c.zx_id = a.zx_category_id AND a.zx_status = 'published'
       GROUP BY c.zx_id
       ORDER BY c.zx_sort ASC, c.zx_id ASC`
    );
    res.zxSuccess(categories);
  } catch (error) {
    res.zxError(error.message);
  }
});

// ==================== 管理员 - 分类列表 ====================
// GET /api/categories/admin/list
router.get('/admin/list', zxAdminAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const size = parseInt(req.query.size) || 50;
    const offset = (page - 1) * size;

    const [[countResult]] = await zxPool.query('SELECT COUNT(*) as total FROM zx_categories');
    const [categories] = await zxPool.query(
      `SELECT c.*, COUNT(a.zx_id) as zx_article_count
       FROM zx_categories c
       LEFT JOIN zx_articles a ON c.zx_id = a.zx_category_id
       GROUP BY c.zx_id
       ORDER BY c.zx_sort ASC, c.zx_id ASC
       LIMIT ? OFFSET ?`,
      [size, offset]
    );

    res.zxSuccess({ total: countResult.total, list: categories, page, size });
  } catch (error) {
    res.zxError(error.message);
  }
});

// ==================== 管理员 - 新增分类 ====================
// POST /api/categories/admin/add
router.post('/admin/add', zxAdminAuth, async (req, res) => {
  try {
    const { zx_name, zx_slug, zx_description, zx_icon, zx_sort } = req.body;
    if (!zx_name || !zx_slug) {
      return res.zxError('分类名称和标识不能为空', 400);
    }

    const [result] = await zxPool.query(
      `INSERT INTO zx_categories (zx_name, zx_slug, zx_description, zx_icon, zx_sort)
       VALUES (?, ?, ?, ?, ?)`,
      [zx_name, zx_slug, zx_description || '', zx_icon || '', zx_sort || 0]
    );

    res.zxSuccess({ zx_id: result.insertId }, '新增成功');
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.zxError('分类标识已存在', 400);
    }
    res.zxError(error.message);
  }
});

// ==================== 管理员 - 修改分类 ====================
// PUT /api/categories/admin/:id
router.put('/admin/:id', zxAdminAuth, async (req, res) => {
  try {
    const { zx_name, zx_slug, zx_description, zx_icon, zx_sort } = req.body;
    await zxPool.query(
      `UPDATE zx_categories SET zx_name=?, zx_slug=?, zx_description=?, zx_icon=?, zx_sort=? WHERE zx_id=?`,
      [zx_name, zx_slug, zx_description, zx_icon, zx_sort, req.params.id]
    );
    res.zxSuccess(null, '修改成功');
  } catch (error) {
    res.zxError(error.message);
  }
});

// ==================== 管理员 - 删除分类 ====================
// DELETE /api/categories/admin/:id
router.delete('/admin/:id', zxAdminAuth, async (req, res) => {
  try {
    await zxPool.query('DELETE FROM zx_categories WHERE zx_id = ?', [req.params.id]);
    res.zxSuccess(null, '删除成功');
  } catch (error) {
    res.zxError(error.message);
  }
});

module.exports = router;
