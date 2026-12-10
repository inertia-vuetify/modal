import { describe, expect, it } from 'vitest'
import { getMaxWidth } from '../../src/maxWidth'

describe('getMaxWidth', () => {
    it('maps the tokens to the widths of the original package', () => {
        expect(getMaxWidth('sm')).toBe('384px')
        expect(getMaxWidth('lg')).toBe('512px')
        expect(getMaxWidth('7xl')).toBe('1280px')
        expect(getMaxWidth('full')).toBe('100%')
    })

    it('gives unknown tokens the width of the fallback', () => {
        expect(getMaxWidth('huge')).toBe('512px')
        expect(getMaxWidth('huge', 'sm')).toBe('384px')
    })
})
