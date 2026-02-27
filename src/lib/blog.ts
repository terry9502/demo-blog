import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import readingTime from 'reading-time'

// 检查是否在服务端环境
const isServer = typeof window === 'undefined' && typeof fs.readFileSync === 'function'

const postsDirectory = path.join(process.cwd(), 'src/content/posts')

export interface PostData {
  slug: string
  title: string
  date: string
  description: string
  tags: string[]
  content: string
  readingTime: {
    text: string
    minutes: number
    time: number
    words: number
  }
  pinned?: boolean
  pinnedOrder?: number
  coverImage?: string
  updatedAt?: string
  excerpt?: string
  canonical?: string
  noindex?: boolean
}

export function getAllPosts(): PostData[] {
  // 如果不在服务端环境，返回空数组
  if (!isServer) {
    console.warn('getAllPosts() 只能在服务端环境调用')
    return []
  }

  try {
    if (!fs.existsSync(postsDirectory)) {
      return []
    }

    // 递归获取所有文件
    const getAllFiles = (dir: string): string[] => {
      const entries = fs.readdirSync(dir, { withFileTypes: true })
      const files: string[] = []

      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name)
        if (entry.isDirectory()) {
          files.push(...getAllFiles(fullPath))
        } else {
          files.push(fullPath)
        }
      }
      return files
    }

    const allFiles = getAllFiles(postsDirectory)
    const slugs = new Set<string>()
    const allPosts: PostData[] = []

    for (const fullPath of allFiles) {
      const name = path.basename(fullPath)
      if (name.endsWith('.mdx') || name.endsWith('.md')) {
        const slug = name.replace(/\.mdx?$/, '')
        if (!slugs.has(slug)) {
          slugs.add(slug)
          // 传递完整路径给 getPostBySlug，或者修改 getPostBySlug 接受路径
          // 为了兼容性，我们可以让 getPostBySlug 内部处理查找，或者我们直接在这里读取
          // 这里为了复用 getPostBySlug 的逻辑，我们需要让 getPostBySlug 支持查找
          allPosts.push(getPostBySlug(slug))
        }
      }
    }

    return allPosts.sort((post1, post2) => {
      if (post1.pinned && post2.pinned) {
        const order1 = post1.pinnedOrder || 0
        const order2 = post2.pinnedOrder || 0
        if (order1 !== order2) {
          return order1 - order2
        }
        const date1 = new Date(post1.date).getTime()
        const date2 = new Date(post2.date).getTime()
        return date1 > date2 ? -1 : 1
      }
      
      if (post1.pinned && !post2.pinned) return -1
      if (!post1.pinned && post2.pinned) return 1
      
      const date1 = new Date(post1.date).getTime()
      const date2 = new Date(post2.date).getTime()
      return date1 > date2 ? -1 : 1
    })
  } catch (error) {
    console.error('获取文章列表失败:', error)
    return []
  }
}

export function getPostBySlug(slug: string): PostData {
  if (!isServer) {
    throw new Error('getPostBySlug() 只能在服务端环境调用')
  }

  // Helper to find file recursively
  const findFile = (dir: string, targetSlug: string): string | null => {
    const entries = fs.readdirSync(dir, { withFileTypes: true })
    
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        const result = findFile(fullPath, targetSlug)
        if (result) return result
      } else if (entry.isFile()) {
        const name = entry.name
        if ((name === `${targetSlug}.md` || name === `${targetSlug}.mdx`)) {
          return fullPath
        }
      }
    }
    return null
  }

  let fullPath = findFile(postsDirectory, slug)
  
  if (!fullPath) {
    // Fallback to direct check (though findFile covers this)
    const directPathMdx = path.join(postsDirectory, `${slug}.mdx`)
    const directPathMd = path.join(postsDirectory, `${slug}.md`)
    if (fs.existsSync(directPathMdx)) fullPath = directPathMdx
    else if (fs.existsSync(directPathMd)) fullPath = directPathMd
    else throw new Error(`Post not found: ${slug}`)
  }
  
  const fileContents = fs.readFileSync(fullPath, 'utf8')
  const { data, content } = matter(fileContents)
  
  const processedContent = content

  return {
    slug,
    content: processedContent,
    readingTime: readingTime(content),
    title: data.title ? String(data.title) : '',
    date: data.date instanceof Date ? data.date.toISOString() : (data.date || ''),
    description: data.description ? String(data.description) : '',
    tags: data.tags || [],
    pinned: data.pinned === true,
    pinnedOrder: typeof data.pinnedOrder === 'number' ? data.pinnedOrder : 0,
    coverImage: data.coverImage || undefined,
    updatedAt: data.updatedAt || undefined,
    excerpt: data.excerpt || undefined,
    canonical: data.canonical || undefined,
    noindex: data.noindex === true,
  }
}

export function getAllTags(): string[] {
  if (!isServer) {
    console.warn('getAllTags() 只能在服务端环境调用')
    return []
  }

  try {
    const allPosts = getAllPosts()
    const tags = new Set<string>()
    
    allPosts.forEach((post) => {
      post.tags.forEach((tag) => tags.add(tag))
    })
    
    return Array.from(tags)
  } catch (error) {
    console.error('获取标签列表失败:', error)
    return []
  }
}

export function getPinnedPosts(): PostData[] {
  const allPosts = getAllPosts()
  return allPosts.filter(post => post.pinned)
}

export function getRegularPosts(): PostData[] {
  const allPosts = getAllPosts()
  return allPosts.filter(post => !post.pinned)
}

export function getPostsByTag(tag: string): PostData[] {
  const allPosts = getAllPosts()
  return allPosts.filter((post) => post.tags.includes(tag))
}

export function getPostSlugs(): string[] {
  if (!isServer) {
    return []
  }

  try {
    if (!fs.existsSync(postsDirectory)) {
      return []
    }
    
    // Recursive file finder
    const getAllFiles = (dir: string): string[] => {
      const entries = fs.readdirSync(dir, { withFileTypes: true })
      const files: string[] = []
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name)
        if (entry.isDirectory()) {
          files.push(...getAllFiles(fullPath))
        } else {
          files.push(fullPath)
        }
      }
      return files
    }

    const allFiles = getAllFiles(postsDirectory)
    const slugs = new Set<string>()
    
    for (const fullPath of allFiles) {
      const name = path.basename(fullPath)
      if (name.endsWith('.mdx') || name.endsWith('.md')) {
        slugs.add(name.replace(/\.mdx?$/, ''))
      }
    }
    
    return Array.from(slugs)
  } catch (error) {
    console.error('获取文章slug列表失败:', error)
    return []
  }
}
