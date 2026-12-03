# 数据库文档（Database Documentation）

> 姓名：张雪　学号：XXX　项目：张雪的CSDN
> 数据库：MySQL 8.0　库名：`zx_csdn`　字符集：`utf8mb4`
> 设计说明：库中所有表名、字段名统一以 `zx` 前缀开头（张雪姓名缩写），符合项目命名约定。

## 一、实体关系（ER）

```
zx_users (用户)
   │ 1
   │
   │ N
zx_articles (文章) ──N:1── zx_categories (分类)
   │ 1
   │
   │ N
zx_comments (评论) ──N:1── zx_users
```

| 关系 | 说明 |
| --- | --- |
| zx_users 1 : N zx_articles | 一个用户可发布多篇文章，作者删除时文章级联删除 |
| zx_categories 1 : N zx_articles | 一个分类包含多篇文章，分类删除时文章分类置空（SET NULL） |
| zx_articles 1 : N zx_comments | 一篇文章多条评论，文章删除时评论级联删除 |
| zx_users 1 : N zx_comments | 一个用户可发表多条评论 |

## 二、数据表结构

### 1. zx_users（用户表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| zx_id | INT | PK, AUTO_INCREMENT | 主键 |
| zx_username | VARCHAR(50) | NOT NULL, UNIQUE | 用户名 |
| zx_password | VARCHAR(255) | NOT NULL | 密码（bcrypt 哈希，不可逆） |
| zx_email | VARCHAR(100) | NOT NULL, UNIQUE | 邮箱 |
| zx_nickname | VARCHAR(50) | NULL | 昵称 |
| zx_avatar | VARCHAR(255) | NULL | 头像地址 |
| zx_bio | VARCHAR(500) | NULL | 个人简介 |
| zx_role | ENUM('user','admin') | DEFAULT 'user' | 角色 |
| zx_created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | 创建时间 |
| zx_updated_at | TIMESTAMP | ON UPDATE CURRENT_TIMESTAMP | 更新时间 |

### 2. zx_categories（分类表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| zx_id | INT | PK, AUTO_INCREMENT | 主键 |
| zx_name | VARCHAR(50) | NOT NULL | 分类名称 |
| zx_slug | VARCHAR(50) | NOT NULL, UNIQUE | 分类标识（URL 使用） |
| zx_description | VARCHAR(500) | NULL | 分类描述 |
| zx_icon | VARCHAR(100) | NULL | 图标 class |
| zx_sort | INT | DEFAULT 0 | 排序，越小越靠前 |
| zx_created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | 创建时间 |

### 3. zx_articles（文章表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| zx_id | INT | PK, AUTO_INCREMENT | 主键 |
| zx_title | VARCHAR(200) | NOT NULL | 标题 |
| zx_summary | VARCHAR(500) | NULL | 摘要（列表页展示） |
| zx_content | LONGTEXT | NOT NULL | 正文（HTML） |
| zx_cover | VARCHAR(255) | NULL | 封面（本项目封面由 CSS 渐变生成） |
| zx_category_id | INT | FK → zx_categories.zx_id, ON DELETE SET NULL | 分类 |
| zx_author_id | INT | NOT NULL, FK → zx_users.zx_id, ON DELETE CASCADE | 作者 |
| zx_tags | VARCHAR(500) | NULL | 标签，英文逗号分隔 |
| zx_views | INT | DEFAULT 0 | 浏览量 |
| zx_likes | INT | DEFAULT 0 | 点赞数 |
| zx_comments_count | INT | DEFAULT 0 | 评论数（发表评论时 +1） |
| zx_status | ENUM('draft','published') | DEFAULT 'published' | 状态 |
| zx_is_top | TINYINT | DEFAULT 0 | 是否置顶 |
| zx_created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | 创建时间 |
| zx_updated_at | TIMESTAMP | ON UPDATE CURRENT_TIMESTAMP | 更新时间 |

索引：`idx_category(zx_category_id)`、`idx_author(zx_author_id)`、`idx_status(zx_status)`、`idx_created(zx_created_at)`

### 4. zx_comments（评论表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| zx_id | INT | PK, AUTO_INCREMENT | 主键 |
| zx_article_id | INT | NOT NULL, FK → zx_articles.zx_id, ON DELETE CASCADE | 文章 |
| zx_user_id | INT | NOT NULL, FK → zx_users.zx_id, ON DELETE CASCADE | 评论用户 |
| zx_content | VARCHAR(1000) | NOT NULL | 评论内容 |
| zx_parent_id | INT | DEFAULT 0 | 父评论 id（0 为顶级评论） |
| zx_created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | 评论时间 |

索引：`idx_article(zx_article_id)`、`idx_user(zx_user_id)`

## 三、建库建表 SQL（按执行顺序）

