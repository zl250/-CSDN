# 接口文档（API Documentation）

> 姓名：张雪　学号：XXX　项目：张雪的CSDN
> 服务地址：`http://localhost:3000`
> 接口前缀：`/api`
> 鉴权方式：请求头 `Authorization: Bearer <token>`

## 一、统一响应格式

所有接口统一返回如下结构：

```json
{
  "code": 0,
  "message": "ok",
  "data": {}
}
```

| code | 含义 |
| --- | --- |
| 0 | 成功 |
| 400 | 参数错误 |
| 401 | 未登录 / token 失效 |
| 403 | 无权限（非管理员） |
| 404 | 资源不存在 |
| 500 | 服务器错误 |

失败示例：

```json
{ "code": 401, "message": "请先登录", "data": null }
```

## 二、接口清单（共 21 个）

| 模块 | 方法 | 路径 | 说明 | 鉴权 |
| --- | --- | --- | --- | --- |
| 用户 | POST | /api/user/register | 注册 | 否 |
| 用户 | POST | /api/user/login | 登录 | 否 |
| 用户 | GET | /api/user/me | 当前用户信息 | 是 |
| 用户 | PUT | /api/user/profile | 修改个人资料 | 是 |
| 用户 | GET | /api/user/admin/list | 用户列表（搜索+分页） | 管理员 |
| 用户 | DELETE | /api/user/admin/:id | 删除用户 | 管理员 |
| 文章 | GET | /api/articles/list | 文章列表（分页+分类+排序） | 否 |
| 文章 | GET | /api/articles/detail/:id | 文章详情（浏览量+1） | 否 |
| 文章 | GET | /api/articles/search | 关键词搜索 | 否 |
| 文章 | GET | /api/articles/hot | 热门文章 | 否 |
| 文章 | GET | /api/articles/admin/list | 后台文章列表（筛选+分页） | 管理员 |
| 文章 | GET | /api/articles/admin/detail/:id | 后台单篇详情（编辑用） | 管理员 |
| 文章 | POST | /api/articles/admin/add | 新增文章 | 管理员 |
| 文章 | PUT | /api/articles/admin/:id | 修改文章 | 管理员 |
| 文章 | DELETE | /api/articles/admin/:id | 删除文章 | 管理员 |
| 文章 | GET | /api/articles/admin/stat | 仪表盘统计数据 | 管理员 |
| 分类 | GET | /api/categories/all | 全部分类（含文章数） | 否 |
| 分类 | GET | /api/categories/admin/list | 后台分类列表 | 管理员 |
| 分类 | POST | /api/categories/admin/add | 新增分类 | 管理员 |
| 分类 | PUT | /api/categories/admin/:id | 修改分类 | 管理员 |
| 分类 | DELETE | /api/categories/admin/:id | 删除分类 | 管理员 |
| 评论 | GET | /api/comments/list/:articleId | 文章评论列表 | 否 |
| 评论 | POST | /api/comments/add | 发表评论 | 是 |
| 评论 | GET | /api/comments/admin/list | 后台评论列表 | 管理员 |
| 评论 | DELETE | /api/comments/admin/:id | 删除评论 | 管理员 |
| AI | POST | /api/ai/summary | 生成文章摘要 | 否 |
| 系统 | GET | /api/health | 健康检查 | 否 |

---

## 三、详细接口说明

### 3.1 用户模块

#### （1）注册

- **方法 / 路径**：`POST /api/user/register`
- **请求参数**（JSON Body）：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| zx_username | string | 是 | 3-20 位字母/数字/下划线 |
| zx_password | string | 是 | 至少 6 位 |
| zx_email | string | 是 | 邮箱，唯一 |
| zx_nickname | string | 否 | 昵称，默认同用户名 |

请求示例：

```json
{
  "zx_username": "zhangsan",
  "zx_password": "123456",
  "zx_email": "zhangsan@mail.com",
  "zx_nickname": "张三"
}
```

响应示例：

```json
{ "code": 0, "message": "注册成功", "data": { "zx_id": 3, "zx_username": "zhangsan" } }
```

失败示例：

