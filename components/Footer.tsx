import { Github, Linkedin, Mail } from 'lucide-react'
import { navLinks, personalInfo } from '@/lib/data'
import { BTN_ICON, BTN_PRIMARY } from '@/lib/ui'
import { Logo } from './Navbar'

export default function Footer() {
  return (
    <footer data-perch="stand" data-perch-x="center" className="border-t border-line bg-background">
      <div className="mx-auto max-w-[var(--page-width)] px-6 pb-8 pt-12 md:px-8">
      <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="flex flex-col items-start gap-3">
          <Logo className="text-2xl" />
          <p className="font-display text-lg font-semibold tracking-[-0.02em]">{personalInfo.name}</p>
          <p className="max-w-xs text-sm leading-6 text-fg-2">{personalInfo.shortBio}</p>
        </div>
        <nav aria-label="Footer" className="flex flex-col gap-4">
          <h3 className="font-pixel text-base text-action">Sections</h3>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
            {navLinks.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="text-fg-2 transition-colors duration-150 ease-out hover:text-fg">
                  {l.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex flex-col gap-4">
          <h3 className="font-pixel text-base text-action">Find me</h3>
          <div className="flex gap-2">
            {[
              { href: personalInfo.social.github, label: 'GitHub', Icon: Github },
              { href: personalInfo.social.linkedin, label: 'LinkedIn', Icon: Linkedin },
              { href: `mailto:${personalInfo.email}`, label: 'Email', Icon: Mail },
            ].map(({ href, label, Icon }) => (
              <a key={label} href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" aria-label={label} className={BTN_ICON}>
                <Icon size={16} strokeWidth={1.5} />
              </a>
            ))}
          </div>
          <a href={personalInfo.resumeLink} target="_blank" rel="noopener noreferrer" className={`${BTN_PRIMARY} w-fit`}>
            Download CV
          </a>
        </div>
      </div>
      <p className="mt-12 font-mono text-xs text-fg-3">
        © {new Date().getFullYear()} {personalInfo.name}
      </p>
      </div>
    </footer>
  )
}
