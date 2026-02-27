---
title: 如何定制站点信息
date: 2026-02-26
description: 用 siteConfig 与环境变量快速替换站点标题、域名、作者信息
tags: ['配置', '模板', 'SEO']
coverImage: /images/default-blog-cover.svg
---

本模板把站点的核心信息集中在 `src/config/site.ts`，并支持通过 `NEXT_PUBLIC_*` 环境变量覆盖。

常用字段：

- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_SITE_NAME`
- `NEXT_PUBLIC_SITE_DESCRIPTION`
- `NEXT_PUBLIC_AUTHOR_NAME`
- `NEXT_PUBLIC_CONTACT_EMAIL`
- `NEXT_PUBLIC_GITHUB_URL`

修改后重新启动开发服务器即可生效。

