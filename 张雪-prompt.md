# 提示词记录（Prompt Log）

> 姓名：张雪　学号：XXX　课程：高级网页设计I　项目：张雪的CSDN（仿 CSDN 技术博客）
> 使用工具：Trae AI 编程助手（模型：DeepSeek-V4.1-Flash）
> 记录说明：只追加不覆盖，按开发顺序记录关键提示词、产出与人工修改。

---

## 记录 1
- **时间**：2026-12-03 09:10
- **模型**：DeepSeek-V4.1-Flash
- **提示词**：
  > 我要做《高级网页设计I》三级项目，选题是仿 CSDN 技术博客，PC 端，后端用路径 A（Node.js + Express + MySQL），实体为文章、分类、用户，命名前缀用 zx。请先给出目录结构与开发计划。
- **产出**：生成了前后端分离的目录骨架（frontend / backend / config / routes / middleware）、开发阶段拆分与页面清单。
- **人工修改**：将原计划的 3 个实体扩展为 4 个（增加评论表），以便详情页评论区有真实数据支撑。

## 记录 2
- **时间**：2026-12-03 09:25
- **模型**：DeepSeek-V4.1-Flash
- **提示词**：
  > 请设计 zx_users、zx_categories、zx_articles、zx_comments 四张表的 MySQL 建表语句，要求：字段统一 zx_ 前缀、utf8mb4、文章表带浏览量与评论数统计、外键约束、为分类和作者建立索引。
- **产出**：`backend/config/database.sql` 与 `backend/init-db.js`（含 8 个分类、2 个用户、10 篇文章、7 条评论的测试数据）。
- **人工修改**：MySQL 8 默认使用 caching_sha2_password，连接时补充 `allowPublicKeyRetrieval: true`；`init-db.js` 中多语句 DROP 改为逐条执行，避免 `multipleStatements` 未开启报错。

## 记录 3
- **时间**：2026-12-03 09:40
- **模型**：DeepSeek-V4.1-Flash
- **提示词**：
  > 用 Express 写 RESTful 接口：文章列表（分页 + 分类筛选 + 排序）、文章详情、搜索、热门文章；分类列表；登录、注册、获取当前用户；统一响应格式 { code, message, data }，并写一个 JWT 鉴权中间件（区分普通用户和管理员）。
- **产出**：`routes/zx-articles.js`、`zx-categories.js`、`zx-users.js`、`middleware/zx-auth.js`、`server.js`。
- **人工修改**：额外增加 `sort=new|hot|top` 参数支持首页三个 Tab；新增 `GET /api/articles/admin/detail/:id` 供后台编辑回填，避免复用前台详情接口导致浏览量虚增。

## 记录 4
- **时间**：2026-12-03 09:55
- **模型**：DeepSeek-V4.1-Flash
- **提示词**：
  > 仿 CSDN 的视觉风格写一份全站共用 CSS（文件名 zhangxue.css）：红色主色 #fc5531、白色卡片、1080/1200 宽容器、用 Grid 做左侧内容+右侧栏布局，包含顶部导航、轮播、文章卡片、分页、表单、后台侧边栏、表格、弹窗、骨架屏，并加 hover 过渡与 keyframes 动画。
- **产出**：约 1200 行的 `frontend/css/zhangxue.css`，统一 CSS 变量与组件样式。
- **人工修改**：补充 `.zx-cover-0~7` 八种渐变封面类，用 CSS 渐变替代图片封面（避免使用带文字截图）；调整骨架屏与 Toast 的动画时长。

## 记录 5
- **时间**：2026-12-03 10:10
- **模型**：DeepSeek-V4.1-Flash
- **提示词**：
  > 写公共脚本 zx-common.js：封装 fetch 请求（自动带 token、401 统一跳转登录）、登录态读写 localStorage、页头登录/头像区域渲染、搜索框回车跳转 + 本地搜索历史 + 下拉建议、滚动监听控制 header 阴影和返回顶部按钮、Toast 提示。
- **产出**：`frontend/js/zx-common.js`，对外暴露 `window.ZX`（api / auth / icon / toast / formatDate / history 等）。
- **人工修改**：搜索建议增加“无匹配”空态；401 跳转前先清理本地登录态，避免死循环。

## 记录 6
- **时间**：2026-12-03 10:25
- **模型**：DeepSeek-V4.1-Flash
- **提示词**：
  > 写首页 index.html 与 zx-main.js：轮播图要自动播放、可点箭头和指示点、鼠标悬停暂停；分类导航；三个 Tab（最新/热门/推荐）切换请求不同排序；右侧热门文章排行与技术分类标签云；轮播区叠加 Canvas 粒子背景，粒子之间和鼠标之间要连线。
- **产出**：`frontend/index.html`、`frontend/js/zx-main.js`。
- **人工修改**：粒子数量按容器宽度自适应（最多 70 个）；页面隐藏时 `cancelAnimationFrame` 暂停动画，降低性能消耗。

