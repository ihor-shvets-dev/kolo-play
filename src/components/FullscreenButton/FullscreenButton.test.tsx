import { act, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderRoute } from '../../test/renderRoute'

/** jsdom has no Fullscreen API, so each test fakes the parts a browser would provide. */
function fakeFullscreenApi() {
  let element: Element | null = null
  const setElement = (next: Element | null) => {
    element = next
    document.dispatchEvent(new Event('fullscreenchange'))
  }
  Object.defineProperty(document, 'fullscreenEnabled', { configurable: true, value: true })
  Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => element })
  const request = vi.fn<() => Promise<void>>(() => {
    setElement(document.documentElement)
    return Promise.resolve()
  })
  const exit = vi.fn<() => Promise<void>>(() => {
    setElement(null)
    return Promise.resolve()
  })
  document.documentElement.requestFullscreen = request
  document.exitFullscreen = exit
  return { request, exit }
}

afterEach(() => {
  Reflect.deleteProperty(document, 'fullscreenEnabled')
  Reflect.deleteProperty(document, 'fullscreenElement')
})

describe('FullscreenButton', () => {
  it('is hidden where the browser cannot go full screen', () => {
    renderRoute('/')

    expect(screen.queryByRole('button', { name: 'На весь екран' })).not.toBeInTheDocument()
  })

  it('enters and leaves full screen', async () => {
    const { request, exit } = fakeFullscreenApi()
    const { user } = renderRoute('/')

    await user.click(screen.getByRole('button', { name: 'На весь екран' }))
    expect(request).toHaveBeenCalledOnce()

    const exitButton = screen.getByRole('button', { name: 'Вийти з повноекранного режиму' })
    expect(exitButton).toHaveAttribute('aria-pressed', 'true')

    await user.click(exitButton)
    expect(exit).toHaveBeenCalledOnce()
    expect(screen.getByRole('button', { name: 'На весь екран' })).toBeInTheDocument()
  })

  it('follows full screen started elsewhere, such as the Esc key', () => {
    fakeFullscreenApi()
    renderRoute('/')

    act(() => {
      void document.documentElement.requestFullscreen()
    })
    expect(screen.getByRole('button', { name: 'Вийти з повноекранного режиму' })).toBeVisible()

    act(() => {
      void document.exitFullscreen()
    })
    expect(screen.getByRole('button', { name: 'На весь екран' })).toBeVisible()
  })
})
