interface WebsiteSchemaProps {
  siteUrl?: string
  siteName?: string
  siteDescription?: string
  authorName?: string
}

import { siteConfig } from '@/config/site'

export function WebsiteSchema({
  siteUrl = siteConfig.siteUrl,
  siteName = siteConfig.siteName,
  siteDescription = siteConfig.siteDescription,
  authorName = siteConfig.authorName
}: WebsiteSchemaProps) {
  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": siteName,
    "description": siteDescription,
    "url": siteUrl,
    "potentialAction": {
      "@type": "SearchAction",
      "target": {
        "@type": "EntryPoint",
        "urlTemplate": `${siteUrl}/search?q={search_term_string}`
      },
      "query-input": "required name=search_term_string"
    },
    "author": {
      "@type": "Person",
      "name": authorName,
      "url": `${siteUrl}/about`
    },
    "publisher": {
      "@type": "Organization",
      "name": siteName,
      "logo": {
        "@type": "ImageObject",
        "url": `${siteUrl}/logo.svg`
      }
    },
    "inLanguage": "zh-CN"
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ 
        __html: JSON.stringify(websiteSchema, null, 2) 
      }}
    />
  )
}
