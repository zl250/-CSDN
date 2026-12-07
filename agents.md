# 项目规则 - 张雪的CSDN大项目

## 命名约定

### 拼音前缀
所有类名、变量、函数、表名以本人姓名首字母拼音缩写 `zx` 开头：
- JavaScript 变量/函数：`zxArticles`, `zxGetArticleList()`, `zxUserInfo`
- CSS 类名：`zx-nav`, `zx-card`, `zx-btn-primary`
- 数据库表名：`zx_articles`, `zx_categories`, `zx_users`
- 数据库字段：`zx_title`, `zx_content`, `zx_created_at`
- HTML id：`zx-header`, `zx-footer`, `zx-main-content`
- CSS 文件名：`zhangxue.css`（使用本人姓名全拼）
- JS 文件名：`zx-common.js`, `zx-main.js`, `zx-admin.js`

### 通用命名规范
- 使用有意义的英文命名，禁止使用拼音或无意义缩写
- 变量、函数：小驼峰（camelCase）
- CSS 类名：小写 + 短横线（kebab-case）
- 文件名：小写 + 短横线（kebab-case）
- 数据库表名、字段：小写 + 下划线（snake_case）

## 目录约定

```
张雪的CSDN大项目/
├── frontend/               # 前端代码
│   ├── index.html          # 首页
│   ├── list.html           # 列表页
│   ├── detail.html         # 详情页
│   ├── login.html          # 登录页
│   ├── register.html       # 注册页
│   ├── profile.html        # 个人中心
│   ├── search.html         # 搜索页
│   ├── about.html          # 关于页
│   ├── subscribe.html      # 订阅中心
│   ├── follow.html         # 我的关注
│   ├── member.html         # 会员中心
│   ├── admin/              # 后台管理页面
│   │   ├── index.html      # 后台首页/仪表盘
│   │   ├── articles.html   # 文章管理
│   │   ├── categories.html # 分类管理
│   │   └── users.html      # 用户管理
│   ├── css/                # 样式文件
│   │   └── zhangxue.css    # 主样式文件（必选，全项目共用）
│   ├── js/                 # JavaScript 文件
│   │   ├── zx-common.js    # 公共脚本（导航、页脚、鉴权等）
│   │   ├── zx-main.js      # 首页脚本
│   │   ├── pages/          # 各页面脚本
│   │   │   ├── zx-list.js
│   │   │   ├── zx-detail.js
│   │   │   ├── zx-login.js
│   │   │   └── ...
│   │   └── admin/          # 后台脚本
│   │       └── zx-admin.js
│   ├── images/             # 图片素材（全部本地）
│   └── fonts/              # 图标字体文件（iconfont）
├── backend/                # Node.js 后端
│   ├── server.js           # 入口文件
│   ├── config/
│   │   ├── db.js           # 数据库连接
│   │   └── database.sql    # 建表 SQL
│   ├── middleware/
│   │   └── zx-auth.js      # JWT 鉴权中间件
│   ├── routes/
│   │   ├── zx-articles.js  # 文章路由
│   │   ├── zx-categories.js # 分类路由
│   │   └── zx-users.js     # 用户路由
│   └── package.json
└── agents.md               # 本文件
```

## 代码风格

### HTML
- 使用 HTML5 DOCTYPE
- 每个页面必须设置 viewport
- 结构语义化：header、main、footer、nav、article、section、aside
- 注释格式：`<!-- 姓名：张雪 学号：24001010727 日期：2026-11-30 -->`

### CSS
- 禁止使用 CDN 引入的 CSS 框架
- 禁止使用 Bootstrap、Tailwind 等
- 必须使用自定义 CSS
- 动画使用 transition/animation，至少覆盖 2 种
- 布局使用 Flex 或 Grid，禁止使用 float 布局
- 注释格式：`/* 姓名：张雪 学号：24001010727 日期：2026-11-30 */`

### JavaScript
- 禁止使用 jQuery、Vue、React 等框架
- 使用原生 ES6+ 语法
- 异步请求使用 fetch API
- 状态保持使用 localStorage / sessionStorage
- 注释格式：`// 姓名：张雪 学号：24001010727 日期：2026-11-30`

### 后端 API
- 使用 RESTful 风格
- 统一响应格式：
  ```json
  { "code": 0, "message": "ok", "data": { ... } }
  { "code": 401, "message": "未登录", "data": null }
  { "code": 500, "message": "服务器错误", "data": null }
  ```
- 接口路径以 `/api` 开头
- 后台管理接口以 `/api/admin` 开头，必须携带 token

## Git 规范

- 提交信息前缀：feat（新功能）、fix（修复）、docs（文档）、style（格式）、refactor（重构）
- 禁止一次性提交所有代码，每次提交粒度对应一个功能
- 提交信息格式：`feat(zx-articles): 添加文章列表分页接口`

## 资源规范

- 图片、图标、字体全部本地存放，禁止使用 CDN
- 图片放入 frontend/images/
- iconfont 字体文件放入 frontend/fonts/
- 禁止使用带文字的截图充当页面图片
- 允许使用的库：ECharts（本地）、Swiper（本地）、animate.css（本地）、iconfont（本地）