> 完整可执行脚本见 `backend/config/database.sql`，或直接运行 `backend/init-db.js` 自动完成建库、建表与测试数据写入。

```sql
-- 1. 创建数据库
CREATE DATABASE IF NOT EXISTS zx_csdn DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE zx_csdn;

-- 2. 用户表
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

-- 3. 分类表
CREATE TABLE zx_categories (
  zx_id INT AUTO_INCREMENT PRIMARY KEY,
  zx_name VARCHAR(50) NOT NULL COMMENT '分类名称',
  zx_slug VARCHAR(50) NOT NULL UNIQUE COMMENT '分类标识',
  zx_description VARCHAR(500) COMMENT '分类描述',
  zx_icon VARCHAR(100) COMMENT '图标',
  zx_sort INT DEFAULT 0 COMMENT '排序',
  zx_created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='分类表';

-- 4. 文章表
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

-- 5. 评论表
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='评论表';
```

## 四、测试数据

### 4.1 分类（8 条）

| zx_id | zx_name | zx_slug | zx_icon | zx_sort |
| --- | --- | --- | --- | --- |
| 1 | 前端开发 | frontend | icon-code | 1 |
| 2 | 后端开发 | backend | icon-server | 2 |
| 3 | 人工智能 | ai | icon-brain | 3 |
| 4 | 移动开发 | mobile | icon-mobile | 4 |
| 5 | 数据库 | database | icon-database | 5 |
| 6 | 操作系统 | os | icon-terminal | 6 |
| 7 | 网络安全 | security | icon-shield | 7 |
| 8 | 技术杂谈 | misc | icon-chat | 8 |

### 4.2 用户（2 条）

| zx_id | zx_username | 密码（明文） | zx_email | zx_nickname | zx_role |
| --- | --- | --- | --- | --- | --- |
| 1 | admin | admin123 | admin@zx.com | 管理员 | admin |
| 2 | zhangxue | 123456 | zhangxue@zx.com | 张雪 | user |

> 说明：`zx_password` 字段存储的是 bcrypt 哈希值（cost=10），不可逆；上表“明文”仅用于测试登录。

### 4.3 文章（10 篇）

| zx_id | 标题 | 分类 | 作者 | 浏览量 | 置顶 |
| --- | --- | --- | --- | --- | --- |
| 1 | HTML5 新特性详解 - 2025 最全总结 | 前端开发 | admin | 3280 | 是 |
| 2 | CSS3 Flexbox 布局完全指南 | 前端开发 | admin | 2560 | 否 |
| 3 | JavaScript ES6+ 新特性速查表 | 前端开发 | zhangxue | 4120 | 是 |
| 4 | Node.js Express 从入门到实战 | 后端开发 | admin | 1890 | 否 |
| 5 | MySQL 索引优化实战技巧 | 数据库 | admin | 2150 | 否 |
| 6 | 大模型 API 调用实战 - Node.js 实现 | 人工智能 | zhangxue | 5680 | 是 |
| 7 | Git 工作流最佳实践 | 后端开发 | admin | 1420 | 否 |
| 8 | Canvas 粒子动画效果实现 | 前端开发 | zhangxue | 3890 | 否 |
| 9 | 使用 fetch 实现前后端数据交互 | 前端开发 | admin | 1780 | 否 |
| 10 | 个人博客从 0 到 1 完整搭建指南 | 后端开发 | zhangxue | 6780 | 是 |

### 4.4 评论（7 条）

| zx_id | 文章 | 用户 | 内容 |
| --- | --- | --- | --- |
| 1 | 1 | zhangxue | 写得很详细，收藏了！ |
| 2 | 1 | admin | 感谢分享这些基础知识！ |
| 3 | 2 | zhangxue | Flexbox 真的比 float 好用太多了 |
| 4 | 3 | admin | ES6 确实让代码简洁了很多 |
| 5 | 4 | zhangxue | Express 是真的很灵活 |
| 6 | 6 | admin | 正在接入大模型，这篇来得太及时了！ |
| 7 | 10 | zhangxue | 终于有时间搭自己的博客了 |

## 五、如何据此重建数据库

方式一（推荐，一键完成）：

```bash
cd backend
node init-db.js
```

方式二（手动执行 SQL）：

```bash
mysql -u root -p < backend/config/database.sql
```

> 执行前请确保 `backend/config/db.js` 与 `init-db.js` 中的 MySQL 账号密码与本机一致。

## 六、数据一致性说明

1. 文章评论数 `zx_comments_count` 在发表评论时由接口原子递增；初始化脚本末尾会用聚合查询统一校准。
2. 删除用户会级联删除其文章与评论；删除文章会级联删除其评论；删除分类仅将文章分类置为 NULL。
3. 文章浏览量在访问详情接口时 +1，用于“热门文章”排序与仪表盘统计。
