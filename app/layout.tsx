import type { Metadata } from 'next'
import { Poppins } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/Navbar'
import Mascot from '@/components/Mascot'
import { personalInfo } from '@/lib/data'

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-poppins',
})

export const metadata: Metadata = {
  title: `${personalInfo.name} | Generative AI & Full Stack Engineer`,
  description: personalInfo.shortBio,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={poppins.variable}>
      <body className="font-sans antialiased">
        <Navbar />
        {children}
        <Mascot />
      </body>
    </html>
  )
}
