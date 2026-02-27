// src/app/blog/[slug]/page.tsx
import { getAllPosts, getPostBySlug } from '@/lib/blog'
import { getRelatedPosts } from '@/lib/relatedPosts'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Calendar, Clock, Tag } from 'lucide-react'
import RelatedPosts from '@/components/RelatedPosts'
import SocialShare from '@/components/SocialShare'
import dynamic from 'next/dynamic'
import TableOfContents from '@/components/TableOfContents'
import { ArticleSchema } from '@/components/StructuredData'
import EnhancedMarkdownRenderer from '@/components/EnhancedMarkdownRenderer'
import Footer from '@/components/Footer'
import { siteConfig } from '@/config/site'

// 简化的动态导入
const Comments = dynamic(() => import('@/components/Comments'))

interface PageProps {
  params: Promise<{ slug: string }>
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params
  const decodedSlug = decodeURIComponent(slug)
  
  try {
    const post = getPostBySlug(decodedSlug)
    const allPosts = getAllPosts()
    const relatedPosts = getRelatedPosts(post, allPosts, 3)
    
    // 获取同类型文章（基于第一个标签）
    const sameTagPosts = post.tags.length > 0 
      ? allPosts
          .filter(p => p.tags.includes(post.tags[0]) && p.slug !== post.slug)
          .slice(0, 5)
      : []

    return (
      <>
        {/* 添加结构化数据 */}
        <ArticleSchema 
          post={post} 
        />
        
        <div className="container mx-auto max-w-7xl h-full px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 h-full">
            
            {/* 左侧推荐列表 - 仅在超大屏幕显示 */}
            <aside className="hidden xl:block xl:col-span-2 h-full overflow-y-auto no-scrollbar pt-8 pb-8">
               <div className="space-y-6">
                 {/* 返回按钮 */}
                 <Link 
                    href="/blog" 
                    className="inline-flex items-center gap-2 text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 transition-colors text-sm font-medium group mb-4"
                  >
                    <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                    返回
                  </Link>

                 {sameTagPosts.length > 0 && (
                   <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 border border-slate-100 dark:border-slate-700/50">
                     <h3 className="font-bold text-slate-900 dark:text-white mb-4 flex items-center text-sm">
                       <Tag size={16} className="mr-2 text-blue-500" />
                       相关推荐
                     </h3>
                     <div className="space-y-4">
                       {sameTagPosts.map(p => (
                         <Link 
                           key={p.slug}
                           href={`/blog/${p.slug}`}
                           className="block group"
                         >
                           <h4 className="text-sm font-medium text-slate-700 dark:text-slate-300 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2 mb-1">
                             {p.title}
                           </h4>
                           <div className="text-xs text-slate-500 dark:text-slate-500">
                             {new Date(p.date).toLocaleDateString('zh-CN')}
                           </div>
                         </Link>
                       ))}
                     </div>
                     <Link 
                       href={`/tags/${encodeURIComponent(post.tags[0])}`}
                       className="block mt-4 text-xs text-center text-blue-600 dark:text-blue-400 hover:underline"
                     >
                       更多 →
                     </Link>
                   </div>
                 )}
               </div>
            </aside>

            {/* 中间文章内容区域 */}
            <main 
              id="article-scroll-container"
              className="lg:col-span-9 xl:col-span-7 min-w-0 h-full overflow-y-auto no-scrollbar pb-8"
            >
              <div className="pb-16 lg:pr-8 pt-8">
                {/* 封面图 */}
                <div className="xl:hidden mb-6">
                  <Link 
                    href="/blog" 
                    className="inline-flex items-center gap-2 text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 transition-colors text-sm font-medium group"
                  >
                    <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                    返回文章列表
                  </Link>
                </div>

                {/* 置顶文章标识 */}
                {post.pinned && (
                  <div className="mb-6 px-4 py-2 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-800 rounded-lg inline-flex items-center text-sm font-medium">
                    <span className="mr-2">📌</span>
                    置顶文章
                  </div>
                )}

                {/* 文章头部 */}
                <header className="mb-8 pb-8 border-b border-slate-100 dark:border-slate-800">
                  <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-6 leading-tight">
                    {post.title}
                  </h1>
                  
                  {/* 文章元信息 */}
                  <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-sm text-slate-500 dark:text-slate-400 mb-6">
                    <div className="flex items-center">
                      <Calendar className="mr-2 opacity-70" size={16} />
                      <time dateTime={post.date}>
                        {new Date(post.date).toLocaleDateString('zh-CN', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </time>
                    </div>
                    <div className="flex items-center">
                      <Clock className="mr-2 opacity-70" size={16} />
                      <span>{post.readingTime.text}</span>
                    </div>
                  </div>

                  {/* 标签 */}
                  <div className="flex flex-wrap gap-2">
                    {post.tags.map((tag) => (
                      <Link
                        key={tag}
                        href={`/tags/${encodeURIComponent(tag)}`}
                        className="inline-flex items-center px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-lg text-sm hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                      >
                        <Tag className="mr-1.5 opacity-70" size={14} />
                        {tag}
                      </Link>
                    ))}
                  </div>
                </header>

                {/* 文章内容 */}
                <article className="prose prose-lg prose-slate dark:prose-invert max-w-none mb-12 prose-headings:scroll-mt-24 prose-img:rounded-xl prose-pre:border prose-pre:border-slate-200 dark:prose-pre:border-slate-700">
                  <EnhancedMarkdownRenderer content={post.content} />
                </article>
                
                {/* 分享组件 */}
                <div className="py-8 border-t border-slate-100 dark:border-slate-800">
                  <SocialShare 
                    title={post.title} 
                    description={post.description}
                  />
                </div>

                {/* 相关文章 */}
                <div className="mt-8">
                  <RelatedPosts relatedPosts={relatedPosts} />
                </div>

                {/* 评论区 */}
                <div className="mt-12">
                  <Comments slug={decodedSlug} />
                </div>
              </div>
              <Footer />
            </main>

            {/* 右侧目录栏 - 在大屏幕上显示 */}
            <aside className="hidden lg:block lg:col-span-3 h-full overflow-y-auto no-scrollbar pt-8 pb-8">
              <TableOfContents/>
            </aside>
          </div>
          
          {/* 移动端目录 - 在小屏幕上显示 */}
          <div className="lg:hidden">
             <TableOfContents/>
          </div>
        </div>
      </>
    )
  } catch {
    notFound()
  }
}

// 移除静态路径生成，改为动态路由
// export async function generateStaticParams() {
//   const posts = getAllPosts()
//   return posts.map((post) => ({
//     slug: post.slug,
//   }))
// }

// 生成元数据
export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params
  const decodedSlug = decodeURIComponent(slug)
  
  try {
    const post = getPostBySlug(decodedSlug)
    
    return {
      title: `${post.title} | ${siteConfig.siteName}`,
      description: post.description,
      authors: [{ name: siteConfig.authorName }],
      keywords: post.tags,
      openGraph: {
        title: post.title,
        description: post.description,
        type: 'article',
        publishedTime: post.date,
        authors: [siteConfig.authorName],
        tags: post.tags,
        // images: [siteMetadata.socialBanner], // TODO: Add social banner
      },
      twitter: {
        card: 'summary_large_image',
        title: post.title,
        description: post.description,
        // images: [siteMetadata.socialBanner], // TODO: Add social banner
      },
    }
  } catch {
    return {
      title: '文章未找到',
    }
  }
}
