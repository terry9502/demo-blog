// src/components/EnhancedMarkdownRenderer.tsx
'use client'
import * as React from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import rehypeRaw from 'rehype-raw'
import rehypeSlug from 'rehype-slug'
import sanitizeHtml from 'sanitize-html'
import { Copy, Check, X, ZoomIn, ZoomOut, RotateCw, ChevronLeft, ChevronRight, Download } from 'lucide-react'
import { sanitizeColor } from '@/lib/validators'
import { copyToClipboard } from '@/lib/socialShare'

interface EnhancedMarkdownRendererProps {
  content: string
  className?: string
}

// ===== 图片画廊模态框组件 =====
interface ImageGalleryModalProps {
  images: { src: string; alt: string }[]
  initialIndex: number
  isOpen: boolean
  onClose: () => void
}

function ImageGalleryModal({ images, initialIndex, isOpen, onClose }: ImageGalleryModalProps) {
  const [currentIndex, setCurrentIndex] = React.useState(initialIndex)
  const [scale, setScale] = React.useState(1)
  const [rotation, setRotation] = React.useState(0)
  const [position, setPosition] = React.useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = React.useState(false)
  const [dragStart, setDragStart] = React.useState({ x: 0, y: 0 })

  // 当初始索引改变或模态框打开时更新当前索引
  React.useEffect(() => {
    if (isOpen) {
      setCurrentIndex(initialIndex)
      resetTransform()
    }
  }, [initialIndex, isOpen])

  // 重置变换状态
  const resetTransform = () => {
    setScale(1)
    setRotation(0)
    setPosition({ x: 0, y: 0 })
  }

  // 切换图片时重置
  React.useEffect(() => {
    resetTransform()
  }, [currentIndex])

  const currentImage = images[currentIndex]

  // 上一张
  const handlePrev = React.useCallback((e?: React.MouseEvent) => {
    e?.stopPropagation()
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1))
  }, [images.length])

  // 下一张
  const handleNext = React.useCallback((e?: React.MouseEvent) => {
    e?.stopPropagation()
    setCurrentIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0))
  }, [images.length])

  // 键盘控制
  React.useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (!isOpen) return

      switch (e.key) {
        case 'Escape':
          onClose()
          break
        case 'ArrowLeft':
          handlePrev()
          break
        case 'ArrowRight':
          handleNext()
          break
        case '+':
        case '=':
          setScale((prev) => Math.min(prev + 0.2, 3))
          break
        case '-':
          setScale((prev) => Math.max(prev - 0.2, 0.5))
          break
        case 'r':
        case 'R':
          setRotation((prev) => prev + 90)
          break
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleKeyPress)
      document.body.style.overflow = 'hidden'
    }

    return () => {
      document.removeEventListener('keydown', handleKeyPress)
      document.body.style.overflow = 'unset'
    }
  }, [isOpen, onClose, handlePrev, handleNext]) // 添加 images.length 依赖

  // 鼠标拖拽逻辑
  const handleMouseDown = (e: React.MouseEvent) => {
    if (scale > 1) {
      setIsDragging(true)
      setDragStart({
        x: e.clientX - position.x,
        y: e.clientY - position.y
      })
    }
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && scale > 1) {
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      })
    }
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  // 滚轮缩放
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault()
    const delta = e.deltaY > 0 ? -0.2 : 0.2
    setScale((prev) => Math.min(Math.max(prev + delta, 0.5), 3))
  }

  // 点击图片放大/缩小
  const handleImageClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (scale === 1) {
      setScale(2)
    } else {
      resetTransform()
    }
  }

  // 下载图片
  const handleDownload = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!currentImage) return
    
    try {
      const response = await fetch(currentImage.src)
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = currentImage.alt || 'image'
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (err) {
      console.error('下载失败:', err)
      // 降级处理：直接打开图片
      window.open(currentImage.src, '_blank')
    }
  }

  // 触摸手势处理 (Swipe)
  const touchStartRef = React.useRef({ x: 0, y: 0 })
  
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
    }
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    // 如果处于放大状态，不处理滑动手势，以免冲突
    if (scale > 1) return

    const touchEnd = { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY }
    const deltaX = touchEnd.x - touchStartRef.current.x
    const deltaY = touchEnd.y - touchStartRef.current.y

    // 水平滑动距离大于50，且垂直移动小于30（防止滚动误触）
    if (Math.abs(deltaX) > 50 && Math.abs(deltaY) < 30) {
      if (deltaX > 0) {
        handlePrev()
      } else {
        handleNext()
      }
    }
  }

  if (!isOpen || !currentImage) return null

  return (
    <div className="fixed inset-0 z-[9999] bg-black/95 backdrop-blur-sm flex flex-col">
      {/* 顶部工具栏 - 包含页码和关闭按钮 */}
      <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-50 bg-gradient-to-b from-black/50 to-transparent">
        <div className="text-white/90 text-sm font-medium px-3 py-1 bg-black/30 rounded-full backdrop-blur-md">
          {currentIndex + 1} / {images.length}
        </div>
        
        <button
          onClick={onClose}
          className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-all"
          title="关闭 (Esc)"
        >
          <X size={24} />
        </button>
      </div>

      {/* 主要显示区域 */}
      <div 
        className="flex-1 w-full h-full flex items-center justify-center relative overflow-hidden"
        onClick={onClose} // 点击空白处关闭
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* 左右切换按钮 - 仅在多图时显示 */}
        {images.length > 1 && (
          <>
            <button
              onClick={handlePrev}
              className="absolute left-4 z-40 p-3 text-white/70 hover:text-white bg-black/20 hover:bg-black/40 rounded-full transition-all backdrop-blur-sm transform hover:scale-110 hidden md:block"
              title="上一张 (←)"
            >
              <ChevronLeft size={32} />
            </button>
            <button
              onClick={handleNext}
              className="absolute right-4 z-40 p-3 text-white/70 hover:text-white bg-black/20 hover:bg-black/40 rounded-full transition-all backdrop-blur-sm transform hover:scale-110 hidden md:block"
              title="下一张 (→)"
            >
              <ChevronRight size={32} />
            </button>
          </>
        )}

        {/* 图片容器 */}
        <div 
          className="relative flex items-center justify-center w-full h-full p-4 md:p-12"
          onClick={(e) => e.stopPropagation()} // 防止点击容器关闭
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={currentImage.src}
            alt={currentImage.alt}
            className="max-w-full max-h-full object-contain select-none transition-transform duration-200 ease-out"
            style={{
              transform: `scale(${scale}) rotate(${rotation}deg) translate(${position.x}px, ${position.y}px)`,
              cursor: scale > 1 ? (isDragging ? 'grabbing' : 'grab') : 'zoom-in'
            }}
            draggable={false}
            onClick={handleImageClick}
            onMouseDown={handleMouseDown}
          />
        </div>
      </div>

      {/* 底部工具栏 */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-50">
        <div className="flex items-center gap-2 px-4 py-2 bg-black/60 backdrop-blur-md rounded-full border border-white/10 shadow-2xl">
          <button
            onClick={() => setScale((prev) => Math.max(prev - 0.2, 0.5))}
            className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-all"
            title="缩小 (-)"
          >
            <ZoomOut size={20} />
          </button>
          
          <span className="text-white/90 text-xs font-mono w-12 text-center select-none">
            {Math.round(scale * 100)}%
          </span>

          <button
            onClick={() => setScale((prev) => Math.min(prev + 0.2, 3))}
            className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-all"
            title="放大 (+)"
          >
            <ZoomIn size={20} />
          </button>

          <div className="w-px h-4 bg-white/20 mx-1" />

          <button
            onClick={() => setRotation((prev) => prev + 90)}
            className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-all"
            title="旋转 (R)"
          >
            <RotateCw size={20} />
          </button>
          
          <button
            onClick={handleDownload}
            className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-all"
            title="下载"
          >
            <Download size={20} />
          </button>
        </div>
      </div>
      
      {/* 移动端底部提示 */}
      <div className="md:hidden absolute bottom-2 w-full text-center text-white/50 text-xs pb-safe">
        双击放大 · 左右滑动切换
      </div>
    </div>
  )
}

