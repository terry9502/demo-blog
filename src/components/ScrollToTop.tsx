// src/components/ScrollToTop.tsx
'use client'

import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'

interface ScrollToTopProps {
  className?: string
}

export default function ScrollToTop({ className = '' }: ScrollToTopProps) {
  const [isVisible, setIsVisible] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    // 兼容独立滚动容器
    // 尝试获取多种可能的滚动容器
    const getScrollContainer = () => {
      return document.getElementById('article-scroll-container') || 
             document.querySelector('main')
    }
    
    // 清理函数变量
    let cleanup: (() => void) | undefined;
    
    const setupScrollListener = () => {
      const scrollContainer = getScrollContainer()
      const scrollTarget = scrollContainer || window

      const toggleVisibility = () => {
        const scrolled = scrollContainer ? scrollContainer.scrollTop : window.scrollY
        
        // 滚动超过300px时显示按钮
        setIsVisible(scrolled > 300)
      }

      // 添加滚动事件监听器
      scrollTarget.addEventListener('scroll', toggleVisibility, { passive: true })
      
      // 初始检查
      toggleVisibility()
      
      // 返回清理函数
      return () => {
        scrollTarget.removeEventListener('scroll', toggleVisibility)
      }
    }

    // 尝试多次获取容器，因为 React 渲染可能是异步的
    let attempts = 0
    const maxAttempts = 10
    let timeoutId: NodeJS.Timeout

    const trySetup = () => {
      const container = getScrollContainer()
      if (container) {
        // 找到容器了，绑定事件
        cleanup = setupScrollListener()
      } else if (attempts < maxAttempts) {
        // 没找到，重试
        attempts++
        timeoutId = setTimeout(trySetup, 100)
      } else {
        // 超过重试次数，回退到 window (虽然可能无效，但总比没有好)
        cleanup = setupScrollListener()
      }
    }
    
    trySetup()

    return () => {
      if (timeoutId) clearTimeout(timeoutId)
      if (cleanup) cleanup()
    }
  }, [pathname]) // 依赖 pathname，当路由变化时重新绑定

  const scrollToTop = () => {
    const scrollContainer = document.getElementById('article-scroll-container') || 
                            document.querySelector('main')
    
    if (scrollContainer) {
      scrollContainer.scrollTo({
        top: 0,
        behavior: 'smooth'
      })
    } else {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      })
    }
  }

  return (
    <>
      {/* 回到顶部按钮 */}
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
          z-40 group
          ${isVisible 
            ? 'opacity-100 translate-y-0 pointer-events-auto' 
            : 'opacity-0 translate-y-4 pointer-events-none'
          }
          ${className}
        `}
        aria-label="回到顶部"
        title="回到顶部"
      >
        <svg 
          className="w-5 h-5 md:w-6 md:h-6 transition-transform group-hover:-translate-y-0.5" 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
          strokeWidth={2.5}
        >
          <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            d="M5 10l7-7m0 0l7 7m-7-7v18" 
          />
        </svg>
      </button>
    </>
  )
}