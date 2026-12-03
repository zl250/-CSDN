// 姓名：张雪 学号：24001010727 日期：2026-11-30
// 评论相关路由 - 获取评论、发表评论、后台管理

const express = require('express');
const { zxPool } = require('../config/db');
const { zxAuth, zxAdminAuth } = require('../middleware/zx-auth');

const router = express.Router();

// ==================== 前台 - 获取文章评论 ====================
// GET /api/comments/list/:articleId
router.get('/list/:articleId', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const size = parseInt(req.query.size) || 20;
    const offset = (page - 1) * size;

    const [[countResult]] = await zxPool.query(
      'SELECT COUNT(*) as total FROM zx_comments WHERE zx_article_id = ?',
      [req.params.articleId]
    );
    const [comments] = await zxPool.query(
      `SELECT c.zx_id, c.zx_content, c.zx_parent_id, c.zx_created_at,
              u.zx_id as zx_user_id, u.zx_username, u.zx_nickname, u.zx_avatar
       FROM zx_comments c
       LEFT JOIN zx_users u ON c.zx_user_id = u.zx_id
       WHERE c.zx_article_id = ?
       ORDER BY c.zx_parent_id ASC, c.zx_id DESC
       LIMIT ? OFFSET ?`,
      [req.params.articleId, size, offset]
    );

    res.zxSuccess({ total: countResult.total, list: comments, page, size });
  } catch (error) {
    res.zxError(error.message);
  }
});

// ==================== 前台 - 发表评论 ====================
// POST /api/comments/add
router.post('/add', zxAuth, async (req, res) => {
  try {
    const { zx_article_id, zx_content, zx_parent_id } = req.body;
    const zx_user_id = req.zxUser.zx_id;

    if (!zx_article_id || !zx_content) {
      return res.zxError('文章ID和评论内容不能为空', 400);
    }
    if (zx_content.length > 1000) {
      return res.zxError('评论内容不能超过1000字', 400);
    }

    const [result] = await zxPool.query(
      'INSERT INTO zx_comments (zx_article_id, zx_user_id, zx_content, zx_parent_id) VALUES (?, ?, ?, ?)',
      [zx_article_id, zx_user_id, zx_content, zx_parent_id || 0]
    );

    // 更新文章评论数
    await zxPool.query(
      'UPDATE zx_articles SET zx_comments_count = zx_comments_count + 1 WHERE zx_id = ?',
      [zx_article_id]
    );

    res.zxSuccess({ zx_id: result.insertId }, '评论成功');
  } catch (error) {
    res.zxError(error.message);
  }
});

// ==================== 管理员 - 评论列表 ====================
// GET /api/comments/admin/list
router.get('/admin/list', zxAdminAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const size = parseInt(req.query.size) || 10;
    const offset = (page - 1) * size;
    const kw = req.query.kw || '';

    let whereClause = '';
    const params = [];
    if (kw) {
      whereClause = 'WHERE c.zx_content LIKE ?';
      params.push(`%${kw}%`);
    }

    const [[countResult]] = await zxPool.query(`SELECT COUNT(*) as total FROM zx_comments c ${whereClause}`, params);
    const [comments] = await zxPool.query(
      `SELECT c.zx_id, c.zx_content, c.zx_created_at,
              u.zx_nickname as zx_user_name, u.zx_username,
              a.zx_title as zx_article_title
       FROM zx_comments c
       LEFT JOIN zx_users u ON c.zx_user_id = u.zx_id
       LEFT JOIN zx_articles a ON c.zx_article_id = a.zx_id
       ${whereClause}
       ORDER BY c.zx_id DESC
       LIMIT ? OFFSET ?`,
      [...params, size, offset]
    );

    res.zxSuccess({ total: countResult.total, list: comments, page, size });
  } catch (error) {
    res.zxError(error.message);
  }
});

// ==================== 管理员 - 删除评论 ====================
// DELETE /api/comments/admin/:id
router.delete('/admin/:id', zxAdminAuth, async (req, res) => {
  try {
    await zxPool.query('DELETE FROM zx_comments WHERE zx_id = ?', [req.params.id]);
    res.zxSuccess(null, '删除成功');
  } catch (error) {
    res.zxError(error.message);
  }
});

module.exports = router;
