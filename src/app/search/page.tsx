import { getAllPosts, PostData } from '@/lib/blog'
import SearchClient from '@/components/SearchClient'
import Footer from '@/components/Footer'

export const metadata = {
  title: '搜索文章',
  description: '搜索博客中的技术文章'
}

export default function SearchPage() {
  let allPosts: PostData[] = []

  try {
    allPosts = getAllPosts()
  } catch (error) {
    console.error('获取文章数据失败:', error)
    allPosts = []
  }

  // ✅ 使用 Props 传递数据，而不是脚本标签
  return (
    <main className="h-full overflow-y-auto no-scrollbar">
      <div className="container mx-auto px-4 py-8">
        <SearchClient initialPosts={allPosts} />
      </div>
      <Footer />
    </main>
  )
}