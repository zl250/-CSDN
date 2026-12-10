-- MySQL dump 10.13  Distrib 8.0.30, for Win64 (x86_64)
--
-- Host: localhost    Database: zx_csdn
-- ------------------------------------------------------
-- Server version	8.0.30

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `zx_csdn`
--

/*!40000 DROP DATABASE IF EXISTS `zx_csdn`*/;

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `zx_csdn` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `zx_csdn`;

--
-- Table structure for table `zx_articles`
--

DROP TABLE IF EXISTS `zx_articles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `zx_articles` (
  `zx_id` int NOT NULL AUTO_INCREMENT,
  `zx_title` varchar(200) NOT NULL COMMENT '文章标题',
  `zx_summary` varchar(500) DEFAULT NULL COMMENT '文章摘要',
  `zx_content` longtext NOT NULL COMMENT '文章内容',
  `zx_cover` varchar(255) DEFAULT NULL COMMENT '封面图片',
  `zx_category_id` int DEFAULT NULL COMMENT '分类ID',
  `zx_author_id` int NOT NULL COMMENT '作者ID',
  `zx_tags` varchar(500) DEFAULT NULL COMMENT '标签（逗号分隔）',
  `zx_views` int DEFAULT '0' COMMENT '浏览量',
  `zx_likes` int DEFAULT '0' COMMENT '点赞数',
  `zx_comments_count` int DEFAULT '0' COMMENT '评论数',
  `zx_status` enum('draft','published') DEFAULT 'published' COMMENT '状态',
  `zx_is_top` tinyint DEFAULT '0' COMMENT '是否置顶',
  `zx_created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `zx_updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`zx_id`),
  KEY `idx_category` (`zx_category_id`),
  KEY `idx_author` (`zx_author_id`),
  KEY `idx_status` (`zx_status`),
  KEY `idx_created` (`zx_created_at`),
  CONSTRAINT `zx_articles_ibfk_1` FOREIGN KEY (`zx_category_id`) REFERENCES `zx_categories` (`zx_id`) ON DELETE SET NULL,
  CONSTRAINT `zx_articles_ibfk_2` FOREIGN KEY (`zx_author_id`) REFERENCES `zx_users` (`zx_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='文章表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `zx_articles`
--

