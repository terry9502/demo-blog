import Link from 'next/link'
import { Github, ExternalLink, FileText } from 'lucide-react'
import { ReactNode } from 'react'

interface ProjectCardProps {
  title: string
  description: string
  icon: ReactNode
  techStack: string[]
  repoUrl?: string
  demoUrl?: string
  relatedArticles?: {
    title: string
    url: string
  }[]
}

export default function ProjectCard({
  title,
  description,
  icon,
  techStack,
  repoUrl,
  demoUrl,
  relatedArticles
}: ProjectCardProps) {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 hover:shadow-md transition-shadow h-full flex flex-col">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400">
            {icon}
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">{title}</h3>
        </div>
        <div className="flex space-x-2">
          {repoUrl && (
            <a
              href={repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors"
              title="View Source"
            >
              <Github size={20} />
            </a>
          )}
          {demoUrl && (
            <a
              href={demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 transition-colors"
              title="Live Demo"
            >
              <ExternalLink size={20} />
            </a>
          )}
        </div>
      </div>

      <p className="text-slate-600 dark:text-slate-300 mb-6 flex-grow">
        {description}
      </p>

      <div className="flex flex-wrap gap-2 mb-6">
        {techStack.map((tech) => (
          <span
            key={tech}
            className="px-2 py-1 text-xs font-medium bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-md"
          >
            {tech}
          </span>
        ))}
      </div>

      {relatedArticles && relatedArticles.length > 0 && (
        <div className="pt-4 border-t border-slate-100 dark:border-slate-700 mt-auto">
          <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-2 flex items-center">
            <FileText size={14} className="mr-1" />
            关联文章
          </h4>
          <ul className="space-y-1">
            {relatedArticles.map((article, index) => (
              <li key={index}>
                <Link
                  href={article.url}
                  className="text-sm text-blue-600 dark:text-blue-400 hover:underline block truncate"
                >
                  {article.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
