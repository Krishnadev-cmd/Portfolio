import type { CSSProperties } from 'react'

// Rows of public/sprites/avatar.png (see scripts/generate-avatar-sprite.mjs)
export const SPRITE_ROWS = {
  idle: 0,
  walk: 1,
  jump: 2,
  sit: 3,
  wave: 4,
  hang: 5,
  type: 6,
} as const

export type SpriteAnim = keyof typeof SPRITE_ROWS

type Props = {
  anim: SpriteAnim
  scale?: number
  /** loop length in seconds for the 4 frames */
  duration?: number
  /** show a single frame instead of looping */
  frame?: number
  className?: string
  style?: CSSProperties
  label?: string
}

export default function Sprite({ anim, scale = 3, duration = 0.7, frame, className, style, label }: Props) {
  return (
    <div
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`sprite ${className ?? ''}`}
      data-frame={frame === undefined ? undefined : frame}
      style={
        {
          '--s': scale,
          '--row': SPRITE_ROWS[anim],
          '--dur': `${duration}s`,
          '--frame': frame ?? 0,
          ...style,
        } as CSSProperties
      }
    />
  )
}
