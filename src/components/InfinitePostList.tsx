'use client'

import { useEffect, useState, useRef, useCallback } from 'react'
import { PostData } from '@/lib/blog'
import PostList from './PostList'

interface InfinitePostListProps {
  initialPosts: PostData[]
}

export default function InfinitePostList({ initialPosts }: InfinitePostListProps) {
  const [posts, setPosts] = useState<PostData[]>(initialPosts)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const loaderRef = useRef<HTMLDivElement>(null)

  const loadMorePosts = useCallback(async () => {
    if (loading || !hasMore) return

    setLoading(true)
    try {
      const nextPage = page + 1
      const res = await fetch(`/api/posts?page=${nextPage}&limit=10`)
      
      if (!res.ok) {
        throw new Error('Failed to fetch posts')
      }

      const data = await res.json()
      
      if (data.posts && data.posts.length > 0) {
        setPosts((prev) => {
          // Filter out duplicates just in case
          const existingSlugs = new Set(prev.map(p => p.slug))
          const newPosts = data.posts.filter((p: PostData) => !existingSlugs.has(p.slug))
          return [...prev, ...newPosts]
        })
        setPage(nextPage)
        setHasMore(data.hasMore)
      } else {
        setHasMore(false)
      }
    } catch (error) {
      console.error('Failed to load more posts:', error)
    } finally {
      setLoading(false)
    }
  }, [page, loading, hasMore])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadMorePosts()
        }
      },
      { threshold: 0.1 }
    )

    const current = loaderRef.current
    if (current) observer.observe(current)

    return () => {
      if (current) observer.unobserve(current)
    }
  }, [loadMorePosts])

  return (
    <div className="space-y-8">
      <PostList posts={posts} />
      
      {hasMore && (
        <div ref={loaderRef} className="py-8 flex justify-center">
          {loading ? (
            <div className="flex items-center space-x-2 text-slate-500 dark:text-slate-400">
              <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
              <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
              <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
            </div>
          ) : (
            <div className="h-4"></div> // Placeholder to trigger intersection
          )}
        </div>
      )}
      
      {!hasMore && posts.length > 0 && (
        <div className="py-8 text-center text-slate-500 dark:text-slate-400 text-sm">
          已经到底啦 ~
        </div>
      )}
    </div>
  )
}
