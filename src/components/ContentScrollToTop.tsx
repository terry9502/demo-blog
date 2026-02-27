'use client'

import { useState, useEffect } from 'react'
import { ArrowUp } from 'lucide-react'

interface ContentScrollToTopProps {
  targetId: string
  className?: string
}

export default function ContentScrollToTop({ targetId, className = '' }: ContentScrollToTopProps) {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const targetElement = document.getElementById(targetId)
    if (!targetElement) return

    const toggleVisibility = () => {
      // 使用元素的 scrollTop 属性
      const scrolled = targetElement.scrollTop
      setIsVisible(scrolled > 300)
    }

    targetElement.addEventListener('scroll', toggleVisibility)
    
    // 初始检查
    toggleVisibility()
    
    return () => {
      targetElement.removeEventListener('scroll', toggleVisibility)
    }
  }, [targetId])

  const scrollToTop = () => {
    const targetElement = document.getElementById(targetId)
    if (targetElement) {
      targetElement.scrollTo({
        top: 0,
        behavior: 'smooth'
      })
    }
  }

  return (
    <button
      onClick={scrollToTop}
      className={`
        fixed right-6 bottom-6 w-12 h-12 md:w-14 md:h-14
        bg-white dark:bg-slate-800
        text-slate-600 dark:text-slate-200
        border border-slate-200 dark:border-slate-700
        hover:bg-slate-100 dark:hover:bg-slate-700
        hover:text-blue-600 dark:hover:text-blue-400
        rounded-full shadow-lg hover:shadow-xl
        flex items-center justify-center
        transition-all duration-300 ease-in-out
        hover:scale-110 active:scale-95
        focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2
        dark:focus:ring-offset-slate-900
        z-50
        ${isVisible 
          ? 'opacity-100 translate-y-0 pointer-events-auto' 
          : 'opacity-0 translate-y-4 pointer-events-none'
        }
        ${className}
      `}
      aria-label="回到顶部"
      title="回到顶部"
    >
      <ArrowUp size={24} />
    </button>
  )
}
