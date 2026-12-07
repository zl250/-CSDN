// 姓名：张雪 学号：24001010727 日期：2026-11-30
// 文章相关路由 - 列表、详情、搜索、后台增删改查

const express = require('express');
const { zxPool } = require('../config/db');
const { zxAuth, zxAdminAuth } = require('../middleware/zx-auth');

const router = express.Router();

// ==================== 前台 - 文章列表 ====================
// GET /api/articles/list?page=1&size=10&category=frontend
router.get('/list', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const size = parseInt(req.query.size) || 10;
    const offset = (page - 1) * size;
    const category = req.query.category || '';
    const sort = req.query.sort || 'new';

    let whereClause = 'WHERE a.zx_status = ?';
    const params = ['published'];

    if (category) {
      const [cats] = await zxPool.query('SELECT zx_id FROM zx_categories WHERE zx_slug = ?', [category]);
      if (cats.length > 0) {
        whereClause += ' AND a.zx_category_id = ?';
        params.push(cats[0].zx_id);
      }
    }

    // 排序策略：new 最新 / hot 热门（浏览量）/ top 推荐（置顶优先）
    const orderMap = {
      new: 'a.zx_id DESC',
      hot: 'a.zx_views DESC, a.zx_id DESC',
      top: 'a.zx_is_top DESC, a.zx_views DESC, a.zx_id DESC'
    };
    const orderClause = orderMap[sort] || orderMap.new;

    const [[countResult]] = await zxPool.query(`SELECT COUNT(*) as total FROM zx_articles a ${whereClause}`, params);
    const [articles] = await zxPool.query(
      `SELECT a.zx_id, a.zx_title, a.zx_summary, a.zx_cover, a.zx_tags, a.zx_views, a.zx_likes, 
              a.zx_comments_count, a.zx_is_top, a.zx_created_at,
              c.zx_name as zx_category_name, c.zx_slug as zx_category_slug,
              u.zx_nickname as zx_author_name, u.zx_username as zx_author_username
       FROM zx_articles a
       LEFT JOIN zx_categories c ON a.zx_category_id = c.zx_id
       LEFT JOIN zx_users u ON a.zx_author_id = u.zx_id
       ${whereClause}
       ORDER BY ${orderClause}
       LIMIT ? OFFSET ?`,
      [...params, size, offset]
    );

    res.zxSuccess({ total: countResult.total, list: articles, page, size });
  } catch (error) {
    console.error('文章列表错误:', error);
    res.zxError(error.message);
  }
});

// ==================== 前台 - 作者列表（关注页） ====================
// GET /api/articles/authors
router.get('/authors', async (req, res) => {
  try {
    const [authors] = await zxPool.query(
      `SELECT u.zx_id, u.zx_username, u.zx_nickname, u.zx_avatar, u.zx_bio, u.zx_role,
              COUNT(a.zx_id) AS zx_article_count,
              COALESCE(SUM(a.zx_views), 0) AS zx_views
       FROM zx_users u
       LEFT JOIN zx_articles a ON a.zx_author_id = u.zx_id AND a.zx_status = 'published'
       GROUP BY u.zx_id, u.zx_username, u.zx_nickname, u.zx_avatar, u.zx_bio, u.zx_role
       ORDER BY zx_article_count DESC, u.zx_id ASC`
    );
    res.zxSuccess(authors);
  } catch (error) {
    console.error('作者列表错误:', error);
    res.zxError(error.message);
  }
});

// ==================== 前台 - 文章详情 ====================
// GET /api/articles/detail/:id
router.get('/detail/:id', async (req, res) => {
  try {
    const id = req.params.id;

    // 增加浏览量
    await zxPool.query('UPDATE zx_articles SET zx_views = zx_views + 1 WHERE zx_id = ?', [id]);

    const [articles] = await zxPool.query(
      `SELECT a.*, c.zx_name as zx_category_name, c.zx_slug as zx_category_slug,
              u.zx_nickname as zx_author_name, u.zx_username as zx_author_username
       FROM zx_articles a
       LEFT JOIN zx_categories c ON a.zx_category_id = c.zx_id
       LEFT JOIN zx_users u ON a.zx_author_id = u.zx_id
       WHERE a.zx_id = ?`,
      [id]
    );

    if (articles.length === 0) {
      return res.zxError('文章不存在', 404);
    }

    // 获取相关推荐（同分类）
    const [related] = await zxPool.query(
      `SELECT zx_id, zx_title, zx_summary, zx_views FROM zx_articles 
       WHERE zx_category_id = ? AND zx_id != ? AND zx_status = 'published'
       ORDER BY zx_views DESC LIMIT 5`,
      [articles[0].zx_category_id, id]
    );

    res.zxSuccess({ article: articles[0], related });
  } catch (error) {
    console.error('文章详情错误:', error);
    res.zxError(error.message);
  }
});

