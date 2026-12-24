// One section rhythm: 64px top/bottom on phones, 96px on desktop; 24/32px page edges.
export const SECTION = 'mx-auto max-w-[var(--page-width)] px-6 py-16 md:px-8 md:py-24'

// Shared control styles: one radius (10px), one height (44px), color/border transitions only.
const base =
  'inline-flex h-11 items-center justify-center gap-2 rounded-[10px] text-sm font-medium transition-[color,background-color,border-color,transform] duration-150 ease-out active:scale-[0.98]'

export const BTN_PRIMARY = `${base} bg-action px-5 text-[#191105] hover:bg-action-hover`
export const BTN_SECONDARY = `${base} border border-line bg-raised px-5 text-fg shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] hover:border-line-strong hover:bg-[#202a3d]`
export const BTN_ICON = `${base} w-11 border border-line bg-raised text-fg-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] hover:border-line-strong hover:text-fg`
