import { softSkills } from '@/lib/data'

export default function Marquee() {
  const items = [...softSkills, ...softSkills]
  return (
    <div className="relative overflow-hidden border-y border-line bg-deep py-5" aria-label="Soft skills">
      <ul className="flex w-max animate-marquee gap-12 whitespace-nowrap">
        {items.map((s, i) => (
          <li key={i} aria-hidden={i >= softSkills.length} className="flex items-center gap-12 text-lg text-fg-2">
            {s}
            <span aria-hidden className="h-1 w-1 rounded-full bg-fg-3" />
          </li>
        ))}
      </ul>
    </div>
  )
}
