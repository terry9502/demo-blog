'use client'
import { useEffect, useState } from 'react'
import { List, X } from 'lucide-react'

interface Heading {
  id: string
  text: string
  level: number
}

export default function TableOfContents() {
  const [headings, setHeadings] = useState<Heading[]>([])
  const [activeId, setActiveId] = useState('')
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    // 确保只在客户端运行
    if (typeof window === 'undefined') return

    const initTOC = () => {
      // 获取文章内容区域
      const articleElement = document.querySelector('article')
      if (!articleElement) return

      // 获取所有标题元素
      const elements = Array.from(articleElement.querySelectorAll('h1, h2, h3, h4'))
        .filter(elem => elem.textContent && elem.textContent.trim().length > 0)
        .map((elem, index) => {
          // 如果没有id，创建一个
          if (!elem.id) {
            const headingText = elem.textContent?.trim() || ''
            const id = `heading-${index}-${headingText
              .toLowerCase()
              .replace(/[^\w\u4e00-\u9fff]+/g, '-')
              .replace(/^-+|-+$/g, '')
              .substring(0, 50)}`
            elem.id = id
          }
          
          return {
            id: elem.id,
            text: elem.textContent?.trim() || '',
            level: parseInt(elem.tagName.charAt(1))
          }
        })

      setHeadings(elements)

      if (elements.length === 0) return

      // 移除 IntersectionObserver，改用 scroll 监听
    }

    // 尝试初始化 TOC，如果失败则重试
    const attemptInit = (retries = 5) => {
      const articleElement = document.querySelector('article')
      if (articleElement) {
        initTOC()
      } else if (retries > 0) {
        setTimeout(() => attemptInit(retries - 1), 200)
      }
    }

    attemptInit()
  }, [])

  // 监听滚动更新高亮
  useEffect(() => {
    if (headings.length === 0) return

    const handleScroll = () => {
      // 移动端头部高度或者桌面端顶部偏移
      // 如果使用独立滚动容器，offset 应该是容器顶部距离视口顶部的距离 + 留白
      // 头部高度 80px (5rem)
      const offset = 120 
      
      // 找到当前可视区域最顶部的标题
      let currentId = headings[0]?.id
      
      for (let i = 0; i < headings.length; i++) {
        const heading = headings[i]
        const element = document.getElementById(heading.id)
        if (!element) continue
        
        const rect = element.getBoundingClientRect()
        // rect.top 是元素顶部距离视口顶部的距离
        if (rect.top <= offset) {
          currentId = heading.id
        } else {
          break
        }
      }
      
      // 特殊处理：如果滚动到底部，且最后一个标题没有被激活
      // 检查是否到底部
      const scrollTop = window.scrollY || document.documentElement.scrollTop
      const scrollHeight = document.documentElement.scrollHeight
      const clientHeight = window.innerHeight
      
      // 优先使用指定ID的滚动容器
      const scrollContainer = document.getElementById('article-scroll-container') || document.querySelector('main')
      let currentScrollTop = scrollTop
      let currentScrollHeight = scrollHeight
      let currentClientHeight = clientHeight

      if (scrollContainer) {
        currentScrollTop = scrollContainer.scrollTop
        currentScrollHeight = scrollContainer.scrollHeight
        currentClientHeight = scrollContainer.clientHeight
      }
      
      if (currentScrollHeight - currentScrollTop <= currentClientHeight + 50) {
        currentId = headings[headings.length - 1]?.id
      }

      if (currentId) {
        setActiveId(currentId)
      }
    }

    // 添加滚动监听
    // 优先监听指定ID的滚动容器
    const scrollContainer = document.getElementById('article-scroll-container') || document.querySelector('main')
    const scrollTarget = scrollContainer || window
    
    scrollTarget.addEventListener('scroll', handleScroll, { passive: true })
    
    // 初始执行一次
    handleScroll()

    return () => {
      scrollTarget.removeEventListener('scroll', handleScroll)
    }
  }, [headings])

  // 平滑滚动到标题
  const scrollToHeading = (id: string) => {
    // 处理可能存在的特殊字符ID
    try {
      const element = document.getElementById(id)
      if (element) {
        // 获取滚动容器
        const scrollContainer = document.getElementById('article-scroll-container') || document.querySelector('main')
        
        if (scrollContainer) {
          // 在独立滚动容器中滚动
          const containerRect = scrollContainer.getBoundingClientRect()
          const elementRect = element.getBoundingClientRect()
          
          // 计算相对位置：元素当前位置 - 容器顶部位置 + 容器当前滚动量 - 偏移量
          const offset = 20 // 顶部留白
          const relativeTop = elementRect.top - containerRect.top
          const currentScroll = scrollContainer.scrollTop
          
          scrollContainer.scrollTo({
            top: currentScroll + relativeTop - offset,
            behavior: 'smooth'
          })
        } else {
          // 统一使用 window 滚动 (兼容旧布局/移动端)
          const headerOffset = 100 // 考虑到固定导航栏的高度
          const elementPosition = element.getBoundingClientRect().top
          const offsetPosition = elementPosition + window.pageYOffset - headerOffset

          window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
          })
        }
        
        setIsOpen(false)
        setActiveId(id)
      }
    } catch (e) {
      console.error('Scroll to heading failed:', e)
    }
  }

  if (headings.length === 0) return null

  return (
    <>
      {/* 移动端目录按钮 - 悬浮在右下角，位于回到顶部按钮上方 */}
      <button
        onClick={() => setIsOpen(true)}
        className="lg:hidden fixed bottom-24 right-6 z-40 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-200 border border-slate-200 dark:border-slate-700 p-3 rounded-full shadow-lg hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-blue-600 dark:hover:text-blue-400 transition-all active:scale-95"
        aria-label="文章目录"
      >
        <List size={24} />
      </button>

      {/* 桌面端目录 - 作为侧边栏组件嵌入页面布局，不再是 fixed */}
      <nav className="hidden lg:block pr-4">
        <h4 className="font-bold text-slate-900 dark:text-white mb-4 flex items-center text-sm uppercase tracking-wider">
          <List size={16} className="mr-2 text-blue-600" />
          文章目录
        </h4>
        <div className="relative border-l-2 border-slate-100 dark:border-slate-800 ml-2 space-y-1">
          {headings.map((heading) => (
            <button
              key={heading.id}
              onClick={() => scrollToHeading(heading.id)}
              className={`group block w-full text-left py-1.5 pl-4 text-sm transition-all relative ${
                activeId === heading.id
                  ? 'text-blue-600 dark:text-blue-400 font-medium'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
              style={{ 
                paddingLeft: `${(heading.level - 1) * 0.75 + 1}rem` 
              }}
            >
              {/* 激活状态指示器 */}
              {activeId === heading.id && (
                <span className="absolute left-[-2px] top-1/2 -translate-y-1/2 w-[2px] h-full bg-blue-600 dark:bg-blue-400 rounded-full" />
              )}
              <span className="truncate block">{heading.text}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* 移动端侧滑抽屉 */}
      {isOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          {/* 背景遮罩 */}
          <div 
            className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
            onClick={() => setIsOpen(false)}
          />
          
          {/* 抽屉内容 */}
          <div className="absolute right-0 top-0 bottom-0 w-3/4 max-w-xs bg-white dark:bg-slate-900 shadow-2xl p-6 overflow-y-auto animate-in slide-in-from-right duration-300">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-white text-lg flex items-center">
                <List size={20} className="mr-2 text-blue-600" />
                文章目录
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <nav className="space-y-1">
              {headings.map((heading) => (
                <button
                  key={heading.id}
                  onClick={() => scrollToHeading(heading.id)}
                  className={`block w-full text-left py-2.5 px-3 rounded-lg text-sm transition-colors ${
                    activeId === heading.id
                      ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-medium'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                  style={{ paddingLeft: `${(heading.level - 1) * 1 + 0.75}rem` }}
                >
                  {heading.text}
                </button>
              ))}
            </nav>
          </div>
        </div>
      )}
    </>
  )
}