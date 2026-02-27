// src/components/BlogFilters.tsx
'use client'

import { useState, useEffect } from 'react'
import { Search, Filter, X, Tag, TrendingUp, ChevronDown } from 'lucide-react'

interface BlogFiltersProps {
  allTags: string[]
  selectedTags: string[]  // 支持多选
  searchTerm: string
  onTagSelect: (tags: string[]) => void  // 传递标签数组
  onSearch: (search: string) => void
  onClearFilters: () => void
  hasActiveFilters: boolean
}

export default function BlogFilters({
  allTags,
  selectedTags,
  searchTerm,
  onTagSelect,
  onSearch,
  onClearFilters,
  hasActiveFilters
}: BlogFiltersProps) {
  const [showFilters, setShowFilters] = useState(false)
  const [localSearchTerm, setLocalSearchTerm] = useState(searchTerm)

  // 当外部 searchTerm 改变时（例如 URL 变化或点击清除），同步到本地状态
  useEffect(() => {
    setLocalSearchTerm(searchTerm)
  }, [searchTerm])

  // 防抖处理搜索
  useEffect(() => {
    const timer = setTimeout(() => {
      // 只有当本地搜索词与外部传入的不同时才触发搜索
      // 这避免了初始化时的多余调用
      if (localSearchTerm !== searchTerm) {
        onSearch(localSearchTerm)
      }
    }, 300) // 300ms 延迟

    return () => clearTimeout(timer)
  }, [localSearchTerm, searchTerm, onSearch])

  // 获取热门标签（按文章数量排序，取前8个）
  const popularTags = allTags.slice(0, 8)

  // 处理标签选择
  const handleTagClick = (tag: string) => {
    if (selectedTags.includes(tag)) {
      // 如果已选中，则移除
      onTagSelect(selectedTags.filter(t => t !== tag))
    } else {
      // 如果未选中，则添加
      onTagSelect([...selectedTags, tag])
    }
  }

  // 处理清除搜索
  const handleClearSearch = () => {
    setLocalSearchTerm('')
    onSearch('')
  }

  return (
    <div className="space-y-6">
      {/* 搜索栏和筛选按钮 - 一体化设计 */}
      <div className="w-full">
        <div className="flex gap-3 items-center">
          {/* 搜索框 */}
          <div className="relative group flex-1">
            <Search className="absolute left-5 top-1/2 transform -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
            <input
              type="text"
              placeholder="搜索文章..."
              value={localSearchTerm}
              onChange={(e) => setLocalSearchTerm(e.target.value)}
              className="w-full pl-12 pr-12 py-3 text-base border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-sm hover:shadow-md"
            />
            {localSearchTerm && (
              <button
                onClick={handleClearSearch}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 transition-all"
                title="清除搜索"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* 筛选按钮 */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center px-4 py-3 rounded-xl border transition-all font-medium whitespace-nowrap ${
              showFilters
                ? 'bg-blue-50 dark:bg-blue-900/50 border-blue-300 dark:border-blue-600 text-blue-700 dark:text-blue-300 shadow-sm'
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 shadow-sm hover:shadow hover:border-slate-300 dark:hover:border-slate-600'
            }`}
          >
            <Filter className="mr-2" size={18} />
            <span className="hidden sm:inline">筛选</span>
            <ChevronDown className={`ml-1 transition-transform ${showFilters ? 'rotate-180' : ''}`} size={16} />
            {hasActiveFilters && (
              <span className="ml-2 px-1.5 py-0.5 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 rounded-full text-xs font-bold min-w-[18px] text-center">
                {selectedTags.length + (searchTerm ? 1 : 0)}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* 当前筛选状态显示 - 更突出的设计 */}
      {(selectedTags.length > 0 || searchTerm) && (
        <div className="w-full">
          <div className="bg-blue-50/50 dark:bg-blue-900/10 rounded-xl p-4 border border-blue-100 dark:border-blue-800/50">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm text-slate-600 dark:text-slate-400 font-medium flex items-center">
                <Filter className="mr-2" size={14} />
                筛选条件：
              </span>
              {selectedTags.map((tag) => (
                <span key={tag} className="inline-flex items-center px-3 py-1 bg-white dark:bg-slate-800 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 rounded-lg text-sm shadow-sm">
                  <Tag className="mr-1.5" size={12} />
                  {tag}
                  <button
                    onClick={() => handleTagClick(tag)}
                    className="ml-2 text-slate-400 hover:text-red-500 transition-colors"
                    title="移除标签"
                  >
                    <X size={14} />
                  </button>
                </span>
              ))}
              {searchTerm && (
                <span className="inline-flex items-center px-3 py-1 bg-white dark:bg-slate-800 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-300 rounded-lg text-sm shadow-sm">
                  <Search className="mr-1.5" size={12} />
                  &ldquo;{searchTerm}&rdquo;
                  <button
                    onClick={() => onSearch('')}
                    className="ml-2 text-slate-400 hover:text-red-500 transition-colors"
                    title="清除搜索"
                  >
                    <X size={14} />
                  </button>
                </span>
              )}
              <button
                onClick={onClearFilters}
                className="text-sm text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 underline decoration-dotted underline-offset-4 ml-auto"
              >
                清除全部
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 标签过滤器 - 改进的展开动画 */}
      {showFilters && (
        <div className="w-full animate-in slide-in-from-top-2 duration-300">
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="mb-4 flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center">
                <TrendingUp className="mr-2 text-blue-600 dark:text-blue-400" size={20} />
                选择标签
              </h3>
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              {popularTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => handleTagClick(tag)}
                  className={`inline-flex items-center px-3 py-2 rounded-lg text-sm transition-all ${
                    selectedTags.includes(tag)
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'bg-slate-50 dark:bg-slate-700/50 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 hover:border-blue-300 dark:hover:border-blue-500'
                  }`}
                >
                  {tag}
                  {selectedTags.includes(tag) && (
                    <X size={14} className="ml-1.5 opacity-80" />
                  )}
                </button>
              ))}
            </div>

            {/* 显示所有标签的选项 */}
            {allTags.length > popularTags.length && (
              <details className="group">
                <summary className="cursor-pointer text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 flex items-center font-medium py-2 transition-colors select-none">
                  <ChevronDown className="mr-1 transition-transform group-open:rotate-180" size={16} />
                  显示全部 {allTags.length} 个标签
                </summary>
                <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-slate-100 dark:border-slate-700">
                  {allTags.slice(popularTags.length).map((tag) => (
                    <button
                      key={tag}
                      onClick={() => handleTagClick(tag)}
                      className={`inline-flex items-center px-3 py-1.5 rounded-lg text-xs transition-all ${
                        selectedTags.includes(tag)
                          ? 'bg-blue-600 text-white shadow-md'
                          : 'bg-slate-50 dark:bg-slate-700/50 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 hover:border-blue-300 dark:hover:border-blue-500'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </details>
            )}
          </div>
        </div>
      )}
    </div>
  )
}