// ===== 可点击图片组件 =====
interface ClickableImageInlineProps {
  src: string
  alt: string
  onClick: () => void
}

function ClickableImageInline({ src, alt, onClick }: ClickableImageInlineProps) {
  return (
    <span className="block my-8 text-center group">
      <button
        type="button"
        className="relative inline-block cursor-zoom-in border-0 bg-transparent p-0 focus:outline-none rounded-lg overflow-hidden"
        onClick={onClick}
        aria-label={alt ? `查看大图: ${alt}` : '查看大图'}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img 
          src={src} 
          alt={alt || ''} 
          className="max-w-full h-auto rounded-lg shadow-lg mx-auto transition-all duration-300"
          loading="lazy"
        />
      </button>
    </span>
  )
}



// ===== 代码块包装器组件 =====
interface CodeBlockWrapperProps {
  children: React.ReactNode
  code: string
  language?: string
  className?: string
}

const CodeBlockWrapper: React.FC<CodeBlockWrapperProps> = ({
  children,
  code,
  language,
  className = ''
}) => {
  const [copied, setCopied] = React.useState<boolean>(false)

  const handleCopy = async () => {
    try {
      const success = await copyToClipboard(code)
      if (success) {
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      }
    } catch (err) {
      console.error('Copy failed:', err)
    }
  }

  return (
    <div className={`my-6 rounded-lg overflow-hidden bg-[#282c34] dark:bg-[#0d1117] border border-gray-200 dark:border-blue-900/50 shadow-md ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#21252b] dark:bg-[#161b22] border-b border-gray-700/50">
        <div className="flex items-center gap-4">
          {/* macOS buttons */}
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-[#ff5f56]" />
            <div className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
            <div className="w-3 h-3 rounded-full bg-[#27c93f]" />
          </div>
          {/* Language label */}
          {language && (
            <span className="text-xs text-gray-400 font-mono font-medium">
              {language}
            </span>
          )}
        </div>
        
        {/* Copy button */}
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white active:text-white transition-colors py-1.5 px-2.5 rounded hover:bg-white/5 active:bg-white/10"
          aria-label="Copy code"
        >
          {copied ? (
            <>
              <Check size={14} className="text-green-400" />
              <span className="text-green-400">Copied!</span>
            </>
          ) : (
            <>
              <Copy size={14} />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Code content */}
      <div className="relative">
        {children}
      </div>
    </div>
  )
}

// ===== 工具函数 =====

// 处理内容预处理
const preprocessContent = (content: string): string => {
  let processed = content

  // 处理 JSX 风格的 span 样式 (常见于某些 Markdown 编辑器导出或 React 代码)
  // 匹配: <span style={{color: 'rgb(255, 0, 0)'}}>text</span>
  processed = processed.replace(
    /<span\s+style=\{\{([^}]+)\}\}\s*>([\s\S]*?)<\/span>/gi,
    (match, styleContent, text) => {
      // 提取颜色: color: 'rgb(255, 0, 0)'
      const colorMatch = styleContent.match(/color:\s*['"]([^'"]+)['"]/i)
      if (colorMatch) {
        const color = colorMatch[1]
        const safeColor = sanitizeColor(color)
        return `<span style="color: ${safeColor}; font-weight: bold;">${text}</span>`
      }
      
      // 如果不是标准的 color 格式，尝试做一个通用的转换
      // 将 color: 'red', fontSize: '14px' 转换为 color: red; fontSize: 14px
      const cleanStyle = styleContent
        .replace(/['"]/g, '') // 移除引号
        .replace(/,/g, ';')   // 逗号变分号
      
      return `<span style="${cleanStyle}">${text}</span>`
    }
  )

  // 处理标准 HTML span 样式 (支持 color 属性和 style 属性)
  // 匹配: <span style="color: rgb(255, 0, 0)">text</span>
  processed = processed.replace(
    /<span\s+style=['"]([^'"]+)['"]\s*>([\s\S]*?)<\/span>/gi,
    (match, styleContent, text) => {
      // 提取颜色
      const colorMatch = styleContent.match(/color:\s*([^;"]+)/i)
      if (colorMatch) {
        const color = colorMatch[1].trim()
        // 尝试解析 rgb/rgba
        const safeColor = sanitizeColor(color)
        // 强制添加 font-weight: bold
        return `<span style="color: ${safeColor}; font-weight: bold;">${text}</span>`
      }
      return match
    }
  )

  // 处理 <Highlight> 组件 - 使用安全的颜色验证
  processed = processed.replace(
    /<Highlight\s+color=["']([^"']+)["']>([^<]+)<\/Highlight>/g,
    (match, color, text) => {
      const safeColor = sanitizeColor(color)
      const safeText = sanitizeHtml(text, {
        allowedTags: [],
        allowedAttributes: {}
      })
      return `<span style="color: ${safeColor}; font-weight: bold;">${safeText}</span>`
    }
  )

  // 处理没有color属性的 <Highlight> 组件
  processed = processed.replace(
    /<Highlight>([^<]+)<\/Highlight>/g,
    (match, text) => {
      const safeText = sanitizeHtml(text, {
        allowedTags: [],
        allowedAttributes: {}
      })
      return `<span style="color: #DF2A3F; font-weight: bold;">${safeText}</span>`
    }
  )

  // 处理 <Quote> 组件
  processed = processed.replace(
    /<Quote>([\s\S]*?)<\/Quote>/g,
    '> $1'
  )

  // 处理font标签 - 使用安全的颜色验证
  processed = processed
    .replace(/<font(?:\s+[^>]*?)?\s+style\s*=\s*['"]([^'"]*?)['"][^>]*?>([\s\S]*?)<\/font>/gi, (match, style, text) => {
      // 提取颜色，兼容分号结尾和无分号结尾
      // 增强提取逻辑：允许颜色值中包含空格(针对rgb)，并处理可能的中文符号
      let color = '#DF2A3F'
      const colorMatch = style.match(/color:\s*([^;"'}]+)/i)
      
      if (colorMatch) {
        let raw = colorMatch[1].trim()
        // 清洗：去掉可能存在的中文分号
        raw = raw.replace(/；/g, '')
        // 清洗：如果是 Hex 颜色，优先匹配 6 位，然后是 3 位
        const hexMatch = raw.match(/^#([0-9a-f]{6}|[0-9a-f]{3})/i)
        if (hexMatch) {
          raw = hexMatch[0]
        }
        color = raw
      }

      const safeColor = sanitizeColor(color)
      const safeText = sanitizeHtml(text, {
        allowedTags: ['span', 'strong', 'em', 'u', 's', 'br', 'i', 'b'], // 允许部分基础格式标签
        allowedAttributes: {
          'span': ['style']
        }
      })
      return `<span style="color: ${safeColor}; font-weight: bold;">${safeText}</span>`
    })
    .replace(/<font(?:\s+[^>]*?)?\s+color\s*=\s*['"]([^'"]*?)['"][^>]*?>([\s\S]*?)<\/font>/gi, (match, color, text) => {
      let raw = color.trim()
      // 清洗：去掉可能存在的中文分号
      raw = raw.replace(/；/g, '')
      // 清洗：如果是 Hex 颜色，优先匹配 6 位，然后是 3 位
      const hexMatch = raw.match(/^#([0-9a-f]{6}|[0-9a-f]{3})/i)
      if (hexMatch) {
        raw = hexMatch[0]
      }
      
      const safeColor = sanitizeColor(raw)
      const safeText = sanitizeHtml(text, {
        allowedTags: ['span', 'strong', 'em', 'u', 's', 'br', 'i', 'b'],
        allowedAttributes: {
          'span': ['style']
        }
      })
      return `<span style="color: ${safeColor}; font-weight: bold;">${safeText}</span>`
    })
    .replace(/<font[^>]*?>([\s\S]*?)<\/font>/gi, (match, text) => {
      const safeText = sanitizeHtml(text, {
        allowedTags: ['span', 'strong', 'em', 'u', 's', 'br', 'i', 'b'],
        allowedAttributes: {
          'span': ['style']
        }
      })
      return `<span style="color: #DF2A3F; font-weight: bold;">${safeText}</span>`
    })

  // 转义特定的类XML标签，避免被识别为HTML组件
  // 匹配 <tagname> 或 <tagname ...>，其中tagname是已知的非标准标签
  const problemTags = ['transactionmanager', 'datasource', 'property', 'mapper']
  problemTags.forEach(tag => {
    const regex = new RegExp(`<(${tag})(?=[\\s>])`, 'gi')
    processed = processed.replace(regex, '&lt;$1')
  })

  return processed
}

// 类型定义
interface ComponentProps {
  children?: React.ReactNode
  className?: string
  style?: React.CSSProperties
  id?: string
}

interface LinkProps extends ComponentProps {
  href?: string
}

interface ImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src?: string | Blob
  alt?: string
}

interface CodeProps extends ComponentProps {
  className?: string
}

interface MarkdownSpanProps extends React.HTMLAttributes<HTMLSpanElement> {
  node?: unknown
}

// 提取代码内容的辅助函数
const extractCodeContent = (children: React.ReactNode): string => {
  if (typeof children === 'string') {
    return children
  }

  if (Array.isArray(children)) {
    return children.map(extractCodeContent).join('')
  }

  if (children && typeof children === 'object' && 'props' in children) {
    return extractCodeContent((children as { props: { children?: React.ReactNode } }).props.children)
  }

  return String(children || '')
}

// 检测编程语言
const detectLanguage = (className: string): string => {
  const match = className?.match(/language-(\w+)/)
  return match ? match[1] : ''
}

// ===== 主组件 =====
export const EnhancedMarkdownRenderer: React.FC<EnhancedMarkdownRendererProps> = ({
  content,
  className = ''
}) => {
  // 图片画廊状态
  const [galleryState, setGalleryState] = React.useState<{
    isOpen: boolean
    initialIndex: number
    images: { src: string; alt: string }[]
  }>({
    isOpen: false,
    initialIndex: 0,
    images: []
  })

  // 内容容器引用，用于获取所有图片
  const containerRef = React.useRef<HTMLDivElement>(null)

  // 处理图片点击
  const handleImageClick = React.useCallback((clickedSrc: string) => {
    if (!containerRef.current) return

    // 获取容器内的所有图片
    const imgElements = Array.from(containerRef.current.querySelectorAll('img'))
    
    // 过滤掉头像等非文章图片（如果有的话，目前根据选择器应该是安全的）
    // 提取图片信息
    const images = imgElements
      .map(img => ({
        src: img.getAttribute('src') || '',
        alt: img.getAttribute('alt') || ''
      }))
      .filter(img => img.src)

    // 找到当前点击图片的索引
    // 注意：src 可能经过处理（如添加 /images/ 前缀），所以比较时要小心
    // 这里我们假设 clickedSrc 已经是处理过的最终 URL
    const initialIndex = images.findIndex(img => img.src === clickedSrc)

    if (images.length > 0) {
      setGalleryState({
        isOpen: true,
        initialIndex: initialIndex >= 0 ? initialIndex : 0,
        images
      })
    }
  }, [])

  const components = {
    // ... (其他组件保持不变)
    // 表格组件
    table: ({ children }: ComponentProps) => (
      <div className="overflow-x-auto my-8">
        <table className="min-w-full border-collapse text-sm border border-gray-300 dark:border-gray-700">
          {children}
        </table>
      </div>
    ),

    thead: ({ children }: ComponentProps) => (
      <thead className="bg-gray-100 dark:bg-blue-700 text-gray-900 dark:text-white">
        {children}
      </thead>
    ),

    tbody: ({ children }: ComponentProps) => (
      <tbody className="bg-white dark:bg-[#151515]">
        {children}
      </tbody>
    ),

    tr: ({ children }: ComponentProps) => (
      <tr className="transition-colors duration-200 border-b border-gray-300 dark:border-gray-700">
        {children}
      </tr>
    ),

    // 表头组件
    th: ({ children }: ComponentProps) => (
      <th className="px-4 py-3 text-left font-bold border-r border-gray-300 dark:border-blue-600 last:border-r-0 text-gray-900 dark:text-white">
        {children}
      </th>
    ),

    td: ({ children }: ComponentProps) => (
      <td className="px-4 py-3 border-r border-gray-300 dark:border-gray-700 text-gray-800 dark:text-gray-200 last:border-r-0">
        {children}
      </td>
    ),

    // 标题组件
    h1: ({ children, id }: ComponentProps) => (
      <h1 id={id} className="text-4xl font-bold text-gray-900 dark:text-white mt-8 mb-6 border-b-2 border-blue-500 pb-2">
        {children}
      </h1>
    ),

    h2: ({ children, id }: ComponentProps) => (
      <h2 id={id} className="text-3xl font-semibold text-gray-900 dark:text-white mt-8 mb-4 border-b border-gray-300 dark:border-gray-600 pb-2">
        {children}
      </h2>
    ),

    h3: ({ children, id }: ComponentProps) => (
      <h3 id={id} className="text-2xl font-semibold text-gray-900 dark:text-white mt-6 mb-4">
        {children}
      </h3>
    ),

    h4: ({ children, id }: ComponentProps) => (
      <h4 id={id} className="text-xl font-semibold text-gray-900 dark:text-white mt-6 mb-3">
        {children}
      </h4>
    ),

    // 段落
    p: ({ children }: ComponentProps) => (
      <div className="text-gray-700 dark:text-gray-300 mb-6 leading-relaxed text-base">
        {children}
      </div>
    ),

    // 列表 - 优化缩进和标记
    ul: ({ children }: ComponentProps) => (
      <ul className="mb-6 space-y-2 pl-4 sm:pl-6 list-disc marker:text-slate-400 dark:marker:text-slate-600 text-slate-700 dark:text-slate-300 leading-7">
        {children}
      </ul>
    ),

    ol: ({ children }: ComponentProps) => (
      <ol className="mb-6 space-y-2 pl-4 sm:pl-6 list-decimal marker:text-slate-500 dark:marker:text-slate-500 marker:font-medium text-slate-700 dark:text-slate-300 leading-7">
        {children}
      </ol>
    ),

    li: ({ children }: ComponentProps) => (
      <li className="text-gray-700 dark:text-gray-300 mb-1">
        {children}
      </li>
    ),

    // 引用块
    blockquote: ({ children }: ComponentProps) => (
      <blockquote className="border-l-4 border-blue-500 pl-6 py-2 my-6 bg-blue-50 dark:bg-gray-800 italic text-gray-700 dark:text-gray-300 rounded-r-lg">
        {children}
      </blockquote>
    ),

    // 代码块
    pre: ({ children, className, ...props }: CodeProps) => {
      const codeContent = extractCodeContent(children)
      const language = detectLanguage(className || '')

      return (
        <CodeBlockWrapper
          code={codeContent}
          language={language}
          className="mb-6 shadow-lg"
        >
          <pre
            className="!mt-0 !mb-0 !rounded-none !border-0 !bg-transparent p-4 overflow-x-auto text-sm leading-relaxed font-mono"
            {...props}
          >
            {children}
          </pre>
        </CodeBlockWrapper>
      )
    },

    // 内联代码
    code: ({ children, className }: CodeProps) => {
      const isInline = !className?.includes('language-')

      if (isInline) {
        return (
          <code className="bg-blue-50 dark:bg-blue-900/30 px-2 py-1 rounded text-sm font-mono text-blue-600 dark:text-blue-300">
            {children}
          </code>
        )
      }
      return (
        <code className={className}>
          {children}
        </code>
      )
    },

    // 链接
    a: ({ href, children }: LinkProps) => (
      <a
        href={href}
        className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 underline hover:no-underline transition-colors duration-200"
        target={href?.startsWith('http') ? '_blank' : undefined}
        rel={href?.startsWith('http') ? 'noopener noreferrer' : undefined}
      >
        {children}
      </a>
    ),

    // ★★★ 修复的图片组件 - 现在有点击放大功能了！ ★★★
    img: ({ src, alt }: ImageProps) => {
      // 处理本地开发时的相对路径，使其在 Next.js 运行时也能正常工作
      // 例如: ../../../public/images/xxx.png -> /images/xxx.png
      let finalSrc = typeof src === 'string' ? src : ''
      
      // 如果路径包含 public/images，则将其转换为 /images 开头的绝对路径
      if (finalSrc.includes('/public/images/')) {
        finalSrc = '/images/' + finalSrc.split('/public/images/')[1]
      } else if (finalSrc.startsWith('public/images/')) {
        finalSrc = '/' + finalSrc.substring(7) // 移除 public/
      } else if (finalSrc.match(/^(\.\.\/)+public\/images\//)) {
        // 处理 ../../../public/images/ 情况
        finalSrc = '/images/' + finalSrc.split('public/images/')[1]
      }

      return (
        <ClickableImageInline 
          src={finalSrc} 
          alt={alt || ''} 
          onClick={() => handleImageClick(finalSrc)}
        />
      )
    },

    // 强调
    strong: ({ children }: ComponentProps) => (
      <strong className="font-bold text-gray-900 dark:text-white">
        {children}
      </strong>
    ),

    em: ({ children }: ComponentProps) => (
      <em className="italic text-gray-700 dark:text-gray-300">
        {children}
      </em>
    ),

    // 水平分割线
    hr: () => (
      <hr className="my-8 border-gray-300 dark:border-gray-600" />
    ),

    // 删除线
    del: ({ children }: ComponentProps) => (
      <del className="text-gray-500 dark:text-gray-400 line-through">
        {children}
      </del>
    ),

    // 处理内联HTML
    span: ({ children, style, node, ...rest }: MarkdownSpanProps) => {
      void node
      return (
        <span style={style} {...rest}>
          {children}
        </span>
      )
    },
  }

  const processedContent = preprocessContent(content)

  return (
    <>
      <div 
        ref={containerRef}
        className={`prose prose-lg dark:prose-invert max-w-none ${className}`}
      >
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeHighlight, rehypeRaw, rehypeSlug]}
          components={components}
        >
          {processedContent}
        </ReactMarkdown>
      </div>

      <ImageGalleryModal
        images={galleryState.images}
        initialIndex={galleryState.initialIndex}
        isOpen={galleryState.isOpen}
        onClose={() => setGalleryState(prev => ({ ...prev, isOpen: false }))}
      />
    </>
  )
}

export default EnhancedMarkdownRenderer
