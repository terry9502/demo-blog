// src/app/sitemap.ts
import { getAllPosts, getAllTags } from '@/lib/blog'
import { MetadataRoute } from 'next'
import { siteConfig } from '@/config/site'

// 移除静态导出强制配置
// export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = siteConfig.siteUrl
  const posts = getAllPosts()
  const tags = getAllTags()

  const postUrls = posts.map((post) => {
    let lastModified = new Date(post.date)
    if (isNaN(lastModified.getTime())) {
      lastModified = new Date() // Fallback to current date
    }
    return {
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }
  })

  const tagUrls = tags.map((tag) => ({
    url: `${baseUrl}/tags/${encodeURIComponent(tag)}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.6,
  }))

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/search`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    ...postUrls,
    ...tagUrls,
  ]
}
