'use client'
import { motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { hero, personalInfo, stack } from '@/lib/data'
import Sprite from './Sprite'

const CODE_GLYPHS = ['{ }', '</>', '01', ';', '=>', '[]', 'fn', '#', '()', '&&', 'AI', 'λ']

function CodeRain() {
  return (
    <div aria-hidden className="code-rain pointer-events-none absolute inset-0 overflow-hidden font-mono text-xs text-[var(--action)]/15">
      {CODE_GLYPHS.map((g, i) => (
        <span
          key={i}
          style={{
            left: `${(i * 83) % 100}%`,
            animationDuration: `${9 + ((i * 7) % 8)}s`,
            animationDelay: `${(i * 1.3) % 9}s`,
          }}
        >
          {g}
        </span>
      ))}
    </div>
  )
}

/** Big pixel avatar typing on a laptop, with the screen light flickering on the face. */
function HeroAvatar({ scale }: { scale: number }) {
  const size = 24 * scale
  return (
    <div className="relative animate-float-slow" style={{ width: size, height: size }}>
      {/* warm glow behind */}
      <div className="pointer-events-none absolute left-[10%] top-[25%] aspect-square w-[80%] animate-soft-pulse">
        <div className="h-full w-full rounded-full bg-[var(--action)] opacity-[0.18] blur-[60px]" />
      </div>
      <Sprite anim="type" scale={scale} duration={0.45} className="relative z-10" label={`Pixel avatar of ${personalInfo.name} typing on a laptop`} />
      {/* screen light on the face, masked to the sprite pixels */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-20 animate-screen-flicker mix-blend-screen"
        style={{
          maskImage: 'url(/sprites/avatar.png)',
          WebkitMaskImage: 'url(/sprites/avatar.png)',
          maskSize: `${96 * scale}px ${168 * scale}px`,
          WebkitMaskSize: `${96 * scale}px ${168 * scale}px`,
          maskPosition: `0 ${-24 * 6 * scale}px`,
          WebkitMaskPosition: `0 ${-24 * 6 * scale}px`,
          maskRepeat: 'no-repeat',
          WebkitMaskRepeat: 'no-repeat',
          background:
            'radial-gradient(ellipse 30% 22% at 50% 42%, color-mix(in srgb, var(--action) 55%, transparent), transparent 70%)',
        }}
      />
      {/* light spilling from the screen */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 animate-screen-flicker blur-[18px]"
        style={{
          clipPath: 'polygon(20% 62%, 80% 62%, 100% 100%, 0% 100%)',
          background: 'linear-gradient(to bottom, color-mix(in srgb, var(--action) 35%, transparent), transparent 80%)',
        }}
      />
    </div>
  )
}

const item = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.6, delay: i * 0.12, ease: 'easeOut' as const } }),
}

export default function Hero() {
  return (
    <section id="home" className="relative flex min-h-screen items-center overflow-hidden pb-10 pt-28">
      <CodeRain />
      <div className="relative mx-auto flex w-full max-w-[var(--page-width)] flex-col px-4 sm:px-6">
        <div className="flex flex-col items-center gap-10 md:flex-row md:justify-between">
          <div className="flex w-full flex-col items-center md:w-auto md:items-start">
            <motion.h1
              custom={0}
              variants={item}
              initial="hidden"
              animate="visible"
              className="mb-2 text-sm font-semibold uppercase tracking-[0.25em] text-[var(--action)] sm:text-lg"
            >
              {personalInfo.name}
            </motion.h1>
            <motion.p custom={1} variants={item} initial="hidden" animate="visible" className="text-center text-4xl font-normal sm:text-6xl md:text-left">
              {hero.titleLight}
            </motion.p>
            <motion.p custom={2} variants={item} initial="hidden" animate="visible" className="text-center text-4xl font-bold sm:text-6xl md:text-left">
              {hero.titleBold}
            </motion.p>
            <motion.p custom={3} variants={item} initial="hidden" animate="visible" className="mt-4 max-w-md text-center text-sm sm:text-lg md:text-left">
              {hero.tagline}
            </motion.p>
            <motion.p custom={4} variants={item} initial="hidden" animate="visible" className="mt-3 max-w-md text-center text-xs text-[var(--foreground)]/50 md:text-left">
              <span aria-hidden className="mr-2 text-[var(--action)]/70">✦</span>
              {hero.note}
            </motion.p>

            <div className="my-8 md:hidden">
              <HeroAvatar scale={9} />
            </div>

            <motion.div
              custom={5}
              variants={item}
              initial="hidden"
              animate="visible"
              className="flex w-full gap-4 pt-2 sm:w-[320px] md:pt-8"
            >
              <a
                href="#contact"
                className="inline-flex w-full items-center justify-center rounded-sm bg-[var(--action)] px-4 py-2.5 text-sm font-medium text-[var(--background)] transition-colors hover:bg-[var(--action)]/80"
              >
                Contact me
              </a>
              <a
                href={personalInfo.resumeLink}
                target="_blank"
                rel="noopener noreferrer"
                data-perch="stand"
                data-perch-x="center"
                className="inline-flex w-full items-center justify-center rounded-sm border border-white/10 bg-[var(--background)] px-4 py-2.5 text-sm font-medium text-gray-200 transition-colors hover:bg-gray-200/20"
              >
                Download CV
              </a>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="hidden md:block"
          >
            <HeroAvatar scale={16} />
          </motion.div>
        </div>

        <div className="mt-16 flex flex-col items-center justify-between gap-8 md:mt-10 md:flex-row md:items-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="flex flex-col items-center gap-4 md:items-start"
          >
            <span className="text-base">Current stack</span>
            <ul className="flex flex-wrap justify-center gap-3 md:justify-start">
              {stack.map((tech, i) => (
                <motion.li
                  key={tech.name}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.9 + i * 0.06 }}
                  className="group relative"
                  style={{ ['--c' as string]: tech.color }}
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded border-2 border-transparent bg-[var(--background)]/95 p-1.5 transition-all duration-300 group-hover:border-[var(--c)] group-hover:drop-shadow-[0_0_4px_var(--c)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${tech.icon}`}
                      alt={tech.name}
                      width={28}
                      height={28}
                      loading="lazy"
                      className={`brightness-50 grayscale invert transition-all duration-300 group-hover:brightness-100 group-hover:grayscale-0 ${
                        tech.invert ? 'group-hover:invert' : 'group-hover:invert-0'
                      }`}
                    />
                  </div>
                  <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-sm bg-white/10 px-2 py-0.5 text-[11px] opacity-0 transition-opacity group-hover:opacity-100">
                    {tech.name}
                  </span>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          <a href="#impact" className="flex items-center gap-2 text-sm text-[var(--foreground)]/60 transition-colors hover:text-[var(--action)]">
            Scroll to explore <ChevronDown size={16} className="animate-bounce" />
          </a>
        </div>
      </div>
    </section>
  )
}
