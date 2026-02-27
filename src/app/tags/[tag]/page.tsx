// src/app/tags/[tag]/page.tsx
import { getAllTags, getPostsByTag, getAllPosts } from '@/lib/blog'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Tag } from 'lucide-react'
import Sidebar from '@/components/Sidebar'
import PostList from '@/components/PostList'

import Footer from '@/components/Footer'

interface PageProps {
  params: Promise<{ tag: string }>
}

export default async function TagDetailPage({ params }: PageProps) {
  const { tag: encodedTag } = await params
  const tag = decodeURIComponent(encodedTag)
  
  const allTags = getAllTags()
  
  // 验证标签是否存在
  if (!allTags.includes(tag)) {
    notFound()
  }
  
  const tagPosts = getPostsByTag(tag)
  const allPosts = getAllPosts()

  // 侧边栏需要的标签数据
  const tagCounts = allPosts.reduce<Record<string, number>>((acc, post) => {
    post.tags.forEach(t => {
      acc[t] = (acc[t] || 0) + 1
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
              <div className="flex items-center justify-center lg:justify-start gap-3 mb-4">
                <span className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-xl">
                  <Tag className="text-blue-600 dark:text-blue-400" size={32} />
                </span>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                  {tag}
                </h1>
              </div>
              <p className="text-lg text-slate-600 dark:text-slate-300">
                包含标签 <span className="font-semibold text-blue-600 dark:text-blue-400">“{tag}”</span> 的文章共 {tagPosts.length} 篇
              </p>
            </header>

            <PostList posts={tagPosts} />
            
            <div className="pt-8 text-center">
               <Link 
                 href="/tags" 
                 className="inline-flex items-center justify-center px-6 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-medium rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-blue-600 dark:hover:text-blue-400 transition-all shadow-sm hover:shadow"
               >
                 查看所有标签
               </Link>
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

// 生成元数据
export async function generateMetadata({ params }: PageProps) {
  const { tag: encodedTag } = await params
  const tag = decodeURIComponent(encodedTag)
  
  const allTags = getAllTags()
  if (!allTags.includes(tag)) {
    return {
      title: '标签未找到'
    }
  }
  
  const tagPosts = getPostsByTag(tag)
  
  return {
    title: `${tag} 标签 - 技术博客`,
    description: `浏览标签「${tag}」下的所有文章，共 ${tagPosts.length} 篇相关内容`,
    keywords: [tag, ...tagPosts.flatMap(post => post.tags)],
    openGraph: {
      title: `${tag} 标签`,
      description: `发现标签「${tag}」下的 ${tagPosts.length} 篇技术文章`,
      type: 'website',
    },
  }
}