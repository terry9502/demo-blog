import { NextResponse } from 'next/server'
import { getAllPosts } from '@/lib/blog'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || '10')
  
  const allPosts = getAllPosts()
  const start = (page - 1) * limit
  const end = start + limit
  const posts = allPosts.slice(start, end)
  const hasMore = end < allPosts.length
  
  return NextResponse.json({
    posts,
    hasMore,
    total: allPosts.length
  })
}
