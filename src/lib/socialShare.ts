// src/lib/socialShare.ts

export interface ShareData {
  url: string
  title: string
  description: string
  image?: string
}

// 分享到微博
export function shareToWeibo(data: ShareData): void {
  const params = new URLSearchParams({
    url: data.url,
    title: `${data.title} - ${data.description}`,
    pic: data.image || '',
  })
  
  const shareUrl = `https://service.weibo.com/share/share.php?${params.toString()}`
  openShareWindow(shareUrl, 'weibo')
}

// 分享到QQ空间
export function shareToQzone(data: ShareData): void {
  const params = new URLSearchParams({
    url: data.url,
    title: data.title,
    desc: data.description,
    pics: data.image || '',
  })
  
  const shareUrl = `https://sns.qzone.qq.com/cgi-bin/qzshare/cgi_qzshare_onekey?${params.toString()}`
  openShareWindow(shareUrl, 'qzone')
}

// 分享到Twitter
export function shareToTwitter(data: ShareData): void {
  const text = `${data.title} - ${data.description}`
  const params = new URLSearchParams({
    text,
    url: data.url,
  })
  
  const shareUrl = `https://twitter.com/intent/tweet?${params.toString()}`
  openShareWindow(shareUrl, 'twitter')
}

// 分享到Facebook
export function shareToFacebook(data: ShareData): void {
  const params = new URLSearchParams({
    u: data.url,
    t: data.title,
  })
  
  const shareUrl = `https://www.facebook.com/sharer/sharer.php?${params.toString()}`
  openShareWindow(shareUrl, 'facebook')
}

// 分享到LinkedIn
export function shareToLinkedIn(data: ShareData): void {
  const params = new URLSearchParams({
    url: data.url,
    title: data.title,
    summary: data.description,
  })
  
  const shareUrl = `https://www.linkedin.com/sharing/share-offsite/?${params.toString()}`
  openShareWindow(shareUrl, 'linkedin')
}

// 生成微信分享二维码
export function generateWeChatQR(url: string): string {
  // 使用免费的二维码API生成微信分享码
  return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(url)}`
}

// 复制链接到剪贴板
export async function copyToClipboard(text: string): Promise<boolean> {
  // 1. 优先尝试现代 Clipboard API
  try {
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch (error) {
    console.warn('Clipboard API 失败，尝试降级方案:', error)
    // 不返回，继续执行降级方案
  }

  // 2. 降级方案: document.execCommand
  try {
    const textArea = document.createElement('textarea')
    textArea.value = text
    
    // 确保元素在视口内但不可见，防止滚动
    textArea.style.position = 'fixed'
    textArea.style.left = '0'
    textArea.style.top = '0'
    textArea.style.opacity = '0'
    textArea.style.width = '1px'
    textArea.style.height = '1px'
    textArea.style.padding = '0'
    textArea.style.border = 'none'
    textArea.style.outline = 'none'
    textArea.style.boxShadow = 'none'
    textArea.style.background = 'transparent'
    
    // 防止 iOS 键盘弹出，同时允许选择
    textArea.setAttribute('readonly', 'true')
    textArea.contentEditable = 'true'
    
    document.body.appendChild(textArea)
    
    // 选中核心逻辑
    if (navigator.userAgent.match(/ipad|iphone/i)) {
      // iOS 特殊处理
      const range = document.createRange()
      range.selectNodeContents(textArea)
      const selection = window.getSelection()
      if (selection) {
        selection.removeAllRanges()
        selection.addRange(range)
      }
      textArea.setSelectionRange(0, 999999)
    } else {
      textArea.focus()
      textArea.select()
    }
    
    const successful = document.execCommand('copy')
    document.body.removeChild(textArea)
    return successful
  } catch (error) {
    console.error('复制完全失败:', error)
    return false
  }
}

// 检测是否在微信浏览器中
export function isWeChatBrowser(): boolean {
  const ua = navigator.userAgent.toLowerCase()
  return /micromessenger/.test(ua)
}

// 检测是否在移动设备上
export function isMobileDevice(): boolean {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
}

// 调用原生分享
export async function shareNative(data: ShareData): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.share) {
    return false
  }

  const shareData = {
    title: data.title,
    text: data.description,
    url: data.url,
  }

  // 如果支持 canShare API，先进行检查
  if (navigator.canShare && !navigator.canShare(shareData)) {
    return false
  }

  try {
    await navigator.share(shareData)
    return true
  } catch (error) {
    // 用户取消分享不抛出错误，但返回 true 表示已处理（避免回退到自定义面板）
    if ((error as Error).name === 'AbortError') {
      return true
    }
    console.warn('原生分享失败:', error)
    return false
  }
}

// 打开分享窗口
function openShareWindow(url: string, platform: string): void {
  const width = 600
  const height = 400
  const left = (window.screen.width - width) / 2
  const top = (window.screen.height - height) / 2
  
  const features = `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes,status=yes`
  
  window.open(url, `share_${platform}`, features)
}

// 分享统计（可选）
// 定义 window 上的 gtag 类型
interface WindowWithGtag extends Window {
  gtag?: (
    command: string,
    eventName: string,
    eventParams?: Record<string, string>
  ) => void
}

export function trackShare(platform: string, url: string): void {
  // 这里可以集成你的分析工具
  console.log(`分享到${platform}: ${url}`)

  // 示例：发送到Google Analytics
  if (typeof window !== 'undefined') {
    const windowWithGtag = window as WindowWithGtag
    if (windowWithGtag.gtag) {
      windowWithGtag.gtag('event', 'share', {
        method: platform,
        content_type: 'article',
        item_id: url
      })
    }
  }
}