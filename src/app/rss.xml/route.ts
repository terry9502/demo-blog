import { getAllPosts } from '@/lib/blog'
import { escapeXml, generatePostSummary, defaultRssConfig } from '@/lib/rss'

export async function GET() {
  const posts = getAllPosts()
  
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(defaultRssConfig.title)}</title>
    <link>${defaultRssConfig.siteUrl}</link>
    <description>${escapeXml(defaultRssConfig.description)}</description>
    <language>${defaultRssConfig.language}</language>
    <managingEditor>${defaultRssConfig.author.email} (${defaultRssConfig.author.name})</managingEditor>
    <webMaster>${defaultRssConfig.author.email} (${defaultRssConfig.author.name})</webMaster>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${defaultRssConfig.feedUrl}" rel="self" type="application/rss+xml"/>
    ${posts.map((post) => `
    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${defaultRssConfig.siteUrl}/blog/${post.slug}</link>
      <guid isPermaLink="true">${defaultRssConfig.siteUrl}/blog/${post.slug}</guid>
      <pubDate>${new Date(post.date).toUTCString()}</pubDate>
      <description>${escapeXml(post.description || generatePostSummary(post.content))}</description>
      ${post.tags.map(tag => `<category>${escapeXml(tag)}</category>`).join('')}
    </item>
    `).join('')}
  </channel>
</rss>`

  return new Response(xml, {
    headers: {
      'Content-Type': 'text/xml',
      'Cache-Control': 's-maxage=3600, stale-while-revalidate',
    },
  })
}
