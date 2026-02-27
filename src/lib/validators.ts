import { z } from 'zod'

// 颜色验证（允许的颜色格式）
export const COLOR_WHITELIST = [
  '#DF2A3F',
  '#3b82f6',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#8b5cf6',
  '#ec4899',
  '#06b6d4'
]

// 常见的颜色名称（简单验证）
const COLOR_NAMES = [
  'red', 'blue', 'green', 'yellow', 'black', 'white', 'gray', 'grey', 'purple', 'orange', 'pink',
  'cyan', 'magenta', 'brown', 'lime', 'teal', 'indigo', 'violet', 'gold', 'silver', 'transparent'
]

/**
 * 验证颜色值是否安全
 * @param color - 颜色值
 * @returns 是否为有效颜色
 */
export function isValidColor(color: string): boolean {
  if (!color) return false
  
  // HEX 颜色：#RGB 或 #RRGGBB
  const hexRegex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i
  
  // RGB/RGBA 颜色：rgb(r, g, b) 或 rgba(r, g, b, a)
  // 支持空格，支持透明度
  const rgbRegex = /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)$/i

  if (hexRegex.test(color)) {
    return true
  }

  const rgbMatch = color.match(rgbRegex)
  if (rgbMatch) {
    const [, r, g, b] = rgbMatch
    const values = [parseInt(r), parseInt(g), parseInt(b)]
    return values.every(v => v >= 0 && v <= 255)
  }
  
  // 支持基本颜色名称
  if (COLOR_NAMES.includes(color.toLowerCase())) {
    return true
  }

  return false
}

/**
 * 安全化颜色值
 * @param color - 颜色值
 * @param fallback - 默认颜色
 * @returns 安全的颜色值
 */
export function sanitizeColor(color: string, fallback = '#DF2A3F'): string {
  if (!color) return fallback

  const trimmed = color.trim()

  // 如果在白名单中，直接返回
  if (COLOR_WHITELIST.includes(trimmed)) {
    return trimmed
  }

  // 验证格式
  if (isValidColor(trimmed)) {
    return trimmed
  }

  return fallback
}

// ===== Zod Schemas =====

/**
 * 文章元数据验证 Schema
 */
export const PostMetaSchema = z.object({
  title: z.string().min(1, '标题不能为空').max(200, '标题过长'),
  date: z.string().refine(
    (date) => !isNaN(Date.parse(date)),
    '日期格式不正确'
  ),
  description: z.string().max(500, '描述过长').default(''),
  tags: z.array(z.string().min(1).max(50)).default([]),
  content: z.string(),
  pinned: z.boolean().optional(),
  pinnedOrder: z.number().optional(),
  coverImage: z.string().optional(),
  updatedAt: z.string().optional(),
  excerpt: z.string().optional(),
})

export type PostMeta = z.infer<typeof PostMetaSchema>

/**
 * 搜索查询验证 Schema
 */
export const SearchQuerySchema = z.string()
  .min(1, '搜索词不能为空')
  .max(100, '搜索词不能超过100个字符')
  .refine(
    (q) => !/[<>{}]/.test(q),
    '搜索词包含不允许的字符'
  )

/**
 * 标签验证 Schema
 */
export const TagSchema = z.string()
  .min(1, '标签不能为空')
  .max(50, '标签过长')
  .refine(
    (tag) => !/[<>{}'"&]/.test(tag),
    '标签包含不允许的字符'
  )

/**
 * 评论表单验证 Schema（示例）
 */
export const CommentSchema = z.object({
  author: z.string().min(1, '姓名不能为空').max(50, '姓名过长'),
  email: z.string().email('邮箱格式不正确').max(100, '邮箱过长'),
  content: z.string().min(1, '评论内容不能为空').max(1000, '评论内容过长'),
  url: z.string().url('URL格式不正确').optional().or(z.literal('')),
})

export type Comment = z.infer<typeof CommentSchema>
