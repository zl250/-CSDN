-- 姓名：张雪 学号：24001010727 日期：2026-11-30
-- CSDN风格博客系统数据库初始化脚本

-- 创建数据库
CREATE DATABASE IF NOT EXISTS zx_csdn DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE zx_csdn;

-- ==================== 用户表 ====================
DROP TABLE IF EXISTS zx_users;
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- ==================== 分类表 ====================
DROP TABLE IF EXISTS zx_categories;
CREATE TABLE zx_categories (
  zx_id INT AUTO_INCREMENT PRIMARY KEY,
  zx_name VARCHAR(50) NOT NULL COMMENT '分类名称',
  zx_slug VARCHAR(50) NOT NULL UNIQUE COMMENT '分类标识',
  zx_description VARCHAR(500) COMMENT '分类描述',
  zx_icon VARCHAR(100) COMMENT '图标（iconfont class名）',
  zx_sort INT DEFAULT 0 COMMENT '排序',
  zx_created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='分类表';

-- ==================== 文章表 ====================
DROP TABLE IF EXISTS zx_articles;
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='文章表';

-- ==================== 评论表 ====================
DROP TABLE IF EXISTS zx_comments;
CREATE TABLE zx_comments (
  zx_id INT AUTO_INCREMENT PRIMARY KEY,
  zx_article_id INT NOT NULL COMMENT '文章ID',
  zx_user_id INT NOT NULL COMMENT '评论用户ID',
  zx_content VARCHAR(1000) NOT NULL COMMENT '评论内容',
  zx_parent_id INT DEFAULT 0 COMMENT '父评论ID（0表示顶级）',
  zx_reply_to_user_id INT COMMENT '回复的用户ID',
  zx_created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_article (zx_article_id),
  INDEX idx_user (zx_user_id),
  FOREIGN KEY (zx_article_id) REFERENCES zx_articles(zx_id) ON DELETE CASCADE,
  FOREIGN KEY (zx_user_id) REFERENCES zx_users(zx_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='评论表';

-- ==================== 测试数据 ====================

-- 分类数据
INSERT INTO zx_categories (zx_name, zx_slug, zx_description, zx_icon, zx_sort) VALUES
('前端开发', 'frontend', 'HTML/CSS/JavaScript/Vue/React', 'icon-code', 1),
('后端开发', 'backend', 'Java/Python/Node.js/Go', 'icon-server', 2),
('人工智能', 'ai', '机器学习/深度学习/大模型', 'icon-brain', 3),
('移动开发', 'mobile', 'Android/iOS/Flutter', 'icon-mobile', 4),
('数据库', 'database', 'MySQL/Redis/MongoDB', 'icon-database', 5),
('操作系统', 'os', 'Linux/Windows/Mac', 'icon-terminal', 6),
('网络安全', 'security', '网络攻防/密码学/安全工具', 'icon-shield', 7),
('技术杂谈', 'misc', '技术生活/学习笔记', 'icon-chat', 8);

-- 管理员用户（密码: admin123）
INSERT INTO zx_users (zx_username, zx_password, zx_email, zx_nickname, zx_bio, zx_role) VALUES
('admin', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'admin@zx.com', '管理员', '本站管理员账号', 'admin'),
('zhangxue', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'zhangxue@zx.com', '张雪', '前端开发者，热爱编程', 'user');

-- 文章测试数据
INSERT INTO zx_articles (zx_title, zx_summary, zx_content, zx_category_id, zx_author_id, zx_tags, zx_views, zx_status, zx_is_top) VALUES
('HTML5 新特性详解 - 2025 最全总结', 'HTML5 带来了哪些革命性的变化？本文从语义化标签、Canvas、WebStorage 等方面全面梳理 HTML5 的核心新特性，帮助你快速掌握现代 Web 开发的基础。', '<h2>一、语义化标签</h2><p>HTML5 引入了大量语义化标签，让页面结构更加清晰...</p><h2>二、Canvas 绘图</h2><p>Canvas 提供了强大的 2D 绘图能力...</p><h2>三、Web Storage</h2><p>localStorage 和 sessionStorage 取代了传统的 Cookie 存储...</p><h2>四、总结</h2><p>HTML5 是现代 Web 开发的基石，值得每一位前端开发者深入学习。</p>', 1, 1, 'HTML5,前端,语义化', 3280, 'published', 1),
('CSS3 Flexbox 布局完全指南', 'Flexbox 是现代 CSS 布局的核心方案。本文用大量实例讲解 flex 容器和子元素的所有属性，让你彻底告别 float 布局的困扰。', '<h2>Flexbox 基础概念</h2><p>Flexbox 是一维布局模型...</p><h2>容器属性详解</h2><p>justify-content、align-items、flex-direction...</p><h2>子元素属性详解</h2><p>flex-grow、flex-shrink、flex-basis...</p><h2>实战案例</h2><p>水平垂直居中、导航栏、卡片列表...</p>', 1, 1, 'CSS3,Flexbox,布局', 2560, 'published', 0),
('JavaScript ES6+ 新特性速查表', '从 ES6 到 ES2024，JavaScript 每年都在进化。本文整理了最重要的新特性，包含 let/const、箭头函数、Promise、async/await、解构赋值、模块化等。', '<h2>ES6 核心特性</h2><p>let/const、箭头函数、模板字符串、解构赋值、默认参数、扩展运算符、Promise、类、模块化...</p><h2>ES7-ES10</h2><p>async/await、Object.entries、Object.values、nullish coalescing...</p><h2>ES2020-ES2024</h2><p>可选链、Promise.allSettled、Top-level await...</p>', 1, 2, 'JavaScript,ES6,ESNext', 4120, 'published', 1),
('Node.js Express 从入门到实战', 'Express 是 Node.js 最流行的 Web 框架。本文带你从安装配置到构建完整的 RESTful API 后端，包含路由、中间件、数据库连接等核心知识点。', '<h2>Express 简介</h2><p>Express 是一个快速、灵活的 Node.js Web 应用框架...</p><h2>安装与配置</h2><p>npm install express...</p><h2>路由系统</h2><p>app.get、app.post、app.put、app.delete...</p><h2>中间件</h2><p>cors、jsonwebtoken、multer...</p><h2>实战项目</h2><p>构建博客 API...</p>', 2, 1, 'Node.js,Express,后端', 1890, 'published', 0),
('MySQL 索引优化实战技巧', '为什么你的 SQL 查询慢？90% 的情况是索引没建好。本文用真实案例讲解索引原理、B+树、聚簇索引、覆盖索引，以及常见的索引失效场景。', '<h2>索引基础</h2><p>B+树结构、聚簇索引 vs 非聚簇索引...</p><h2>索引优化原则</h2><p>最左前缀、覆盖索引、联合索引...</p><h2>索引失效场景</h2><p>函数运算、隐式类型转换、LIKE 左模糊...</p><h2>EXPLAIN 分析</h2><p>用 EXPLAIN 命令分析查询计划...</p>', 5, 1, 'MySQL,数据库,索引优化', 2150, 'published', 0),
('大模型 API 调用实战 - 使用 Node.js', '想接入 AI 大模型？本文教你用 Node.js 封装阿里云/火山引擎/七牛网等平台的大模型 API，实现智能问答、文章摘要等功能。', '<h2>为什么接大模型？</h2><p>提升用户体验，实现智能化功能...</p><h2>选择平台</h2><p>阿里云百炼、火山引擎方舟、七牛云...</p><h2>API 封装</h2><p>统一接口，支持流式响应...</p><h2>安全注意事项</h2><p>密钥保护、前端直连的安全隐患...</p>', 3, 2, 'AI,大模型,API', 5680, 'published', 1),
('Git 工作流最佳实践', 'Git 不仅是版本控制工具，更是团队协作的基石。本文介绍 Git Flow、GitHub Flow 等主流工作流，以及 commit message 规范、分支管理技巧。', '<h2>Git 基础</h2><p>git init、git add、git commit、git push...</p><h2>Commit Message 规范</h2><p>feat、fix、docs、style、refactor...</p><h2>分支管理</h2><p>main、develop、feature、hotfix...</p><h2>实战案例</h2><p>多人协作的完整流程...</p>', 2, 1, 'Git,版本控制,协作', 1420, 'published', 0),
('Canvas 粒子动画效果实现', '想给页面添加炫酷的动态背景？用 Canvas + requestAnimationFrame 实现粒子动画，鼠标互动效果代码详解。', '<h2>Canvas 基础</h2><p>getContext、绘图 API...</p><h2>粒子系统</h2><p>粒子类、运动逻辑、碰撞检测...</p><h2>鼠标交互</h2><p>监听 mousemove 事件...</p><h2>性能优化</h2><p>requestAnimationFrame、离屏 Canvas...</p>', 1, 2, 'Canvas,动画,前端效果', 3890, 'published', 0),
('使用 fetch 实现前后端数据交互', 'fetch API 是现代浏览器的标准网络请求方式。本文讲解 fetch 的基本用法、错误处理、async/await 封装、以及如何处理跨域和 token 鉴权。', '<h2>fetch 基础用法</h2><p>GET、POST、请求头、请求体...</p><h2>错误处理</h2><p>fetch 默认不抛出 HTTP 错误...</p><h2>封装统一请求</h2><p>async/await + 拦截器...</p><h2>跨域与鉴权</h2><p>CORS 配置、Bearer Token...</p>', 1, 1, 'fetch,AJAX,前后端交互', 1780, 'published', 0),
('个人博客从 0 到 1 完整搭建指南', '从域名、服务器、前端后端选型到部署上线，一篇文章带你走完搭建个人博客的完整流程。适合想打造自己技术品牌的开发者。', '<h2>技术选型</h2><p>前端：HTML+CSS+原生JS vs Vue/React...</p><h2>后端选型</h2><p>Node.js Express vs Python Flask...</p><h2>数据库</h2><p>MySQL vs MongoDB...</p><h2>部署上线</h2><p>GitHub Pages vs 云服务器...</p><h2>持续运营</h2><p>SEO、统计、评论...</p>', 2, 2, '博客,建站,全栈', 6780, 'published', 1);

-- 评论测试数据
INSERT INTO zx_comments (zx_article_id, zx_user_id, zx_content, zx_parent_id) VALUES
(1, 2, '写得很详细，收藏了！', 0),
(1, 1, '感谢分享！', 0),
(2, 2, 'Flexbox 真的比 float 好用太多了', 0),
(3, 1, 'ES6 确实让代码简洁了很多', 0),
(4, 2, 'Express 是真的很灵活', 0),
(6, 1, '正在接入大模型，这篇文章来得太及时了！', 0),
(10, 2, '终于有时间搭自己的博客了', 0);

-- 更新文章评论数
UPDATE zx_articles a SET a.zx_comments_count = (SELECT COUNT(*) FROM zx_comments c WHERE c.zx_article_id = a.zx_id);
