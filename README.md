# Blog（全栈：前台 + 管理后台 + Node API）

一个可运行的全栈博客项目：前台用于浏览文章/相册并提交评论与留言；后台用于登录后管理文章、相册、评论审核、分类与标签。前端基于 React + Vite，后端基于 Node.js（Express）+ Prisma + SQLite，默认通过 `.env` 配置端口与 API 地址。

## 技术栈

- 前端：React 18 + TypeScript（入口：[main.tsx](file:///d:/code/study/blog/src/main.tsx)）
- 路由：React Router 7（[routes.tsx](file:///d:/code/study/blog/src/app/routes.tsx)）
- 构建：Vite 6（[vite.config.ts](file:///d:/code/study/blog/vite.config.ts)）
- 样式：Tailwind CSS v4 + CSS 变量主题（[theme.css](file:///d:/code/study/blog/src/styles/theme.css)）
- 组件/交互：Radix UI 封装（[components/ui](file:///d:/code/study/blog/src/app/components/ui)）+ cmdk + sonner
- 后端：Node.js + Express（[server/src/index.ts](file:///d:/code/study/blog/server/src/index.ts)）
- 数据库：Prisma + SQLite（[schema.prisma](file:///d:/code/study/blog/prisma/schema.prisma)）

## 功能概览

### 前台

- 文章：列表/详情（支持后端数据）、阅读统计（浏览自动累加）、评论提交（待审核）
  - 页面：[Home.tsx](file:///d:/code/study/blog/src/app/pages/Home.tsx) / [Blog.tsx](file:///d:/code/study/blog/src/app/pages/Blog.tsx) / [Post.tsx](file:///d:/code/study/blog/src/app/pages/Post.tsx)
- 相册：相册列表（支持后端数据）
  - 页面：[Albums.tsx](file:///d:/code/study/blog/src/app/pages/Albums.tsx)
- 留言：关于页表单提交到后端
  - 页面：[About.tsx](file:///d:/code/study/blog/src/app/pages/About.tsx)

### 管理后台

- 登录：`/admin/login`（HttpOnly Cookie 会话），未登录访问 `/admin/*` 自动跳转登录页
  - 页面：[Login.tsx](file:///d:/code/study/blog/src/app/pages/admin/Login.tsx)
  - 鉴权入口：[AdminLayout.tsx](file:///d:/code/study/blog/src/app/components/AdminLayout.tsx)
- 仪表盘：统计（文章数/访问量/待审评论/未读私信）+ 最近发布
  - 页面：[Dashboard.tsx](file:///d:/code/study/blog/src/app/pages/admin/Dashboard.tsx)
- 文章管理：列表/搜索/草稿与发布/新建与编辑/删除
  - 页面：[PostsManager.tsx](file:///d:/code/study/blog/src/app/pages/admin/PostsManager.tsx)
- 相册管理：列表/新建/编辑/删除
  - 页面：[AlbumsManager.tsx](file:///d:/code/study/blog/src/app/pages/admin/AlbumsManager.tsx)
- 互动管理：评论列表与审核（通过/拒绝）+ 私信列表与标记已读
  - 页面：[Interactions.tsx](file:///d:/code/study/blog/src/app/pages/admin/Interactions.tsx)
- 分类与标签：列表/新增/删除
  - 页面：[Settings.tsx](file:///d:/code/study/blog/src/app/pages/admin/Settings.tsx)

## 前端优化与体验增强

- 暗色模式：next-themes + CSS 变量设计令牌
  - Provider：[main.tsx](file:///d:/code/study/blog/src/main.tsx)
  - 主题令牌：[theme.css](file:///d:/code/study/blog/src/styles/theme.css)
- Command Palette：`Ctrl/⌘K` 搜索页面与文章，支持操作入口
  - [CommandPalette.tsx](file:///d:/code/study/blog/src/app/components/CommandPalette.tsx)
- 路由体验：路由级懒加载 + 加载态 + 预取策略（hover/focus/idle 预取）
  - 路由：[routes.tsx](file:///d:/code/study/blog/src/app/routes.tsx)
  - 加载态：[App.tsx](file:///d:/code/study/blog/src/app/App.tsx)
- 图片优化：首屏关键图优先、列表图懒加载、补齐 alt/decoding 等属性
  - [PostCard.tsx](file:///d:/code/study/blog/src/app/components/PostCard.tsx)

## 后端与数据

### 数据模型

- 用户：`User`
- 文章：`Post`（支持 `DRAFT/PUBLISHED`）、`Category`、`Tag`、`PostTag`
- 互动：`Comment`（`PENDING/APPROVED/REJECTED`）、`Message`
- 统计：`PageView`（预留）
- 定义： [schema.prisma](file:///d:/code/study/blog/prisma/schema.prisma)

### API 入口

- Express API： [server/src/index.ts](file:///d:/code/study/blog/server/src/index.ts)
- Prisma Client： [server/src/db.ts](file:///d:/code/study/blog/server/src/db.ts)
- 会话与鉴权： [server/src/auth.ts](file:///d:/code/study/blog/server/src/auth.ts)

## 项目结构

```
prisma/
  schema.prisma
  seed.ts
server/
  src/
    index.ts
    auth.ts
    db.ts
    env.ts
src/
  app/
    api/               # 前端 API 客户端（blog/admin）
    components/        # 布局/业务组件
    components/ui/     # UI 组件封装
    pages/             # 页面（前台 + admin）
    App.tsx
    routes.tsx
  styles/
  main.tsx
```

## 环境变量

复制并按需修改：

```bash
cp .env.example .env
```

- 示例文件：[.env.example](file:///d:/code/study/blog/.env.example)

关键字段：
- `PORT`：后端端口（默认 8789）
- `DATABASE_URL`：SQLite 路径
- `JWT_SECRET`：会话签名密钥
- `ADMIN_EMAIL / ADMIN_PASSWORD`：seed 初始化管理员账号
- `VITE_API_BASE`：前端直连 API 的基地址（本地一般是 `http://localhost:8789`）

## 本地运行

安装依赖：

```bash
npm i
```

初始化数据库并灌入示例数据：

```bash
npm run db:push
npm run db:seed
```

启动后端：

```bash
npm run api:dev
```

启动前端：

```bash
npm run dev
```

### 管理后台登录

- 入口：`/admin/login`
- 默认账号密码（来自 `.env`）：`admin@example.com / admin123456`

## 构建

```bash
npm run build
```

产物输出到 `dist/`。

## 常见问题

### 登录时报 ERR_CONNECTION_REFUSED

- 后端没有成功启动或端口被占用，先确保 `npm run api:dev` 输出包含 `API listening on http://localhost:<PORT>`
- 若端口被占用，修改 `.env` 的 `PORT`，并同步更新 `VITE_API_BASE`
