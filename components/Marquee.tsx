import { softSkills } from '@/lib/data'

export default function Marquee() {
  const items = [...softSkills, ...softSkills]
  return (
    <div className="relative overflow-hidden border-y border-white/10 bg-[var(--action)] py-4 text-[var(--background)]" aria-label="Soft skills">
      <ul className="flex w-max animate-marquee gap-10 whitespace-nowrap">
        {items.map((s, i) => (
          <li key={i} aria-hidden={i >= softSkills.length} className="flex items-center gap-10 text-lg font-semibold uppercase tracking-wider">
            {s}
            <span aria-hidden>✦</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
