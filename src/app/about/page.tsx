import Image from 'next/image'
import { MapPin, BookOpen, Mail } from 'lucide-react'
import Footer from '@/components/Footer'
import { getPostBySlug } from '@/lib/blog'
import EnhancedMarkdownRenderer from '@/components/EnhancedMarkdownRenderer'
import { siteConfig } from '@/config/site'

export const metadata = {
  title: `关于 | ${siteConfig.siteName}`,
  description: siteConfig.siteDescription
}

export default function AboutPage() {
  let post
  try {
    post = getPostBySlug('about')
  } catch (error) {
    console.error('About page not found:', error)
    return (
      <main className="h-full overflow-y-auto no-scrollbar">
        <div className="container mx-auto max-w-4xl px-4 py-8">
            <div className="bg-red-50 p-4 rounded-lg text-red-600">
                无法加载关于页面内容，请确保 content/posts/00_System/about.md 文件存在。
            </div>
        </div>
        <Footer />
      </main>
    )
  }

  return (
    <main className="h-full overflow-y-auto no-scrollbar">
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <div className="space-y-8">
          {/* 个人简介头部 */}
          <div className="bg-white dark:bg-slate-800 rounded-xl p-8 border border-slate-100 dark:border-slate-700 shadow-sm text-center lg:text-left">
            <div className="flex flex-col lg:flex-row items-center gap-8">
              <div className="relative w-32 h-32 lg:w-40 lg:h-40 flex-shrink-0">
                <Image
                  src="/avatar.svg"
                  alt={siteConfig.authorName}
                  fill
                  className="rounded-full object-cover border-4 border-white dark:border-slate-700 shadow-lg"
                  priority
                />
                <div className="absolute bottom-2 right-2 w-6 h-6 bg-green-500 border-2 border-white dark:border-slate-800 rounded-full" title="在线"></div>
              </div>
              
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
                  {siteConfig.authorName}
                </h1>
                <p className="text-lg text-slate-600 dark:text-slate-300 mb-4">
                  博客维护者 / 开发者 / 写作者
                </p>
                <div className="flex flex-wrap justify-center lg:justify-start gap-4 text-sm text-slate-500 dark:text-slate-400">
                  {siteConfig.authorLocation && (
                    <span className="flex items-center">
                      <MapPin size={16} className="mr-1" /> {siteConfig.authorLocation}
                    </span>
                  )}
                  {siteConfig.authorOrganization && (
                    <span className="flex items-center">
                      <BookOpen size={16} className="mr-1" /> {siteConfig.authorOrganization}
                    </span>
                  )}
                  {siteConfig.contactEmail && (
                    <a
                      href={`mailto:${siteConfig.contactEmail}`}
                      className="flex items-center hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    >
                      <Mail size={16} className="mr-1" /> 联系我
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 详细介绍 */}
          <div className="bg-white dark:bg-slate-800 rounded-xl p-8 border border-slate-100 dark:border-slate-700 shadow-sm">
            <EnhancedMarkdownRenderer content={post.content} />
          </div>
        </div>
      </div>
      <Footer />
    </main>
  )
}
