'use client'
import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

export default function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode
  delay?: number
  className?: string
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.4, delay: Math.min(delay, 0.3), ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

/** Same rhythm everywhere: a numbered pixel caption, the title, then 40px to the content. */
export function SectionTitle({ eyebrow, title, id, index }: { eyebrow: string; title: string; id?: string; index?: string }) {
  return (
    <Reveal className="mb-10 flex flex-col items-start gap-4">
      <span className="flex items-center gap-3 font-pixel text-base text-action">
        {index && <span className="text-fg-3 tabular-nums">{index}</span>}
        {eyebrow}
      </span>
      <h2 id={id} className="display text-[clamp(38px,12.3vw,48px)] md:text-7xl">
        <span data-perch="stand" data-perch-x="center" className="inline-block">
          {title}
        </span>
      </h2>
    </Reveal>
  )
}
