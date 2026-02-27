import type { Metadata, Viewport } from 'next'
import './globals.css'
import Header from '@/components/Header'
import { Analytics } from '@vercel/analytics/react'
import { GoogleAnalytics } from '@next/third-parties/google'
import { ThemeProvider } from '@/components/ThemeProvider'
import ScrollToTop from '@/components/ScrollToTop'
import { siteConfig } from '@/config/site'

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f8fafc' },
    { media: '(prefers-color-scheme: dark)', color: '#0f172a' },
  ],
  colorScheme: 'light dark',
}

export const metadata: Metadata = {
  title: {
    default: siteConfig.siteName,
    template: `%s | ${siteConfig.siteName}`,
  },
  description: siteConfig.siteDescription,
  keywords: ['博客', '技术', 'Next.js', 'React', 'TypeScript', 'Markdown', 'SEO'],
  authors: [{ name: siteConfig.authorName }],
  creator: siteConfig.authorName,
  metadataBase: new URL(siteConfig.siteUrl),
  manifest: '/site.webmanifest',
  openGraph: {
    type: 'website',
    locale: siteConfig.locale === 'zh-CN' ? 'zh_CN' : siteConfig.locale,
    url: siteConfig.siteUrl,
    title: siteConfig.siteName,
    description: siteConfig.siteDescription,
    siteName: siteConfig.siteName,
  },
  twitter: {
    card: 'summary_large_image',
    title: siteConfig.siteName,
    description: siteConfig.siteDescription,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  alternates: {
    canonical: siteConfig.siteUrl,
    types: {
      'application/rss+xml': [
        {
          url: `${siteConfig.siteUrl}/rss.xml`,
          title: `${siteConfig.siteName} RSS Feed`,
        }
      ],
      'application/atom+xml': [
        {
          url: `${siteConfig.siteUrl}/rss.xml`,
          title: `${siteConfig.siteName} Atom Feed`,
        }
      ]
    }
  },
  verification: {
    // google: '你的Google Search Console验证码', // TODO: 添加你的验证码
  },
  // 添加其他有用的元数据
  category: 'technology',
  classification: 'blog',
  referrer: 'origin-when-cross-origin',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
      { url: '/web-app-manifest-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/web-app-manifest-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang={siteConfig.locale} suppressHydrationWarning>
      <body className="font-sans antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem={true}
        >
          <div className="flex flex-col h-screen overflow-hidden bg-slate-50 dark:bg-slate-900 transition-colors">
            <Header />
            <div className="flex-1 overflow-hidden pt-20">
              <div className="h-full">
                {children}
              </div>
            </div>
            {/* 添加回到顶部组件 - 注意：需要修改 ScrollToTop 以适应新的滚动容器 */}
            <ScrollToTop />
          </div>
        </ThemeProvider>
        {process.env.NEXT_PUBLIC_GA_ID && (
          <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />
        )}
        <Analytics />
      </body>
    </html>
  )
}
