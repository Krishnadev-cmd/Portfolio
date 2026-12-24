'use client'
import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { navLinks, personalInfo } from '@/lib/data'

export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`select-none font-mono font-bold tracking-tight ${className}`}>
      <span className="text-[var(--action)]">&lt;</span>KD<span className="text-[var(--action)]">/&gt;</span>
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
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled ? 'border-b border-white/5 bg-[var(--background)]/85 py-3 backdrop-blur-md' : 'py-5'
      }`}
    >
      <nav className="mx-auto flex max-w-[var(--page-width)] items-center justify-between px-4 sm:px-6">
        <a href="#home" aria-label="Back to top" className="text-2xl">
          <Logo />
        </a>

        <ul className="hidden items-center gap-7 text-sm md:flex">
          {navLinks.map((link) => {
            const isActive = active === link.href.slice(1)
            return (
              <li key={link.href}>
                <a
                  href={link.href}
                  className={`relative py-1 transition-colors duration-200 hover:text-[var(--action)] ${
                    isActive ? 'text-[var(--action)]' : 'text-[var(--foreground)]/70'
                  }`}
                >
                  {link.name}
                  <span
                    className={`absolute -bottom-0.5 left-0 h-0.5 bg-[var(--action)] transition-all duration-300 ${
                      isActive ? 'w-full' : 'w-0'
                    }`}
                  />
                </a>
              </li>
            )
          })}
        </ul>

        <a
          href={personalInfo.resumeLink}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden rounded-sm border border-[var(--action)] px-4 py-1.5 text-sm font-medium text-[var(--action)] transition-colors hover:bg-[var(--action)] hover:text-[var(--background)] md:inline-flex"
        >
          Resume
        </a>

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          className="text-[var(--foreground)] md:hidden"
        >
          {open ? <X size={26} /> : <Menu size={26} />}
        </button>
      </nav>

      <div
        className={`fixed inset-x-0 top-[60px] border-b border-white/5 bg-[var(--background)]/95 backdrop-blur-md transition-all duration-300 md:hidden ${
          open ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-3 opacity-0'
        }`}
      >
        <ul className="flex flex-col items-center gap-5 py-8 text-lg">
          {navLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                onClick={() => setOpen(false)}
                className={active === link.href.slice(1) ? 'text-[var(--action)]' : 'text-[var(--foreground)]/80'}
              >
                {link.name}
              </a>
            </li>
          ))}
          <li>
            <a
              href={personalInfo.resumeLink}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-sm bg-[var(--action)] px-6 py-2 font-medium text-[var(--background)]"
            >
              Resume
            </a>
          </li>
        </ul>
      </div>
    </header>
  )
}