```json
{ "code": 400, "message": "用户名或邮箱已被注册", "data": null }
```

#### （2）登录

- **方法 / 路径**：`POST /api/user/login`
- **请求参数**：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| zx_username | string | 是 | 用户名 |
| zx_password | string | 是 | 密码 |

请求示例：

```json
{ "zx_username": "admin", "zx_password": "admin123" }
```

响应示例：

```json
{
  "code": 0,
  "message": "登录成功",
  "data": {
    "zx_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "zx_user": {
      "zx_id": 1,
      "zx_username": "admin",
      "zx_nickname": "管理员",
      "zx_email": "admin@zx.com",
      "zx_bio": "本站管理员账号",
      "zx_avatar": null,
      "zx_role": "admin"
    }
  }
}
```

#### （3）当前用户信息

- **方法 / 路径**：`GET /api/user/me`
- **鉴权**：需要
- **响应示例**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zx_id": 1,
    "zx_username": "admin",
    "zx_email": "admin@zx.com",
    "zx_nickname": "管理员",
    "zx_bio": "本站管理员账号",
    "zx_avatar": null,
    "zx_role": "admin",
    "zx_created_at": "2026-12-03T05:36:18.000Z"
  }
}
```

#### （4）修改个人资料

- **方法 / 路径**：`PUT /api/user/profile`
- **鉴权**：需要
- **请求参数**：`zx_nickname`、`zx_email`、`zx_bio`
- **响应示例**：`{ "code": 0, "message": "更新成功", "data": null }`

#### （5）后台用户列表

- **方法 / 路径**：`GET /api/user/admin/list?page=1&size=8&kw=admin`
- **鉴权**：管理员
- **Query 参数**：

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| page | number | 页码，默认 1 |
| size | number | 每页条数，默认 10 |
| kw | string | 用户名/邮箱/昵称模糊搜索 |

- **响应示例**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "total": 2,
    "page": 1,
    "size": 8,
    "list": [
      { "zx_id": 2, "zx_username": "zhangxue", "zx_email": "zhangxue@zx.com", "zx_nickname": "张雪", "zx_role": "user", "zx_created_at": "2026-12-03T05:36:18.000Z" },
      { "zx_id": 1, "zx_username": "admin", "zx_email": "admin@zx.com", "zx_nickname": "管理员", "zx_role": "admin", "zx_created_at": "2026-12-03T05:36:18.000Z" }
    ]
  }
}
```

#### （6）删除用户

- **方法 / 路径**：`DELETE /api/user/admin/3`
- **鉴权**：管理员
- **响应示例**：`{ "code": 0, "message": "删除成功", "data": null }`

---

### 3.2 文章模块

#### （1）文章列表

- **方法 / 路径**：`GET /api/articles/list`
- **Query 参数**：

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| page | number | 页码，默认 1 |
| size | number | 每页条数，默认 10 |
| category | string | 分类 slug，如 frontend |
| sort | string | `new` 最新 / `hot` 最热 / `top` 推荐，默认 new |

请求示例：`GET /api/articles/list?page=1&size=3&sort=top`

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "total": 10,
    "page": 1,
    "size": 3,
    "list": [
      {
        "zx_id": 10,
        "zx_title": "个人博客从 0 到 1 完整搭建指南",
        "zx_summary": "从技术选型到部署上线，一篇文章带你走完搭建个人博客的完整流程。",
        "zx_cover": null,
        "zx_tags": "博客,建站,全栈",
        "zx_views": 6780,
        "zx_likes": 0,
        "zx_comments_count": 1,
        "zx_is_top": 1,
        "zx_created_at": "2026-12-03T05:36:18.000Z",
        "zx_category_name": "后端开发",
        "zx_category_slug": "backend",
        "zx_author_name": "张雪",
        "zx_author_username": "zhangxue"
      }
    ]
  }
}
```

#### （2）文章详情

- **方法 / 路径**：`GET /api/articles/detail/:id`
- **说明**：每次请求浏览量 +1，并返回同分类相关推荐 5 条
- **响应示例**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "article": {
      "zx_id": 1,
      "zx_title": "HTML5 新特性详解 - 2025 最全总结",
      "zx_summary": "HTML5 带来了哪些革命性的变化……",
      "zx_content": "<h2>一、语义化标签</h2><p>……</p>",
      "zx_category_name": "前端开发",
      "zx_category_slug": "frontend",
      "zx_author_name": "管理员",
      "zx_views": 3281,
      "zx_comments_count": 2
    },
    "related": [
      { "zx_id": 8, "zx_title": "Canvas 粒子动画效果实现", "zx_summary": "……", "zx_views": 3890 }
    ]
  }
}
```

