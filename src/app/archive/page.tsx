import { getAllPosts } from '@/lib/blog'
import Link from 'next/link'
import { Calendar, Clock, ArrowRight } from 'lucide-react'
import Sidebar from '@/components/Sidebar'
import Footer from '@/components/Footer'

export const metadata = {
  title: '归档 - 技术博客',
  description: '查看所有历史文章，按年份归档'
}

export default function ArchivePage() {
  const allPosts = getAllPosts()

  // 按年份分组文章
  const postsByYear = allPosts.reduce((acc, post) => {
    const year = new Date(post.date).getFullYear()
    if (!acc[year]) {
      acc[year] = []
    }
    acc[year].push(post)
    return acc
  }, {} as Record<number, typeof allPosts>)

  // 年份降序排序
  const years = Object.keys(postsByYear).map(Number).sort((a, b) => b - a)

  // 侧边栏需要的标签数据
  const tagCounts = allPosts.reduce<Record<string, number>>((acc, post) => {
    post.tags.forEach(tag => {
      acc[tag] = (acc[tag] || 0) + 1
    })
    return acc
  }, {})
  
  const sidebarTags = Object.entries(tagCounts)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 15)

  return (
    <div className="container mx-auto max-w-7xl h-full px-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 h-full">
        {/* 左侧主要内容区域 */}
        <main className="lg:col-span-8 h-full overflow-y-auto no-scrollbar pb-8">
          <div className="space-y-8 pt-8">
            <header className="border-b border-slate-100 dark:border-slate-800 pb-8 text-center lg:text-left">
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-4 flex items-center justify-center lg:justify-start gap-3">
                <Calendar className="text-blue-600 dark:text-blue-400" size={32} />
                文章归档
              </h1>
              <p className="text-lg text-slate-600 dark:text-slate-300">
                共 {allPosts.length} 篇文章，记录成长的足迹
              </p>
            </header>

            <div className="space-y-12 relative">
              {/* 时间轴线 */}
              <div className="absolute left-8 top-4 bottom-0 w-0.5 bg-slate-200 dark:bg-slate-700 hidden md:block"></div>

              {years.map(year => (
                <div key={year} className="relative">
                  {/* 年份标记 */}
                  <div className="flex items-center gap-4 mb-6">
                    <span className="text-4xl font-bold text-slate-200 dark:text-slate-700 md:hidden">{year}</span>
                    <div className="hidden md:flex items-center justify-center w-16 h-16 bg-white dark:bg-slate-900 border-4 border-blue-50 dark:border-slate-800 rounded-full z-10 relative shadow-sm">
                      <span className="text-xl font-bold text-blue-600 dark:text-blue-400">{year}</span>
                    </div>
                    <div className="hidden md:block text-2xl font-bold text-slate-900 dark:text-white ml-2">
                      {year} 年
                    </div>
                  </div>

                  <div className="space-y-4 md:pl-24">
                    {postsByYear[year].map((post) => (
                      <article 
                        key={post.slug}
                        className="group bg-white dark:bg-slate-800 rounded-xl p-5 border border-slate-100 dark:border-slate-700 hover:border-blue-200 dark:hover:border-blue-800 hover:shadow-md transition-all relative"
                      >
                        {/* 移动端时间轴点 */}
                        <div className="absolute -left-5 top-8 w-2 h-2 bg-blue-300 rounded-full md:hidden"></div>

                        <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mb-2">
                              <span className="flex items-center">
                                <Calendar size={12} className="mr-1 opacity-70" />
                                {new Date(post.date).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })}
                              </span>
                              <span className="w-1 h-1 bg-slate-300 dark:bg-slate-600 rounded-full" />
                              <span className="flex items-center">
                                <Clock size={12} className="mr-1 opacity-70" />
                                {post.readingTime.text}
                              </span>
                            </div>
                            
                            <Link href={`/blog/${post.slug}`} className="block group-hover:translate-x-1 transition-transform">
                              <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                {post.title}
                              </h3>
                            </Link>
                          </div>

                          <Link 
                            href={`/blog/${post.slug}`}
                            className="self-start sm:self-center px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-700/50 rounded-lg group-hover:bg-blue-50 dark:group-hover:bg-blue-900/30 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors flex items-center"
                          >
                            阅读 <ArrowRight size={12} className="ml-1" />
                          </Link>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              ))}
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