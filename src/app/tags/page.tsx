// src/app/tags/page.tsx
import { getAllPosts, getAllTags } from '@/lib/blog'
import Link from 'next/link'
import { Tag, BookOpen, Hash } from 'lucide-react'
import Sidebar from '@/components/Sidebar'
import Footer from '@/components/Footer'

export const metadata = {
  title: '标签 - 技术博客',
  description: '浏览所有技术标签，发现感兴趣的内容分类'
}

export default function TagsPage() {
  const allPosts = getAllPosts()
  const allTags = getAllTags()

  // 计算每个标签的文章数量
  const tagCounts = allTags.map(tag => {
    const count = allPosts.filter(post => post.tags.includes(tag)).length
    return { tag, count }
  }).sort((a, b) => b.count - a.count)

  // 侧边栏需要的标签数据
  const sidebarTags = tagCounts
    .map(({ tag, count }) => [tag, count] as [string, number])
    .slice(0, 15)

  return (
    <div className="container mx-auto max-w-7xl h-full px-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 h-full">
        {/* 左侧主要内容区域 */}
        <main className="lg:col-span-8 h-full overflow-y-auto no-scrollbar pb-8">
          <div className="space-y-8 pt-8">
            <header className="text-center lg:text-left border-b border-slate-100 dark:border-slate-800 pb-8">
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-4 flex items-center justify-center lg:justify-start gap-3">
                <Hash className="text-blue-600 dark:text-blue-400" size={32} />
                标签云
              </h1>
              <p className="text-lg text-slate-600 dark:text-slate-300">
                探索 {allTags.length} 个技术标签，发现感兴趣的内容分类
              </p>
            </header>

            <div className="bg-white dark:bg-slate-800 rounded-xl p-8 border border-slate-100 dark:border-slate-700 shadow-sm">
              <div className="flex flex-wrap gap-4">
                {tagCounts.map(({ tag, count }) => {
                  // 根据文章数量设置不同的大小和样式
                  const isPopular = count >= 5
                  const isNormal = count >= 3 && count < 5
                  
                  return (
                    <Link
                      key={tag}
                      href={`/tags/${encodeURIComponent(tag)}`}
                      className={`group inline-flex items-center gap-2 rounded-lg transition-all ${
                        isPopular
                          ? 'px-3 py-2 text-base md:px-5 md:py-3 md:text-lg bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border border-blue-100 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/50'
                          : isNormal
                          ? 'px-2.5 py-1.5 text-sm md:px-4 md:py-2 md:text-base bg-slate-50 dark:bg-slate-700/50 text-slate-700 dark:text-slate-300 border border-slate-100 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 hover:border-blue-200 dark:hover:border-blue-500/50 hover:text-blue-600 dark:hover:text-blue-400'
                          : 'px-2 py-1 text-xs md:px-3 md:py-1.5 md:text-sm bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400'
                      }`}
                    >
                      <Tag 
                        className={`${isPopular ? 'text-blue-500 w-4 h-4 md:w-[18px] md:h-[18px]' : isNormal ? 'opacity-70 w-3.5 h-3.5 md:w-4 md:h-4' : 'opacity-70 w-3 h-3 md:w-3.5 md:h-3.5'}`} 
                      />
                      <span className="font-medium">{tag}</span>
                      <span className={`flex items-center justify-center rounded-full text-xs font-medium ${
                        isPopular 
                          ? 'bg-blue-200 dark:bg-blue-800 text-blue-800 dark:text-blue-200 w-5 h-5 md:w-6 md:h-6' 
                          : 'bg-slate-200 dark:bg-slate-600 text-slate-600 dark:text-slate-300 w-4 h-4 md:w-5 md:h-5'
                      }`}>
                        {count}
                      </span>
                    </Link>
                  )
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gradient-to-br from-blue-50 to-white dark:from-slate-800 dark:to-slate-800/50 p-6 rounded-xl border border-blue-100 dark:border-slate-700">
                <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-2">{allTags.length}</div>
                <div className="text-sm text-slate-600 dark:text-slate-400">总标签数</div>
              </div>
              <div className="bg-gradient-to-br from-purple-50 to-white dark:from-slate-800 dark:to-slate-800/50 p-6 rounded-xl border border-purple-100 dark:border-slate-700">
                <div className="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-2">{allPosts.length}</div>
                <div className="text-sm text-slate-600 dark:text-slate-400">总文章数</div>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-white dark:from-slate-800 dark:to-slate-800/50 p-6 rounded-xl border border-green-100 dark:border-slate-700">
                <Link href="/blog" className="group h-full flex flex-col justify-center">
                  <div className="flex items-center text-green-600 dark:text-green-400 font-semibold mb-1 group-hover:translate-x-1 transition-transform">
                    浏览所有文章 <BookOpen size={16} className="ml-2" />
                  </div>
                  <div className="text-sm text-slate-600 dark:text-slate-400">去博客列表看看</div>
                </Link>
              </div>
            </div>
          </div>
          <Footer />
        </main>

        {/* 右侧侧边栏 */}
        <aside className="hidden lg:block lg:col-span-4 pl-0 lg:pl-4 h-full overflow-y-auto no-scrollbar pt-8 pb-8">
          <Sidebar tags={sidebarTags} />
        </aside>
      </div>
    </div>
  )
}