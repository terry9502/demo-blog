import { getAllPosts } from '@/lib/blog'
import Sidebar from '@/components/Sidebar'
import InfinitePostList from '@/components/InfinitePostList'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import Footer from '@/components/Footer'

export default function HomePage() {
  const allPosts = getAllPosts()
  
  // 首页显示前10篇
  const displayPosts = allPosts.slice(0, 10)

  // 获取所有标签及其文章数量
  const tagCounts = allPosts.reduce<Record<string, number>>((acc, post) => {
    post.tags.forEach(tag => {
      acc[tag] = (acc[tag] || 0) + 1
    })
    return acc
  }, {})
  
  const popularTags = Object.entries(tagCounts)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 15) // 显示前15个热门标签

  return (
    <div className="container mx-auto max-w-7xl h-full px-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 h-full">
        {/* 左侧主要内容区域 - 独立滚动 */}
        <main className="lg:col-span-8 h-full overflow-y-auto no-scrollbar pb-8">
          <div className="space-y-8 pt-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="w-2 h-8 bg-blue-600 rounded-full inline-block"></span>
                最新文章
              </h1>
              <Link 
                href="/blog" 
                className="group flex items-center text-sm font-medium text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 transition-colors"
              >
                查看所有文章 
                <ArrowRight size={16} className="ml-1 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
            
            <InfinitePostList initialPosts={displayPosts} />
            
          </div>
          <Footer />
        </main>

        {/* 右侧侧边栏 - 独立滚动 */}
        <aside className="hidden lg:block lg:col-span-4 pl-0 lg:pl-4 h-full overflow-y-auto no-scrollbar pt-8 pb-8">
          <Sidebar tags={popularTags} />
        </aside>
      </div>
    </div>
  )
}
