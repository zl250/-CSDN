# 张雪的CSDN - 技术博客系统

> 大连东软信息学院《高级网页设计I》三级项目
> 姓名：张雪　学号：24001010727　完成时间：2026-12

## 一、项目概况

这是一个仿 CSDN 风格的技术博客网站，采用 **PC 端** 布局，实现前台 11 个页面、后台 4 个管理页面，以及完整的前后端分离架构。

- 前台页面：首页、技术专栏列表页、文章详情页、登录页、注册页、个人中心、搜索结果页、关于页、订阅中心、我的关注、会员中心
- 后台页面：数据仪表盘、文章管理、分类管理、用户管理
- 数据实体：文章（zx_articles）、分类（zx_categories）、用户（zx_users）、评论（zx_comments）
- AI 能力：文章智能摘要（支持真实大模型，未配置密钥时使用本地抽取式摘要算法降级）

## 二、技术架构

| 层次 | 技术选型 |
| --- | --- |
| 结构 | HTML5 语义化标签 |
| 样式 | CSS3（Flex + Grid 布局、transition / animation / keyframes 动画） |
| 脚本 | 原生 JavaScript（ES6+，无任何框架）、Fetch API、Canvas |
| 后端 | Node.js + Express |
| 数据库 | MySQL 8.0（mysql2 连接池） |
| 鉴权 | JWT（jsonwebtoken），Bearer Token 拦截 |
| 加密 | bcryptjs 密码哈希存储 |
| 图表 | ECharts 5.4.3（本地引入，非 CDN） |
| 图标 | 本地 SVG Sprite（frontend/images/icons.svg） |

### 目录结构

```
张雪的CSDN大项目/
├── frontend/                     # 前端（由 Express 静态托管）
│   ├── index.html                # 首页
│   ├── list.html                 # 列表页
│   ├── detail.html               # 详情页
│   ├── login.html                # 登录页
│   ├── register.html             # 注册页
│   ├── profile.html              # 个人中心
│   ├── search.html               # 搜索页
│   ├── about.html                # 关于页
│   ├── subscribe.html            # 订阅中心
│   ├── follow.html               # 我的关注
│   ├── member.html               # 会员中心
│   ├── admin/                    # 后台管理
│   │   ├── index.html            # 仪表盘
│   │   ├── articles.html         # 文章管理
│   │   ├── categories.html       # 分类管理
│   │   └── users.html            # 用户管理
│   ├── css/zhangxue.css          # 全站主样式
│   ├── js/
│   │   ├── zx-common.js          # 公共脚本（请求封装 / 登录态 / 搜索建议 / 返回顶部）
│   │   ├── zx-main.js            # 首页脚本（轮播 / Tab / Canvas 粒子）
│   │   ├── pages/                # 各前台页面脚本
│   │   ├── admin/                # 后台页面脚本
│   │   └── lib/echarts.min.js    # 本地 ECharts
│   ├── images/
│   │   ├── icons.svg             # 本地 SVG 图标库
│   │   ├── about-illustration.jpg # 关于页 Hero 插图
│   │   ├── covers/               # 文章封面（按技术分类，8 张）
│   │   └── avatars/              # 用户头像（admin / zhangxue）
│   └── fonts/                    # 字体目录（预留）
├── backend/                      # 后端
│   ├── server.js                 # 服务入口
│   ├── init-db.js                # 数据库一键初始化脚本
│   ├── config/
│   │   ├── db.js                 # MySQL 连接池
│   │   └── database.sql          # 建库建表 + 测试数据 SQL
│   ├── middleware/zx-auth.js     # JWT 鉴权中间件
│   └── routes/                   # 路由（用户 / 文章 / 分类 / 评论 / AI）
├── agents.md                     # 项目规则（命名 / 目录 / 代码风格）
├── README.md                     # 本文件
└── .gitignore
```

## 三、本地运行步骤

### 1. 环境要求

- Node.js 18+（开发环境为 v26）
- MySQL 8.0（服务需已启动）

