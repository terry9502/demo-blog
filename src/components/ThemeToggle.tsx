'use client'
import { useState, useEffect } from 'react'
import { useTheme } from 'next-themes'
import { Sun, Moon, Monitor } from 'lucide-react'

export default function ThemeToggle() {
  const [mounted, setMounted] = useState(false)
  const { theme, setTheme } = useTheme()
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState('')

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (showToast) {
      const timer = setTimeout(() => setShowToast(false), 2000)
      return () => clearTimeout(timer)
    }
  }, [showToast])

  const [lastSystemIsDark, setLastSystemIsDark] = useState<boolean>(
    typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)').matches : false
  )

  useEffect(() => {
    // 监听系统主题变化
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')

    // 1. 监听媒体查询变化 (PC端主要靠这个)
    const handleMediaChange = (e: MediaQueryListEvent) => {
      // 强制更新状态，触发 checkSystemTheme 的逻辑
      // 这里不能直接调用 checkSystemTheme，因为它依赖旧的 lastSystemIsDark
      // 我们手动执行逻辑
      const isDark = e.matches
      setLastSystemIsDark(isDark)
      const systemMode = isDark ? '深色' : '浅色'
      
      if (theme !== 'system') {
        setTheme('system')
        setToastMessage(`系统主题变为${systemMode}，已自动切换到跟随系统`)
      } else {
        setToastMessage(`系统主题已更新为${systemMode}`)
      }
      setShowToast(true)
    }

    // 2. 监听 visibilitychange 和 focus (移动端从后台切回时靠这个)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        // 部分浏览器在切回前台时，媒体查询状态更新可能有延迟
        // 立即检查一次
        checkAndSyncSystemTheme()
        
        // 延迟 500ms 再检查一次
        setTimeout(checkAndSyncSystemTheme, 500)
      }
    }

    const checkAndSyncSystemTheme = () => {
      // 重新检查当前的系统主题
      const currentIsDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      
      // 注意：这里需要访问最新的 lastSystemIsDark，由于闭包原因，直接读取可能旧的
      // 但我们在依赖项里加了 lastSystemIsDark，所以 useEffect 会重新执行
      // 不过为了更健壮，我们这里简单比较一下
      // 在实际运行时，由于 useEffect 的依赖更新，handleVisibilityChange 已经是新的了
      
      // 这里有个小问题：handleVisibilityChange 闭包里的 lastSystemIsDark 是创建该函数时的值
      // 只要依赖项里有 lastSystemIsDark，每次它变化 useEffect 都会重跑，生成新的 handleVisibilityChange
      // 所以这里的 lastSystemIsDark 是准的
      
      if (currentIsDark !== lastSystemIsDark) {
        // 如果现在的状态和记录的不一样，说明在后台时变了
        handleMediaChange({ matches: currentIsDark } as MediaQueryListEvent)
      }
    }

    mediaQuery.addEventListener('change', handleMediaChange)
    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('focus', handleVisibilityChange)
    
    return () => {
      mediaQuery.removeEventListener('change', handleMediaChange)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('focus', handleVisibilityChange)
    }
  }, [theme, setTheme, lastSystemIsDark])

  if (!mounted) {
    return (
      <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 animate-pulse"></div>
    )
  }

  const toggleTheme = () => {
    let newTheme = ''
    let message = ''
    
    if (theme === 'light') {
      newTheme = 'dark'
      message = '已切换到深色模式'
    } else if (theme === 'dark') {
      newTheme = 'system'
      const isSystemDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      message = `已切换到跟随系统 (${isSystemDark ? '深色' : '浅色'})`
    } else {
      newTheme = 'light'
      message = '已切换到浅色模式'
    }
    
    setTheme(newTheme)
    setToastMessage(message)
    setShowToast(true)
  }

  const getIcon = () => {
    switch (theme) {
      case 'light':
        return <Sun size={18} className="text-orange-500" />
      case 'dark':
        return <Moon size={18} className="text-blue-500" />
      default:
        return <Monitor size={18} className="text-slate-600 dark:text-slate-400" />
    }
  }

  const getTitle = () => {
    switch (theme) {
      case 'light':
        return '当前浅色模式，点击切换深色'
      case 'dark':
        return '当前深色模式，点击跟随系统'
      default:
        return '当前跟随系统，点击切换浅色'
    }
  }

  return (
    <div className="relative">
      <button
        onClick={toggleTheme}
        className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors flex items-center justify-center w-9 h-9"
        title={getTitle()}
        aria-label="切换主题模式"
      >
        {getIcon()}
      </button>
      
      {/* 简单的状态提示 Toast */}
      {showToast && (
        <div className="absolute top-full right-0 mt-2 px-3 py-1.5 bg-slate-800 dark:bg-slate-100 text-white dark:text-slate-900 text-xs rounded shadow-lg whitespace-nowrap z-50 pointer-events-none opacity-90">
          {toastMessage}
          <div className="absolute -top-1 right-3 w-2 h-2 bg-slate-800 dark:bg-slate-100 rotate-45"></div>
        </div>
      )}
    </div>
  )
}