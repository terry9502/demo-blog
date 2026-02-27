import { Metadata } from 'next'
import React from 'react'
import ProjectCard from '@/components/ProjectCard'
import { getRepoDetails } from '@/lib/github'
import { BookOpen, Globe, Shield, MessageSquare } from 'lucide-react'
import Footer from '@/components/Footer'
import { siteConfig } from '@/config/site'

export const metadata: Metadata = {
  title: `项目 | ${siteConfig.siteName}`,
  description: '示例项目展示页，可按需替换为你的项目列表。',
}

interface ProjectConfig {
  id: string
  title: string
  description: string
  icon: React.ReactNode
  techStack: string[]
  repo?: string // format: owner/repo
  demoUrl?: string
  repoUrl?: string
  relatedArticles?: { title: string; url: string }[]
}

const PROJECTS: ProjectConfig[] = [
  {
    id: 'blog-template',
    title: '博客模板（本项目）',
    description: '一个支持 Markdown/MDX、标签、归档、搜索、RSS 与暗色模式的博客模板，适合快速搭建个人或团队博客。',
    icon: <Shield size={24} />,
    techStack: ['Next.js', 'React', 'Tailwind CSS', 'TypeScript'],
    repo: process.env.NEXT_PUBLIC_TEMPLATE_REPO || 'yourname/demo-blog',
    relatedArticles: [
    ]
  },
  {
    id: 'nextjs',
    title: 'Next.js',
    description: 'Next.js 官方仓库示例，用于演示“从 GitHub 拉取仓库信息”的能力。',
    icon: <BookOpen size={24} />,
    techStack: ['React', 'SSR', 'App Router'],
    repo: 'vercel/next.js',
    relatedArticles: []
  },
  {
    id: 'tailwindcss',
    title: 'Tailwind CSS',
    description: 'Tailwind CSS 官方仓库示例，用于演示项目卡片的外链与 Tech Stack 展示。',
    icon: <MessageSquare size={24} />,
    techStack: ['CSS', 'Utility-first', 'Design System'],
    repo: 'tailwindlabs/tailwindcss',
    relatedArticles: []
  },
  {
    id: 'demo-site',
    title: '演示站点',
    description: '可选：为项目添加一个在线演示地址（例如 Vercel 部署链接）。',
    icon: <Globe size={24} />,
    techStack: ['Deployment', 'Vercel', 'CDN'],
    demoUrl: process.env.NEXT_PUBLIC_DEMO_URL || ''
  }
]

export default async function ProjectsPage() {
  const projects = await Promise.all(
    PROJECTS.map(async (project) => {
      const enriched = { ...project }
      
      if (project.repo) {
        const [owner, repoName] = project.repo.split('/')
        // 尝试获取 GitHub 数据
        const data = await getRepoDetails(owner, repoName)
        
        if (data) {
          // 如果获取成功，可以根据需要覆盖或补充信息
          // 注意：这里优先保留手动配置的描述，因为 GitHub 描述可能过于简单
          // 如果手动描述为空，则使用 GitHub 描述
          if (!enriched.description && data.description) {
            enriched.description = data.description
          }
          
          if (data.homepage && !enriched.demoUrl) {
            enriched.demoUrl = data.homepage
          }
          
          // 自动生成 GitHub 链接
          if (!enriched.repoUrl) {
            enriched.repoUrl = `https://github.com/${project.repo}`
          }
        } else {
            // Fallback for repo url even if fetch fails
             if (!enriched.repoUrl) {
                enriched.repoUrl = `https://github.com/${project.repo}`
             }
        }
      }
      
      return enriched
    })
  )

  return (
    <main className="h-full overflow-y-auto no-scrollbar">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <header className="mb-12 text-center">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">项目</h1>
          <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            这里展示了一组示例项目卡片。你可以替换为自己的项目列表，或从 GitHub 自动拉取信息。
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              title={project.title}
              description={project.description}
              icon={project.icon}
              techStack={project.techStack}
              repoUrl={project.repoUrl}
              demoUrl={project.demoUrl}
              relatedArticles={project.relatedArticles}
            />
          ))}
        </div>
        
        <div className="mt-16 text-center">
          <p className="text-slate-500 dark:text-slate-500 text-sm">
            更多项目请访问 <a href={siteConfig.githubUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">GitHub 主页</a>
          </p>
        </div>
      </div>
      </div>
      <Footer />
    </main>
  )
}
