export const dynamic = 'force-static'
import { MetadataRoute } from 'next'
import { siteConfig } from '@/config/site'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/_next/', '/admin/', '/search?*'],
    },
    sitemap: `${siteConfig.siteUrl}/sitemap.xml`,
  }
}