// ==================== 前台 - 搜索文章 ====================
// GET /api/articles/search?kw=xxx&page=1
router.get('/search', async (req, res) => {
  try {
    const kw = req.query.kw || '';
    const page = parseInt(req.query.page) || 1;
    const size = parseInt(req.query.size) || 10;
    const offset = (page - 1) * size;

    if (!kw.trim()) {
      return res.zxError('请输入搜索关键词', 400);
    }

    const likeKw = `%${kw}%`;
    const whereClause = 'WHERE a.zx_status = ? AND (a.zx_title LIKE ? OR a.zx_summary LIKE ? OR a.zx_tags LIKE ?)';
    const params = ['published', likeKw, likeKw, likeKw];

    const [[countResult]] = await zxPool.query(`SELECT COUNT(*) as total FROM zx_articles a ${whereClause}`, params);
    const [articles] = await zxPool.query(
      `SELECT a.zx_id, a.zx_title, a.zx_summary, a.zx_tags, a.zx_views, a.zx_created_at,
              a.zx_cover, a.zx_category_id,
              c.zx_name as zx_category_name, u.zx_nickname as zx_author_name
       FROM zx_articles a
       LEFT JOIN zx_categories c ON a.zx_category_id = c.zx_id
       LEFT JOIN zx_users u ON a.zx_author_id = u.zx_id
       ${whereClause}
       ORDER BY a.zx_id DESC
       LIMIT ? OFFSET ?`,
      [...params, size, offset]
    );

    res.zxSuccess({ total: countResult.total, list: articles, page, size, kw });
  } catch (error) {
    console.error('搜索错误:', error);
    res.zxError(error.message);
  }
});

// ==================== 前台 - 热门文章 ====================
// GET /api/articles/hot?limit=5
router.get('/hot', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5;
    const [articles] = await zxPool.query(
      `SELECT zx_id, zx_title, zx_views, zx_likes FROM zx_articles 
       WHERE zx_status = 'published' ORDER BY zx_views DESC LIMIT ?`,
      [limit]
    );
    res.zxSuccess(articles);
  } catch (error) {
    res.zxError(error.message);
  }
});

// ==================== 管理员 - 文章列表（带搜索分页） ====================
// GET /api/articles/admin/list?kw=&category=&status=&page=1&size=10
router.get('/admin/list', zxAdminAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const size = parseInt(req.query.size) || 10;
    const offset = (page - 1) * size;
    const kw = req.query.kw || '';
    const category = req.query.category || '';
    const status = req.query.status || '';

    const conditions = [];
    const params = [];
    if (kw) {
      conditions.push('(a.zx_title LIKE ? OR a.zx_summary LIKE ?)');
      const likeKw = `%${kw}%`;
      params.push(likeKw, likeKw);
    }
    if (category) {
      conditions.push('a.zx_category_id = ?');
      params.push(category);
    }
    if (status) {
      conditions.push('a.zx_status = ?');
      params.push(status);
    }
    const whereClause = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

    const [[countResult]] = await zxPool.query(`SELECT COUNT(*) as total FROM zx_articles a ${whereClause}`, params);
    const [articles] = await zxPool.query(
      `SELECT a.zx_id, a.zx_title, a.zx_status, a.zx_is_top, a.zx_views, a.zx_created_at,
              c.zx_name as zx_category_name, u.zx_nickname as zx_author_name
       FROM zx_articles a
       LEFT JOIN zx_categories c ON a.zx_category_id = c.zx_id
       LEFT JOIN zx_users u ON a.zx_author_id = u.zx_id
       ${whereClause}
       ORDER BY a.zx_id DESC
       LIMIT ? OFFSET ?`,
      [...params, size, offset]
    );

    res.zxSuccess({ total: countResult.total, list: articles, page, size });
  } catch (error) {
    res.zxError(error.message);
  }
});

// ==================== 管理员 - 获取单篇文章（编辑用，不增加浏览量） ====================
// GET /api/articles/admin/detail/:id
router.get('/admin/detail/:id', zxAdminAuth, async (req, res) => {
  try {
    const [articles] = await zxPool.query('SELECT * FROM zx_articles WHERE zx_id = ?', [req.params.id]);
    if (articles.length === 0) {
      return res.zxError('文章不存在', 404);
    }
    res.zxSuccess(articles[0]);
  } catch (error) {
    res.zxError(error.message);
  }
});

