// The tokens name the widths of the original package's theme (Tailwind's max-w-* scale).
const maxWidths: Record<string, string> = {
    sm: '384px',
    md: '448px',
    lg: '512px',
    xl: '576px',
    '2xl': '672px',
    '3xl': '768px',
    '4xl': '896px',
    '5xl': '1024px',
    '6xl': '1152px',
    '7xl': '1280px',
    full: '100%',
}

/** The CSS width of a max-width token. Like the original package, unknown tokens get the fallback's width. */
export function getMaxWidth(maxWidth?: string | null, fallback = 'lg'): string {
    return maxWidths[maxWidth ?? ''] ?? maxWidths[fallback]
}
