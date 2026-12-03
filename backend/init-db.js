// 姓名：张雪 学号：24001010727 日期：2026-11-30
// 数据库初始化脚本 - 运行此脚本自动建库建表并插入测试数据
// 用法：node init-db.js

const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const ZX_MYSQL_CONFIG = {
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: 'zx060225',
  allowPublicKeyRetrieval: true,
  ssl: false
};

async function zxInitDatabase() {
  let connection;
  try {
    console.log('========================================');
    console.log('  张雪的CSDN大项目 - 数据库初始化');
    console.log('========================================');

    // 1. 连接 MySQL（不指定数据库）
    console.log('\n[1/5] 连接 MySQL...');
    connection = await mysql.createConnection(ZX_MYSQL_CONFIG);
    console.log('✓ MySQL 连接成功');

    // 2. 创建数据库
    console.log('\n[2/5] 创建数据库 zx_csdn...');
    await connection.query(
      'CREATE DATABASE IF NOT EXISTS zx_csdn DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
    );
    await connection.query('USE zx_csdn');
    console.log('✓ 数据库创建成功');

    // 3. 创建表
    console.log('\n[3/5] 创建数据表...');

    // 用户表
    await connection.query('DROP TABLE IF EXISTS zx_comments');
    await connection.query('DROP TABLE IF EXISTS zx_articles');
    await connection.query('DROP TABLE IF EXISTS zx_categories');
    await connection.query('DROP TABLE IF EXISTS zx_users');

    await connection.query(`
      CREATE TABLE zx_users (
        zx_id INT AUTO_INCREMENT PRIMARY KEY,
        zx_username VARCHAR(50) NOT NULL UNIQUE COMMENT '用户名',
        zx_password VARCHAR(255) NOT NULL COMMENT '密码（加密存储）',
        zx_email VARCHAR(100) NOT NULL UNIQUE COMMENT '邮箱',
        zx_nickname VARCHAR(50) COMMENT '昵称',
        zx_avatar VARCHAR(255) COMMENT '头像URL',
        zx_bio VARCHAR(500) COMMENT '个人简介',
        zx_role ENUM('user', 'admin') DEFAULT 'user' COMMENT '角色',
        zx_created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        zx_updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表'
    `);
    console.log('  ✓ zx_users');

    await connection.query(`
      CREATE TABLE zx_categories (
        zx_id INT AUTO_INCREMENT PRIMARY KEY,
        zx_name VARCHAR(50) NOT NULL COMMENT '分类名称',
        zx_slug VARCHAR(50) NOT NULL UNIQUE COMMENT '分类标识',
        zx_description VARCHAR(500) COMMENT '分类描述',
        zx_icon VARCHAR(100) COMMENT '图标',
        zx_sort INT DEFAULT 0 COMMENT '排序',
        zx_created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='分类表'
    `);
    console.log('  ✓ zx_categories');

    await connection.query(`
      CREATE TABLE zx_articles (
        zx_id INT AUTO_INCREMENT PRIMARY KEY,
        zx_title VARCHAR(200) NOT NULL COMMENT '文章标题',
        zx_summary VARCHAR(500) COMMENT '文章摘要',
        zx_content LONGTEXT NOT NULL COMMENT '文章内容',
        zx_cover VARCHAR(255) COMMENT '封面图片',
        zx_category_id INT COMMENT '分类ID',
        zx_author_id INT NOT NULL COMMENT '作者ID',
        zx_tags VARCHAR(500) COMMENT '标签（逗号分隔）',
        zx_views INT DEFAULT 0 COMMENT '浏览量',
        zx_likes INT DEFAULT 0 COMMENT '点赞数',
        zx_comments_count INT DEFAULT 0 COMMENT '评论数',
        zx_status ENUM('draft', 'published') DEFAULT 'published' COMMENT '状态',
        zx_is_top TINYINT DEFAULT 0 COMMENT '是否置顶',
        zx_created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        zx_updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_category (zx_category_id),
        INDEX idx_author (zx_author_id),
        INDEX idx_status (zx_status),
        INDEX idx_created (zx_created_at),
        FOREIGN KEY (zx_category_id) REFERENCES zx_categories(zx_id) ON DELETE SET NULL,
        FOREIGN KEY (zx_author_id) REFERENCES zx_users(zx_id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='文章表'
    `);
    console.log('  ✓ zx_articles');

    await connection.query(`
      CREATE TABLE zx_comments (
        zx_id INT AUTO_INCREMENT PRIMARY KEY,
        zx_article_id INT NOT NULL COMMENT '文章ID',
        zx_user_id INT NOT NULL COMMENT '评论用户ID',
        zx_content VARCHAR(1000) NOT NULL COMMENT '评论内容',
        zx_parent_id INT DEFAULT 0 COMMENT '父评论ID',
        zx_created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_article (zx_article_id),
        INDEX idx_user (zx_user_id),
        FOREIGN KEY (zx_article_id) REFERENCES zx_articles(zx_id) ON DELETE CASCADE,
        FOREIGN KEY (zx_user_id) REFERENCES zx_users(zx_id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='评论表'
    `);
    console.log('  ✓ zx_comments');

    // 4. 插入测试数据
    console.log('\n[4/5] 插入测试数据...');

    // 分类
    const categories = [
      ['前端开发', 'frontend', 'HTML/CSS/JavaScript/Vue/React', 'icon-code', 1],
      ['后端开发', 'backend', 'Java/Python/Node.js/Go', 'icon-server', 2],
      ['人工智能', 'ai', '机器学习/深度学习/大模型', 'icon-brain', 3],
      ['移动开发', 'mobile', 'Android/iOS/Flutter', 'icon-mobile', 4],
      ['数据库', 'database', 'MySQL/Redis/MongoDB', 'icon-database', 5],
      ['操作系统', 'os', 'Linux/Windows/Mac', 'icon-terminal', 6],
      ['网络安全', 'security', '网络攻防/密码学/安全工具', 'icon-shield', 7],
      ['技术杂谈', 'misc', '技术生活/学习笔记', 'icon-chat', 8]
    ];
    for (const cat of categories) {
      await connection.query(
        'INSERT INTO zx_categories (zx_name, zx_slug, zx_description, zx_icon, zx_sort) VALUES (?, ?, ?, ?, ?)',
        cat
      );
    }
    console.log('  ✓ 分类数据 (' + categories.length + ' 条)');

    // 用户（密码都是 admin123，bcrypt hash）
    const zx_adminPwd = await bcrypt.hash('admin123', 10);
    const zx_userPwd = await bcrypt.hash('123456', 10);
    await connection.query(
      'INSERT INTO zx_users (zx_username, zx_password, zx_email, zx_nickname, zx_bio, zx_role) VALUES (?, ?, ?, ?, ?, ?)',
      ['admin', zx_adminPwd, 'admin@zx.com', '管理员', '本站管理员账号', 'admin']
    );
    await connection.query(
      'INSERT INTO zx_users (zx_username, zx_password, zx_email, zx_nickname, zx_bio, zx_role) VALUES (?, ?, ?, ?, ?, ?)',
      ['zhangxue', zx_userPwd, 'zhangxue@zx.com', '张雪', '前端开发者，热爱编程', 'user']
    );
    console.log('  ✓ 用户数据 (2 个)');

    // 文章
    const articles = [
      ['HTML5 新特性详解 - 2025 最全总结', 'HTML5 带来了哪些革命性的变化？本文从语义化标签、Canvas、WebStorage 等方面全面梳理 HTML5 的核心新特性。', '<h2>一、语义化标签</h2><p>HTML5 引入了大量语义化标签，让页面结构更加清晰。header、nav、main、section、article、footer 等标签让搜索引擎和辅助技术能更好理解页面结构。</p><h2>二、Canvas 绘图</h2><p>Canvas 提供了强大的 2D 绘图能力，可以实现粒子动画、游戏画面、数据可视化等复杂效果。配合 requestAnimationFrame 实现流畅的 60fps 动画。</p><h2>三、Web Storage</h2><p>localStorage 和 sessionStorage 取代了传统的 Cookie 存储，提供更大的存储容量和更好的 API 设计。</p><h2>四、总结</h2><p>HTML5 是现代 Web 开发的基石，值得每一位前端开发者深入学习。</p>', 1, 1, 'HTML5,前端,语义化', 3280, 'published', 1],
      ['CSS3 Flexbox 布局完全指南', 'Flexbox 是现代 CSS 布局的核心方案。本文用大量实例讲解 flex 容器和子元素的所有属性。', '<h2>Flexbox 基础</h2><p>Flexbox 是一维布局模型，擅长处理行或列方向的布局。</p><h2>容器属性</h2><p>justify-content、align-items、flex-direction、flex-wrap...</p><h2>子元素属性</h2><p>flex-grow、flex-shrink、flex-basis、align-self...</p><h2>实战案例</h2><p>水平垂直居中、导航栏、卡片列表、响应式布局...</p>', 1, 1, 'CSS3,Flexbox,布局', 2560, 'published', 0],
      ['JavaScript ES6+ 新特性速查表', '从 ES6 到 ES2024，JavaScript 每年都在进化。本文整理了最重要的新特性。', '<h2>ES6 核心特性</h2><p>let/const、箭头函数、模板字符串、解构赋值、默认参数、扩展运算符、Promise、类、模块化 import/export...</p><h2>ES7-ES10</h2><p>async/await、Object.entries、Object.values、nullish coalescing operator...</p><h2>ES2020-ES2024</h2><p>可选链 ?.、Promise.allSettled、Top-level await、Array.at()、Object.hasOwn()</p>', 1, 2, 'JavaScript,ES6,ESNext', 4120, 'published', 1],
      ['Node.js Express 从入门到实战', 'Express 是 Node.js 最流行的 Web 框架。本文带你从安装配置到构建完整的 RESTful API 后端。', '<h2>Express 简介</h2><p>Express 是一个快速、灵活的 Node.js Web 应用框架，拥有非常丰富的中间件生态。</p><h2>安装与配置</h2><p>npm install express cors jsonwebtoken mysql2...</p><h2>路由系统</h2><p>app.get、app.post、app.put、app.delete，以及 Router 模块化。</p><h2>中间件详解</h2><p>cors 跨域、jsonwebtoken 鉴权、multer 文件上传...</p><h2>实战博客项目</h2><p>从零搭建博客后端 API，包含用户、文章、分类、评论完整 CRUD。</p>', 2, 1, 'Node.js,Express,后端', 1890, 'published', 0],
      ['MySQL 索引优化实战技巧', '为什么你的 SQL 查询慢？90% 的情况是索引没建好。本文用真实案例讲解索引原理和优化方法。', '<h2>索引基础</h2><p>B+树结构、聚簇索引 vs 非聚簇索引的区别。</p><h2>索引优化原则</h2><p>最左前缀原则、覆盖索引、联合索引的正确使用。</p><h2>索引失效场景</h2><p>函数运算、隐式类型转换、LIKE 左模糊、OR 条件...</p><h2>EXPLAIN 分析</h2><p>用 EXPLAIN 命令分析查询计划，找出性能瓶颈。</p>', 5, 1, 'MySQL,数据库,索引优化', 2150, 'published', 0],
      ['大模型 API 调用实战 - Node.js 实现', '想接入 AI 大模型？本文教你封装大模型 API，实现智能问答、文章摘要等功能。', '<h2>为什么接大模型？</h2><p>提升用户体验，实现智能化功能：智能客服、文章摘要、代码生成、内容推荐...</p><h2>选择合适的平台</h2><p>阿里云百炼、火山引擎方舟、七牛云、腾讯云混元，各平台都有免费额度。</p><h2>API 封装实现</h2><p>统一接口设计，支持流式响应，错误重试机制。</p><h2>安全注意事项</h2><p>密钥保护（不要放前端）、前端直连的安全隐患、计费控制。</p>', 3, 2, 'AI,大模型,API', 5680, 'published', 1],
      ['Git 工作流最佳实践', 'Git 不仅是版本控制工具，更是团队协作的基石。本文介绍主流工作流和 commit 规范。', '<h2>Git 基础</h2><p>git init、git add、git commit、git push、git pull...</p><h2>Commit Message 规范</h2><p>feat、fix、docs、style、refactor、chore 前缀，让提交历史一目了然。</p><h2>分支管理策略</h2><p>Git Flow、GitHub Flow、Trunk-Based Development...</p><h2>实战案例</h2><p>多人协作的完整流程：从 feature 分支到 PR 合并。</p>', 2, 1, 'Git,版本控制,协作', 1420, 'published', 0],
      ['Canvas 粒子动画效果实现', '用 Canvas + requestAnimationFrame 实现炫酷的粒子动画背景。', '<h2>Canvas 基础</h2><p>getContext("2d")、绘图 API、离屏 Canvas...</p><h2>粒子系统设计</h2><p>粒子类、运动逻辑、碰撞检测、边界处理...</p><h2>鼠标交互效果</h2><p>监听 mousemove，粒子跟随鼠标聚合...</p><h2>性能优化技巧</h2><p>requestAnimationFrame、脏矩形、Web Worker...</p>', 1, 2, 'Canvas,动画,前端效果', 3890, 'published', 0],
      ['使用 fetch 实现前后端数据交互', 'fetch API 是现代浏览器的标准网络请求方式。本文讲解封装和鉴权。', '<h2>fetch 基础用法</h2><p>GET、POST、请求头、JSON Body...</p><h2>错误处理陷阱</h2><p>fetch 默认不抛出 HTTP 错误，需要手动检查 response.ok。</p><h2>统一请求封装</h2><p>async/await + 请求拦截器 + 响应拦截器。</p><h2>跨域与鉴权</h2><p>后端 CORS 配置、Bearer Token 传递、401 统一跳转。</p>', 1, 1, 'fetch,AJAX,前后端交互', 1780, 'published', 0],
      ['个人博客从 0 到 1 完整搭建指南', '从技术选型到部署上线，一篇文章带你走完搭建个人博客的完整流程。', '<h2>技术选型</h2><p>前端：HTML+CSS+原生JS 足够轻量<br>后端：Node.js Express + MySQL<br>部署：本地开发 + 线上云服务器</p><h2>核心功能设计</h2><p>文章系统、分类标签、评论功能、用户系统...</p><h2>数据库设计</h2><p>users、articles、categories、comments 四表结构。</p><h2>部署上线</h2><p>GitHub + 云服务器 + Nginx 反向代理。</p><h2>运营建议</h2><p>持续写作、SEO 优化、社区互动。</p>', 2, 2, '博客,建站,全栈', 6780, 'published', 1]
    ];
    for (const art of articles) {
      await connection.query(
        `INSERT INTO zx_articles (zx_title, zx_summary, zx_content, zx_category_id, zx_author_id, zx_tags, zx_views, zx_status, zx_is_top)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        art
      );
    }
    console.log('  ✓ 文章数据 (' + articles.length + ' 篇)');

    // 评论
    const comments = [
      [1, 2, '写得很详细，收藏了！', 0],
      [1, 1, '感谢分享这些基础知识！', 0],
      [2, 2, 'Flexbox 真的比 float 好用太多了', 0],
      [3, 1, 'ES6 确实让代码简洁了很多', 0],
      [4, 2, 'Express 是真的很灵活', 0],
      [6, 1, '正在接入大模型，这篇来得太及时了！', 0],
      [10, 2, '终于有时间搭自己的博客了', 0]
    ];
    for (const c of comments) {
      await connection.query(
        'INSERT INTO zx_comments (zx_article_id, zx_user_id, zx_content, zx_parent_id) VALUES (?, ?, ?, ?)',
        c
      );
    }
    console.log('  ✓ 评论数据 (' + comments.length + ' 条)');

    // 更新评论数
    await connection.query(
      'UPDATE zx_articles a SET a.zx_comments_count = (SELECT COUNT(*) FROM zx_comments c WHERE c.zx_article_id = a.zx_id)'
    );

    console.log('\n[5/5] ✓ 数据库初始化完成！');
    console.log('\n========================================');
    console.log('  默认账号：');
    console.log('  管理员：admin    / admin123');
    console.log('  普通用户：zhangxue / 123456');
    console.log('========================================');

  } catch (error) {
    console.error('初始化失败:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

zxInitDatabase();
