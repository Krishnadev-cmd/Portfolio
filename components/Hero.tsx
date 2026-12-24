'use client'
import { motion } from 'framer-motion'
import { ChevronDown, Github, Linkedin } from 'lucide-react'
import { hero, personalInfo } from '@/lib/data'

const item = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.6, delay: 0.2 + i * 0.12, ease: 'easeOut' as const } }),
}

// The right half of the hero is left empty on purpose: the 3D keyboard (KeyboardScene) spins there.
export default function Hero() {
  return (
    <section id="home" className="relative h-screen min-h-[640px] w-full">
      <div className="mx-auto grid h-full max-w-[var(--page-width)] px-4 sm:px-6 md:grid-cols-2">
        <div className="flex flex-col justify-start pt-32 md:justify-center md:pt-0">
          <motion.p custom={0} variants={item} initial="hidden" animate="visible" className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-[var(--action)] sm:text-base">
            Hi, I am
          </motion.p>
          <motion.h1 custom={1} variants={item} initial="hidden" animate="visible" className="text-5xl font-bold leading-[1.05] sm:text-7xl">
            {personalInfo.name.split(' ')[0]}
            <span className="text-[var(--action)]">.</span>
          </motion.h1>
          <motion.p custom={2} variants={item} initial="hidden" animate="visible" className="mt-4 text-2xl font-light sm:text-3xl">
            {hero.titleLight}
            <br />
            <span className="font-semibold">{hero.titleBold}</span>
          </motion.p>
          <motion.p custom={3} variants={item} initial="hidden" animate="visible" className="mt-4 max-w-md text-sm text-[var(--foreground)]/70 sm:text-base">
            {hero.tagline}
          </motion.p>
          <motion.p custom={4} variants={item} initial="hidden" animate="visible" className="mt-2 max-w-md text-xs text-[var(--foreground)]/50">
            <span aria-hidden className="mr-2 text-[var(--action)]/70">✦</span>
            {hero.note}
          </motion.p>

          <motion.div custom={5} variants={item} initial="hidden" animate="visible" className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href={personalInfo.resumeLink}
              target="_blank"
              rel="noopener noreferrer"
              data-perch="stand"
              data-perch-x="center"
              className="inline-flex items-center justify-center rounded-sm bg-[var(--action)] px-5 py-2.5 text-sm font-medium text-[var(--background)] transition-colors hover:bg-[var(--action)]/80"
            >
              Resume
            </a>
            <a
              href="#contact"
              className="inline-flex items-center justify-center rounded-sm border border-white/15 bg-[var(--background)]/60 px-5 py-2.5 text-sm font-medium backdrop-blur transition-colors hover:border-[var(--action)] hover:text-[var(--action)]"
            >
              Hire me
            </a>
            <a
              href={personalInfo.social.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="flex h-10 w-10 items-center justify-center rounded-sm border border-white/15 bg-[var(--background)]/60 backdrop-blur transition-colors hover:border-[var(--action)] hover:text-[var(--action)]"
            >
              <Github size={18} />
            </a>
            <a
              href={personalInfo.social.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="flex h-10 w-10 items-center justify-center rounded-sm border border-white/15 bg-[var(--background)]/60 backdrop-blur transition-colors hover:border-[var(--action)] hover:text-[var(--action)]"
            >
              <Linkedin size={18} />
            </a>
          </motion.div>
        </div>
      </div>

      <a
        href="#skills"
        className="absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-1 text-xs text-[var(--foreground)]/50 transition-colors hover:text-[var(--action)]"
      >
        Scroll
        <ChevronDown size={18} className="animate-bounce" />
      </a>
    </section>
  )
}
