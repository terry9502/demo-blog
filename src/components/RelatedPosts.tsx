'use client'
import Link from 'next/link'
import { PostData } from '@/lib/blog'
import { Calendar, Clock, ArrowRight, Lightbulb } from 'lucide-react'

interface RelatedPostsProps {
  relatedPosts: PostData[]
}

export default function RelatedPosts({ relatedPosts }: RelatedPostsProps) {
  if (relatedPosts.length === 0) {
    return null
  }

  return (
    <section className="mt-16 pt-8 border-t border-slate-100 dark:border-slate-800">
      {/* 标题部分 */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center">
          <div className="p-2 bg-yellow-50 dark:bg-yellow-900/30 rounded-lg mr-3 text-yellow-600 dark:text-yellow-400">
            <Lightbulb size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              延伸阅读
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              基于标签和内容为您推荐
            </p>
          </div>
        </div>
        
        <Link
          href="/blog"
          className="hidden md:inline-flex items-center text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 text-sm font-medium transition-colors group"
        >
          查看更多
          <ArrowRight size={16} className="ml-1 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
      
      {/* 文章卡片网格 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {relatedPosts.map((post) => (
          <Link 
            key={post.slug}
            href={`/blog/${post.slug}`}
            className="group block bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 hover:border-blue-200 dark:hover:border-blue-800 hover:shadow-md transition-all p-5"
          >
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-3">
              <span className="flex items-center">
                <Calendar size={12} className="mr-1 opacity-70" />
                {new Date(post.date).toLocaleDateString('zh-CN')}
              </span>
              <span className="w-1 h-1 bg-slate-300 dark:bg-slate-600 rounded-full" />
              <span className="flex items-center">
                <Clock size={12} className="mr-1 opacity-70" />
                {post.readingTime.text}
              </span>
            </div>

            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2 line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              {post.title}
            </h3>

            <p className="text-slate-600 dark:text-slate-400 text-sm mb-4 line-clamp-2">
              {post.description}
            </p>

            <div className="flex items-center text-blue-600 dark:text-blue-400 text-sm font-medium">
              阅读文章
              <ArrowRight size={14} className="ml-1 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