LOCK TABLES `zx_articles` WRITE;
/*!40000 ALTER TABLE `zx_articles` DISABLE KEYS */;
INSERT INTO `zx_articles` (`zx_id`, `zx_title`, `zx_summary`, `zx_content`, `zx_cover`, `zx_category_id`, `zx_author_id`, `zx_tags`, `zx_views`, `zx_likes`, `zx_comments_count`, `zx_status`, `zx_is_top`, `zx_created_at`, `zx_updated_at`) VALUES (1,'HTML5 新特性详解 - 2025 最全总结','HTML5 带来了哪些革命性的变化？本文从语义化标签、Canvas、WebStorage 等方面全面梳理 HTML5 的核心新特性。','<h2>一、语义化标签</h2><p>HTML5 引入了大量语义化标签，让页面结构更加清晰。header、nav、main、section、article、footer 等标签让搜索引擎和辅助技术能更好理解页面结构。</p><h2>二、Canvas 绘图</h2><p>Canvas 提供了强大的 2D 绘图能力，可以实现粒子动画、游戏画面、数据可视化等复杂效果。配合 requestAnimationFrame 实现流畅的 60fps 动画。</p><h2>三、Web Storage</h2><p>localStorage 和 sessionStorage 取代了传统的 Cookie 存储，提供更大的存储容量和更好的 API 设计。</p><h2>四、总结</h2><p>HTML5 是现代 Web 开发的基石，值得每一位前端开发者深入学习。</p>','/images/covers/frontend.jpg',1,1,'HTML5,前端,语义化',3280,0,2,'published',1,'2026-12-07 06:58:48','2026-12-07 06:58:48'),(2,'CSS3 Flexbox 布局完全指南','Flexbox 是现代 CSS 布局的核心方案。本文用大量实例讲解 flex 容器和子元素的所有属性。','<h2>Flexbox 基础</h2><p>Flexbox 是一维布局模型，擅长处理行或列方向的布局。</p><h2>容器属性</h2><p>justify-content、align-items、flex-direction、flex-wrap...</p><h2>子元素属性</h2><p>flex-grow、flex-shrink、flex-basis、align-self...</p><h2>实战案例</h2><p>水平垂直居中、导航栏、卡片列表、响应式布局...</p>','/images/covers/frontend.jpg',1,1,'CSS3,Flexbox,布局',2560,0,1,'published',0,'2026-12-07 06:58:48','2026-12-07 06:58:48'),(3,'JavaScript ES6+ 新特性速查表','从 ES6 到 ES2024，JavaScript 每年都在进化。本文整理了最重要的新特性。','<h2>ES6 核心特性</h2><p>let/const、箭头函数、模板字符串、解构赋值、默认参数、扩展运算符、Promise、类、模块化 import/export...</p><h2>ES7-ES10</h2><p>async/await、Object.entries、Object.values、nullish coalescing operator...</p><h2>ES2020-ES2024</h2><p>可选链 ?.、Promise.allSettled、Top-level await、Array.at()、Object.hasOwn()</p>','/images/covers/frontend.jpg',1,2,'JavaScript,ES6,ESNext',4120,0,1,'published',1,'2026-12-07 06:58:48','2026-12-07 06:58:48'),(4,'Node.js Express 从入门到实战','Express 是 Node.js 最流行的 Web 框架。本文带你从安装配置到构建完整的 RESTful API 后端。','<h2>Express 简介</h2><p>Express 是一个快速、灵活的 Node.js Web 应用框架，拥有非常丰富的中间件生态。</p><h2>安装与配置</h2><p>npm install express cors jsonwebtoken mysql2...</p><h2>路由系统</h2><p>app.get、app.post、app.put、app.delete，以及 Router 模块化。</p><h2>中间件详解</h2><p>cors 跨域、jsonwebtoken 鉴权、multer 文件上传...</p><h2>实战博客项目</h2><p>从零搭建博客后端 API，包含用户、文章、分类、评论完整 CRUD。</p>','/images/covers/backend.jpg',2,1,'Node.js,Express,后端',1890,0,1,'published',0,'2026-12-07 06:58:48','2026-12-07 06:58:48'),(5,'MySQL 索引优化实战技巧','为什么你的 SQL 查询慢？90% 的情况是索引没建好。本文用真实案例讲解索引原理和优化方法。','<h2>索引基础</h2><p>B+树结构、聚簇索引 vs 非聚簇索引的区别。</p><h2>索引优化原则</h2><p>最左前缀原则、覆盖索引、联合索引的正确使用。</p><h2>索引失效场景</h2><p>函数运算、隐式类型转换、LIKE 左模糊、OR 条件...</p><h2>EXPLAIN 分析</h2><p>用 EXPLAIN 命令分析查询计划，找出性能瓶颈。</p>','/images/covers/database.jpg',5,1,'MySQL,数据库,索引优化',2150,0,0,'published',0,'2026-12-07 06:58:48','2026-12-07 06:58:48'),(6,'大模型 API 调用实战 - Node.js 实现','想接入 AI 大模型？本文教你封装大模型 API，实现智能问答、文章摘要等功能。','<h2>为什么接大模型？</h2><p>提升用户体验，实现智能化功能：智能客服、文章摘要、代码生成、内容推荐...</p><h2>选择合适的平台</h2><p>阿里云百炼、火山引擎方舟、七牛云、腾讯云混元，各平台都有免费额度。</p><h2>API 封装实现</h2><p>统一接口设计，支持流式响应，错误重试机制。</p><h2>安全注意事项</h2><p>密钥保护（不要放前端）、前端直连的安全隐患、计费控制。</p>','/images/covers/ai.jpg',3,2,'AI,大模型,API',5682,0,1,'published',1,'2026-12-07 06:58:48','2026-12-10 05:40:17'),(7,'Git 工作流最佳实践','Git 不仅是版本控制工具，更是团队协作的基石。本文介绍主流工作流和 commit 规范。','<h2>Git 基础</h2><p>git init、git add、git commit、git push、git pull...</p><h2>Commit Message 规范</h2><p>feat、fix、docs、style、refactor、chore 前缀，让提交历史一目了然。</p><h2>分支管理策略</h2><p>Git Flow、GitHub Flow、Trunk-Based Development...</p><h2>实战案例</h2><p>多人协作的完整流程：从 feature 分支到 PR 合并。</p>','/images/covers/backend.jpg',2,1,'Git,版本控制,协作',1420,0,0,'published',0,'2026-12-07 06:58:48','2026-12-07 06:58:48'),(8,'Canvas 粒子动画效果实现','用 Canvas + requestAnimationFrame 实现炫酷的粒子动画背景。','<h2>Canvas 基础</h2><p>getContext(\"2d\")、绘图 API、离屏 Canvas...</p><h2>粒子系统设计</h2><p>粒子类、运动逻辑、碰撞检测、边界处理...</p><h2>鼠标交互效果</h2><p>监听 mousemove，粒子跟随鼠标聚合...</p><h2>性能优化技巧</h2><p>requestAnimationFrame、脏矩形、Web Worker...</p>','/images/covers/frontend.jpg',1,2,'Canvas,动画,前端效果',3890,0,0,'published',0,'2026-12-07 06:58:48','2026-12-07 06:58:48'),(9,'使用 fetch 实现前后端数据交互','fetch API 是现代浏览器的标准网络请求方式。本文讲解封装和鉴权。','<h2>fetch 基础用法</h2><p>GET、POST、请求头、JSON Body...</p><h2>错误处理陷阱</h2><p>fetch 默认不抛出 HTTP 错误，需要手动检查 response.ok。</p><h2>统一请求封装</h2><p>async/await + 请求拦截器 + 响应拦截器。</p><h2>跨域与鉴权</h2><p>后端 CORS 配置、Bearer Token 传递、401 统一跳转。</p>','/images/covers/frontend.jpg',1,1,'fetch,AJAX,前后端交互',1780,0,0,'published',0,'2026-12-07 06:58:48','2026-12-07 06:58:48'),(10,'个人博客从 0 到 1 完整搭建指南','从技术选型到部署上线，一篇文章带你走完搭建个人博客的完整流程。','<h2>技术选型</h2><p>前端：HTML+CSS+原生JS 足够轻量<br>后端：Node.js Express + MySQL<br>部署：本地开发 + 线上云服务器</p><h2>核心功能设计</h2><p>文章系统、分类标签、评论功能、用户系统...</p><h2>数据库设计</h2><p>users、articles、categories、comments 四表结构。</p><h2>部署上线</h2><p>GitHub + 云服务器 + Nginx 反向代理。</p><h2>运营建议</h2><p>持续写作、SEO 优化、社区互动。</p>','/images/covers/backend.jpg',2,2,'博客,建站,全栈',6781,0,1,'published',1,'2026-12-07 06:58:48','2026-12-10 05:29:29'),(11,'Flutter 跨平台开发入门：一套代码跑双端','Flutter 用 Dart 语言和自绘引擎实现高性能跨平台开发。本文从环境搭建讲到第一个可交互页面。','<h2>为什么选择 Flutter</h2><p>一套代码同时构建 Android、iOS、Web 与桌面应用，自绘引擎保证多端 UI 一致，热重载让开发效率大幅提升。</p><h2>环境搭建</h2><p>安装 Flutter SDK，配置 Android Studio 与模拟器，运行 flutter doctor 检查环境完整性。</p><h2>第一个页面</h2><p>用 MaterialApp 与 Scaffold 搭建页面骨架，通过 StatefulWidget 管理状态，配合 ListView 渲染列表。</p><h2>布局与适配</h2><p>Row、Column、Stack 组合布局，MediaQuery 获取屏幕尺寸，实现不同分辨率下的自适应。</p><h2>总结</h2><p>Flutter 适合快速验证产品原型，也适合中小团队低成本覆盖多端。</p>','/images/covers/mobile.jpg',4,2,'Flutter,Dart,跨平台',1260,0,0,'published',0,'2026-12-07 06:58:48','2026-12-07 06:58:48'),(12,'Linux 常用命令速查与进程管理实战','把日常开发中最常用的 Linux 命令整理成速查表，并深入讲解进程查看、信号与后台任务管理。','<h2>文件与目录</h2><p>ls -al、cd、cp -r、mv、rm -rf、find、du -sh，配合通配符与管道完成批量操作。</p><h2>文本处理三剑客</h2><p>grep 精准匹配、sed 流式替换、awk 按列统计，三者组合能解决大多数日志分析需求。</p><h2>进程管理</h2><p>ps aux 查看全量进程，top 实时监控资源，kill -9 强制结束，nohup 让任务在退出终端后继续运行。</p><h2>权限与端口</h2><p>chmod 修改读写执行权限，chown 调整归属，ss -lntp 定位端口占用。</p><h2>实战建议</h2><p>把高频命令写成 alias 或脚本，能显著减少重复输入。</p>','/images/covers/os.jpg',6,1,'Linux,命令行,进程管理',1580,0,0,'published',0,'2026-12-07 06:58:48','2026-12-07 06:58:48'),(13,'XSS 与 CSRF 防御：前端开发者必知的安全实践','跨站脚本与跨站请求伪造是最常见的两类 Web 漏洞。本文用可复现的例子讲清原理与防御方案。','<h2>XSS 的原理</h2><p>攻击者把恶意脚本注入页面，用户浏览器执行后窃取 Cookie 或篡改页面内容。分为存储型、反射型与 DOM 型三类。</p><h2>XSS 防御</h2><p>输出时对用户内容做 HTML 转义，配合 Content-Security-Policy 限制脚本来源，Cookie 设置 HttpOnly 避免被脚本读取。</p><h2>CSRF 的原理</h2><p>攻击者诱导已登录用户访问恶意页面，借用户身份向目标站点发起请求，完成转账、改密等操作。</p><h2>CSRF 防御</h2><p>使用 CSRF Token 校验请求来源，敏感操作要求二次确认，SameSite Cookie 阻断跨站携带凭证。</p><h2>总结</h2><p>安全不是一次性工作，输入校验、输出转义、最小权限应贯穿开发全过程。</p>','/images/covers/security.jpg',7,1,'XSS,CSRF,Web安全',1890,0,0,'published',0,'2026-12-07 06:58:48','2026-12-07 06:58:48'),(14,'程序员如何高效阅读源码：从入口到核心链路','面对几十万行的开源项目，硬着头皮通读往往半途而废。本文分享一套可复用的源码阅读方法。','<h2>先跑起来</h2><p>克隆项目、安装依赖、跑通示例，观察实际输入输出，建立对项目行为的直觉。</p><h2>找到入口</h2><p>从 package.json 的 main、启动命令或示例代码入手，顺着调用链向下追，而不是从文件目录开始逐行读。</p><h2>画出主干</h2><p>只关注核心链路上的关键函数，用注释或思维导图记录调用关系，暂时跳过工具函数与边界处理。</p><h2>带着问题读</h2><p>围绕一个具体问题（比如路由如何匹配、请求如何鉴权）去读，比漫无目的浏览效率高得多。</p><h2>输出倒逼输入</h2><p>把理解写成笔记或画成时序图，讲不清楚的地方就是还没读懂的地方。</p>','/images/covers/misc.jpg',8,2,'源码阅读,学习方法,工程实践',981,0,0,'published',0,'2026-12-07 06:58:48','2026-12-10 05:39:42');
/*!40000 ALTER TABLE `zx_articles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `zx_categories`
--

DROP TABLE IF EXISTS `zx_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `zx_categories` (
  `zx_id` int NOT NULL AUTO_INCREMENT,
  `zx_name` varchar(50) NOT NULL COMMENT '分类名称',
  `zx_slug` varchar(50) NOT NULL COMMENT '分类标识',
  `zx_description` varchar(500) DEFAULT NULL COMMENT '分类描述',
  `zx_icon` varchar(100) DEFAULT NULL COMMENT '图标',
  `zx_sort` int DEFAULT '0' COMMENT '排序',
  `zx_created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`zx_id`),
  UNIQUE KEY `zx_slug` (`zx_slug`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='分类表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `zx_categories`
--

LOCK TABLES `zx_categories` WRITE;
/*!40000 ALTER TABLE `zx_categories` DISABLE KEYS */;
INSERT INTO `zx_categories` (`zx_id`, `zx_name`, `zx_slug`, `zx_description`, `zx_icon`, `zx_sort`, `zx_created_at`) VALUES (1,'前端开发','frontend','HTML/CSS/JavaScript/Vue/React','icon-code',1,'2026-12-07 06:58:48'),(2,'后端开发','backend','Java/Python/Node.js/Go','icon-server',2,'2026-12-07 06:58:48'),(3,'人工智能','ai','机器学习/深度学习/大模型','icon-brain',3,'2026-12-07 06:58:48'),(4,'移动开发','mobile','Android/iOS/Flutter','icon-mobile',4,'2026-12-07 06:58:48'),(5,'数据库','database','MySQL/Redis/MongoDB','icon-database',5,'2026-12-07 06:58:48'),(6,'操作系统','os','Linux/Windows/Mac','icon-terminal',6,'2026-12-07 06:58:48'),(7,'网络安全','security','网络攻防/密码学/安全工具','icon-shield',7,'2026-12-07 06:58:48'),(8,'技术杂谈','misc','技术生活/学习笔记','icon-chat',8,'2026-12-07 06:58:48');
/*!40000 ALTER TABLE `zx_categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `zx_comments`
--

DROP TABLE IF EXISTS `zx_comments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `zx_comments` (
  `zx_id` int NOT NULL AUTO_INCREMENT,
  `zx_article_id` int NOT NULL COMMENT '文章ID',
  `zx_user_id` int NOT NULL COMMENT '评论用户ID',
  `zx_content` varchar(1000) NOT NULL COMMENT '评论内容',
  `zx_parent_id` int DEFAULT '0' COMMENT '父评论ID',
  `zx_created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`zx_id`),
  KEY `idx_article` (`zx_article_id`),
  KEY `idx_user` (`zx_user_id`),
  CONSTRAINT `zx_comments_ibfk_1` FOREIGN KEY (`zx_article_id`) REFERENCES `zx_articles` (`zx_id`) ON DELETE CASCADE,
  CONSTRAINT `zx_comments_ibfk_2` FOREIGN KEY (`zx_user_id`) REFERENCES `zx_users` (`zx_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='评论表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `zx_comments`
--

LOCK TABLES `zx_comments` WRITE;
/*!40000 ALTER TABLE `zx_comments` DISABLE KEYS */;
INSERT INTO `zx_comments` (`zx_id`, `zx_article_id`, `zx_user_id`, `zx_content`, `zx_parent_id`, `zx_created_at`) VALUES (1,1,2,'写得很详细，收藏了！',0,'2026-12-07 06:58:48'),(2,1,1,'感谢分享这些基础知识！',0,'2026-12-07 06:58:48'),(3,2,2,'Flexbox 真的比 float 好用太多了',0,'2026-12-07 06:58:48'),(4,3,1,'ES6 确实让代码简洁了很多',0,'2026-12-07 06:58:48'),(5,4,2,'Express 是真的很灵活',0,'2026-12-07 06:58:48'),(6,6,1,'正在接入大模型，这篇来得太及时了！',0,'2026-12-07 06:58:48'),(7,10,2,'终于有时间搭自己的博客了',0,'2026-12-07 06:58:48');
/*!40000 ALTER TABLE `zx_comments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `zx_users`
--

DROP TABLE IF EXISTS `zx_users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `zx_users` (
  `zx_id` int NOT NULL AUTO_INCREMENT,
  `zx_username` varchar(50) NOT NULL COMMENT '用户名',
  `zx_password` varchar(255) NOT NULL COMMENT '密码（加密存储）',
  `zx_email` varchar(100) NOT NULL COMMENT '邮箱',
  `zx_nickname` varchar(50) DEFAULT NULL COMMENT '昵称',
  `zx_avatar` varchar(255) DEFAULT NULL COMMENT '头像URL',
  `zx_bio` varchar(500) DEFAULT NULL COMMENT '个人简介',
  `zx_role` enum('user','admin') DEFAULT 'user' COMMENT '角色',
  `zx_created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `zx_updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`zx_id`),
  UNIQUE KEY `zx_username` (`zx_username`),
  UNIQUE KEY `zx_email` (`zx_email`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `zx_users`
--

LOCK TABLES `zx_users` WRITE;
/*!40000 ALTER TABLE `zx_users` DISABLE KEYS */;
INSERT INTO `zx_users` (`zx_id`, `zx_username`, `zx_password`, `zx_email`, `zx_nickname`, `zx_avatar`, `zx_bio`, `zx_role`, `zx_created_at`, `zx_updated_at`) VALUES (1,'admin','$2b$10$1.PTr2AYczvqFedacPvOnOH6Pll0oiC.IG6B.uII6Mbu7L6xTjHI.','admin@zx.com','管理员',NULL,'本站管理员账号','admin','2026-12-07 06:58:48','2026-12-07 06:58:48'),(2,'zhangxue','$2b$10$unR0k8kMTJd4U8X.tTla.uN8FzJhl8hsmxLf12H1ORVszRawEACuq','zhangxue@zx.com','张雪',NULL,'前端开发者，热爱编程','user','2026-12-07 06:58:48','2026-12-07 06:58:48');
/*!40000 ALTER TABLE `zx_users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-10 13:53:57