### 2. 安装依赖

```bash
cd backend
npm install
```

### 3. 配置数据库连接

修改 `backend/config/db.js` 与 `backend/init-db.js` 中的数据库账号密码：

```js
user: 'root',
password: '你的MySQL密码'
```

### 4. 初始化数据库（建库、建表、写入测试数据）

```bash
cd backend
node init-db.js
```

输出 `数据库初始化完成` 即成功。

如需要把本地图片写入文章封面与用户头像（首次部署建议执行）：

```bash
cd backend
node update-images.js
```

### 5. 启动服务

```bash
cd backend
node server.js
```

### 6. 访问项目

| 入口 | 地址 |
| --- | --- |
| 前台首页 | http://localhost:3000/ |
| 后台管理 | http://localhost:3000/admin/index.html |
| 健康检查 | http://localhost:3000/api/health |

### 7. 测试账号

| 角色 | 用户名 | 密码 |
| --- | --- | --- |
| 管理员 | admin | admin123 |
| 普通用户 | zhangxue | 123456 |

## 四、核心功能说明

### 数据与接口（前后端分离）

1. 列表页通过 `GET /api/articles/list?page=1&size=5&sort=new&category=frontend` 获取分页列表，支持 `new/hot/top` 三种排序。
2. 详情页通过 URL 传参 `detail.html?id=3`，使用 `URLSearchParams` 解析 id 后调用 `GET /api/articles/detail/:id`。
3. 搜索页调用 `GET /api/articles/search?kw=xxx&page=1`，并对关键词做高亮处理。
4. 全部接口统一响应结构：`{ code, message, data }`。

### 登录与鉴权

1. 注册时使用 bcrypt 对密码哈希后入库（高阶功能 1：密码加密存储）。
2. 登录页除账号密码外还提供 Canvas 图形验证码（高阶功能 2：图形验证码）。
3. 登录成功后将 JWT 存入 localStorage，后续请求自动携带 `Authorization: Bearer <token>`。
4. 接口返回 401 时前端统一清除登录态并跳转登录页。
5. 后台页面加载时调用 `GET /api/user/me` 校验角色，非管理员直接跳转。

### 后台管理

1. 三个实体均具备列表、搜索、分页、新增、编辑、删除。
2. 仪表盘统计接口 `GET /api/articles/admin/stat` 返回真实聚合数据，驱动 2 个 ECharts 图表与 4 张统计卡片。

### AI 能力（LLM 调用）

详情页「生成摘要」按钮调用 `POST /api/ai/summary`：

- 配置环境变量 `ZX_LLM_API_KEY`（可选 `ZX_LLM_BASE_URL`、`ZX_LLM_MODEL`）时，后端以 OpenAI 兼容协议调用真实大模型（如阿里云百炼 qwen-plus）；
- 未配置密钥时自动降级为本地抽取式摘要算法（词频打分 + 句子抽取），保证功能可运行、无需付费额度；
- 密钥仅保存在后端环境变量中，不暴露给前端。

## 五、图片素材说明

全部图片均为本地文件，存放于 `frontend/images/`，不依赖任何 CDN。

| 类型 | 所在目录 | 现有文件 | 使用位置 |
| --- | --- | --- | --- |
| 文章封面 | `frontend/images/covers/` | frontend / backend / ai / mobile / database / os / security / misc 共 8 张 | 首页轮播、列表卡片、搜索卡片、收藏列表、详情页顶部 |
| 用户头像 | `frontend/images/avatars/` | admin.jpg、zhangxue.jpg | 页头、个人中心、评论区、后台顶栏 |
| 页面插图 | `frontend/images/` | about-illustration.jpg | 关于页 Hero 右侧 |
| 图标 | `frontend/images/icons.svg` | SVG Sprite | 全站图标 |

### 如何替换或新增图片