// ==================== 管理员 - 新增文章 ====================
// POST /api/articles/admin/add
router.post('/admin/add', zxAdminAuth, async (req, res) => {
  try {
    const { zx_title, zx_summary, zx_content, zx_category_id, zx_tags, zx_status, zx_is_top, zx_cover } = req.body;
    const zx_author_id = req.zxUser.zx_id;

    if (!zx_title || !zx_content) {
      return res.zxError('标题和内容不能为空', 400);
    }

    const [result] = await zxPool.query(
      `INSERT INTO zx_articles (zx_title, zx_summary, zx_content, zx_cover, zx_category_id, zx_author_id, zx_tags, zx_status, zx_is_top)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [zx_title, zx_summary || '', zx_content, zx_cover || null, zx_category_id || null, zx_author_id, zx_tags || '', zx_status || 'published', zx_is_top || 0]
    );

    res.zxSuccess({ zx_id: result.insertId }, '新增成功');
  } catch (error) {
    res.zxError(error.message);
  }
});

// ==================== 管理员 - 修改文章 ====================
// PUT /api/articles/admin/:id
router.put('/admin/:id', zxAdminAuth, async (req, res) => {
  try {
    const { zx_title, zx_summary, zx_content, zx_category_id, zx_tags, zx_status, zx_is_top, zx_cover } = req.body;
    await zxPool.query(
      `UPDATE zx_articles SET zx_title=?, zx_summary=?, zx_content=?, zx_cover=?, zx_category_id=?, zx_tags=?, zx_status=?, zx_is_top=?
       WHERE zx_id=?`,
      [zx_title, zx_summary, zx_content, zx_cover || null, zx_category_id, zx_tags, zx_status, zx_is_top, req.params.id]
    );
    res.zxSuccess(null, '修改成功');
  } catch (error) {
    res.zxError(error.message);
  }
});

// ==================== 管理员 - 删除文章 ====================
// DELETE /api/articles/admin/:id
router.delete('/admin/:id', zxAdminAuth, async (req, res) => {
  try {
    await zxPool.query('DELETE FROM zx_articles WHERE zx_id = ?', [req.params.id]);
    res.zxSuccess(null, '删除成功');
  } catch (error) {
    res.zxError(error.message);
  }
});

// ==================== 管理员 - 仪表盘统计 ====================
// GET /api/articles/admin/stat
router.get('/admin/stat', zxAdminAuth, async (req, res) => {
  try {
    const [[totalResult]] = await zxPool.query('SELECT COUNT(*) as total FROM zx_articles');
    const [[publishedResult]] = await zxPool.query("SELECT COUNT(*) as total FROM zx_articles WHERE zx_status = 'published'");
    const [[userResult]] = await zxPool.query('SELECT COUNT(*) as total FROM zx_users');
    const [[commentResult]] = await zxPool.query('SELECT COUNT(*) as total FROM zx_comments');
    const [[viewsResult]] = await zxPool.query('SELECT SUM(zx_views) as total FROM zx_articles');

    // 各分类文章数量
    const [categoryStats] = await zxPool.query(
      `SELECT c.zx_name, COUNT(a.zx_id) as zx_count 
       FROM zx_categories c 
       LEFT JOIN zx_articles a ON c.zx_id = a.zx_category_id 
       GROUP BY c.zx_id, c.zx_name 
       ORDER BY zx_count DESC`
    );

    // 近7天新增文章数
    const [dailyStats] = await zxPool.query(
      `SELECT DATE(zx_created_at) as zx_date, COUNT(*) as zx_count 
       FROM zx_articles 
       WHERE zx_created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
       GROUP BY DATE(zx_created_at)
       ORDER BY zx_date ASC`
    );

    // 热门文章 TOP 5
    const [topArticles] = await zxPool.query(
      `SELECT zx_id, zx_title, zx_views FROM zx_articles ORDER BY zx_views DESC LIMIT 5`
    );

    res.zxSuccess({
      overview: {
        total_articles: totalResult.total,
        published_articles: publishedResult.total,
        total_users: userResult.total,
        total_comments: commentResult.total,
        total_views: viewsResult.total || 0
      },
      category_stats: categoryStats,
      daily_stats: dailyStats,
      top_articles: topArticles
    });
  } catch (error) {
    console.error('统计错误:', error);
    res.zxError(error.message);
  }
});

module.exports = router;
