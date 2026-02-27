import Link from 'next/link'
import { PostData } from '@/lib/blog'
import { Calendar, Clock, Pin, ArrowRight } from 'lucide-react'

interface PostListProps {
  posts: PostData[]
}

export default function PostList({ posts }: PostListProps) {
  return (
    <div className="space-y-6">
      {posts.map((post) => (
        <article 
          key={post.slug}
          className={`group bg-white dark:bg-slate-800 rounded-xl p-6 border transition-all duration-300 ${
            post.pinned 
              ? 'border-blue-100 dark:border-blue-900/30 shadow-sm' 
              : 'border-slate-100 dark:border-slate-700/50 hover:border-slate-200 dark:hover:border-slate-600 hover:shadow-md'
          }`}
        >
          {/* 顶部元信息 */}
          <div className="flex items-center gap-3 mb-3 text-xs text-slate-500 dark:text-slate-400">
             {post.pinned && (
               <span className="px-2 py-0.5 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-md font-medium flex items-center border border-blue-100 dark:border-blue-800">
                 <Pin size={10} className="mr-1" /> 置顶
               </span>
             )}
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

          <Link href={`/blog/${post.slug}`} className="block group-hover:translate-x-1 transition-transform duration-300">
            <h2 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white mb-3 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              {post.title}
            </h2>
          </Link>

          <p className="text-slate-600 dark:text-slate-400 text-sm md:text-base leading-relaxed mb-4 line-clamp-3">
            {post.description}
          </p>

          <div className="flex items-center justify-between pt-4 border-t border-slate-50 dark:border-slate-700/50">
            <div className="flex flex-wrap gap-2">
              {post.tags.slice(0, 3).map(tag => (
                <Link
                  key={tag}
                  href={`/tags/${encodeURIComponent(tag)}`}
                  className="px-2 py-1 bg-slate-50 dark:bg-slate-700/50 text-slate-500 dark:text-slate-400 rounded-md text-xs hover:bg-slate-100 dark:hover:bg-slate-600 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                >
                  #{tag}
                </Link>
              ))}
            </div>
            <Link 
              href={`/blog/${post.slug}`}
              className="inline-flex items-center text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 group/link"
            >
              阅读全文 
              <ArrowRight size={14} className="ml-1 group-hover/link:translate-x-1 transition-transform" />
            </Link>
          </div>
        </article>
      ))}
    </div>
  )
}
