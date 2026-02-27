// src/app/editor/page.tsx
'use client'

import dynamic from 'next/dynamic'

// 动态导入 BlogEditor 组件，禁用 SSR
const BlogEditor = dynamic(() => import('@/components/BlogEditor'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>
  ),
})

export default function EditorPage() {
  return <BlogEditor />
}