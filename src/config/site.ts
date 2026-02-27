export const siteConfig = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://example.com',
  siteName: process.env.NEXT_PUBLIC_SITE_NAME || 'Demo Blog',
  siteDescription:
    process.env.NEXT_PUBLIC_SITE_DESCRIPTION ||
    '一个基于 Next.js + Markdown 的博客模板，用于快速搭建可部署的个人/团队博客。',
  locale: process.env.NEXT_PUBLIC_SITE_LOCALE || 'zh-CN',

  authorName: process.env.NEXT_PUBLIC_AUTHOR_NAME || 'Demo Author',
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'name@example.com',
  githubUrl: process.env.NEXT_PUBLIC_GITHUB_URL || 'https://github.com/yourname',

  authorLocation: process.env.NEXT_PUBLIC_AUTHOR_LOCATION || '',
  authorOrganization: process.env.NEXT_PUBLIC_AUTHOR_ORG || '',
} as const

