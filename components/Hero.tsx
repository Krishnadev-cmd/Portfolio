'use client'
import { motion } from 'framer-motion'
import { ArrowDown, Github, Linkedin } from 'lucide-react'
import { hero, personalInfo } from '@/lib/data'
import { BTN_ICON, BTN_PRIMARY, BTN_SECONDARY } from '@/lib/ui'

const item = {
  hidden: { opacity: 0, y: 8 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.4, delay: 0.1 + i * 0.05, ease: [0.22, 1, 0.36, 1] as const } }),
}

// The right half of the hero is left empty on purpose: the 3D keyboard (KeyboardScene) spins there.
export default function Hero() {
  return (
    <section id="home" className="relative h-screen min-h-[640px] w-full">
      <div className="mx-auto grid h-full max-w-[var(--page-width)] px-6 md:grid-cols-2 md:px-8">
        <div className="flex flex-col justify-start pt-24 md:justify-center md:pt-0">
          <motion.p custom={0} variants={item} initial="hidden" animate="visible" className="mb-3 font-pixel text-xl text-action md:mb-4">
            Hi, I am
          </motion.p>
          <motion.h1 custom={1} variants={item} initial="hidden" animate="visible" className="display text-[56px] md:text-8xl">
            <span data-perch="stand" data-perch-x="right" className="ink-fade inline-block pb-2">
              {personalInfo.name.split(' ')[0]}
            </span>
          </motion.h1>
          <motion.p custom={2} variants={item} initial="hidden" animate="visible" className="mt-4 font-display text-2xl font-medium leading-9 md:mt-6 tracking-[-0.02em] md:text-3xl md:leading-[44px]">
            <span className="text-fg-2">{hero.titleLight}</span>
            <br />
            <span className="pixel-underline">{hero.titleBold}</span>
          </motion.p>
          <motion.p custom={3} variants={item} initial="hidden" animate="visible" className="mt-4 max-w-md text-base leading-7 md:mt-6 text-fg-2 md:text-lg md:leading-8">
            {hero.tagline}
          </motion.p>
          <motion.p custom={4} variants={item} initial="hidden" animate="visible" className="mt-2 max-w-md text-sm leading-6 text-fg-3">
            {hero.note}
          </motion.p>

          <motion.div custom={5} variants={item} initial="hidden" animate="visible" className="mt-8 flex flex-wrap items-center gap-3">
            <a href={personalInfo.resumeLink} target="_blank" rel="noopener noreferrer" className={BTN_PRIMARY}>
              Resume
            </a>
            <a href="#contact" className={BTN_SECONDARY}>
              Hire me
            </a>
            <span aria-hidden className="mx-1 h-6 w-px bg-line" />
            <a href={personalInfo.social.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className={BTN_ICON}>
              <Github size={16} strokeWidth={1.5} />
            </a>
            <a href={personalInfo.social.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className={BTN_ICON}>
              <Linkedin size={16} strokeWidth={1.5} />
            </a>
          </motion.div>
        </div>
      </div>

      <a
        href="#skills"
        className="absolute bottom-8 left-1/2 flex -translate-x-1/2 items-center gap-2 font-mono text-xs text-fg-3 transition-colors duration-150 ease-out hover:text-fg"
      >
        Scroll <ArrowDown size={14} strokeWidth={1.5} />
      </a>
    </section>
  )
}
