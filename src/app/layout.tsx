import type { Metadata } from 'next'
import { Sora } from 'next/font/google'
import './globals.css'

const sora = Sora({ 
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sora',
})

export const metadata: Metadata = {
  title: 'TutorBud.ai',
  description: 'Learn anything with an AI tutor that adapts to you',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${sora.variable} font-sora`}>
      <body className="bg-background text-on-surface antialiased min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  )
}
