// 姓名：张雪 学号：24001010727 日期：2026-11-30
// 用户相关路由 - 登录、注册、个人信息、用户管理

const express = require('express');
const bcrypt = require('bcryptjs');
const { zxPool } = require('../config/db');
const { zxGenerateToken, zxAuth, zxAdminAuth } = require('../middleware/zx-auth');

const router = express.Router();

// ==================== 注册 ====================
// POST /api/user/register
router.post('/register', async (req, res) => {
  try {
    const { zx_username, zx_password, zx_email, zx_nickname } = req.body;

    if (!zx_username || !zx_password || !zx_email) {
      return res.zxError('用户名、密码、邮箱不能为空', 400);
    }
    if (zx_username.length < 3 || zx_username.length > 20) {
      return res.zxError('用户名长度应在 3-20 之间', 400);
    }
    if (zx_password.length < 6) {
      return res.zxError('密码长度至少 6 位', 400);
    }

    const [exists] = await zxPool.query(
      'SELECT zx_id FROM zx_users WHERE zx_username = ? OR zx_email = ?',
      [zx_username, zx_email]
    );
    if (exists.length > 0) {
      return res.zxError('用户名或邮箱已被注册', 400);
    }

    const zx_hashedPassword = await bcrypt.hash(zx_password, 10);
    const [result] = await zxPool.query(
      'INSERT INTO zx_users (zx_username, zx_password, zx_email, zx_nickname) VALUES (?, ?, ?, ?)',
      [zx_username, zx_hashedPassword, zx_email, zx_nickname || zx_username]
    );

    res.zxSuccess({ zx_id: result.insertId, zx_username }, '注册成功');
  } catch (error) {
    console.error('注册错误:', error);
    res.zxError('注册失败: ' + error.message);
  }
});

// ==================== 登录 ====================
// POST /api/user/login
router.post('/login', async (req, res) => {
  try {
    const { zx_username, zx_password } = req.body;

    if (!zx_username || !zx_password) {
      return res.zxError('用户名和密码不能为空', 400);
    }

    const [users] = await zxPool.query(
      'SELECT * FROM zx_users WHERE zx_username = ?',
      [zx_username]
    );

    if (users.length === 0) {
      return res.zxError('用户名或密码错误', 401);
    }

    const user = users[0];
    const zx_valid = await bcrypt.compare(zx_password, user.zx_password);
    if (!zx_valid) {
      return res.zxError('用户名或密码错误', 401);
    }

    const zx_token = zxGenerateToken({
      zx_id: user.zx_id,
      zx_username: user.zx_username,
      zx_role: user.zx_role
    });

    res.zxSuccess({
      zx_token,
      zx_user: {
        zx_id: user.zx_id,
        zx_username: user.zx_username,
        zx_nickname: user.zx_nickname,
        zx_email: user.zx_email,
        zx_bio: user.zx_bio,
        zx_avatar: user.zx_avatar,
        zx_role: user.zx_role
      }
    }, '登录成功');
  } catch (error) {
    console.error('登录错误:', error);
    res.zxError('登录失败: ' + error.message);
  }
});

// ==================== 获取当前用户信息 ====================
// GET /api/user/me
router.get('/me', zxAuth, async (req, res) => {
  try {
    const [users] = await zxPool.query(
      'SELECT zx_id, zx_username, zx_email, zx_nickname, zx_bio, zx_avatar, zx_role, zx_created_at FROM zx_users WHERE zx_id = ?',
      [req.zxUser.zx_id]
    );
    if (users.length === 0) {
      return res.zxError('用户不存在', 404);
    }
    res.zxSuccess(users[0]);
  } catch (error) {
    res.zxError(error.message);
  }
});

// ==================== 更新用户信息 ====================
// PUT /api/user/profile
router.put('/profile', zxAuth, async (req, res) => {
  try {
    const { zx_nickname, zx_email, zx_bio } = req.body;
    await zxPool.query(
      'UPDATE zx_users SET zx_nickname = ?, zx_email = ?, zx_bio = ? WHERE zx_id = ?',
      [zx_nickname, zx_email, zx_bio, req.zxUser.zx_id]
    );
    res.zxSuccess(null, '更新成功');
  } catch (error) {
    res.zxError(error.message);
  }
});

// ==================== 管理员 - 用户列表 ====================
// GET /api/user/admin/list
router.get('/admin/list', zxAdminAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const size = parseInt(req.query.size) || 10;
    const offset = (page - 1) * size;
    const kw = req.query.kw || '';

    let whereClause = '';
    const params = [];
    if (kw) {
      whereClause = 'WHERE zx_username LIKE ? OR zx_email LIKE ? OR zx_nickname LIKE ?';
      const likeKw = `%${kw}%`;
      params.push(likeKw, likeKw, likeKw);
    }

    const [[countResult]] = await zxPool.query(`SELECT COUNT(*) as total FROM zx_users ${whereClause}`, params);
    const [users] = await zxPool.query(
      `SELECT zx_id, zx_username, zx_email, zx_nickname, zx_role, zx_created_at FROM zx_users ${whereClause} ORDER BY zx_id DESC LIMIT ? OFFSET ?`,
      [...params, size, offset]
    );

    res.zxSuccess({ total: countResult.total, list: users, page, size });
  } catch (error) {
    res.zxError(error.message);
  }
});

// ==================== 管理员 - 删除用户 ====================
// DELETE /api/user/admin/:id
router.delete('/admin/:id', zxAdminAuth, async (req, res) => {
  try {
    await zxPool.query('DELETE FROM zx_users WHERE zx_id = ?', [req.params.id]);
    res.zxSuccess(null, '删除成功');
  } catch (error) {
    res.zxError(error.message);
  }
});

module.exports = router;
