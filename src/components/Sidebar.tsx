import Link from 'next/link'
import Image from 'next/image'
import { Github, Mail, Tag, BookOpen } from 'lucide-react'
import { siteConfig } from '@/config/site'

interface SidebarProps {
  tags: [string, number][] // [tagName, count]
}

export default function Sidebar({ tags }: SidebarProps) {
  return (
    <aside className="space-y-8 hidden lg:block">
      {/* 个人简介卡片 */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
        <div className="flex flex-col items-center text-center">
          <div className="relative w-24 h-24 mb-4">
            <Image
              src="/avatar.svg"
              alt={siteConfig.authorName}
              fill
              className="rounded-full object-cover border-4 border-slate-50 dark:border-slate-700 shadow-sm"
              priority
            />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{siteConfig.authorName}</h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm mb-4 leading-relaxed">
            {siteConfig.siteDescription}
          </p>
          
          <div className="flex items-center justify-center space-x-4 mb-6">
            <a 
              href={siteConfig.githubUrl} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="p-2 bg-slate-100 dark:bg-slate-700 rounded-full text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-600 hover:text-slate-900 dark:hover:text-white transition-all"
              aria-label="GitHub"
            >
              <Github size={18} />
            </a>
            <a 
              href={`mailto:${siteConfig.contactEmail}`} 
              className="p-2 bg-slate-100 dark:bg-slate-700 rounded-full text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-600 hover:text-slate-900 dark:hover:text-white transition-all"
              aria-label="Email"
            >
              <Mail size={18} />
            </a>
          </div>

          <div className="w-full pt-6 border-t border-slate-100 dark:border-slate-700 flex justify-center">
             <Link 
               href="/about" 
               className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
             >
               了解更多 →
             </Link>
          </div>
        </div>
      </div>

      {/* 热门标签 */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
        <h3 className="font-bold text-slate-900 dark:text-white mb-4 flex items-center">
          <Tag className="mr-2 text-purple-500" size={18} />
          热门标签
        </h3>
        <div className="flex flex-wrap gap-2">
          {tags.map(([tag, count]) => (
            <Link
              key={tag}
              href={`/tags/${encodeURIComponent(tag)}`}
              className="group px-3 py-1.5 bg-slate-50 dark:bg-slate-700/50 border border-slate-100 dark:border-slate-700 rounded-lg text-xs hover:border-blue-200 dark:hover:border-blue-500/50 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all flex items-center"
            >
              <span className="text-slate-600 dark:text-slate-300 group-hover:text-blue-600 dark:group-hover:text-blue-400">{tag}</span>
              <span className="ml-1.5 px-1.5 py-0.5 bg-slate-200 dark:bg-slate-600 rounded-full text-[10px] text-slate-500 dark:text-slate-400 group-hover:bg-blue-100 dark:group-hover:bg-blue-800 group-hover:text-blue-600 dark:group-hover:text-blue-300 transition-colors">{count}</span>
            </Link>
          ))}
        </div>
        <div className="mt-4 text-center">
          <Link href="/tags" className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-300 transition-colors">
            查看所有标签
          </Link>
        </div>
      </div>

      {/* 侧边栏底部 */}
      <div>
        <div className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-slate-800 dark:to-slate-800/50 rounded-xl p-5 border border-blue-100 dark:border-slate-700">
           <h3 className="font-semibold text-slate-900 dark:text-white mb-2 flex items-center">
             <BookOpen size={16} className="mr-2 text-blue-500" />
             订阅更新
           </h3>
           <p className="text-xs text-slate-600 dark:text-slate-400 mb-3">
             通过 RSS 订阅我的博客，不错过任何更新。
           </p>
           <Link 
             href="/rss" 
             className="block w-full py-2 text-center bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 text-xs font-medium rounded-lg border border-blue-100 dark:border-slate-600 hover:shadow-sm transition-all"
           >
             获取 RSS 链接
           </Link>
        </div>
      </div>
    </aside>
  )
}
