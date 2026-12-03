// 姓名：张雪 学号：24001010727 日期：2026-11-30
// 后端服务器入口文件

const express = require('express');
const cors = require('cors');
const path = require('path');
const { zxTestConnection } = require('./config/db');

// 导入路由
const zxUserRoutes = require('./routes/zx-users');
const zxArticleRoutes = require('./routes/zx-articles');
const zxCategoryRoutes = require('./routes/zx-categories');
const zxCommentRoutes = require('./routes/zx-comments');
const zxAiRoutes = require('./routes/zx-ai');

const app = express();
const PORT = 3000;

// 中间件
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// 静态文件服务（前端）
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// 统一响应格式工具
app.use((req, res, next) => {
  res.zxSuccess = (data, message = 'ok') => {
    res.json({ code: 0, message, data });
  };
  res.zxError = (message = '错误', code = 500, data = null) => {
    res.json({ code, message, data });
  };
  next();
});

// 路由
app.use('/api/user', zxUserRoutes);
app.use('/api/articles', zxArticleRoutes);
app.use('/api/categories', zxCategoryRoutes);
app.use('/api/comments', zxCommentRoutes);
app.use('/api/ai', zxAiRoutes);

// 健康检查
app.get('/api/health', (req, res) => {
  res.zxSuccess({ status: 'ok', timestamp: new Date().toISOString() });
});

// 404 处理
app.use((req, res) => {
  res.zxError('接口不存在', 404);
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error('服务器错误:', err);
  res.zxError('服务器内部错误: ' + err.message, 500);
});

// 启动服务器
zxTestConnection().then(() => {
  app.listen(PORT, () => {
    console.log(`========================================`);
    console.log(`  张雪的CSDN大项目 - 后端服务已启动`);
    console.log(`  姓名：张雪`);
    console.log(`  后端 API: http://localhost:${PORT}/api`);
    console.log(`  前端页面: http://localhost:${PORT}/`);
    console.log(`========================================`);
  });
});
