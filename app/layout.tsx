import { NoticeProvider } from '../components/layout/service-notice'
import type { Metadata } from 'next'
import { Suspense, type ReactNode } from 'react'
import '@fontsource-variable/inter'
import '../styles/globals.css'
import { Header } from '../components/layout/site-header'
import { Footer } from '../components/layout/site-footer'
import { themeBootstrap } from '../lib/site-theme'
import { Preloader, preloaderBootstrap } from '../components/layout/preloader/preloader'
import { HeaderLogo } from '../components/layout/header-logo'

export const metadata: Metadata = {
  title: 'SITC — IT-события и люди Самары',
  description: 'Встречи SITC и партнёров, волонтёрские задачи и проекты IT-сообщества Самары.',
}

const initializePage = `${themeBootstrap}
${preloaderBootstrap}`

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: initializePage }} /></head>
      <body>
        <Preloader />
        <div className="container">
          <Header logo={<HeaderLogo />} />
          <NoticeProvider><Suspense fallback={null}>{children}</Suspense></NoticeProvider>
          <Footer />
        </div>
      </body>
    </html>
  )
}
