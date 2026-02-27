这是一个用于 GitHub 演示的博客模板项目（Next.js App Router + Markdown）。

## 功能

- Markdown/MDX 文章（Front Matter）
- 标签、归档、搜索
- RSS、站点地图、结构化数据
- 暗色模式与基础 SEO

## 本地启动

```bash
npm install
npm run dev
```

打开 http://localhost:3000 预览。

## 写文章

把文章放到 `src/content/posts/` 下（支持任意子目录），文件名会成为文章 slug，例如：

- `src/content/posts/Guides/markdown-basics.md` → `/blog/markdown-basics`

Front Matter 示例：

```yaml
---
title: Markdown 写作示例
date: 2026-02-26
description: 展示常见 Markdown 语法
tags: ['Markdown', '示例']
pinned: true
pinnedOrder: 1
coverImage: /images/default-blog-cover.svg
---
```

## 定制站点信息

站点标题、域名、作者、GitHub、邮箱等信息集中在 [site.ts](file:///d:/demo-blog/src/config/site.ts)。

可通过环境变量覆盖（示例）：

- `NEXT_PUBLIC_SITE_URL=https://example.com`
- `NEXT_PUBLIC_SITE_NAME=Demo Blog`
- `NEXT_PUBLIC_SITE_DESCRIPTION=...`
- `NEXT_PUBLIC_AUTHOR_NAME=Demo Author`
- `NEXT_PUBLIC_CONTACT_EMAIL=name@example.com`
- `NEXT_PUBLIC_GITHUB_URL=https://github.com/yourname`

## 可选：启用评论（Giscus）

本模板默认不启用评论。设置以下变量后会自动显示评论区：

- `NEXT_PUBLIC_GISCUS_REPO=owner/repo`
- `NEXT_PUBLIC_GISCUS_REPO_ID=...`
- `NEXT_PUBLIC_GISCUS_CATEGORY_ID=...`

## 构建

```bash
npm run build
npm run start
```