1. **准备文件**：把图片放进上表对应目录，建议英文小写命名（如 `vue.jpg`），格式 jpg/png，单张建议不超过 500KB。
2. **文章封面**：后台「文章管理 → 编辑文章 → 封面图路径」填写 `/images/covers/xxx.jpg` 保存即可；留空则自动回退为 CSS 渐变封面。
3. **批量写入封面/头像**：修改 `backend/update-images.js` 中的 `ZX_COVER_MAP`、`ZX_AVATAR_MAP` 后执行 `node update-images.js`。
4. **用户头像**：可在数据库中更新 `zx_users.zx_avatar` 字段，或修改 `update-images.js` 后重新执行；未设置时自动显示昵称首字母。
5. **正文配图**：在后台文章正文里直接插入 `<img src="/images/你的图片.jpg" style="max-width:100%;border-radius:8px">`。
6. **关于页插图**：直接用同名文件覆盖 `frontend/images/about-illustration.jpg` 即可，无需改代码。

## 六、JS 效果与动画清单

| 编号 | 类型 | 效果 | 位置 | 触发方式 |
| --- | --- | --- | --- | --- |
| 1 | JS | 轮播图（自动 + 手动 + 指示点 + 悬停暂停） | 首页 | 自动 4.5s / 点击箭头 / 点击指示点 |
| 2 | JS | Tab 选项卡切换（最新 / 热门 / 推荐） | 首页 | 点击标签 |
| 3 | JS | 搜索过滤 + 下拉建议 | 全站页头 | input 事件 / 回车 |
| 4 | JS | 滚动监听（导航吸顶阴影 + 返回顶部） | 全站 | scroll 事件 |
| 5 | JS | 本地存储（搜索历史 + 收藏） | 搜索页 / 详情页 / 个人中心 | 搜索、收藏点击 |
| 6 | JS | 表单校验（正则校验 + 图形验证码） | 登录 / 注册 / 个人中心 | submit / blur |
| 7 | JS | 分页渲染 | 列表页 / 搜索页 / 后台 | 点击页码 |
| 8 | JS | 评论区加载与发表 | 详情页 | 点击发表 / 页面加载 |
| 9 | JS | 弹窗表单（新增 / 编辑） | 后台 | 点击按钮 |
| 10 | JS | 左侧导航栏注入 + 当前页高亮 | 全站前台页面 | 页面加载 / 点击 |
| 11 | JS | 浏览历史（localStorage，最多 20 条）+ 弹窗查看与清空 | 详情页记录 / 侧栏查看 | 打开详情页 / 点击「浏览历史」 |
| 12 | JS | 分类订阅与作者关注（localStorage 同步按钮状态） | 订阅中心 / 我的关注 | 点击订阅、关注 |
| 13 | JS | 成长值等级计算 + 每日签到（连续天数判定） | 会员中心 | 点击签到 / 页面加载 |
| 14 | 动画 | transition 卡片悬停抬升与封面缩放 | 全站 | hover，0.25~0.4s ease |
| 15 | 动画 | animation 指示点呼吸 / 骨架屏微光 / Toast 入场 | 首页 / 列表页 | 自动，1.4~1.5s infinite |
| 16 | 动画 | Canvas 粒子背景（鼠标连线） | 首页轮播区 | requestAnimationFrame |
| 17 | JS | 频道标签栏（分类 + 热门技术词，单行横向滚动、左右箭头翻页、当前频道高亮） | 全站前台页面 | 页面加载 / 点击箭头 |

## 七、提示词记录、接口文档、数据库文档

- 提示词记录：`24001010727-张雪-prompt.md`
- 接口文档：`24001010727-张雪-interface.md`
- 数据库文档：`24001010727-张雪-database.md`

## 八、开发说明

1. 全站未使用任何 CDN 资源，图片 / 图标 / 字体（SVG Sprite）与 ECharts 均为本地文件。
2. 未使用 Vue / React / jQuery / Bootstrap 等框架与 UI 库。
3. 类名、变量、函数、表名、字段名统一以 `zx` 开头（张雪姓名缩写），详见 `agents.md`。
