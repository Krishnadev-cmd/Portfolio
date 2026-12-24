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
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  )
}

export function SectionTitle({ eyebrow, title, id }: { eyebrow: string; title: string; id?: string }) {
  return (
    <Reveal className="mb-12 flex flex-col items-center sm:items-start">
      <span className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-[var(--action)] sm:text-sm">
        {eyebrow}
      </span>
      <h2 id={id} className="text-center text-4xl font-bold sm:text-left sm:text-6xl">
        <span data-perch="stand" className="inline-block">
          {title}
        </span>
      </h2>
    </Reveal>
  )
}