#### （3）搜索文章

- **方法 / 路径**：`GET /api/articles/search?kw=MySQL&page=1&size=5`
- **说明**：对标题、摘要、标签做 LIKE 模糊匹配
- **响应示例**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "total": 1,
    "page": 1,
    "size": 5,
    "kw": "MySQL",
    "list": [
      { "zx_id": 5, "zx_title": "MySQL 索引优化实战技巧", "zx_summary": "……", "zx_tags": "MySQL,数据库,索引优化", "zx_views": 2150, "zx_category_name": "数据库", "zx_author_name": "管理员" }
    ]
  }
}
```

#### （4）热门文章

- **方法 / 路径**：`GET /api/articles/hot?limit=5`
- **响应示例**：

```json
{
  "code": 0,
  "message": "ok",
  "data": [
    { "zx_id": 10, "zx_title": "个人博客从 0 到 1 完整搭建指南", "zx_views": 6780, "zx_likes": 0 }
  ]
}
```

#### （5）后台文章列表

- **方法 / 路径**：`GET /api/articles/admin/list`
- **鉴权**：管理员
- **Query 参数**：`page`、`size`、`kw`、`category`（分类 id）、`status`（published/draft）

#### （6）新增文章

- **方法 / 路径**：`POST /api/articles/admin/add`
- **鉴权**：管理员
- **请求参数**：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| zx_title | string | 是 | 标题 |
| zx_content | string | 是 | 正文（HTML） |
| zx_summary | string | 否 | 摘要 |
| zx_category_id | number | 否 | 分类 id |
| zx_tags | string | 否 | 逗号分隔标签 |
| zx_status | string | 否 | published / draft |
| zx_is_top | number | 否 | 1 置顶 / 0 普通 |

- **响应示例**：`{ "code": 0, "message": "新增成功", "data": { "zx_id": 11 } }`

#### （7）修改文章

- **方法 / 路径**：`PUT /api/articles/admin/11`
- **鉴权**：管理员
- **请求参数**：同上
- **响应示例**：`{ "code": 0, "message": "修改成功", "data": null }`

#### （8）删除文章

- **方法 / 路径**：`DELETE /api/articles/admin/11`
- **鉴权**：管理员
- **响应示例**：`{ "code": 0, "message": "删除成功", "data": null }`

#### （9）仪表盘统计

- **方法 / 路径**：`GET /api/articles/admin/stat`
- **鉴权**：管理员
- **响应示例**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "overview": {
      "total_articles": 10,
      "published_articles": 10,
      "total_users": 2,
      "total_comments": 7,
      "total_views": 33551
    },
    "category_stats": [
      { "zx_name": "前端开发", "zx_count": 3 },
      { "zx_name": "后端开发", "zx_count": 2 },
      { "zx_name": "人工智能", "zx_count": 1 },
      { "zx_name": "数据库", "zx_count": 1 }
    ],
    "daily_stats": [
      { "zx_date": "2026-12-03T00:00:00.000Z", "zx_count": 10 }
    ],
    "top_articles": [
      { "zx_id": 10, "zx_title": "个人博客从 0 到 1 完整搭建指南", "zx_views": 6780 }
    ]
  }
}
```

---

### 3.3 分类模块

#### （1）全部分类

- **方法 / 路径**：`GET /api/categories/all`
- **响应示例**：

```json
{
  "code": 0,
  "message": "ok",
  "data": [
    { "zx_id": 1, "zx_name": "前端开发", "zx_slug": "frontend", "zx_description": "HTML/CSS/JavaScript/Vue/React", "zx_icon": "icon-code", "zx_sort": 1, "zx_article_count": 5 }
  ]
}
```

