'use client'
import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { navLinks, personalInfo } from '@/lib/data'

export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`select-none font-pixel font-medium ${className}`}>
      <span className="text-fg-3">&lt;</span>KD<span className="text-action">/</span><span className="text-fg-3">&gt;</span>
    </span>
  )
}

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('home')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })

    const ids = navLinks.map((l) => l.href.slice(1))
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id))
      },
      { rootMargin: '-45% 0px -50% 0px' }
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => {
      window.removeEventListener('scroll', onScroll)
      observer.disconnect()
    }
  }, [])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-200 ease-out ${
        scrolled || open ? 'border-line bg-background/85 backdrop-blur-md' : 'border-transparent'
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-[var(--page-width)] items-center justify-between px-6 md:px-8">
        <a href="#home" aria-label="Back to top" className="flex h-11 items-center text-lg">
          <Logo />
        </a>

        <ul className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => {
            const isActive = active === link.href.slice(1)
            return (
              <li key={link.href}>
                <a
                  href={link.href}
                  aria-current={isActive ? 'true' : undefined}
                  className={`flex h-9 items-center rounded-lg px-3 text-sm transition-colors duration-150 ease-out hover:text-fg ${
                    isActive ? 'bg-raised text-fg' : 'text-fg-2'
                  }`}
                >
                  {link.name}
                </a>
              </li>
            )
          })}
        </ul>

        <a
          href={personalInfo.resumeLink}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden h-9 items-center rounded-[10px] border border-line bg-raised px-4 text-sm font-medium text-fg shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition-colors duration-150 ease-out hover:border-line-strong md:inline-flex"
        >
          Resume
        </a>

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          className="-mr-2.5 flex h-11 w-11 items-center justify-center rounded-lg text-fg-2 md:hidden"
        >
          {open ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
        </button>
      </nav>

      <div
        className={`fixed inset-x-0 top-16 max-h-[calc(100dvh-64px)] overflow-y-auto overscroll-contain border-b border-line bg-background/95 backdrop-blur-md transition-[opacity,transform] duration-200 ease-out md:hidden ${
          open ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-2 opacity-0'
        }`}
      >
        <ul className="flex flex-col gap-1 px-6 py-4">
          {navLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                onClick={() => setOpen(false)}
                className={`flex h-11 items-center rounded-lg px-3 text-base ${active === link.href.slice(1) ? 'bg-raised text-fg' : 'text-fg-2'}`}
              >
                {link.name}
              </a>
            </li>
          ))}
          <li className="mt-3">
            <a
              href={personalInfo.resumeLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-11 items-center justify-center rounded-[10px] bg-action text-sm font-medium text-[#191105]"
            >
              Resume
            </a>
          </li>
        </ul>
      </div>
    </header>
  )
}
