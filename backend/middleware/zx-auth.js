// 姓名：张雪 学号：24001010727 日期：2026-11-30
// JWT 鉴权中间件

const jwt = require('jsonwebtoken');

const ZX_JWT_SECRET = 'zhangxue_csdn_project_secret_key_2026';
const ZX_JWT_EXPIRES = '7d';

// 生成 Token
function zxGenerateToken(payload) {
  return jwt.sign(payload, ZX_JWT_SECRET, { expiresIn: ZX_JWT_EXPIRES });
}

// 鉴权中间件 - 用户级别
function zxAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.zxError('请先登录', 401);
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, ZX_JWT_SECRET);
    req.zxUser = decoded;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.zxError('登录已过期，请重新登录', 401);
    }
    return res.zxError('无效的 token', 401);
  }
}

// 鉴权中间件 - 管理员级别
function zxAdminAuth(req, res, next) {
  zxAuth(req, res, () => {
    if (req.zxUser && req.zxUser.zx_role === 'admin') {
      next();
    } else {
      res.zxError('需要管理员权限', 403);
    }
  });
}

module.exports = { zxGenerateToken, zxAuth, zxAdminAuth, ZX_JWT_SECRET };
