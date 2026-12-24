import type { Metadata } from 'next'
import { Bricolage_Grotesque, Geist, Geist_Mono, Pixelify_Sans } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/Navbar'
import Mascot from '@/components/Mascot'
import { personalInfo } from '@/lib/data'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })
// Headings: a grotesque with some ink trap character. Pixel: small accents that echo the sprite avatar.
const display = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-bricolage', axes: ['opsz'] })
const pixel = Pixelify_Sans({ subsets: ['latin'], variable: '--font-pixelify' })

export const metadata: Metadata = {
  title: `${personalInfo.name} | Generative AI & Full Stack Engineer`,
  description: personalInfo.shortBio,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable} ${display.variable} ${pixel.variable}`}>
      <body className="font-sans antialiased">
        <Navbar />
        {children}
        <Mascot />
      </body>
    </html>
  )
}
