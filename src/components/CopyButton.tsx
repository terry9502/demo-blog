'use client'
import { useState } from 'react'
import { Copy, Check } from 'lucide-react'
import { copyToClipboard } from '@/lib/socialShare'

export const CopyButton = ({ text }: { text: string }) => {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      const success = await copyToClipboard(text)
      if (success) {
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      }
    } catch (err) {
      console.error('Failed to copy text: ', err)
    }
  }

  return (
    <button
      onClick={handleCopy}
      className="absolute top-2 right-2 p-2 bg-gray-700 hover:bg-gray-600 rounded text-white transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100 peer-focus:opacity-100 active:opacity-100"
      title={copied ? "已复制!" : "复制代码"}
    >
      {copied ? <Check size={16} /> : <Copy size={16} />}
    </button>
  )
}