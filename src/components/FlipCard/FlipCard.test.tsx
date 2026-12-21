import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { FlipCard } from './FlipCard'

describe('FlipCard', () => {
  it('keeps the text on the side that turns away, and updates it once it faces up again', () => {
    const card = (open: boolean, back: string, front: string) => (
      <FlipCard open={open} label="card" back={back} front={front} />
    )
    const { rerender } = render(card(false, 'Tap me', ''))

    rerender(card(true, 'Tap to see it again', 'Cat'))
    expect(screen.getByRole('button')).toHaveTextContent('Tap meCat')

    rerender(card(false, 'Tap to see it again', ''))
    expect(screen.getByRole('button')).toHaveTextContent('Tap to see it againCat')
  })
})
