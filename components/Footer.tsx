import { Github, Linkedin, Mail } from 'lucide-react'
import { navLinks, personalInfo } from '@/lib/data'
import { Logo } from './Navbar'

export default function Footer() {
  return (
    <footer className="mx-auto max-w-[var(--page-width)] px-4 pb-8 pt-16 sm:px-6">
      <div data-perch="stand" data-perch-x="center" className="grid gap-10 border-t border-white/10 pt-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div className="flex flex-col items-start gap-3">
          <Logo className="text-4xl" />
          <p className="text-lg font-semibold">{personalInfo.name}</p>
          <p className="max-w-xs text-sm text-[var(--foreground)]/60">{personalInfo.shortBio}</p>
        </div>
        <nav aria-label="Footer">
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[var(--foreground)]/50">Sections</h3>
          <ul className="grid grid-cols-2 gap-2 text-sm">
            {navLinks.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="text-[var(--foreground)]/70 transition-colors hover:text-[var(--action)]">
                  {l.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[var(--foreground)]/50">Find me</h3>
          <div className="flex gap-3">
            {[
              { href: personalInfo.social.github, label: 'GitHub', Icon: Github },
              { href: personalInfo.social.linkedin, label: 'LinkedIn', Icon: Linkedin },
              { href: `mailto:${personalInfo.email}`, label: 'E-mail', Icon: Mail },
            ].map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target={href.startsWith('http') ? '_blank' : undefined}
                rel="noopener noreferrer"
                aria-label={label}
                className="flex h-10 w-10 items-center justify-center rounded border border-white/10 text-[var(--foreground)]/70 transition-colors hover:border-[var(--action)] hover:text-[var(--action)]"
              >
                <Icon size={18} />
              </a>
            ))}
          </div>
          <a
            href={personalInfo.resumeLink}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex rounded-sm bg-[var(--action)] px-4 py-2 text-sm font-medium text-[var(--background)] transition-colors hover:bg-[var(--action)]/80"
          >
            Download CV
          </a>
        </div>
      </div>
      <p className="mt-12 text-center text-xs text-[var(--foreground)]/40">
        © {new Date().getFullYear()} {personalInfo.name}. Pixel avatar drawn from a 24px sprite sheet.
      </p>
    </footer>
  )
}