## 记录 7
- **时间**：2026-12-03 10:45
- **模型**：DeepSeek-V4.1-Flash
- **提示词**：
  > 写列表页 list.html 与脚本：分类筛选条（含每类文章数）、最新/最热排序切换、分页，并且把 category、page、sort 同步到 URL 上，刷新后保持状态。
- **产出**：`frontend/list.html`、`frontend/js/pages/zx-list.js`。
- **人工修改**：用 `history.replaceState` 同步参数；分类切换改为整页跳转以保证面包屑和标题一致。

## 记录 8
- **时间**：2026-12-03 11:00
- **模型**：DeepSeek-V4.1-Flash
- **提示词**：
  > 写详情页 detail.html 与脚本：用 URLSearchParams 取 id 调详情接口，渲染正文、标签、相关推荐；下方评论区支持登录后发表评论；增加“收藏文章”按钮，用 localStorage 保存收藏列表；再加一个“AI 智能摘要”卡片，点击后调后端接口并把结果做打字机效果。
- **产出**：`frontend/detail.html`、`frontend/js/pages/zx-detail.js`。
- **人工修改**：AI 摘要按钮在请求期间禁用并显示加载动画；收藏按钮根据是否已收藏切换样式与文案。

## 记录 9
- **时间**：2026-12-03 11:20
- **模型**：DeepSeek-V4.1-Flash
- **提示词**：
  > 写登录页和注册页：登录要有 Canvas 图形验证码（点击刷新、带干扰线和噪点），注册要正则校验用户名/邮箱/密码长度/两次密码一致/勾选协议，错误信息显示在字段下方。
- **产出**：`frontend/login.html`、`register.html` 及对应脚本 `zx-login.js`、`zx-register.js`。
- **人工修改**：验证码字符集去掉易混淆的 0/O/1/I；登录失败后自动刷新验证码并清空输入。

## 记录 10
- **时间**：2026-12-03 11:40
- **模型**：DeepSeek-V4.1-Flash
- **提示词**：
  > 写个人中心 profile.html：左侧展示头像、昵称、简介、收藏数、注册天数；右侧两个面板——基本资料（昵称/邮箱/简介，调 PUT 接口保存并同步 localStorage）和我的收藏（读取 localStorage 渲染列表、支持取消收藏）。未登录直接跳登录页。
- **产出**：`frontend/profile.html`、`frontend/js/pages/zx-profile.js`。
- **人工修改**：保存成功后同时刷新页头头像区域，避免昵称首字母不同步。

## 记录 11
- **时间**：2026-12-03 13:05
- **模型**：DeepSeek-V4.1-Flash
- **提示词**：
  > 写后台四个页面：仪表盘（4 张统计卡片 + 分类柱状图 + 近 7 天折线图 + 热门 TOP5 表格，数据来自 /api/articles/admin/stat）、文章管理（关键词/分类/状态筛选 + 分页 + 新增/编辑弹窗 + 删除确认）、分类管理、用户管理。后台要有统一侧边栏，页面加载时校验 token 和管理员角色。
- **产出**：`frontend/admin/*.html`、`js/admin/zx-admin-common.js`、`zx-admin-dashboard.js`、`zx-admin-articles.js`、`zx-admin-categories.js`、`zx-admin-users.js`。
- **人工修改**：ECharts 从 npm 包中提取 `echarts.min.js` 放到 `js/lib/` 本地引用，确保无 CDN；折线图补齐 7 天中无数据的日期为 0。

## 记录 12
- **时间**：2026-12-03 13:25
- **模型**：DeepSeek-V4.1-Flash
- **提示词**：
  > 后端加一个 AI 摘要接口 POST /api/ai/summary：如果配置了 ZX_LLM_API_KEY 就用 OpenAI 兼容协议调真实大模型（默认阿里云 DashScope 的 qwen-plus），没配置就用本地算法做抽取式摘要（去 HTML 标签、分句、词频打分取前 3 句），返回 { summary, provider }，密钥不能出现在前端。
- **产出**：`backend/routes/zx-ai.js`，并在 `server.js` 注册 `/api/ai`。
- **人工修改**：增加 25 秒超时与失败降级；本地摘要保序输出并做长度兜底。

## 记录 13
- **时间**：2026-12-03 13:40
- **模型**：DeepSeek-V4.1-Flash
- **提示词**：
  > 帮我把项目自测一遍：检查所有 JS 语法、验证列表/详情/搜索/登录/后台统计/未登录拦截接口，然后在浏览器里确认首页、详情页、列表页、搜索页、后台仪表盘、文章管理页是否正常渲染。
- **产出**：13 个前端 JS 与全部后端 JS 语法检查通过；接口冒烟测试全部返回预期结果（未登录访问管理接口返回 401）；浏览器验证 6 个页面渲染正常。
- **人工修改**：发现并修复了 `init-db.js` 多语句执行报错、MySQL 8 认证插件连接报错两个问题。

---

### 使用说明
1. 每条记录均对应代码中的真实文件，可在仓库中逐个核对。
2. AI 生成的代码均经过人工运行验证，上述“人工修改”记录即为验证后的调整内容。
3. 继续开发时请只在文件末尾追加新记录，不要覆盖历史记录。