#### （2）后台分类列表

- **方法 / 路径**：`GET /api/categories/admin/list?page=1&size=100`
- **鉴权**：管理员
- **响应示例**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "total": 8,
    "page": 1,
    "size": 100,
    "list": [
      { "zx_id": 1, "zx_name": "前端开发", "zx_slug": "frontend", "zx_description": "HTML/CSS/JavaScript/Vue/React", "zx_icon": "icon-code", "zx_sort": 1, "zx_article_count": 5 }
    ]
  }
}
```

#### （3）新增分类

- **方法 / 路径**：`POST /api/categories/admin/add`
- **鉴权**：管理员
- **请求参数**：`zx_name`（必填）、`zx_slug`（必填，唯一）、`zx_description`、`zx_icon`、`zx_sort`
- **响应示例**：`{ "code": 0, "message": "新增成功", "data": { "zx_id": 9 } }`

#### （4）修改 / 删除分类

- `PUT /api/categories/admin/:id`：参数同新增
- `DELETE /api/categories/admin/:id`
- **鉴权**：管理员

---

### 3.4 评论模块

#### （1）文章评论列表

- **方法 / 路径**：`GET /api/comments/list/1?page=1&size=20`
- **响应示例**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "total": 2,
    "page": 1,
    "size": 20,
    "list": [
      {
        "zx_id": 2,
        "zx_content": "感谢分享这些基础知识！",
        "zx_parent_id": 0,
        "zx_created_at": "2026-12-03T05:36:18.000Z",
        "zx_user_id": 1,
        "zx_username": "admin",
        "zx_nickname": "管理员",
        "zx_avatar": null
      }
    ]
  }
}
```

#### （2）发表评论

- **方法 / 路径**：`POST /api/comments/add`
- **鉴权**：需要（普通用户即可）
- **请求参数**：`zx_article_id`（必填）、`zx_content`（必填，≤1000 字）、`zx_parent_id`（可选）
- **响应示例**：`{ "code": 0, "message": "评论成功", "data": { "zx_id": 8 } }`
- **说明**：成功后文章 `zx_comments_count` 自动 +1

#### （3）后台评论管理

- `GET /api/comments/admin/list?page=1&size=10&kw=关键词`（管理员）
- `DELETE /api/comments/admin/:id`（管理员）

---

### 3.5 AI 模块

#### 生成文章摘要

- **方法 / 路径**：`POST /api/ai/summary`
- **请求参数**：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| zx_title | string | 是 | 文章标题 |
| zx_content | string | 是 | 文章正文（可含 HTML） |

请求示例：

```json
{
  "zx_title": "HTML5 新特性详解",
  "zx_content": "<h2>语义化标签</h2><p>HTML5 引入了大量语义化标签……</p>"
}
```

响应示例：

```json
{
  "code": 0,
  "message": "摘要生成成功",
  "data": {
    "summary": "本文《HTML5 新特性详解》核心要点：语义化标签HTML5 引入了大量语义化标签，让页面结构更加清晰。Canvas 提供了强大的绘图能力，可以实现粒子动画和数据可视化效果。localStorage 和 sessionStorage 提供更大的存储容量。",
    "provider": "本地摘要算法"
  }
}
```

- **说明**：
  1. 配置环境变量 `ZX_LLM_API_KEY`（可选 `ZX_LLM_BASE_URL`、`ZX_LLM_MODEL`）时，`provider` 返回真实模型名（如 `qwen-plus`）；
  2. 未配置或调用失败时降级为本地抽取式摘要，`provider` 为 `本地摘要算法`；
  3. 大模型密钥仅存储在后端，前端不接触。

---

## 四、接口测试截图说明

使用 Apifox / Postman 或浏览器 DevTools Network 面板测试时，建议保存以下截图：

1. `GET /api/articles/list` 200 响应体
2. `POST /api/user/login` 返回 token
3. `POST /api/user/login` 后携带 token 请求 `GET /api/articles/admin/stat` 200
4. 不携带 token 请求 `GET /api/articles/admin/list` 返回 401
5. `POST /api/ai/summary` 返回摘要
