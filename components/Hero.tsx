'use client'
import { motion } from 'framer-motion'
import { ArrowDown, Github, Linkedin } from 'lucide-react'
import { hero, personalInfo } from '@/lib/data'
import { BTN_ICON, BTN_PRIMARY } from '@/lib/ui'

const item = {
  hidden: { opacity: 0, y: 8 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.4, delay: 0.1 + i * 0.05, ease: [0.22, 1, 0.36, 1] as const } }),
}

// The right half of the hero is left empty on purpose: the 3D keyboard (KeyboardScene) spins there.
export default function Hero() {
  return (
    <section id="home" className="relative h-svh min-h-[560px] w-full short:min-h-[340px]">
      <div className="mx-auto grid h-full max-w-[var(--page-width)] px-6 md:grid-cols-2 md:px-8 short:grid-cols-2">
        <div className="flex flex-col justify-start pt-24 md:justify-center md:pt-0 short:justify-center short:pt-14">
          <motion.p custom={0} variants={item} initial="hidden" animate="visible" className="mb-3 font-pixel text-xl text-action md:mb-4 short:mb-0 short:text-base">
            Hi, I am
          </motion.p>
          <motion.h1 custom={1} variants={item} initial="hidden" animate="visible" className="display text-[clamp(48px,14.4vw,56px)] md:text-[clamp(64px,9.4vw,96px)] short:text-5xl">
            <span data-perch="stand" data-perch-x="right" className="ink-fade inline-block pb-2">
              {personalInfo.name.split(' ')[0]}
            </span>
          </motion.h1>
          <motion.p custom={2} variants={item} initial="hidden" animate="visible" className="mt-4 font-display text-2xl font-medium leading-9 md:mt-6 tracking-[-0.02em] md:text-3xl md:leading-[44px] short:mt-2 short:text-xl short:leading-7">
            <span className="text-fg-2">{hero.titleLight}</span>
            <br />
            <span className="pixel-underline">{hero.titleBold}</span>
          </motion.p>
          <motion.p custom={3} variants={item} initial="hidden" animate="visible" className="mt-4 max-w-md text-base leading-7 md:mt-6 text-fg-2 md:text-lg md:leading-8 short:mt-2 short:text-sm short:leading-6">
            {hero.tagline}
          </motion.p>

          <motion.div id="hero-cta" custom={4} variants={item} initial="hidden" animate="visible" className="mt-8 short:mt-3 flex flex-wrap items-center gap-3">
            <a href="#contact" className={BTN_PRIMARY}>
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
        className="absolute bottom-6 left-1/2 flex py-2 [@media(max-height:620px)]:hidden -translate-x-1/2 items-center gap-2 font-mono text-xs text-fg-3 transition-colors duration-150 ease-out hover:text-fg"
      >
        Scroll <ArrowDown size={14} strokeWidth={1.5} />
      </a>
    </section>
  )
}
