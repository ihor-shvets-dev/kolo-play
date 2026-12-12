import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { useKeyboard } from './useKeyboard'

/** Counts the Space presses the hook lets through, next to a text field and a button. */
function Counter({ enabled = true }: { enabled?: boolean }) {
  const [count, setCount] = useState(0)
  useKeyboard((event) => {
    if (event.key === ' ') setCount((value) => value + 1)
    else return false
  }, enabled)
  return (
    <>
      <output aria-label="count">{count}</output>
      <input aria-label="name" />
      <button type="button" onClick={() => setCount((value) => value + 100)}>
        Add
      </button>
    </>
  )
}

const count = () => screen.getByRole('status', { name: 'count' }).textContent

describe('useKeyboard', () => {
  it('runs the handler for a key it uses', async () => {
    const user = userEvent.setup()
    render(<Counter />)

    await user.keyboard(' ')
    expect(count()).toBe('1')
  })

  it('leaves keys typed into a text field alone', async () => {
    const user = userEvent.setup()
    render(<Counter />)

    await user.type(screen.getByRole('textbox', { name: 'name' }), 'a b')
    expect(count()).toBe('0')
    expect(screen.getByRole('textbox', { name: 'name' })).toHaveValue('a b')
  })

  it('stops a handled key from also clicking the focused button', async () => {
    const user = userEvent.setup()
    render(<Counter />)

    screen.getByRole('button', { name: 'Add' }).focus()
    await user.keyboard(' ')
    expect(count()).toBe('1')
  })

  it('ignores browser shortcuts and does nothing while disabled', async () => {
    const user = userEvent.setup()
    const { rerender } = render(<Counter />)

    await user.keyboard('{Control>} {/Control}')
    expect(count()).toBe('0')

    rerender(<Counter enabled={false} />)
    await user.keyboard(' ')
    expect(count()).toBe('0')
  })
})
